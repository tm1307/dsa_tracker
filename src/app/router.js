import { normalizeRoute } from '../core/index.js';

/**
 * Parse hash into { route, params }.
 * Example: "#/labs/web/semantic-accessibility" -> { route: "labs", params: { track: "web", labId: "semantic-accessibility" } }
 * @param {string} [hash]
 * @returns {{ route: string, params: Record<string, string> }}
 */
export function parseHashRoute(hash = window.location.hash) {
  const cleaned = String(hash || '')
    .replace(/^#\/?/, '')
    .trim();
  if (!cleaned) return { route: 'landing', params: {} };
  const parts = cleaned.split('/').filter(Boolean);
  const route = normalizeRoute(parts[0]);
  if (route === 'labs' && parts.length >= 3) {
    return {
      route: 'labs',
      params: {
        track: decodeURIComponent(parts[1]),
        labId: decodeURIComponent(parts[2]),
      },
    };
  }
  return { route, params: {} };
}

/**
 * Create a route resolver with lifecycle mount/unmount support.
 * @param {Record<string, { mount: Function, unmount?: Function }>} routes
 */
export function createRouter(routes = {}) {
  return {
    resolve(hash = window.location.hash) {
      const { route } = parseHashRoute(hash);
      return Object.prototype.hasOwnProperty.call(routes, route) ? route : 'landing';
    },
    parse(hash = window.location.hash) {
      const parsed = parseHashRoute(hash);
      const route = Object.prototype.hasOwnProperty.call(routes, parsed.route)
        ? parsed.route
        : 'landing';
      return { route, params: parsed.params };
    },
  };
}
