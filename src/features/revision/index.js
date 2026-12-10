import { deriveRevisionQueue } from '../../core/index.js';
import {
  getAppState,
  getDerivedSummary,
  loadPatternDryRuns,
  loadPatterns,
  loadProblems,
  recordActivity,
  saveNotesDrawerData,
  subscribeAppState,
} from '../../data/index.js';
import { createButton, createIcon, h, openDialog } from '../../ui/index.js';

let _unsub = null;

function openPatternDetail(topic, pattern, problemsById) {
  const dryRunHost = h('div', { id: 'pdAnimatorHost' });
  const body = h(
    'div',
    { style: { display: 'flex', flexDirection: 'column', gap: '14px' } },
    h('p', { className: 'page-sub' }, `${topic} · ${pattern.difficulty} — ${pattern.desc}`),
    h(
      'pre',
      {
        style: {
          margin: 0,
          padding: '12px',
          borderRadius: '8px',
          border: '1px solid var(--border)',
          background: 'var(--bg)',
          fontFamily: 'var(--font-mono)',
          fontSize: '12.5px',
          overflowX: 'auto',
          whiteSpace: 'pre-wrap',
        },
      },
      pattern.template
    ),
    dryRunHost,
    h(
      'div',
      null,
      h('strong', { style: { display: 'block', marginBottom: '8px' } }, 'Related Problems'),
      h(
        'div',
        { style: { display: 'flex', flexDirection: 'column', gap: '6px' } },
        ...pattern.problems
          .map((id) => problemsById.get(id))
          .filter(Boolean)
          .map((p) =>
            h(
              'div',
              {
                style: {
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '8px 10px',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                },
              },
              h('span', null, p.name),
              h('span', { className: `diff-pill ${p.difficulty.toLowerCase()}` }, p.difficulty)
            )
          )
      )
    )
  );

  openDialog({ title: pattern.name, body });

  loadPatternDryRuns()
    .then(() => {
      if (typeof window.mountPatternDryRun === 'function') {
        window.mountPatternDryRun(dryRunHost, `${topic}::${pattern.name}`);
      }
    })
    .catch(() => {
      // Dry-run visualizer optional if offline/missing
    });
}

