import { deriveHeatmap } from '../../core/index.js';
import { getAppState, getDerivedSummary, subscribeAppState } from '../../data/index.js';
import { h } from '../../ui/index.js';

let _unsub = null;

export function mount(container) {
  unmount();

  const render = () => {
    const state = getAppState();
    const { streak, xp, solvedSet, completedLabsSet } = getDerivedSummary();
    const heatmap = deriveHeatmap(state.activityLog, 91);

    const xpPct = Math.round((xp.currentLevelXp / xp.nextLevelXp) * 100);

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
            h('h1', { className: 'page-title' }, 'Streak & Activity'),
            h(
              'p',
              { className: 'page-sub' },
              'All counts, XP, levels, and heatmap cells are derived directly from your append-only activity log.'
            )
          )
        ),
        h(
          'div',
          { className: 'stats-row' },
          h(
            'div',
            { className: 'stat-tile' },
            h(
              'div',
              { className: 'stat-val', style: { color: 'var(--accent)' } },
              `${streak.current}d`
            ),
            h('div', { className: 'stat-lbl' }, 'Current Streak')
          ),
          h(
            'div',
            { className: 'stat-tile' },
            h('div', { className: 'stat-val' }, `${streak.longest}d`),
            h('div', { className: 'stat-lbl' }, 'Longest Streak')
          ),
          h(
            'div',
            { className: 'stat-tile' },
            h('div', { className: 'stat-val' }, String(streak.activeDays)),
            h('div', { className: 'stat-lbl' }, 'Active Days')
          ),
          h(
            'div',
            { className: 'stat-tile' },
            h('div', { className: 'stat-val' }, String(solvedSet.size)),
            h('div', { className: 'stat-lbl' }, 'DSA Solved')
          ),
          h(
            'div',
            { className: 'stat-tile' },
            h('div', { className: 'stat-val' }, String(completedLabsSet.size)),
            h('div', { className: 'stat-lbl' }, 'Labs Completed')
          ),
          h(
            'div',
            { className: 'stat-tile' },
            h('div', { className: 'stat-val' }, `Lv ${xp.level}`),
            h('div', { className: 'stat-lbl' }, `${xp.xp} Total XP`)
          )
        ),
        h(
          'section',
          { className: 'ui-panel', style: { marginBottom: '20px' } },
          h(
            'div',
            { style: { display: 'flex', justifyContent: 'space-between', marginBottom: '8px' } },
            h('strong', null, `Level ${xp.level} Progress`),
            h(
              'span',
              { style: { fontFamily: 'var(--font-mono)' } },
              `${xp.currentLevelXp}/${xp.nextLevelXp} XP`
            )
          ),
          h(
            'div',
            { className: 'progress-track' },
            h('div', { className: 'progress-fill', style: { width: `${xpPct}%` } })
          )
        ),
        h(
          'section',
          { className: 'ui-panel', style: { textAlign: 'center' } },
          h('h2', { style: { margin: '0 0 6px', fontSize: '16px' } }, 'Activity: Last 91 Days'),
          h(
            'p',
            { className: 'page-sub' },
            `${streak.activeDays} active days recorded in your local timezone.`
          ),
          h(
            'div',
            { className: 'heatmap-grid', role: 'img', 'aria-label': '91-day activity heatmap' },
            ...heatmap.map((cell) =>
              h('div', {
                className: 'heat-cell',
                'data-level': String(cell.level),
                title: `${cell.dateKey}: ${cell.count} event${cell.count === 1 ? '' : 's'}`,
              })
            )
          )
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
