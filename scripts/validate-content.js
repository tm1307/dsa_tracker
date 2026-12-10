import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { validateLabManifest } from '../src/core/validators.js';
import { AI_MOCK_PRELUDE } from '../src/features/labs/runners/ai-mock-runner.js';
import { runBashTask } from '../src/features/labs/runners/bash-sim.js';
import { HTTP_SIM_PRELUDE } from '../src/features/labs/runners/http-sim-runner.js';

async function runJsInVm(task, files, extraPrelude = '') {
  const entryName = task.entryFile || Object.keys(files)[0];
  const userCode = String(files[entryName] || '');
  const logs = [];
  const sandbox = {
    console: { log: (...a) => logs.push(a.join(' ')) },
    URL,
    AbortController,
    setTimeout,
    clearTimeout,
    Promise,
    Math,
    JSON,
    Date,
  };
  const ctx = vm.createContext(sandbox);
  if (extraPrelude) {
    vm.runInContext(extraPrelude, ctx, { timeout: 3000 });
  }
  const mod = { exports: {} };
  ctx.module = mod;
  ctx.exports = mod.exports;
  try {
    vm.runInContext(`(function(exports, module) {\n${userCode}\n})(exports, module);`, ctx, {
      timeout: 3000,
    });
  } catch (err) {
    return {
      passed: false,
      cases: [{ name: 'Syntax / Runtime', ok: false, message: err.message }],
      logs,
    };
  }
  const cases = [];
  for (const c of task.cases || []) {
    try {
      ctx.__exported = mod.exports;
      ctx.__logs = logs;
      const res = await vm.runInContext(
        `(async function(exported, logs) {\n${c.assertCode}\n})(__exported, __logs)`,
        ctx,
        { timeout: 3000 }
      );
      cases.push({ name: c.name, ok: Boolean(res && res.ok), message: res?.message || '' });
    } catch (err) {
      cases.push({ name: c.name, ok: false, message: err.message });
    }
  }
  return { passed: cases.length > 0 && cases.every((c) => c.ok), cases, logs };
}

