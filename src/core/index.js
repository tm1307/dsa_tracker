/**
 * Pure route normalization helper.
 * @param {string} hash
 * @returns {string}
 */
export function normalizeRoute(hash) {
  const cleaned = String(hash || '')
    .replace(/^#\/?/, '')
    .trim()
    .toLowerCase();
  return cleaned || 'landing';
}

export * from './activity.js';
export * from './validators.js';
