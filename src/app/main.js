import { createRouter } from './router.js';
import { readThemePreference } from './theme.js';
import { runSafely } from './error-boundary.js';

/**
 * P0 module bootstrap: initializes router & theme metadata without
 * altering the preserved legacy DSA tracker UI.
 */
runSafely(() => {
  const router = createRouter({ landing: { mount() {}, unmount() {} } });
  const initialRoute = router.resolve();
  const theme = readThemePreference();
  document.documentElement.dataset.algonovaModule = 'ready';
  document.documentElement.dataset.algonovaRoute = initialRoute;
  document.documentElement.dataset.algonovaTheme = theme;
});
