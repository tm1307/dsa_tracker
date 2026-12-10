import '../ui/tokens.css';
import '../ui/components.css';
import '../ui/shell.css';
import { initAppState } from '../data/index.js';
import * as companiesFeature from '../features/companies/index.js';
import * as cpFeature from '../features/cp/index.js';
import * as labsFeature from '../features/labs/index.js';
import * as landingFeature from '../features/landing/index.js';
import * as notesFeature from '../features/notes/index.js';
import * as plannerFeature from '../features/planner/index.js';
import * as revisionFeature from '../features/revision/index.js';
import * as streakFeature from '../features/streak/index.js';
import * as subjectsFeature from '../features/subjects/index.js';
import * as trackerFeature from '../features/tracker/index.js';
import { h, renderLabMock } from '../ui/index.js';
import { runSafely } from './error-boundary.js';
import { createRouter } from './router.js';
import { createAppShell } from './shell.js';
import { applyTheme, readThemePreference } from './theme.js';

const ROUTES = {
  landing: landingFeature,
  tracker: trackerFeature,
  labs: labsFeature,
  planner: plannerFeature,
  revision: revisionFeature,
  companies: companiesFeature,
  subjects: subjectsFeature,
  cp: cpFeature,
  streak: streakFeature,
  notes: notesFeature,
  'lab-mock': {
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
  },
};

async function boot() {
  const initialTheme = readThemePreference();
  applyTheme(initialTheme, false);

  await initAppState();

  const shell = createAppShell();
  const appHost = document.getElementById('app') || document.body;
  appHost.replaceChildren(shell.root);

  const router = createRouter(ROUTES);
  let activeFeature = null;

  const navigate = () => {
    runSafely(
      () => {
        if (activeFeature && typeof activeFeature.unmount === 'function') {
          activeFeature.unmount();
        }
        const { route, params } = router.parse();
        document.documentElement.dataset.algonovaModule = 'ready';
        document.documentElement.dataset.algonovaRoute = route;
        shell.updateRoute(route);
        activeFeature = ROUTES[route] || landingFeature;
        activeFeature.mount(shell.main, params);
      },
      (err) => {
        console.error('[AlgoNova route error]', err);
        shell.main.replaceChildren(
          h(
            'div',
            { className: 'page-wrap' },
            h(
              'div',
              { className: 'ui-panel', role: 'alert' },
              h('h2', null, 'Something went wrong loading this view'),
              h('p', { className: 'page-sub' }, err instanceof Error ? err.message : String(err))
            )
          )
        );
      }
    );
  };

  navigate();
  window.addEventListener('hashchange', navigate);
}

boot();