async function runWebCasesInBrowser(page, task, files, widths) {
  const html = String(files['index.html'] || '');
  const css = String(files['styles.css'] || '');
  const js = String(files['app.js'] || '');
  const doc = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${html}<script>${js}</script></body></html>`;

  const allCases = [];
  for (const w of widths) {
    await page.goto('about:blank');
    await page.setViewportSize({ width: w, height: 720 });
    await page.setContent(doc);
    for (const c of task.cases || []) {
      const res = await page.evaluate(
        ({ assertCode, viewportWidth }) => {
          try {
            const fn = new Function('document', 'window', 'viewportWidth', assertCode);
            return fn(document, window, viewportWidth);
          } catch (err) {
            return { ok: false, message: err.message };
          }
        },
        { assertCode: c.assertCode, viewportWidth: w }
      );
      allCases.push({
        name: `${c.name} (@${w}px)`,
        ok: Boolean(res && res.ok),
        message: res?.message || '',
      });
    }
  }
  return { passed: allCases.length > 0 && allCases.every((c) => c.ok), cases: allCases };
}

/**
 * Validate content/labs/index.json, every lab manifest, prerequisites,
 * and verify starter files FAIL while reference solutions PASS every task checker.
 * @param {string} [contentDir]
 */
export async function validateContent(contentDir = resolve(process.cwd(), 'content')) {
  const errors = [];
  const indexPath = resolve(contentDir, 'labs', 'index.json');
  if (!existsSync(indexPath)) {
    return { ok: false, errors: ['Missing content/labs/index.json'], trackCount: 0, labCount: 0 };
  }

  let indexData;
  try {
    indexData = JSON.parse(readFileSync(indexPath, 'utf8'));
  } catch (err) {
    return {
      ok: false,
      errors: [`Invalid JSON in content/labs/index.json: ${err.message}`],
      trackCount: 0,
      labCount: 0,
    };
  }

  if (!indexData || !Array.isArray(indexData.tracks)) {
    return {
      ok: false,
      errors: ['content/labs/index.json must contain a "tracks" array'],
      trackCount: 0,
      labCount: 0,
    };
  }

  const allLabIds = new Set();
  const loadedLabs = [];

  for (const track of indexData.tracks) {
    for (const ref of track.labs || []) {
      const labDir = resolve(contentDir, 'labs', track.id, ref.id);
      const manifestPath = resolve(labDir, 'lab.json');
      const editorialPath = resolve(labDir, 'editorial.md');
      if (!existsSync(manifestPath)) {
        errors.push(`Missing ${manifestPath}`);
        continue;
      }
      if (!existsSync(editorialPath)) {
        errors.push(`Missing ${editorialPath}`);
      }
      let lab;
      try {
        lab = JSON.parse(readFileSync(manifestPath, 'utf8'));
      } catch (err) {
        errors.push(`Invalid JSON in ${manifestPath}: ${err.message}`);
        continue;
      }
      const shape = validateLabManifest(lab);
      if (!shape.ok) {
        errors.push(...shape.errors.map((e) => `${lab.id || ref.id}: ${e}`));
        continue;
      }
      if (allLabIds.has(lab.id)) {
        errors.push(`Duplicate lab id "${lab.id}"`);
      }
      allLabIds.add(lab.id);
      loadedLabs.push({ trackId: track.id, labDir, lab });
    }
  }

  // Verify prerequisites resolve to valid lab IDs
  for (const { lab } of loadedLabs) {
    for (const prereq of lab.prerequisites || []) {
      if (!allLabIds.has(prereq)) {
        errors.push(`Lab "${lab.id}" references unknown prerequisite "${prereq}"`);
      }
    }
  }

  // Lazy-launch Chromium only if there are web tasks to verify
  const hasWebTasks = loadedLabs.some(({ lab }) => (lab.tasks || []).some((t) => t.type === 'web'));
  let browser = null;
  let page = null;
  if (hasWebTasks) {
    const { chromium } = await import('playwright');
    browser = await chromium.launch();
    page = await browser.newPage();
  }

  try {
    for (const { labDir, lab } of loadedLabs) {
      const starterFiles = {};
      for (const f of lab.files) {
        const p = resolve(labDir, f.starterPath);
        if (!existsSync(p)) {
          errors.push(`Lab "${lab.id}" missing starter file ${f.starterPath}`);
          continue;
        }
        starterFiles[f.name] = readFileSync(p, 'utf8');
      }

      for (const task of lab.tasks) {
        const solPath = resolve(labDir, task.solutionPath);
        if (!existsSync(solPath)) {
          errors.push(`Lab "${lab.id}" task "${task.id}" missing solution ${task.solutionPath}`);
          continue;
        }
        const solText = readFileSync(solPath, 'utf8');
        const targetFile = task.entryFile || lab.files[0].name;
        const solutionFiles = { ...starterFiles, [targetFile]: solText };

        const runTask = async (filesMap) => {
          if (task.type === 'bash') return runBashTask(task, filesMap);
          if (task.type === 'js') return runJsInVm(task, filesMap);
          if (task.type === 'http-sim') return runJsInVm(task, filesMap, HTTP_SIM_PRELUDE);
          if (task.type === 'ai-mock') return runJsInVm(task, filesMap, AI_MOCK_PRELUDE);
          if (task.type === 'web') {
            const widths =
              Array.isArray(task.viewports) && task.viewports.length ? task.viewports : [1024];
            return runWebCasesInBrowser(page, task, filesMap, widths);
          }
          return { passed: false, cases: [{ name: 'Unsupported', ok: false, message: task.type }] };
        };

        const starterRes = await runTask(starterFiles);
        if (starterRes.passed) {
          errors.push(`Lab "${lab.id}" task "${task.id}": starter unexpectedly PASSED checker`);
        }

        const solRes = await runTask(solutionFiles);
        if (!solRes.passed) {
          const msgs = (solRes.cases || [])
            .filter((c) => !c.ok)
            .map((c) => `${c.name}: ${c.message}`);
          errors.push(
            `Lab "${lab.id}" task "${task.id}": reference solution FAILED (${msgs.join('; ')})`
          );
        }
      }
    }
  } finally {
    if (browser) await browser.close();
  }

  return {
    ok: errors.length === 0,
    errors,
    trackCount: indexData.tracks.length,
    labCount: loadedLabs.length,
  };
}

const isCli = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isCli) {
  const result = await validateContent();
  if (!result.ok) {
    console.error('Content validation failed:');
    for (const err of result.errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }
  console.log(`Content validation passed (${result.trackCount} tracks, ${result.labCount} labs).`);
}
