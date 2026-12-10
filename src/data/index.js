import { normalizeRoute } from '../core/index.js';

export * from './migrations.js';
export * from './store.js';
export * from './legacy-import.js';
export * from './export-import.js';
export * from './app-state.js';
export * from './curriculum-loaders.js';

/**
 * @param {string} route
 * @returns {string}
 */
export function getStorageNamespace(route) {
  return `algonova:${normalizeRoute(route)}`;
}
