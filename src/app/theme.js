/**
 * Safe theme preference reader (never throws on restricted storage).
 * @returns {'dark' | 'light'}
 */
export function readThemePreference() {
  try {
    return localStorage.getItem('cv_theme') === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}
