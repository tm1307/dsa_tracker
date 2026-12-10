import { getDerivedSummary, loadCp, subscribeAppState, toggleActivity } from '../../data/index.js';
import { createButton, createIcon, createPlatformLink, h } from '../../ui/index.js';

let _unsub = null;

export async function mount(container) {
  unmount();
  container.replaceChildren(
    h('div', { className: 'page-wrap' }, h('p', { className: 'page-sub' }, 'Loading CP Tracker...'))
  );

  const { CP_PROBLEMS, CP_BAND_LABELS, CP_ROADMAPS } = await loadCp();
  const bands = Object.keys(CP_PROBLEMS);
  let activeBand = bands[0] || '800';
  const openRoadmaps = new Set();

  const render = () => {
    const { cpSolvedSet } = getDerivedSummary();
    const allProbs = bands.flatMap((b) => CP_PROBLEMS[b] || []);
    const totalDone = allProbs.filter((p) => cpSolvedSet.has(p.id)).length;
    const pct = allProbs.length > 0 ? Math.round((totalDone / allProbs.length) * 100) : 0;
    const bandList = CP_PROBLEMS[activeBand] || [];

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
            h('h1', { className: 'page-title' }, 'CP Tracker'),
            h('p', { className: 'page-sub' }, 'Codeforces grind from Newbie to Candidate Master.')
          ),
          h(
            'div',
            { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } },
            h(
              'a',
              {
                href: 'https://www.tle-eliminators.com/cp-sheet',
                target: '_blank',
                rel: 'noopener noreferrer',
                className: 'ui-btn ui-btn-secondary ui-btn-sm',
              },
              'TLE-31',
              createIcon('open-new-window', { size: 13 })
            ),
            h(
              'a',
              {
                href: 'https://c2-ladders-juol.onrender.com',
                target: '_blank',
                rel: 'noopener noreferrer',
                className: 'ui-btn ui-btn-secondary ui-btn-sm',
              },
              'C2 Ladders',
              createIcon('open-new-window', { size: 13 })
            )
          )
        ),
        h(
          'div',
          { className: 'ui-panel', style: { marginBottom: '20px' } },
          h(
            'div',
            { style: { display: 'flex', justifyContent: 'space-between', marginBottom: '8px' } },
            h('strong', null, 'Overall CP Progress'),
            h(
              'span',
              { style: { fontFamily: 'var(--font-mono)' } },
              `${totalDone}/${allProbs.length} (${pct}%)`
            )
          ),
          h(
            'div',
            { className: 'progress-track' },
            h('div', { className: 'progress-fill', style: { width: `${pct}%` } })
          )
        ),
        h(
          'div',
          { className: 'cpr-list' },
          ...CP_ROADMAPS.map((rm, idx) => {
            const expanded = openRoadmaps.has(idx);
            return h(
              'section',
              { className: 'cpr-row' },
              h(
                'button',
                {
                  type: 'button',
                  className: 'cpr-row-head',
                  'aria-expanded': expanded ? 'true' : 'false',
                  onClick: () => {
                    if (expanded) openRoadmaps.delete(idx);
                    else openRoadmaps.add(idx);
                    render();
                  },
                },
                h(
                  'div',
                  null,
                  h('div', { className: 'cpr-title' }, rm.title),
                  h('div', { className: 'cpr-desc' }, rm.desc)
                ),
                createIcon(expanded ? 'nav-arrow-down' : 'nav-arrow-right', { size: 16 })
              ),
              expanded
                ? h(
                    'div',
                    { className: 'cpr-body' },
                    h(
                      'div',
                      { className: 'cpr-bands' },
                      ...rm.topics.map((t) =>
                        h(
                          'div',
                          { className: 'cpr-band' },
                          h('div', { className: 'cpr-band-label' }, t.band),
                          h(
                            'ul',
                            { className: 'cpr-items' },
                            ...t.items.map((item) => h('li', null, item))
                          )
                        )
                      )
                    )
                  )
                : null
            );
          })
        ),
        h(
          'div',
          { className: 'chip-row' },
          ...bands.map((b) =>
            h(
              'button',
              {
                type: 'button',
                className: `ui-chip ${b === activeBand ? 'active' : ''}`,
                onClick: () => {
                  activeBand = b;
                  render();
                },
              },
              `${b} (${CP_BAND_LABELS[b] || ''})`
            )
          )
        ),
        h(
          'div',
          { className: 'section-card' },
          ...bandList.map((p) => {
            const isSolved = cpSolvedSet.has(p.id);
            const checkBtn = createButton({
              icon: isSolved ? 'check-circle' : 'circle',
              variant: 'icon',
              size: 'sm',
              ariaLabel: `Mark ${p.t} solved`,
              onClick: () => toggleActivity('cp_solve', 'cp_unsolve', p.id, isSolved),
            });
            if (isSolved) checkBtn.style.color = 'var(--success)';
            return h(
              'div',
              { className: `prob-row ${isSolved ? 'solved' : ''}` },
              h('div', { className: 'prob-main' }, checkBtn, h('span', null, p.t)),
              h('div', { className: 'prob-actions' }, createPlatformLink('cf', p.l, p.t))
            );
          })
        )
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
