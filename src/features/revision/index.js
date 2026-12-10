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
import { createButton, createIcon, h } from '../../ui/index.js';

let _unsub = null;
let _studioObserver = null;

const ICO_TO_ICONOIR = {
  'ico-play': 'play',
  'ico-pause': 'pause',
  'ico-refresh': 'refresh',
  'ico-skip-prev': 'nav-arrow-left',
  'ico-skip-next': 'nav-arrow-right',
  'ico-arrow-left': 'arrow-left',
  'ico-arrow-right': 'arrow-right',
  'ico-arrow-separate-vertical': 'repeat',
};

function replaceStudioIcons(root) {
  if (!root) return;
  const nodes = root.querySelectorAll('i.ico');
  for (const el of nodes) {
    let mapped = 'circle';
    for (const cls of el.classList) {
      if (ICO_TO_ICONOIR[cls]) {
        mapped = ICO_TO_ICONOIR[cls];
        break;
      }
    }
    el.replaceWith(createIcon(mapped, { size: 14 }));
  }
}

function stopStudioPlaybackAndObserver() {
  if (_studioObserver) {
    _studioObserver.disconnect();
    _studioObserver = null;
  }
  if (typeof window !== 'undefined' && typeof window.stopPatternPlayback === 'function') {
    window.stopPatternPlayback();
  }
}

