/**
 * Deterministic in-memory Bash/Linux simulator.
 * Supported: cd, ls (-l/-a), pwd, cat, echo, mkdir (-p), touch, rm (-r/-f), cp (-r), mv,
 * chmod, grep (-i/-n/-v/-c), sed (s/a/b/g), awk (-F, {print $N}), cut (-d -f),
 * sort (-r/-n), uniq (-c), wc (-l/-w/-c), head (-n), tail (-n), tee (-a),
 * pipes (|), redirects (>, >>, 2>&1), $VAR expansion, simple for/if blocks.
 */

function cloneFs(seed = {}) {
  const files = new Map();
  const dirs = new Set(['/', '/home', '/home/learner']);
  const perms = new Map();

  for (const [rawPath, val] of Object.entries(seed.files || {})) {
    const p = normalizePath('/', rawPath);
    files.set(p, String(val));
    addParentDirs(dirs, p);
  }
  for (const rawDir of seed.dirs || []) {
    addParentDirs(dirs, normalizePath('/', rawDir) + '/_');
  }
  for (const [rawPath, mode] of Object.entries(seed.perms || {})) {
    perms.set(normalizePath('/', rawPath), String(mode));
  }
  return { files, dirs, perms };
}

function addParentDirs(dirs, filePath) {
  const parts = filePath.split('/').filter(Boolean);
  let cur = '';
  for (let i = 0; i < parts.length - 1; i++) {
    cur += '/' + parts[i];
    dirs.add(cur);
  }
}

export function normalizePath(cwd, target) {
  if (!target || target === '.') return cwd;
  const raw = target.startsWith('/') ? target : `${cwd === '/' ? '' : cwd}/${target}`;
  const out = [];
  for (const seg of raw.split('/')) {
    if (!seg || seg === '.') continue;
    if (seg === '..') out.pop();
    else out.push(seg);
  }
  return '/' + out.join('/');
}

function tokenize(line) {
  const tokens = [];
  let cur = '';
  let quote = null;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quote) {
      if (ch === quote) quote = null;
      else cur += ch;
    } else if (ch === "'" || ch === '"') {
      quote = ch;
    } else if (/\s/.test(ch)) {
      if (cur) {
        tokens.push(cur);
        cur = '';
      }
    } else {
      cur += ch;
    }
  }
  if (cur) tokens.push(cur);
  return tokens;
}

