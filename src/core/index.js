/**
 * Pure core helpers (no DOM, no storage).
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
