import '../ui/tokens.css';
import '../ui/components.css';
import '../ui/shell.css';
import { initAppState } from '../data/index.js';
import * as landingFeature from '../features/landing/index.js';
import { applyTheme, h, readThemePreference, renderLabMock } from '../ui/index.js';
import { runSafely } from './error-boundary.js';
import { createRouter } from './router.js';
import { createAppShell } from './shell.js';

const ROUTE_LOADERS = {
  landing: async () => landingFeature,
  tracker: () => import('../features/tracker/index.js'),
  labs: () => import('../features/labs/index.js'),
  planner: () => import('../features/planner/index.js'),
  revision: () => import('../features/revision/index.js'),
  companies: () => import('../features/companies/index.js'),
  subjects: () => import('../features/subjects/index.js'),
  cp: () => import('../features/cp/index.js'),
  streak: () => import('../features/streak/index.js'),
  notes: () => import('../features/notes/index.js'),
  'lab-mock': async () => ({
    mount(container) {
      const render = () => {
        const cur = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
        renderLabMock(container, {
          theme: cur,
          onToggleTheme: () => {
            applyTheme(cur === 'light' ? 'dark' : 'light', true);
            render();
          },
        });
      };
      render();
    },
    unmount() {},
  }),
};

async function boot() {
  const initialTheme = readThemePreference();
  applyTheme(initialTheme, false);

  await initAppState();

  const shell = createAppShell();
  const appHost = document.getElementById('app') || document.body;
  appHost.replaceChildren(shell.root);

  const router = createRouter(ROUTE_LOADERS);
  let activeFeature = null;
  let navToken = 0;

  const navigate = async () => {
    const token = ++navToken;
    try {
      if (activeFeature && typeof activeFeature.unmount === 'function') {
        activeFeature.unmount();
      }
      const { route, params } = router.parse();
      document.documentElement.dataset.algonovaModule = 'ready';
      document.documentElement.dataset.algonovaRoute = route;
      shell.updateRoute(route);

      const load = ROUTE_LOADERS[route] || ROUTE_LOADERS.landing;
      const mod = await load();
      if (token !== navToken) return;
      activeFeature = mod;
      runSafely(
        () => activeFeature.mount(shell.main, params),
        (err) => {
          console.error('[AlgoNova mount error]', err);
          shell.main.replaceChildren(
            h(
              'div',
              { className: 'page-wrap' },
              h(
                'div',
                { className: 'ui-panel', role: 'alert' },
                h('h2', null, 'Failed to render view'),
                h('p', { className: 'page-sub' }, err instanceof Error ? err.message : String(err))
              )
            )
          );
        }
      );
    } catch (err) {
      console.error('[AlgoNova route load error]', err);
    }
  };

  await navigate();
  window.addEventListener('hashchange', navigate);
}

boot();