function splitPipes(cmd) {
  const parts = [];
  let cur = '';
  let quote = null;
  for (let i = 0; i < cmd.length; i++) {
    const ch = cmd[i];
    if (quote) {
      if (ch === quote) quote = null;
      cur += ch;
    } else if (ch === "'" || ch === '"') {
      quote = ch;
      cur += ch;
    } else if (ch === '|') {
      parts.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur.trim()) parts.push(cur.trim());
  return parts;
}

function expandVars(str, env) {
  return str.replace(/\$([A-Za-z_][A-Za-z0-9_]*)/g, (_, name) => env.get(name) ?? '');
}

function execSingleCommand(rawStage, stdin, state) {
  const expanded = expandVars(rawStage, state.env);
  const tokens = tokenize(expanded);
  if (tokens.length === 0) return { stdout: stdin, stderr: '', code: 0 };

  // Handle redirects >, >>, 2>&1
  let redirectFile = null;
  let appendMode = false;
  let mergeErr = false;
  const args = [];
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (t === '2>&1') {
      mergeErr = true;
    } else if (t === '>' || t === '>>') {
      appendMode = t === '>>';
      redirectFile = tokens[++i] || '';
    } else {
      args.push(t);
    }
  }

  const cmd = args[0];
  const rest = args.slice(1);
  let stdout = '';
  let stderr = '';
  let code = 0;

  const readTargets = (filesList) => {
    if (filesList.length === 0) return stdin;
    const chunks = [];
    for (const f of filesList) {
      const p = normalizePath(state.cwd, f);
      if (!state.fs.files.has(p)) {
        stderr += `${cmd}: ${f}: No such file or directory\n`;
        code = 1;
      } else {
        chunks.push(state.fs.files.get(p));
      }
    }
    return chunks.join('');
  };

  if (cmd === 'pwd') {
    stdout = `${state.cwd}\n`;
  } else if (cmd === 'cd') {
    const target = normalizePath(state.cwd, rest[0] || '/home/learner');
    if (state.fs.dirs.has(target)) state.cwd = target;
    else {
      stderr = `cd: ${rest[0]}: No such directory\n`;
      code = 1;
    }
  } else if (cmd === 'echo') {
    if (rest[0] === '-e') {
      stdout = `${rest.slice(1).join(' ').replace(/\\n/g, '\n').replace(/\\t/g, '\t')}\n`;
    } else {
      stdout = `${rest.join(' ')}\n`;
    }
  } else if (cmd === 'mkdir') {
    const recursive = rest.includes('-p');
    for (const d of rest.filter((x) => !x.startsWith('-'))) {
      const p = normalizePath(state.cwd, d);
      if (recursive) addParentDirs(state.fs.dirs, `${p}/_`);
      state.fs.dirs.add(p);
    }
  } else if (cmd === 'touch') {
    for (const f of rest) {
      const p = normalizePath(state.cwd, f);
      addParentDirs(state.fs.dirs, p);
      if (!state.fs.files.has(p)) state.fs.files.set(p, '');
    }
  } else if (cmd === 'ls') {
    const flags = rest.filter((x) => x.startsWith('-')).join('');
    const showHidden = flags.includes('a');
    const longFmt = flags.includes('l');
    const targetArg = rest.find((x) => !x.startsWith('-')) || '.';
    const target = normalizePath(state.cwd, targetArg);
    const items = new Set();
    for (const d of state.fs.dirs) {
      if (d === target || d === '/') continue;
      const parent = d.slice(0, d.lastIndexOf('/')) || '/';
      if (parent === target) items.add(d.split('/').pop() + '/');
    }
    for (const f of state.fs.files.keys()) {
      const parent = f.slice(0, f.lastIndexOf('/')) || '/';
      if (parent === target) items.add(f.split('/').pop());
    }
    const sorted = [...items].filter((name) => showHidden || !name.startsWith('.')).sort();
    stdout =
      sorted
        .map((name) => {
          if (!longFmt) return name;
          const clean = name.replace(/\/$/, '');
          const full = normalizePath(target, clean);
          const mode = state.fs.perms.get(full) || (name.endsWith('/') ? '755' : '644');
          return `${name.endsWith('/') ? 'd' : '-'}${mode} ${name}`;
        })
        .join('\n') + (sorted.length ? '\n' : '');
  } else if (cmd === 'cat') {
    stdout = readTargets(rest);
  } else if (cmd === 'rm') {
    const recursive = rest.some((x) => x.includes('r'));
    for (const f of rest.filter((x) => !x.startsWith('-'))) {
      const p = normalizePath(state.cwd, f);
      if (state.fs.files.has(p)) {
        state.fs.files.delete(p);
      } else if (recursive && state.fs.dirs.has(p)) {
        for (const k of [...state.fs.files.keys()]) {
          if (k.startsWith(p + '/')) state.fs.files.delete(k);
        }
        for (const d of [...state.fs.dirs]) {
          if (d === p || d.startsWith(p + '/')) state.fs.dirs.delete(d);
        }
      } else {
        stderr += `rm: cannot remove '${f}'\n`;
        code = 1;
      }
    }
  } else if (cmd === 'cp') {
    const clean = rest.filter((x) => !x.startsWith('-'));
    if (clean.length >= 2) {
      const src = normalizePath(state.cwd, clean[0]);
      const dst = normalizePath(state.cwd, clean[1]);
      if (state.fs.files.has(src)) {
        addParentDirs(state.fs.dirs, dst);
        state.fs.files.set(dst, state.fs.files.get(src));
      } else {
        stderr = `cp: '${clean[0]}': No such file\n`;
        code = 1;
      }
    }
  } else if (cmd === 'mv') {
    if (rest.length >= 2) {
      const src = normalizePath(state.cwd, rest[0]);
      const dst = normalizePath(state.cwd, rest[1]);
      if (state.fs.files.has(src)) {
        addParentDirs(state.fs.dirs, dst);
        state.fs.files.set(dst, state.fs.files.get(src));
        state.fs.files.delete(src);
      } else {
        stderr = `mv: '${rest[0]}': No such file\n`;
        code = 1;
      }
    }
  } else if (cmd === 'chmod') {
    if (rest.length >= 2) {
      const mode = rest[0];
      const p = normalizePath(state.cwd, rest[1]);
      state.fs.perms.set(p, mode);
    }
  } else if (cmd === 'grep') {
    const flags = rest.filter((x) => x.startsWith('-')).join('');
    const pos = rest.filter((x) => !x.startsWith('-'));
    const pat = pos[0] || '';
    const input = readTargets(pos.slice(1));
    const re = new RegExp(pat, flags.includes('i') ? 'i' : '');
    const lines = input.split('\n').filter((l, idx, arr) => !(idx === arr.length - 1 && l === ''));
    const matched = lines
      .map((line, i) => ({ line, num: i + 1, ok: re.test(line) }))
      .filter((x) => (flags.includes('v') ? !x.ok : x.ok));
    if (flags.includes('c')) {
      stdout = `${matched.length}\n`;
    } else {
      stdout =
        matched.map((m) => (flags.includes('n') ? `${m.num}:${m.line}` : m.line)).join('\n') +
        (matched.length ? '\n' : '');
    }
  } else if (cmd === 'sed') {
    const expr = rest[0] || '';
    const input = readTargets(rest.slice(1));
    const m = expr.match(/^s(.)(.*?)\1(.*?)\1([g]?)$/);
    if (m) {
      const re = new RegExp(m[2], m[4] === 'g' ? 'g' : '');
      stdout = input
        .split('\n')
        .map((line) => line.replace(re, m[3]))
        .join('\n');
    } else {
      stdout = input;
    }
  } else if (cmd === 'awk') {
    let sep = /\s+/;
    let idx = 0;
    if (rest[0] === '-F' && rest[1]) {
      sep = rest[1];
      idx = 2;
    } else if (rest[0]?.startsWith('-F')) {
      sep = rest[0].slice(2);
      idx = 1;
    }
    const prog = rest[idx] || '{print $1}';
    const input = readTargets(rest.slice(idx + 1));
    const colMatches = [...prog.matchAll(/\$(\d+)/g)].map((m) => Number(m[1]));
    const lines = input.split('\n').filter((l, i, a) => !(i === a.length - 1 && l === ''));
    stdout =
      lines
        .map((line) => {
          const cols = line.trim().split(sep);
          return colMatches.map((c) => (c === 0 ? line : (cols[c - 1] ?? ''))).join(' ');
        })
        .join('\n') + (lines.length ? '\n' : '');
  } else if (cmd === 'cut') {
    let delim = '\t';
    let field = 1;
    const files = [];
    for (let i = 0; i < rest.length; i++) {
      if (rest[i] === '-d' && rest[i + 1]) delim = rest[++i];
      else if (rest[i].startsWith('-d')) delim = rest[i].slice(2);
      else if (rest[i] === '-f' && rest[i + 1]) field = Number(rest[++i]);
      else if (rest[i].startsWith('-f')) field = Number(rest[i].slice(2));
      else files.push(rest[i]);
    }
    const input = readTargets(files);
    const lines = input.split('\n').filter((l, i, a) => !(i === a.length - 1 && l === ''));
    stdout =
      lines.map((l) => l.split(delim)[field - 1] ?? '').join('\n') + (lines.length ? '\n' : '');
  } else if (cmd === 'sort') {
    const flags = rest.filter((x) => x.startsWith('-')).join('');
    const files = rest.filter((x) => !x.startsWith('-'));
    const input = readTargets(files);
    const lines = input.split('\n').filter((l, i, a) => !(i === a.length - 1 && l === ''));
    lines.sort((a, b) =>
      flags.includes('n') ? parseFloat(a) - parseFloat(b) : a.localeCompare(b)
    );
    if (flags.includes('r')) lines.reverse();
    stdout = lines.join('\n') + (lines.length ? '\n' : '');
  } else if (cmd === 'uniq') {
    const countMode = rest.includes('-c');
    const files = rest.filter((x) => !x.startsWith('-'));
    const input = readTargets(files);
    const lines = input.split('\n').filter((l, i, a) => !(i === a.length - 1 && l === ''));
    const out = [];
    for (const l of lines) {
      if (out.length > 0 && out[out.length - 1].line === l) out[out.length - 1].count++;
      else out.push({ line: l, count: 1 });
    }
    stdout =
      out.map((o) => (countMode ? `${String(o.count).padStart(4)} ${o.line}` : o.line)).join('\n') +
      (out.length ? '\n' : '');
  } else if (cmd === 'wc') {
    const flags = rest.filter((x) => x.startsWith('-')).join('');
    const files = rest.filter((x) => !x.startsWith('-'));
    const input = readTargets(files);
    const lines = input.split('\n').length - (input.endsWith('\n') ? 1 : 0);
    const words = input.trim() ? input.trim().split(/\s+/).length : 0;
    const chars = input.length;
    if (flags.includes('l')) stdout = `${lines}\n`;
    else if (flags.includes('w')) stdout = `${words}\n`;
    else if (flags.includes('c')) stdout = `${chars}\n`;
    else stdout = `${lines} ${words} ${chars}\n`;
  } else if (cmd === 'head' || cmd === 'tail') {
    let n = 10;
    const files = [];
    for (let i = 0; i < rest.length; i++) {
      if (rest[i] === '-n' && rest[i + 1]) n = Number(rest[++i]);
      else if (/^-\d+$/.test(rest[i])) n = Number(rest[i].slice(1));
      else files.push(rest[i]);
    }
    const input = readTargets(files);
    const lines = input.split('\n').filter((l, i, a) => !(i === a.length - 1 && l === ''));
    const sliced = cmd === 'head' ? lines.slice(0, n) : lines.slice(-n);
    stdout = sliced.join('\n') + (sliced.length ? '\n' : '');
  } else if (cmd === 'tee') {
    const app = rest.includes('-a');
    const files = rest.filter((x) => !x.startsWith('-'));
    for (const f of files) {
      const p = normalizePath(state.cwd, f);
      addParentDirs(state.fs.dirs, p);
      state.fs.files.set(p, app ? (state.fs.files.get(p) || '') + stdin : stdin);
    }
    stdout = stdin;
  } else {
    stderr = `${cmd}: command not supported in simulator\n`;
    code = 127;
  }

  if (mergeErr) {
    stdout += stderr;
    stderr = '';
  }
  if (redirectFile) {
    const p = normalizePath(state.cwd, redirectFile);
    addParentDirs(state.fs.dirs, p);
    state.fs.files.set(p, appendMode ? (state.fs.files.get(p) || '') + stdout : stdout);
    stdout = '';
  }

  return { stdout, stderr, code };
}

