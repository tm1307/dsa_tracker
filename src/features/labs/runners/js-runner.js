/**
 * JavaScript Web Worker runner (3s timeout, terminated on timeout).
 * Never evaluates learner code on the main window.
 */
export async function runJsTask(task, files, signal, extraPrelude = '') {
  if (typeof Worker === 'undefined') {
    return {
      passed: false,
      cases: [{ name: 'Environment', ok: false, message: 'Web Worker unavailable' }],
      logs: [],
    };
  }

  const entryName = task.entryFile || Object.keys(files)[0];
  const userCode = String(files[entryName] || '');
  const casesSpec = JSON.stringify(task.cases || []);

  const workerSrc = `
    const logs = [];
    const origLog = console.log;
    console.log = (...args) => {
      logs.push(args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' '));
    };
    ${extraPrelude}
    self.onmessage = async () => {
      try {
        const userFn = new Function(${JSON.stringify(userCode + '\nreturn typeof exports !== "undefined" ? exports : {};')});
        const exportsObj = {};
        const modFn = new Function('exports', 'module', ${JSON.stringify(userCode)});
        const mod = { exports: exportsObj };
        modFn(exportsObj, mod);
        const exported = mod.exports;
        const cases = ${casesSpec};
        const results = [];
        for (const c of cases) {
          try {
            const testFn = new Function('exported', 'logs', c.assertCode);
            const res = await testFn(exported, logs);
            results.push({ name: c.name, ok: Boolean(res && res.ok), message: (res && res.message) || (res && res.ok ? 'Passed' : 'Failed') });
          } catch (err) {
            results.push({ name: c.name, ok: false, message: err && err.message ? err.message : String(err) });
          }
        }
        self.postMessage({ passed: results.length > 0 && results.every(r => r.ok), cases: results, logs });
      } catch (err) {
        self.postMessage({
          passed: false,
          cases: [{ name: 'Syntax / Runtime', ok: false, message: err && err.message ? err.message : String(err) }],
          logs,
        });
      }
    };
  `;

  return new Promise((resolve) => {
    const blob = new Blob([workerSrc], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    const worker = new Worker(url);
    let settled = false;

    const finish = (payload) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (signal) signal.removeEventListener('abort', onAbort);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve(payload);
    };

    const onAbort = () =>
      finish({
        passed: false,
        cases: [{ name: 'Cancelled', ok: false, message: 'Execution aborted' }],
        logs: [],
      });

    if (signal) signal.addEventListener('abort', onAbort, { once: true });

    const timer = setTimeout(() => {
      finish({
        passed: false,
        cases: [
          { name: 'Timeout', ok: false, message: 'Execution timed out after 3s (terminated)' },
        ],
        logs: [],
      });
    }, 3000);

    worker.onmessage = (ev) => finish(ev.data);
    worker.onerror = (ev) =>
      finish({
        passed: false,
        cases: [{ name: 'Worker Error', ok: false, message: ev.message || 'Worker failed' }],
        logs: [],
      });

    worker.postMessage('run');
  });
}
