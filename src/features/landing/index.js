import { getDerivedSummary } from '../../data/index.js';
import { createIcon, h } from '../../ui/index.js';

export function mount(container) {
  const summary = getDerivedSummary();

  const cards = [
    {
      icon: 'code',
      title: 'Interactive Labs',
      desc: 'Hands-on Web, Linux, AI, and HTTP simulation labs with split-pane chapter notes, CodeMirror editor, and deterministic checkers.',
      href: '#/labs',
    },
    {
      icon: 'list',
      title: '690 DSA Problems',
      desc: 'Topic-by-topic sheet with C++ reference solutions, difficulty filters, spaced-repetition tags, and IndexedDB persistence.',
      href: '#/tracker',
    },
    {
      icon: 'calendar',
      title: 'Adaptive Daily Planner',
      desc: 'Balances new DSA patterns, target company frequency, spaced revision, and core CS topics inside your daily sprint.',
      href: '#/planner',
    },
    {
      icon: 'repeat',
      title: 'Patterns, Subjects & CP',
      desc: 'Animated pattern dry-runs, OS/DBMS/CN/OOP/System Design roadmaps with whiteboards, and Codeforces rating ladders.',
      href: '#/revision',
    },
  ];

  const page = h(
    'div',
    { className: 'landing-wrap' },
    h(
      'section',
      { className: 'landing-hero-card' },
      h('h1', null, 'Structured DSA Practice, Labs, and Daily Study Planning'),
      h(
        'p',
        null,
        'Master 690 curated DSA problems, practice hands-on Web, Linux, AI, and Backend labs in your browser, and keep every streak, note, and revision queue derived cleanly from your activity log.'
      ),
      h(
        'div',
        { className: 'landing-cta-row' },
        h(
          'a',
          { href: '#/tracker', className: 'ui-btn ui-btn-primary' },
          'Open DSA Tracker',
          createIcon('arrow-right', { size: 16 })
        ),
        h(
          'a',
          { href: '#/labs', className: 'ui-btn ui-btn-secondary' },
          createIcon('code', { size: 16 }),
          'Explore Labs'
        )
      ),
      summary.xp.xp > 0
        ? h(
            'p',
            { className: 'page-sub', style: { marginTop: '18px', marginBottom: 0 } },
            `Level ${summary.xp.level} · ${summary.xp.xp} XP · ${summary.solvedSet.size} problems solved · ${summary.streak.current}-day streak`
          )
        : null
    ),
    h(
      'section',
      { className: 'grid-2', 'aria-label': 'Workspace highlights' },
      ...cards.map((c) =>
        h(
          'a',
          {
            href: c.href,
            className: 'ui-panel',
            style: { textDecoration: 'none', color: 'inherit', display: 'block' },
          },
          h(
            'div',
            {
              style: {
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                border: '1px solid var(--border-strong)',
                marginBottom: '12px',
              },
            },
            createIcon(c.icon, { size: 18 })
          ),
          h('h2', { style: { margin: '0 0 8px', fontSize: '18px' } }, c.title),
          h('p', { className: 'page-sub', style: { lineHeight: '1.6' } }, c.desc)
        )
      )
    )
  );

  container.replaceChildren(page);
}

export function unmount() {}
