import '../ui/tokens.css';
import '../ui/components.css';
import { createRouter } from './router.js';
import { applyTheme, readThemePreference } from './theme.js';
import { runSafely } from './error-boundary.js';
import { renderLabMock } from '../ui/index.js';

function syncHashView() {
  const router = createRouter({
    landing: { mount() {}, unmount() {} },
    'lab-mock': { mount() {}, unmount() {} },
  });
  const route = router.resolve();
  const theme = readThemePreference();
  document.documentElement.dataset.algonovaModule = 'ready';
  document.documentElement.dataset.algonovaRoute = route;
  applyTheme(theme, false);

  const existingMock = document.getElementById('labMockRoot');
  const landing = document.getElementById('landing-page');
  const dashboard = document.getElementById('app-dashboard');

  if (route === 'lab-mock') {
    if (landing) landing.style.display = 'none';
    if (dashboard) dashboard.style.display = 'none';
    const host = existingMock || document.createElement('div');
    host.id = 'labMockRoot';
    if (!existingMock) document.body.appendChild(host);
    const render = () => {
      const curTheme = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
      renderLabMock(host, {
        theme: curTheme,
        onToggleTheme: () => {
          applyTheme(curTheme === 'light' ? 'dark' : 'light', true);
          render();
        },
      });
    };
    render();
  } else {
    if (existingMock) existingMock.remove();
  }
}

runSafely(() => {
  syncHashView();
  window.addEventListener('hashchange', () => runSafely(syncHashView));
});
