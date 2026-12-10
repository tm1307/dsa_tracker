import { normalizeRoute } from '../core/index.js';

/**
 * Minimal hash router scaffold.
 * @param {Record<string, { mount: Function, unmount: Function }>} routes
 * @returns {{ resolve: (hash?: string) => string }}
 */
export function createRouter(routes = {}) {
  return {
    resolve(hash = window.location.hash) {
      const key = normalizeRoute(hash);
      return Object.prototype.hasOwnProperty.call(routes, key) ? key : 'landing';
    },
  };
}
