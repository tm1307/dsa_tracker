/**
 * Safe theme preference reader honoring localStorage ('cv_theme') and prefers-color-scheme.
 * @returns {'dark' | 'light'}
 */
export function readThemePreference() {
  try {
    const stored = localStorage.getItem('cv_theme');
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    // Ignore storage access errors
  }
  try {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
      return 'light';
    }
  } catch {
    // Ignore matchMedia errors
  }
  return 'dark';
}

/**
 * Apply theme to documentElement and body, persisting in try/catch.
 * @param {'dark' | 'light'} theme
 * @param {boolean} [persist]
 */
export function applyTheme(theme, persist = true) {
  const next = theme === 'light' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  document.documentElement.dataset.algonovaTheme = next;
  if (document.body) {
    document.body.classList.toggle('light', next === 'light');
  }
  if (persist) {
    try {
      localStorage.setItem('cv_theme', next);
    } catch {
      // Ignore storage errors
    }
  }
  return next;
}
