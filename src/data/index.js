import { normalizeRoute } from '../core/index.js';

/**
 * Storage/data layer scaffold (P1 will implement IndexedDB + migrations).
 * @param {string} route
 * @returns {string}
 */
export function getStorageNamespace(route) {
  return `algonova:${normalizeRoute(route)}`;
}
