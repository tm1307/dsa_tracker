import { createButton, createTabs, h, openDialog, openDrawer } from './components.js';
import { createIcon } from './icons.js';

/**
 * Static design-system mock of the Labs split-pane workspace (P2 review artifact).
 * @param {HTMLElement} container
 * @param {{ theme?: 'dark' | 'light', onToggleTheme?: () => void }} [opts]
 */
export function renderLabMock(container, opts = {}) {
  let activeLeftTab = 'chapter';
  let activeDrawerTab = 'console';
  let drawerOpen = true;
  let leftCollapsed = false;
  let mobileView = 'chapter';

  container.replaceChildren();
  const root = h('div', { className: 'an-shell' });

  // 1. Thin top strip
  const topStrip = h(
    'header',
    { className: 'lab-top-strip' },
    h(
      'div',
      { className: 'lab-top-left' },
      h('a', { href: '#/', className: 'lab-brand' }, createIcon('cube', { size: 16 }), 'AlgoNova'),
      h('span', { className: 'lab-program-info' }, 'Interactive Practice Workspace')
    ),
    h('a', { href: '#/', className: 'ui-btn ui-btn-sm' }, createIcon('home', { size: 14 }), 'Home')
  );

  const splitEl = h('div', { className: 'lab-split', 'data-mobile-view': mobileView });

  // 2. Breadcrumb & toolbar bar
  const difficultySelect = h(
    'select',
    { className: 'lab-select', 'aria-label': 'Hint difficulty' },
    h('option', { value: 'easy' }, 'Easy'),
    h('option', { value: 'normal', selected: true }, 'Normal'),
    h('option', { value: 'hard' }, 'Hard')
  );

  const collapseBtn = createButton({
    icon: 'sidebar-collapse',
    variant: 'icon',
    ariaLabel: 'Toggle chapter panel',
    title: 'Toggle chapter panel',
    onClick: () => {
      leftCollapsed = !leftCollapsed;
      splitEl.classList.toggle('left-collapsed', leftCollapsed);
    },
  });

  const themeBtn = createButton({
    icon: opts.theme === 'light' ? 'half-moon' : 'sun-light',
    variant: 'icon',
    ariaLabel: 'Toggle color theme',
    title: 'Toggle color theme',
    onClick: () => {
      if (typeof opts.onToggleTheme === 'function') opts.onToggleTheme();
    },
  });

  const notesBtn = createButton({
    icon: 'notes',
    variant: 'icon',
    ariaLabel: 'Open Notes drawer',
    title: 'Notes',
    onClick: () => {
      openDrawer({
        title: 'Notes',
        body: h(
          'p',
          { className: 'lab-outcomes' },
          'Quick lab notes and bookmarks live here across every route.'
        ),
      });
    },
  });

  const helpBtn = createButton({
    icon: 'help-circle',
    variant: 'icon',
    ariaLabel: 'Lab help',
    title: 'Help',
    onClick: () => {
      openDialog({
        title: 'Workspace shortcuts',
        body: h(
          'p',
          { className: 'lab-outcomes' },
          'Use Tab and Arrow keys to move between tabs, tasks, and the editor.'
        ),
      });
    },
  });

  const breadcrumbBar = h(
    'div',
    { className: 'lab-breadcrumb-bar' },
    h(
      'div',
      { className: 'lab-bc-left' },
      createButton({
        icon: 'arrow-left',
        variant: 'icon',
        ariaLabel: 'Back to labs index',
        title: 'Back to labs index',
      }),
      collapseBtn,
      h('span', { className: 'lab-mode-badge' }, 'Browser Lab'),
      h(
        'nav',
        { className: 'lab-bc-trail', 'aria-label': 'Breadcrumb' },
        'Labs / Web Fundamentals / Semantic HTML / ',
        h('strong', null, 'Chapter 1')
      ),
      createButton({
        icon: 'nav-arrow-left',
        variant: 'icon',
        ariaLabel: 'Previous chapter',
        title: 'Previous chapter',
      }),
      createButton({
        icon: 'nav-arrow-right',
        variant: 'icon',
        ariaLabel: 'Next chapter',
        title: 'Next chapter',
      })
    ),
    h(
      'div',
      { className: 'lab-bc-right' },
      difficultySelect,
      h('span', { className: 'lab-level-meta' }, 'Level 1 · 120 XP'),
      helpBtn,
      createButton({
        icon: 'light-bulb',
        variant: 'icon',
        ariaLabel: 'Hint assistant',
        title: 'Hint assistant',
      }),
      createButton({
        icon: 'refresh',
        variant: 'icon',
        ariaLabel: 'Reset starter code',
        title: 'Reset starter code',
      }),
      notesBtn,
      createButton({
        icon: 'text-size',
        variant: 'icon',
        ariaLabel: 'Font size',
        title: 'Font size',
      }),
      createButton({
        icon: 'settings',
        variant: 'icon',
        ariaLabel: 'Editor settings',
        title: 'Editor settings',
      }),
      themeBtn
    )
  );

  // 3. Left pane content (Chapter insights / Your tasks)
  const chapterPanel = h(
    'article',
    { className: 'lab-prose', role: 'tabpanel', 'aria-labelledby': 'tab-chapter' },
    h(
      'div',
      { className: 'lab-listen-panel' },
      h(
        'span',
        { style: { display: 'inline-flex', alignItems: 'center', gap: '8px', fontWeight: '600' } },
        createIcon('sound-high', { size: 16 }),
        'Listen to this lab'
      ),
      createButton({ label: 'Play audio', icon: 'play', size: 'sm', variant: 'secondary' })
    ),
    h('h1', null, 'Semantic Landmarks & Accessible Forms'),
    h(
      'p',
      { className: 'lab-outcomes' },
      'Outcomes: landmark regions, label association, keyboard focus'
    ),
    h('h2', null, 'Why you need this'),
    h(
      'p',
      null,
      'Screen reader users navigate long pages by jumping between landmarks like ',
      h('code', null, '<main>'),
      ', ',
      h('code', null, '<nav>'),
      ', and ',
      h('code', null, '<header>'),
      ' rather than reading every element top to bottom.'
    ),
    h('h2', null, 'What you will learn'),
    h(
      'ul',
      null,
      h(
        'li',
        null,
        'Replace generic ',
        h('code', null, '<div>'),
        ' wrappers with semantic landmarks.'
      ),
      h(
        'li',
        null,
        'Bind every input to a visible ',
        h('code', null, '<label>'),
        ' via matching IDs.'
      )
    )
  );

  const tasksPanel = h(
    'div',
    { className: 'ui-panel', role: 'tabpanel', 'aria-labelledby': 'tab-tasks', hidden: true },
    h('h2', { style: { margin: '0 0 8px', fontSize: '18px' } }, 'Lab Tasks (0/2 passed)'),
    h(
      'div',
      { className: 'lab-task-list' },
      h(
        'div',
        { className: 'lab-task-item' },
        h(
          'div',
          { className: 'lab-task-head' },
          h('strong', null, '1. Wrap primary content in <main>'),
          h(
            'span',
            { className: 'lab-status-pill in-progress' },
            createIcon('circle', { size: 14 }),
            'In progress'
          )
        ),
        h(
          'p',
          { className: 'lab-outcomes', style: { margin: '0' } },
          'Ensure exactly one <main> landmark wraps the article.'
        ),
        h(
          'div',
          { className: 'lab-task-actions' },
          h('button', { type: 'button', className: 'lab-hint-link' }, 'What do I do next?'),
          createButton({
            label: 'Check this task',
            icon: 'check-circle',
            variant: 'secondary',
            size: 'sm',
          })
        )
      ),
      h(
        'div',
        { className: 'lab-task-item' },
        h(
          'div',
          { className: 'lab-task-head' },
          h('strong', null, '2. Associate email label'),
          h(
            'span',
            { className: 'lab-status-pill passed' },
            createIcon('check-circle', { size: 14 }),
            'Passed'
          )
        ),
        h(
          'p',
          { className: 'lab-outcomes', style: { margin: '0' } },
          'Connect <label for="email"> to <input id="email">.'
        ),
        h(
          'div',
          { className: 'lab-task-actions' },
          h('button', { type: 'button', className: 'lab-hint-link' }, 'What do I do next?'),
          createButton({
            label: 'Check this task',
            icon: 'check-circle',
            variant: 'secondary',
            size: 'sm',
          })
        )
      )
    )
  );

  const leftTabs = createTabs({
    ariaLabel: 'Lab sections',
    activeId: activeLeftTab,
    tabs: [
      { id: 'chapter', label: 'Chapter insights', icon: 'book' },
      { id: 'tasks', label: 'Your tasks', icon: 'check-circle' },
    ],
    onChange: (id) => {
      activeLeftTab = id;
      chapterPanel.hidden = id !== 'chapter';
      tasksPanel.hidden = id !== 'tasks';
    },
  });

  const leftPane = h('section', { className: 'lab-left-pane' }, leftTabs, chapterPanel, tasksPanel);

  // 4. Right pane (Editor + collapsible bottom drawer)
  const drawerBody = h(
    'div',
    { className: 'lab-drawer-body' },
    'Console ready. Click "Check all tasks" to run sandboxed checks.'
  );
  const toggleDrawerBtn = createButton({
    label: 'Hide',
    size: 'sm',
    variant: 'secondary',
    onClick: () => {
      drawerOpen = !drawerOpen;
      drawerBody.hidden = !drawerOpen;
      toggleDrawerBtn.textContent = drawerOpen ? 'Hide' : 'Show';
    },
  });

  const drawerTabs = createTabs({
    ariaLabel: 'Output drawer tabs',
    activeId: activeDrawerTab,
    tabs: [
      { id: 'console', label: 'Console', icon: 'terminal' },
      { id: 'preview', label: 'Preview', icon: 'eye' },
    ],
    onChange: (id) => {
      activeDrawerTab = id;
      drawerBody.textContent =
        id === 'preview'
          ? 'Sandboxed iframe preview renders here.'
          : 'Console ready. Click "Check all tasks" to run sandboxed checks.';
    },
  });

  const rightPane = h(
    'section',
    { className: 'lab-right-pane' },
    h(
      'div',
      { className: 'lab-editor-bar' },
      h(
        'div',
        { className: 'lab-file-tab' },
        createIcon('code', { size: 14 }),
        'index.html',
        h('span', { className: 'lab-unsaved-dot', title: 'Unsaved changes' })
      ),
      createButton({ label: 'Check all tasks', icon: 'play', variant: 'primary' })
    ),
    h('div', { className: 'lab-autosave-note' }, 'Autosaved locally in your browser'),
    h(
      'pre',
      { className: 'lab-editor-surface', tabindex: '0', 'aria-label': 'Code editor mock' },
      '<main>\n  <h1>Newsletter</h1>\n  <label for="email">Email</label>\n  <input id="email" type="email" />\n</main>'
    ),
    h(
      'div',
      { className: 'lab-drawer' },
      h(
        'div',
        { className: 'lab-drawer-head' },
        drawerTabs,
        h(
          'div',
          { style: { display: 'flex', alignItems: 'center', gap: '10px' } },
          h('span', { className: 'lab-timer' }, '04:12'),
          toggleDrawerBtn
        )
      ),
      drawerBody
    )
  );

  // Mobile switcher (<=900px)
  const mobileSwitcher = h(
    'div',
    { className: 'lab-mobile-switcher' },
    createTabs({
      ariaLabel: 'Mobile workspace view',
      activeId: mobileView,
      tabs: [
        { id: 'chapter', label: 'Chapter' },
        { id: 'tasks', label: 'Tasks' },
        { id: 'editor', label: 'Editor' },
      ],
      onChange: (id) => {
        mobileView = id;
        splitEl.setAttribute('data-mobile-view', id);
        if (id === 'chapter' || id === 'tasks') {
          chapterPanel.hidden = id !== 'chapter';
          tasksPanel.hidden = id !== 'tasks';
        }
      },
    })
  );

  const divider = h('div', {
    className: 'lab-divider',
    role: 'separator',
    'aria-orientation': 'vertical',
    tabindex: '0',
    'aria-label': 'Resize chapter and editor panels',
  });

  splitEl.append(leftPane, divider, rightPane);
  root.append(topStrip, breadcrumbBar, mobileSwitcher, splitEl);
  container.appendChild(root);
}