/**
 * Execute a bash script string against a seeded virtual filesystem.
 * @param {string} script
 * @param {Record<string, unknown>} [seed]
 */
export function runBashScript(script, seed = {}) {
  const state = {
    cwd: '/home/learner',
    fs: cloneFs(seed),
    env: new Map([
      ['HOME', '/home/learner'],
      ['USER', 'learner'],
    ]),
  };
  let allStdout = '';
  let allStderr = '';
  let lastCode = 0;

  const rawLines = String(script || '')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'));

  const runLine = (line) => {
    const assign = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
    if (assign && !line.includes(' | ')) {
      const val = assign[2].replace(/^['"]|['"]$/g, '');
      state.env.set(assign[1], expandVars(val, state.env));
      return;
    }
    const stages = splitPipes(line);
    let pipeData = '';
    for (const st of stages) {
      const res = execSingleCommand(st, pipeData, state);
      pipeData = res.stdout;
      allStderr += res.stderr;
      lastCode = res.code;
    }
    allStdout += pipeData;
  };

  for (let i = 0; i < rawLines.length; i++) {
    const line = rawLines[i];
    if (line.startsWith('for ')) {
      const m = line.match(/^for\s+([A-Za-z_]\w*)\s+in\s+(.+?)(?:;\s*do)?$/);
      const body = [];
      let j = i + 1;
      while (j < rawLines.length && rawLines[j] !== 'done') {
        if (rawLines[j] !== 'do') body.push(rawLines[j]);
        j++;
      }
      if (m) {
        const items = tokenize(expandVars(m[2], state.env));
        for (const item of items) {
          state.env.set(m[1], item);
          for (const b of body) runLine(b);
        }
      }
      i = j;
    } else if (line.startsWith('if ')) {
      const condMatch = line.match(/^if\s+\[\s*(.+?)\s*\](?:;\s*then)?$/);
      const body = [];
      let j = i + 1;
      while (j < rawLines.length && rawLines[j] !== 'fi') {
        if (rawLines[j] !== 'then') body.push(rawLines[j]);
        j++;
      }
      if (condMatch) {
        const parts = tokenize(expandVars(condMatch[1], state.env));
        let ok = false;
        if (parts[0] === '-f' && parts[1]) {
          ok = state.fs.files.has(normalizePath(state.cwd, parts[1]));
        } else if (parts[0] === '-d' && parts[1]) {
          ok = state.fs.dirs.has(normalizePath(state.cwd, parts[1]));
        } else if (parts[1] === '=') {
          ok = parts[0] === parts[2];
        }
        if (ok) {
          for (const b of body) runLine(b);
        }
      }
      i = j;
    } else {
      runLine(line);
    }
  }

  return {
    stdout: allStdout,
    stderr: allStderr,
    exitCode: lastCode,
    fs: state.fs,
  };
}

/**
 * Runner contract for bash tasks.
 */
export async function runBashTask(task, files) {
  const scriptFile = Object.values(files)[0] || '';
  const result = runBashScript(scriptFile, task.seed || {});
  const cases = [];

  for (const spec of task.cases || []) {
    let ok = true;
    let message = 'Passed';
    if (spec.fileExists) {
      const p = normalizePath('/home/learner', spec.fileExists);
      ok = result.fs.files.has(p);
      message = ok ? `${spec.fileExists} exists` : `Expected file ${spec.fileExists}`;
    } else if (spec.fileContains) {
      const p = normalizePath('/home/learner', spec.fileContains.path);
      const content = result.fs.files.get(p) ?? '';
      ok = content.includes(spec.fileContains.text);
      message = ok
        ? `Matched in ${spec.fileContains.path}`
        : `Expected "${spec.fileContains.text}" in ${spec.fileContains.path}, got "${content.trim()}"`;
    } else if (spec.permEquals) {
      const p = normalizePath('/home/learner', spec.permEquals.path);
      const mode = result.fs.perms.get(p);
      ok = mode === spec.permEquals.mode;
      message = ok
        ? `Mode ${mode}`
        : `Expected mode ${spec.permEquals.mode}, got ${mode || 'default'}`;
    } else if (spec.stdoutIncludes !== undefined) {
      ok = result.stdout.includes(spec.stdoutIncludes);
      message = ok
        ? 'Output matched'
        : `Expected stdout to include "${spec.stdoutIncludes}", got "${result.stdout.trim()}"`;
    } else if (spec.stdoutEquals !== undefined) {
      ok = result.stdout.trim() === spec.stdoutEquals.trim();
      message = ok
        ? 'Output exact match'
        : `Expected "${spec.stdoutEquals.trim()}", got "${result.stdout.trim()}"`;
    }
    cases.push({ name: spec.name, ok, message });
  }

  const logs = [];
  if (result.stdout) logs.push(result.stdout.trimEnd());
  if (result.stderr) logs.push(`stderr: ${result.stderr.trimEnd()}`);
  return {
    passed: cases.length > 0 && cases.every((c) => c.ok),
    cases,
    logs,
  };
}