export async function mount(container) {
  unmount();
  container.replaceChildren(
    h(
      'div',
      { className: 'page-wrap' },
      h('p', { className: 'page-sub' }, 'Loading patterns & revision queue...')
    )
  );

  const [{ PATTERNS }, { PROBLEMS }] = await Promise.all([loadPatterns(), loadProblems()]);
  const problemsById = new Map(PROBLEMS.map((p) => [p.id, p]));
  const topics = ['All', ...Object.keys(PATTERNS)];
  let selectedTopic = 'All';

  const render = () => {
    const state = getAppState();
    const { solvedSet } = getDerivedSummary();
    const queue = deriveRevisionQueue(state.activityLog, state.problemTags);
    const bookmarks = new Set(state.notesDrawer.patternBookmarks || []);

    const list =
      selectedTopic === 'All'
        ? Object.entries(PATTERNS).flatMap(([topic, pats]) => pats.map((p) => ({ ...p, topic })))
        : (PATTERNS[selectedTopic] || []).map((p) => ({ ...p, topic: selectedTopic }));

    const queuePanel = h(
      'section',
      { className: 'ui-panel', style: { marginBottom: '24px' } },
      h(
        'div',
        { className: 'page-header', style: { marginBottom: '12px' } },
        h(
          'div',
          null,
          h(
            'h2',
            { style: { margin: 0, fontSize: '18px' } },
            `Spaced Revision Queue (${queue.length})`
          ),
          h(
            'p',
            { className: 'page-sub' },
            'Derived from tagged problems (Revisit, Tricky, Key Concept, Important) and review timestamps.'
          )
        )
      ),
      queue.length === 0
        ? h(
            'p',
            { className: 'page-sub' },
            'Tag any problem in the Tracker to schedule spaced reviews.'
          )
        : h(
            'div',
            { style: { display: 'flex', flexDirection: 'column', gap: '8px' } },
            ...queue.slice(0, 12).map((item) => {
              const prob = problemsById.get(Number(item.refId));
              const name = prob ? prob.name : `Problem #${item.refId}`;
              return h(
                'div',
                {
                  style: {
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                    flexWrap: 'wrap',
                    padding: '10px 12px',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                    background: 'var(--bg)',
                  },
                },
                h(
                  'div',
                  null,
                  h('strong', null, name),
                  h(
                    'div',
                    { className: 'page-sub' },
                    `${item.tags.join(', ')} · interval ${item.intervalDays}d · ${
                      item.due ? 'Due now' : 'Scheduled'
                    }${solvedSet.has(item.refId) ? ' · Solved' : ''}`
                  )
                ),
                createButton({
                  label: 'Mark Reviewed',
                  icon: 'check',
                  size: 'sm',
                  variant: item.due ? 'primary' : 'secondary',
                  onClick: () => recordActivity('review', item.refId),
                })
              );
            })
          )
    );

    const chips = h(
      'div',
      { className: 'chip-row' },
      ...topics.map((t) =>
        h(
          'button',
          {
            type: 'button',
            className: `ui-chip ${selectedTopic === t ? 'active' : ''}`,
            'aria-pressed': selectedTopic === t ? 'true' : 'false',
            onClick: () => {
              selectedTopic = t;
              render();
            },
          },
          t
        )
      )
    );

    const cardsGrid = h(
      'div',
      { className: 'grid-2' },
      ...list.map((pat, idx) => {
        const bmKey = `${pat.topic}: ${pat.name}`;
        const isBm = bookmarks.has(bmKey);
        return h(
          'article',
          {
            className: 'ui-panel',
            style: { display: 'flex', flexDirection: 'column', gap: '10px' },
          },
          h(
            'div',
            { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } },
            h(
              'span',
              {
                style: { fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--muted)' },
              },
              String(idx + 1).padStart(2, '0')
            ),
            createButton({
              icon: 'bookmark',
              variant: 'icon',
              size: 'sm',
              ariaLabel: `Bookmark ${pat.name}`,
              onClick: async () => {
                const next = new Set(getAppState().notesDrawer.patternBookmarks || []);
                if (next.has(bmKey)) next.delete(bmKey);
                else next.add(bmKey);
                await saveNotesDrawerData('patternBookmarks', [...next]);
              },
            })
          ),
          h('h3', { style: { margin: 0, fontSize: '17px' } }, pat.name),
          h('p', { className: 'page-sub', style: { flex: 1 } }, pat.desc),
          h(
            'div',
            {
              style: {
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '8px',
              },
            },
            h(
              'div',
              { style: { display: 'flex', gap: '6px', alignItems: 'center' } },
              h('span', { className: `diff-pill ${pat.difficulty.toLowerCase()}` }, pat.difficulty),
              h('span', { className: 'page-sub' }, pat.topic),
              isBm ? createIcon('bookmark', { size: 13 }) : null
            ),
            createButton({
              label: 'Inspect & Dry Run',
              icon: 'play',
              size: 'sm',
              variant: 'secondary',
              onClick: () => openPatternDetail(pat.topic, pat, problemsById),
            })
          )
        );
      })
    );

    container.replaceChildren(
      h(
        'div',
        { className: 'page-wrap' },
        h(
          'div',
          { className: 'page-header' },
          h(
            'div',
            null,
            h('h1', { className: 'page-title' }, 'Concept Revision & Patterns'),
            h(
              'p',
              { className: 'page-sub' },
              'Templates, interactive dry-runs, and your spaced-repetition queue.'
            )
          )
        ),
        queuePanel,
        chips,
        cardsGrid
      )
    );
  };

  render();
  _unsub = subscribeAppState(render);
}

export function unmount() {
  if (_unsub) {
    _unsub();
    _unsub = null;
  }
}
