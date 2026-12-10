/**
 * Sandboxed iframe runner for HTML/CSS/DOM web tasks.
 * Always executes inside <iframe sandbox="allow-scripts"> with postMessage assertions.
 */
export async function runWebTask(task, files, signal) {
  if (typeof document === 'undefined') {
    return {
      passed: false,
      cases: [{ name: 'Environment', ok: false, message: 'DOM unavailable' }],
      logs: [],
    };
  }

  const html = String(files['index.html'] || '');
  const css = String(files['styles.css'] || '');
  const js = String(files['app.js'] || '');
  const casesSpec = JSON.stringify(task.cases || []);
  const widths =
    Array.isArray(task.viewports) && task.viewports.length > 0 ? task.viewports : [1024];

  const runAtViewport = (width) =>
    new Promise((resolve) => {
      const iframe = document.createElement('iframe');
      iframe.setAttribute('sandbox', 'allow-scripts');
      iframe.style.position = 'fixed';
      iframe.style.left = '-9999px';
      iframe.style.top = '0';
      iframe.style.width = `${width}px`;
      iframe.style.height = '720px';
      iframe.style.border = '0';

      const nonce = `${Date.now()}_${Math.random().toString(36).slice(2)}`;
      let settled = false;

      const cleanup = () => {
        window.removeEventListener('message', onMsg);
        if (signal) signal.removeEventListener('abort', onAbort);
        clearTimeout(timer);
        iframe.remove();
      };

      const finish = (res) => {
        if (settled) return;
        settled = true;
        cleanup();
        resolve(res);
      };

      const onAbort = () =>
        finish({
          passed: false,
          cases: [{ name: 'Cancelled', ok: false, message: 'Aborted' }],
          logs: [],
        });
      if (signal) signal.addEventListener('abort', onAbort, { once: true });

      const timer = setTimeout(() => {
        finish({
          passed: false,
          cases: [{ name: 'Timeout', ok: false, message: `Preview check timed out at ${width}px` }],
          logs: [],
        });
      }, 3000);

      const onMsg = (ev) => {
        if (ev.source !== iframe.contentWindow || !ev.data || ev.data.nonce !== nonce) return;
        finish(ev.data.payload);
      };
      window.addEventListener('message', onMsg);

      const docSrc = `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><style>${css}</style></head>
<body>
${html}
<script>${js}</script>
<script>
(async function() {
  const logs = [];
  const cases = ${casesSpec};
  const results = [];
  for (const c of cases) {
    try {
      const fn = new Function('document', 'window', 'viewportWidth', c.assertCode);
      const out = await fn(document, window, ${width});
      results.push({
        name: ${widths.length > 1 ? `c.name + ' (@' + ${width} + 'px)'` : 'c.name'},
        ok: Boolean(out && out.ok),
        message: (out && out.message) || (out && out.ok ? 'Passed' : 'Failed'),
      });
    } catch (err) {
      results.push({
        name: c.name,
        ok: false,
        message: err && err.message ? err.message : String(err),
      });
    }
  }
  parent.postMessage({ nonce: ${JSON.stringify(nonce)}, payload: { passed: results.length > 0 && results.every(r => r.ok), cases: results, logs } }, '*');
})();
</script>
</body>
</html>`;

      iframe.srcdoc = docSrc;
      document.body.appendChild(iframe);
    });

  const allCases = [];
  const allLogs = [];
  for (const w of widths) {
    const res = await runAtViewport(w);
    allCases.push(...res.cases);
    allLogs.push(...res.logs);
  }
  return {
    passed: allCases.length > 0 && allCases.every((c) => c.ok),
    cases: allCases,
    logs: allLogs,
  };
}
