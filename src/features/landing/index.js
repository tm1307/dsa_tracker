import { getDerivedSummary } from '../../data/index.js';
import { createIcon, h } from '../../ui/index.js';
import { createCompanyLogo } from '../companies/logos.js';

const SHOWCASE_COMPANIES = [
  'Google',
  'Amazon',
  'Microsoft',
  'Meta',
  'Apple',
  'Netflix',
  'Nvidia',
  'OpenAI',
  'Stripe',
  'Uber',
  'Airbnb',
  'Goldman Sachs',
  'Flipkart',
  'Razorpay',
];

export function mount(container) {
  const summary = getDerivedSummary();

  const stats = [
    { val: '690', lbl: 'Curated DSA Problems' },
    { val: '71', lbl: 'Company Problem Sets' },
    { val: '5', lbl: 'Core CS Subject Tracks' },
    {
      val: summary.xp.xp > 0 ? `Lv ${summary.xp.level}` : '100%',
      lbl:
        summary.xp.xp > 0
          ? `${summary.xp.xp} XP · ${summary.streak.current}d streak`
          : 'Local-first & Fast',
    },
  ];

  const cards = [
    {
      icon: 'code',
      tag: 'Hands-on',
      title: 'Interactive Labs',
      desc: 'Practice Web, Linux, AI, and HTTP simulation labs with split-pane notes, CodeMirror editor, and instant deterministic checkers.',
      cta: 'Open Labs',
      href: '#/labs',
    },
    {
      icon: 'list',
      tag: '690 Problems',
      title: 'DSA Problem Tracker',
      desc: 'Topic-by-topic sheet with C++ reference solutions, difficulty filters, personal notes, spaced-repetition tags, and IndexedDB persistence.',
      cta: 'Start Tracking',
      href: '#/tracker',
    },
    {
      icon: 'calendar',
      tag: 'Adaptive',
      title: 'Daily Study Planner',
      desc: 'Balances new DSA patterns, target company frequency, spaced revision, and core CS topics inside a focused daily sprint.',
      cta: 'Plan Today',
      href: '#/planner',
    },
    {
      icon: 'repeat',
      tag: 'Visual',
      title: 'Patterns, Subjects & CP',
      desc: 'Animated pattern dry-runs, OS/DBMS/CN/OOP/System Design roadmaps with whiteboards, and Codeforces rating ladders.',
      cta: 'Revise Now',
      href: '#/revision',
    },
  ];

  const steps = [
    {
      num: '01',
      title: 'Pick your target track',
      desc: 'Filter by topic, difficulty, or jump straight into a company sheet like Google, Amazon, or Stripe.',
    },
    {
      num: '02',
      title: 'Solve, code & annotate',
      desc: 'Track solved problems, run hands-on browser labs, and save personal takeaways safely on your device.',
    },
    {
      num: '03',
      title: 'Lock it in with revision',
      desc: 'Keep your streak alive with spaced repetition queues, animated dry-runs, and adaptive daily priorities.',
    },
  ];

  const page = h(
    'div',
    { className: 'landing-wrap' },
    h(
      'section',
      { className: 'landing-hero-card' },
      h(
        'div',
        { className: 'landing-eyebrow' },
        createIcon('star', { size: 13 }),
        'Hands-on Coding & CS Practice Platform'
      ),
      h(
        'h1',
        null,
        'Structured DSA Practice, ',
        h('span', { className: 'landing-accent-text' }, 'Labs'),
        ', and Daily Study Planning'
      ),
      h(
        'p',
        { className: 'landing-lead' },
        'Master 690 curated DSA problems, practice hands-on Web, Linux, AI, and Backend labs in your browser, and keep every streak, note, and revision queue derived cleanly from your activity log.'
      ),
      h(
        'div',
        { className: 'landing-cta-row' },
        h(
          'a',
          { href: '#/tracker', className: 'ui-btn ui-btn-primary landing-cta-lg' },
          'Open DSA Tracker',
          createIcon('arrow-right', { size: 16 })
        ),
        h(
          'a',
          { href: '#/labs', className: 'ui-btn ui-btn-secondary landing-cta-lg' },
          createIcon('code', { size: 16 }),
          'Explore Labs'
        ),
        h(
          'a',
          { href: '#/companies', className: 'ui-btn ui-btn-secondary landing-cta-lg' },
          'Company Sets'
        )
      ),
      summary.xp.xp > 0
        ? h(
            'div',
            { className: 'landing-progress-pill' },
            createIcon('trophy', { size: 14 }),
            `Level ${summary.xp.level} · ${summary.xp.xp} XP · ${summary.solvedSet.size} solved · ${summary.streak.current}-day streak`
          )
        : null,
      h(
        'div',
        { className: 'landing-stats-strip', 'aria-label': 'Platform highlights' },
        ...stats.map((st) =>
          h(
            'div',
            { className: 'landing-stat-item' },
            h('div', { className: 'landing-stat-val' }, st.val),
            h('div', { className: 'landing-stat-lbl' }, st.lbl)
          )
        )
      )
    ),
    h(
      'section',
      { className: 'landing-companies-band', 'aria-label': 'Company problem sets showcase' },
      h(
        'div',
        { className: 'landing-section-head' },
        h('span', { className: 'landing-section-kicker' }, 'Prepare for top engineering teams'),
        h(
          'a',
          { href: '#/companies', className: 'landing-inline-link' },
          'Browse all 71 companies',
          createIcon('arrow-right', { size: 14 })
        )
      ),
      h(
        'div',
        { className: 'landing-logo-grid' },
        ...SHOWCASE_COMPANIES.map((name) =>
          h(
            'a',
            {
              href: '#/companies',
              className: 'landing-logo-chip',
              title: `${name} problem set`,
            },
            createCompanyLogo(name, { size: 'sm' }),
            h('span', { className: 'landing-logo-name' }, name)
          )
        )
      )
    ),
    h(
      'section',
      { className: 'landing-features', 'aria-label': 'Workspace highlights' },
      h(
        'div',
        { className: 'landing-section-title-block' },
        h('h2', { className: 'landing-h2' }, 'Built for focused, consistent practice'),
        h(
          'p',
          { className: 'page-sub' },
          'Four tightly connected workspaces that share one clean local activity log.'
        )
      ),
      h(
        'div',
        { className: 'grid-2' },
        ...cards.map((c) =>
          h(
            'a',
            {
              href: c.href,
              className: 'ui-panel landing-feature-card',
            },
            h(
              'div',
              { className: 'landing-feature-top' },
              h('div', { className: 'landing-feature-icon' }, createIcon(c.icon, { size: 18 })),
              h('span', { className: 'landing-feature-tag' }, c.tag)
            ),
            h('h3', { className: 'landing-feature-title' }, c.title),
            h('p', { className: 'page-sub landing-feature-desc' }, c.desc),
            h(
              'div',
              { className: 'landing-feature-cta' },
              c.cta,
              createIcon('arrow-right', { size: 14 })
            )
          )
        )
      )
    ),
    h(
      'section',
      { className: 'landing-workflow', 'aria-label': 'How it works' },
      h(
        'div',
        { className: 'grid-3' },
        ...steps.map((s) =>
          h(
            'div',
            { className: 'landing-step-card' },
            h('div', { className: 'landing-step-num' }, s.num),
            h('h3', { className: 'landing-step-title' }, s.title),
            h('p', { className: 'page-sub landing-step-desc' }, s.desc)
          )
        )
      )
    ),
    h(
      'section',
      { className: 'landing-bottom-cta' },
      h(
        'div',
        null,
        h('h2', { className: 'landing-bottom-title' }, 'Ready to start your next sprint?'),
        h(
          'p',
          { className: 'page-sub' },
          'No signup required. Your progress saves automatically in your browser.'
        )
      ),
      h(
        'a',
        { href: '#/tracker', className: 'ui-btn ui-btn-primary landing-cta-lg' },
        'Jump into Tracker',
        createIcon('arrow-right', { size: 16 })
      )
    )
  );

  container.replaceChildren(page);
}

export function unmount() {}
