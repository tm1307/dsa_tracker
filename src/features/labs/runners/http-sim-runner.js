import { runJsTask } from './js-runner.js';

/**
 * Prelude injected inside the Web Worker for http-sim labs.
 * Implements an in-memory Express-style request/response simulator (never called Express).
 */
export const HTTP_SIM_PRELUDE = `
function createApp() {
  const routes = [];
  const middlewares = [];
  const errorMiddlewares = [];

  function register(method, path, handler) {
    const keys = [];
    const pattern = path.replace(/:([A-Za-z0-9_]+)/g, (_, k) => {
      keys.push(k);
      return '([^/]+)';
    });
    routes.push({ method: method.toUpperCase(), path, regex: new RegExp('^' + pattern + '$'), keys, handler });
  }

  const app = {
    use(fn) {
      if (fn.length === 4) errorMiddlewares.push(fn);
      else middlewares.push(fn);
    },
    get: (p, h) => register('GET', p, h),
    post: (p, h) => register('POST', p, h),
    put: (p, h) => register('PUT', p, h),
    patch: (p, h) => register('PATCH', p, h),
    delete: (p, h) => register('DELETE', p, h),
    async handle(rawReq) {
      const urlParts = String(rawReq.url || '/').split('?');
      const pathname = urlParts[0] || '/';
      const query = {};
      if (urlParts[1]) {
        for (const pair of urlParts[1].split('&')) {
          const [k, v = ''] = pair.split('=');
          if (k) query[decodeURIComponent(k)] = decodeURIComponent(v);
        }
      }
      const req = {
        method: String(rawReq.method || 'GET').toUpperCase(),
        path: pathname,
        url: rawReq.url || '/',
        params: {},
        query,
        headers: Object.fromEntries(Object.entries(rawReq.headers || {}).map(([k, v]) => [k.toLowerCase(), v])),
        body: rawReq.body,
      };
      const out = { status: 200, headers: {}, body: null, sent: false };
      const res = {
        status(code) { out.status = code; return res; },
        set(k, v) { out.headers[String(k).toLowerCase()] = String(v); return res; },
        json(data) { out.headers['content-type'] = 'application/json'; out.body = data; out.sent = true; return res; },
        send(data) { out.body = data; out.sent = true; return res; },
      };

      try {
        for (const mw of middlewares) {
          if (out.sent) break;
          let calledNext = false;
          let nextErr = null;
          await mw(req, res, (err) => {
            calledNext = true;
            if (err) nextErr = err;
          });
          if (nextErr) throw nextErr;
          if (!calledNext && !out.sent) break;
        }
        if (!out.sent) {
          let matched = null;
          for (const r of routes) {
            if (r.method !== req.method) continue;
            const m = pathname.match(r.regex);
            if (m) {
              req.params = {};
              r.keys.forEach((k, i) => { req.params[k] = decodeURIComponent(m[i + 1]); });
              matched = r;
              break;
            }
          }
          if (!matched) {
            out.status = 404;
            out.body = { error: 'Not found' };
          } else {
            await matched.handler(req, res, (err) => { if (err) throw err; });
          }
        }
      } catch (err) {
        if (errorMiddlewares.length > 0) {
          await errorMiddlewares[0](err, req, res, () => {});
        } else {
          out.status = 500;
          out.body = { error: err && err.message ? err.message : 'Internal error' };
        }
      }
      return { status: out.status, headers: out.headers, body: out.body };
    },
  };
  return app;
}
`;

export async function runHttpSimTask(task, files, signal) {
  return runJsTask(task, files, signal, HTTP_SIM_PRELUDE);
}