export async function mount(container) {
  unmount();
  container.replaceChildren(
    h(
      'div',
      { className: 'page-wrap' },
      h('p', { className: 'page-sub' }, 'Loading patterns, animations & revision queue...')
    )
  );

  const [{ PATTERNS }, { PROBLEMS }] = await Promise.all([loadPatterns(), loadProblems()]);
  if (typeof window !== 'undefined') {
    window.PATTERNS = PATTERNS;
  }
  const problemsById = new Map(PROBLEMS.map((p) => [p.id, p]));
  const topics = ['All', ...Object.keys(PATTERNS)];
  let selectedTopic = 'All';
  let activePattern = null;
  let dryRunsLoaded = false;

  const dryRunsPromise = loadPatternDryRuns()
    .then(() => {
      dryRunsLoaded = true;
      if (!activePattern && _unsub) render();
    })
    .catch(() => {
      dryRunsLoaded = false;
    });

  const renderDetailView = async (topic, pattern) => {
    stopStudioPlaybackAndObserver();
    container.replaceChildren(
      h(
        'div',
        { className: 'page-wrap' },
        createButton({
          label: 'Back to Patterns',
          icon: 'arrow-left',
          variant: 'secondary',
          size: 'sm',
          onClick: () => {
            stopStudioPlaybackAndObserver();
            activePattern = null;
            render();
          },
        }),
        h(
          'div',
          { style: { marginTop: '16px', marginBottom: '18px' } },
          h('h1', { className: 'page-title' }, pattern.name),
          h('p', { className: 'page-sub' }, pattern.desc)
        ),
        h('div', { id: 'pdMetaHost', className: 'pd-meta-pills', style: { marginBottom: '16px' } }),
        h(
          'div',
          { id: 'pdStudioHost' },
          h(
            'div',
            { className: 'ui-panel', style: { marginBottom: '20px' } },
            h('p', { className: 'page-sub' }, 'Loading interactive dry-run animation...')
          )
        ),
        h(
          'details',
          { className: 'ui-panel', style: { marginBottom: '20px' } },
          h(
            'summary',
            { style: { cursor: 'pointer', fontWeight: '600' } },
            'Pattern Code Template'
          ),
          h(
            'pre',
            {
              style: {
                margin: '12px 0 0',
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
          )
        ),
        h(
          'section',
          { className: 'ui-panel' },
          h(
            'h2',
            { style: { margin: '0 0 12px', fontSize: '18px' } },
            `Related Problems (${pattern.problems.length})`
          ),
          h(
            'div',
            { style: { display: 'flex', flexDirection: 'column', gap: '8px' } },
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
                    h('strong', null, p.name),
                    h('div', { className: 'page-sub' }, `${p.section} · ${p.subsection}`)
                  ),
                  h(
                    'div',
                    { style: { display: 'flex', gap: '8px', alignItems: 'center' } },
                    h(
                      'span',
                      { className: `diff-pill ${p.difficulty.toLowerCase()}` },
                      p.difficulty
                    ),
                    p.lc
                      ? h(
                          'a',
                          {
                            href: p.lc,
                            target: '_blank',
                            rel: 'noopener noreferrer',
                            className: 'ui-btn ui-btn-secondary ui-btn-sm',
                          },
                          'Solve',
                          createIcon('open-new-window', { size: 12 })
                        )
                      : null
                  )
                )
              )
          )
        )
      )
    );

    await dryRunsPromise;
    if (!activePattern || activePattern.pattern.name !== pattern.name) return;

    const metaHost = document.getElementById('pdMetaHost');
    const studioHost = document.getElementById('pdStudioHost');
    if (!studioHost) return;

    const dryRun =
      typeof window.getPatternDryRun === 'function'
        ? window.getPatternDryRun(topic, pattern.name)
        : null;

    if (metaHost) {
      metaHost.replaceChildren(
        h('span', { className: 'pd-meta-pill' }, topic),
        h('span', { className: 'pd-meta-pill' }, pattern.difficulty),
        dryRun?.complexity?.time
          ? h('span', { className: 'pd-meta-pill' }, `Time: ${dryRun.complexity.time}`)
          : null,
        dryRun?.complexity?.space
          ? h('span', { className: 'pd-meta-pill' }, `Space: ${dryRun.complexity.space}`)
          : null
      );
    }

    if (typeof window.renderPatternStudio === 'function') {
      const studioHtml = window.renderPatternStudio(topic, pattern.name);
      const doc = new DOMParser().parseFromString(`<div>${studioHtml}</div>`, 'text/html');
      const wrapper = doc.body.firstElementChild;
      studioHost.replaceChildren();
      if (wrapper) {
        for (const node of [...wrapper.childNodes]) {
          studioHost.appendChild(document.importNode(node, true));
        }
      }
      if (typeof window.initPatternStudioStep === 'function') {
        window.initPatternStudioStep();
      }
      replaceStudioIcons(studioHost);
      _studioObserver = new MutationObserver(() => replaceStudioIcons(studioHost));
      _studioObserver.observe(studioHost, { childList: true, subtree: true });
    } else {
      studioHost.replaceChildren(
        h(
          'div',
          { className: 'ui-panel', style: { marginBottom: '20px' } },
          h('p', { className: 'page-sub' }, 'Dry-run script could not be initialized.')
        )
      );
    }
  };

  const render = () => {
    if (activePattern) {
      renderDetailView(activePattern.topic, activePattern.pattern);
      return;
    }
    stopStudioPlaybackAndObserver();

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
        const hasDryRun =
          dryRunsLoaded &&
          typeof window.getPatternDryRun === 'function' &&
          Boolean(window.getPatternDryRun(pat.topic, pat.name));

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
              'div',
              { style: { display: 'flex', alignItems: 'center', gap: '8px' } },
              h(
                'span',
                {
                  style: {
                    fontFamily: 'var(--font-mono)',
                    fontSize: '12px',
                    color: 'var(--muted)',
                  },
                },
                String(idx + 1).padStart(2, '0')
              ),
              hasDryRun ? h('span', { className: 'pd-meta-pill' }, 'Animated Dry-Run') : null
            ),
            createButton({
              icon: 'bookmark',
              variant: 'icon',
              size: 'sm',
              ariaLabel: `${isBm ? 'Remove bookmark for' : 'Bookmark'} ${pat.name}`,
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
                flexWrap: 'wrap',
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
              label: 'Animate & Dry Run',
              icon: 'play',
              size: 'sm',
              variant: 'primary',
              onClick: () => {
                activePattern = { topic: pat.topic, pattern: pat };
                renderDetailView(pat.topic, pat);
              },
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
              'Step-by-step animated dry-runs, flow diagrams, C++ templates, and spaced-repetition queue.'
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
  _unsub = subscribeAppState(() => {
    if (!activePattern) render();
  });
}

export function unmount() {
  stopStudioPlaybackAndObserver();
  if (_unsub) {
    _unsub();
    _unsub = null;
  }
}
