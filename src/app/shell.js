import {
  exportUserBackup,
  getDerivedSummary,
  importUserBackup,
  loadProblems,
  subscribeAppState,
} from '../data/index.js';
import { openNotesDrawer } from '../features/notes/index.js';
import { createButton, createIcon, h, openDialog } from '../ui/index.js';
import { applyTheme } from './theme.js';

const NAV_ITEMS = [
  { route: 'tracker', label: 'DSA Tracker', href: '#/tracker' },
  { route: 'labs', label: 'Labs', href: '#/labs' },
  { route: 'planner', label: 'Planner', href: '#/planner' },
  { route: 'revision', label: 'Revision', href: '#/revision' },
  { route: 'companies', label: 'Companies', href: '#/companies' },
  { route: 'subjects', label: 'Subjects', href: '#/subjects' },
  { route: 'cp', label: 'CP', href: '#/cp' },
  { route: 'streak', label: 'Streak', href: '#/streak' },
];

function openBackupDialog() {
  const statusEl = h('p', { className: 'page-sub', style: { margin: 0 } }, '');
  const fileInput = h('input', {
    type: 'file',
    accept: 'application/json,.json',
    'aria-label': 'Import JSON backup file',
  });

  const exportBtn = createButton({
    label: 'Export JSON Backup',
    icon: 'download',
    variant: 'primary',
    onClick: async () => {
      const payload = await exportUserBackup();
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `algonova-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      statusEl.textContent = 'Backup downloaded.';
    },
  });

  fileInput.addEventListener('change', async () => {
    const file = fileInput.files && fileInput.files[0];
    if (!file) return;
    const text = await file.text();
    const res = await importUserBackup(text, (summary) =>
      confirm(
        `Import ${summary.activityCount} activity events, ${summary.notesCount} notes, and ${summary.labsCount} lab states? This replaces current IndexedDB progress.`
      )
    );
    if (res.ok) {
      statusEl.textContent = 'Backup imported successfully.';
    } else if (res.cancelled) {
      statusEl.textContent = 'Import cancelled.';
    } else {
      statusEl.textContent = `Import failed: ${(res.errors || []).join('; ')}`;
    }
  });

  openDialog({
    title: 'Progress Backup (Export / Import)',
    body: h(
      'div',
      { style: { display: 'flex', flexDirection: 'column', gap: '14px' } },
      h(
        'p',
        { className: 'page-sub' },
        'Export or restore all DSA, Labs, Notes, and Streak history as one validated JSON file.'
      ),
      exportBtn,
      h(
        'label',
        null,
        h(
          'div',
          { className: 'page-sub', style: { marginBottom: '6px' } },
          'Restore from JSON file:'
        ),
        fileInput
      ),
      statusEl
    ),
  });
}

/**
 * Create the persistent application shell (top bar, daily pick strip, main outlet).
 * @returns {{ root: HTMLElement, main: HTMLElement, updateRoute: (route: string) => void }}
 */
export function createAppShell() {
  const navLinks = new Map();
  const metricPill = h('span', { className: 'app-metric-pill', title: 'Current streak and XP' });

  const renderMetrics = () => {
    const { streak, xp } = getDerivedSummary();
    metricPill.replaceChildren(
      createIcon('fire-flame', { size: 14 }),
      h('span', { className: 'metric-accent' }, `${streak.current}d`),
      h('span', null, `Lv ${xp.level} · ${xp.xp} XP`)
    );
  };

  const themeBtn = createButton({
    icon: document.documentElement.dataset.theme === 'light' ? 'half-moon' : 'sun-light',
    variant: 'icon',
    size: 'sm',
    ariaLabel: 'Toggle color theme',
    title: 'Toggle color theme',
    onClick: () => {
      const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
      applyTheme(next, true);
      themeBtn.replaceChildren(
        createIcon(next === 'light' ? 'half-moon' : 'sun-light', { size: 16 })
      );
    },
  });

  const nav = h('nav', { className: 'app-nav', 'aria-label': 'Primary navigation' });
  for (const item of NAV_ITEMS) {
    const a = h('a', { href: item.href, className: 'app-nav-link' }, item.label);
    navLinks.set(item.route, a);
    nav.appendChild(a);
  }

  const topbar = h(
    'header',
    { className: 'app-topbar' },
    h(
      'div',
      { className: 'app-topbar-inner' },
      h(
        'a',
        { href: '#/', className: 'app-brand', 'aria-label': 'AlgoNova Home' },
        createIcon('cube', { size: 18 }),
        'AlgoNova'
      ),
      nav,
      h(
        'div',
        { className: 'app-topbar-actions' },
        metricPill,
        createButton({
          icon: 'notes',
          variant: 'icon',
          size: 'sm',
          ariaLabel: 'Open Notes drawer',
          title: 'Notes & Bookmarks',
          onClick: openNotesDrawer,
        }),
        createButton({
          icon: 'download',
          variant: 'icon',
          size: 'sm',
          ariaLabel: 'Backup & Restore',
          title: 'Export / Import Backup',
          onClick: openBackupDialog,
        }),
        themeBtn,
        h(
          'a',
          { href: '#/', className: 'ui-btn ui-btn-sm' },
          createIcon('home', { size: 14 }),
          'Home'
        )
      )
    )
  );

  // Daily Problem Pick strip (direct link to a specific problem URL, never the generic problemset)
  const dailyTitleEl = h('strong', null, 'Daily Problem Pick');
  const dailyCtaEl = h(
    'a',
    {
      href: '#/tracker',
      className: 'ui-btn ui-btn-secondary ui-btn-sm',
      id: 'dailyPickLink',
    },
    'Open in Tracker',
    createIcon('arrow-right', { size: 13 })
  );

  const dailyStrip = h(
    'div',
    { className: 'daily-strip', id: 'dailyStrip' },
    h(
      'div',
      { className: 'daily-strip-inner' },
      h(
        'div',
        { className: 'daily-strip-meta' },
        h('span', { className: 'daily-tag' }, 'DAILY PICK'),
        dailyTitleEl,
        h(
          'span',
          null,
          new Date().toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
          })
        )
      ),
      dailyCtaEl
    )
  );

  loadProblems()
    .then(({ PROBLEMS }) => {
      const lcProblems = PROBLEMS.filter(
        (p) => typeof p.lc === 'string' && p.lc.includes('/problems/')
      );
      if (lcProblems.length === 0) return;
      const dayIndex = Math.floor(Date.now() / 86400000);
      const pick = lcProblems[dayIndex % lcProblems.length];
      dailyTitleEl.textContent = `${pick.name} (${pick.difficulty})`;
      dailyCtaEl.setAttribute('href', pick.lc);
      dailyCtaEl.setAttribute('target', '_blank');
      dailyCtaEl.setAttribute('rel', 'noopener noreferrer');
      dailyCtaEl.replaceChildren('Solve Daily Pick', createIcon('open-new-window', { size: 13 }));
    })
    .catch(() => {});

  const main = h('main', { className: 'app-main', id: 'appMain', tabindex: '-1' });
  const root = h('div', { className: 'app-root' }, topbar, dailyStrip, main);

  renderMetrics();
  subscribeAppState(renderMetrics);

  return {
    root,
    main,
    updateRoute(route) {
      for (const [key, a] of navLinks.entries()) {
        if (key === route) a.setAttribute('aria-current', 'page');
        else a.removeAttribute('aria-current');
      }
      const inLabWorkspace =
        route === 'lab-mock' || (route === 'labs' && window.location.hash.split('/').length >= 4);
      topbar.hidden = inLabWorkspace;
      dailyStrip.hidden = route === 'landing' || route === 'labs' || route === 'lab-mock';
    },
  };
}
