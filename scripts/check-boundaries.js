import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SRC_ROOT = resolve(process.cwd(), 'src');

const ALLOWED_IMPORTS = {
  core: new Set(['core']),
  data: new Set(['core', 'data']),
  ui: new Set(['core', 'ui']),
  features: new Set(['core', 'data', 'ui', 'features']),
  app: new Set(['core', 'data', 'ui', 'features', 'app']),
};

/**
 * Determine which architecture layer a path under src/ belongs to.
 * @param {string} absPath
 * @returns {string | null}
 */
export function getLayer(absPath) {
  const rel = relative(SRC_ROOT, absPath).replace(/\\/g, '/');
  if (rel.startsWith('..')) return null;
  const top = rel.split('/')[0];
  return Object.prototype.hasOwnProperty.call(ALLOWED_IMPORTS, top) ? top : null;
}

/**
 * Extract relative JS import specifiers from source text.
 * @param {string} source
 * @returns {string[]}
 */
export function extractRelativeImports(source) {
  const results = [];
  const pattern = /(?:import|export)\s+(?:[^'"]*?\s+from\s+)?['"](\.[^'"]+)['"]/g;
  let match;
  while ((match = pattern.exec(source)) !== null) {
    results.push(match[1]);
  }
  return results;
}

function walkJsFiles(dir, acc = []) {
  for (const entry of readdirSync(dir)) {
    const full = resolve(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      walkJsFiles(full, acc);
    } else if (entry.endsWith('.js')) {
      acc.push(full);
    }
  }
  return acc;
}

export function checkAllBoundaries(rootDir = SRC_ROOT) {
  const violations = [];
  const files = walkJsFiles(rootDir);
  for (const file of files) {
    const fromLayer = getLayer(file);
    if (!fromLayer) continue;
    const source = readFileSync(file, 'utf8');
    const specs = extractRelativeImports(source);
    for (const spec of specs) {
      const targetPath = resolve(dirname(file), spec);
      const toLayer = getLayer(targetPath);
      if (toLayer && !ALLOWED_IMPORTS[fromLayer].has(toLayer)) {
        violations.push({
          file: relative(process.cwd(), file),
          fromLayer,
          toLayer,
          spec,
        });
      }
    }
  }
  return violations;
}

const isCli = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isCli) {
  const violations = checkAllBoundaries();
  if (violations.length > 0) {
    console.error('Architecture boundary violations found:');
    for (const v of violations) {
      console.error(`  ${v.file} (${v.fromLayer}) cannot import ${v.spec} (${v.toLayer})`);
    }
    process.exit(1);
  }
  console.log('Import boundary check passed.');
}
