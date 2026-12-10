import { deriveTrackerStats } from '../../core/index.js';
import {
  getAppState,
  getDerivedSummary,
  loadProblems,
  saveProblemNote,
  subscribeAppState,
  toggleActivity,
  toggleProblemTag,
} from '../../data/index.js';
import { createButton, createIcon, h, openDialog } from '../../ui/index.js';

const TAG_DEFS = [
  { key: 'revisit', icon: 'repeat', label: 'Revisit' },
  { key: 'tricky', icon: 'warning-triangle', label: 'Tricky' },
  { key: 'key', icon: 'key', label: 'Key Concept' },
  { key: 'important', icon: 'star', label: 'Important' },
];

let _unsub = null;

function openProblemModal(problem) {
  const body = h(
    'div',
    { style: { display: 'flex', flexDirection: 'column', gap: '12px' } },
    h(
      'div',
      { style: { display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' } },
      h('span', { className: `diff-pill ${problem.difficulty.toLowerCase()}` }, problem.difficulty),
      h('span', { className: 'page-sub' }, `${problem.section} · ${problem.subsection}`),
      problem.lc
        ? h(
            'a',
            {
              href: problem.lc,
              target: '_blank',
              rel: 'noopener noreferrer',
              className: 'ui-btn ui-btn-sm',
            },
            'LeetCode',
            createIcon('open-new-window', { size: 13 })
          )
        : null,
      problem.gfg
        ? h(
            'a',
            {
              href: problem.gfg,
              target: '_blank',
              rel: 'noopener noreferrer',
              className: 'ui-btn ui-btn-sm',
            },
            'GFG',
            createIcon('open-new-window', { size: 13 })
          )
        : null
    ),
    h(
      'pre',
      {
        style: {
          margin: 0,
          padding: '14px',
          borderRadius: '8px',
          border: '1px solid var(--border)',
          background: 'var(--bg)',
          fontFamily: 'var(--font-mono)',
          fontSize: '12.5px',
          overflowX: 'auto',
          whiteSpace: 'pre-wrap',
        },
      },
      problem.code || 'No reference snippet attached.'
    )
  );
  openDialog({ title: problem.name, body });
}

export async function mount(container) {
  unmount();
  container.replaceChildren(
    h(
      'div',
      { className: 'page-wrap' },
      h('p', { className: 'page-sub' }, 'Loading 690 DSA problems...')
    )
  );

  const { PROBLEMS } = await loadProblems();

  let search = '';
  let diffFilter = 'all';
  let tagFilter = null;
  let activeTopic = 'ALL';
  const collapsedSections = new Set();
  const openNotes = new Set();

  const sections = [...new Set(PROBLEMS.map((p) => p.section))];

  const render = () => {
    const state = getAppState();
    const { solvedSet } = getDerivedSummary();
    const stats = deriveTrackerStats(PROBLEMS, solvedSet);

    // Unique SVG circle circumference (no duplicate gradient IDs)
    const radius = 24;
    const circ = 2 * Math.PI * radius;
    const offset = circ - (stats.pct / 100) * circ;
    const svgNs = 'http://www.w3.org/2000/svg';
    const ringSvg = document.createElementNS(svgNs, 'svg');
    ringSvg.setAttribute('width', '58');
    ringSvg.setAttribute('height', '58');
    ringSvg.setAttribute('aria-hidden', 'true');
    const bgCircle = document.createElementNS(svgNs, 'circle');
    bgCircle.setAttribute('cx', '29');
    bgCircle.setAttribute('cy', '29');
    bgCircle.setAttribute('r', String(radius));
    bgCircle.setAttribute('fill', 'none');
    bgCircle.setAttribute('stroke', 'var(--border)');
    bgCircle.setAttribute('stroke-width', '5');
    const fgCircle = document.createElementNS(svgNs, 'circle');
    fgCircle.setAttribute('cx', '29');
    fgCircle.setAttribute('cy', '29');
    fgCircle.setAttribute('r', String(radius));
    fgCircle.setAttribute('fill', 'none');
    fgCircle.setAttribute('stroke', 'var(--accent)');
    fgCircle.setAttribute('stroke-width', '5');
    fgCircle.setAttribute('stroke-linecap', 'round');
    fgCircle.setAttribute('stroke-dasharray', circ.toFixed(1));
    fgCircle.setAttribute('stroke-dashoffset', offset.toFixed(1));
    fgCircle.setAttribute('transform', 'rotate(-90 29 29)');
    ringSvg.append(bgCircle, fgCircle);

    const statsRow = h(
      'div',
      { className: 'stats-row' },
      h(
        'div',
        { className: 'stat-tile' },
        h('div', { className: 'stat-val' }, String(stats.solved)),
        h('div', { className: 'stat-lbl' }, 'Solved')
      ),
      h(
        'div',
        { className: 'stat-tile' },
        h('div', { className: 'stat-val' }, String(stats.total)),
        h('div', { className: 'stat-lbl' }, 'Total')
      ),
      h(
        'div',
        { className: 'stat-tile' },
        h(
          'div',
          { className: 'stat-val', style: { color: 'var(--success)' } },
          `${stats.easy}/${stats.easyTotal}`
        ),
        h('div', { className: 'stat-lbl' }, 'Easy')
      ),
      h(
        'div',
        { className: 'stat-tile' },
        h(
          'div',
          { className: 'stat-val', style: { color: 'var(--accent)' } },
          `${stats.medium}/${stats.mediumTotal}`
        ),
        h('div', { className: 'stat-lbl' }, 'Medium')
      ),
      h(
        'div',
        { className: 'stat-tile' },
        h(
          'div',
          { className: 'stat-val', style: { color: 'var(--error)' } },
          `${stats.hard}/${stats.hardTotal}`
        ),
        h('div', { className: 'stat-lbl' }, 'Hard')
      ),
      h(
        'div',
        { className: 'stat-tile', style: { display: 'flex', alignItems: 'center', gap: '12px' } },
        ringSvg,
        h(
          'div',
          null,
          h('div', { className: 'stat-val' }, `${stats.pct}%`),
          h('div', { className: 'stat-lbl' }, 'Complete')
        )
      )
    );

    const searchInput = h('input', {
      type: 'search',
      className: 'ui-input',
      placeholder: 'Search 690 problems...',
      value: search,
      'aria-label': 'Search problems',
      onInput: (ev) => {
        search = ev.target.value;
        renderList();
      },
    });

    const filterRow = h('div', { className: 'filter-toolbar' }, searchInput);
    for (const df of ['all', 'easy', 'medium', 'hard']) {
      filterRow.appendChild(
        h(
          'button',
          {
            type: 'button',
            className: `ui-chip ${diffFilter === df ? 'active' : ''}`,
            'aria-pressed': diffFilter === df ? 'true' : 'false',
            onClick: () => {
              diffFilter = df;
              render();
            },
          },
          df[0].toUpperCase() + df.slice(1)
        )
      );
    }
    for (const td of TAG_DEFS) {
      filterRow.appendChild(
        h(
          'button',
          {
            type: 'button',
            className: `ui-chip ${tagFilter === td.key ? 'active' : ''}`,
            'aria-pressed': tagFilter === td.key ? 'true' : 'false',
            onClick: () => {
              tagFilter = tagFilter === td.key ? null : td.key;
              render();
            },
          },
          createIcon(td.icon, { size: 13 }),
          td.label
        )
      );
    }
    filterRow.appendChild(
      createButton({
        label: 'Reset',
        size: 'sm',
        variant: 'secondary',
        onClick: () => {
          search = '';
          diffFilter = 'all';
          tagFilter = null;
          activeTopic = 'ALL';
          render();
        },
      })
    );

    const sidebar = h(
      'aside',
      { className: 'tracker-sidebar', 'aria-label': 'DSA Topics' },
      h(
        'button',
        {
          type: 'button',
          className: `topic-btn ${activeTopic === 'ALL' ? 'active' : ''}`,
          onClick: () => {
            activeTopic = 'ALL';
            render();
          },
        },
        'All Topics',
        h('span', null, `${stats.solved}/${stats.total}`)
      ),
      ...sections.map((sec) => {
        const list = PROBLEMS.filter((p) => p.section === sec);
        const done = list.filter((p) => solvedSet.has(String(p.id))).length;
        return h(
          'button',
          {
            type: 'button',
            className: `topic-btn ${activeTopic === sec ? 'active' : ''}`,
            onClick: () => {
              activeTopic = sec;
              render();
            },
          },
          sec,
          h('span', null, `${done}/${list.length}`)
        );
      })
    );

    const listHost = h('div');

    const renderList = () => {
      listHost.replaceChildren();
      const q = search.trim().toLowerCase();
      const visibleSections = activeTopic === 'ALL' ? sections : [activeTopic];
      let matchedAny = false;

      for (const sec of visibleSections) {
        const items = PROBLEMS.filter((p) => {
          if (p.section !== sec) return false;
          if (diffFilter !== 'all' && p.difficulty.toLowerCase() !== diffFilter) return false;
          const pTags = state.problemTags[String(p.id)] || [];
          if (tagFilter && !pTags.includes(tagFilter)) return false;
          if (q && !p.name.toLowerCase().includes(q) && !p.subsection.toLowerCase().includes(q)) {
            return false;
          }
          return true;
        });

        if (items.length === 0) continue;
        matchedAny = true;
        const secDone = items.filter((p) => solvedSet.has(String(p.id))).length;
        const isCollapsed = collapsedSections.has(sec);

        const card = h(
          'section',
          { className: 'section-card' },
          h(
            'button',
            {
              type: 'button',
              className: 'section-toggle',
              'aria-expanded': isCollapsed ? 'false' : 'true',
              onClick: () => {
                if (isCollapsed) collapsedSections.delete(sec);
                else collapsedSections.add(sec);
                renderList();
              },
            },
            h('span', null, `${sec} (${secDone}/${items.length})`),
            createIcon(isCollapsed ? 'nav-arrow-right' : 'nav-arrow-down', { size: 16 })
          )
        );

        if (!isCollapsed) {
          for (const p of items) {
            const idStr = String(p.id);
            const isSolved = solvedSet.has(idStr);
            const pTags = state.problemTags[idStr] || [];
            const noteVal = state.problemNotes[idStr] || '';
            const noteOpen = openNotes.has(idStr);

            const checkBtn = createButton({
              icon: isSolved ? 'check-circle' : 'circle',
              variant: 'icon',
              size: 'sm',
              ariaLabel: `Mark ${p.name} as ${isSolved ? 'unsolved' : 'solved'}`,
              onClick: () => toggleActivity('solve', 'unsolve', idStr, isSolved),
            });
            checkBtn.setAttribute('role', 'checkbox');
            checkBtn.setAttribute('aria-checked', isSolved ? 'true' : 'false');
            if (isSolved) checkBtn.style.color = 'var(--success)';

            const actions = h('div', { className: 'prob-actions' });
            actions.appendChild(
              h('span', { className: `diff-pill ${p.difficulty.toLowerCase()}` }, p.difficulty)
            );
            if (p.lc) {
              actions.appendChild(
                h(
                  'a',
                  {
                    href: p.lc,
                    target: '_blank',
                    rel: 'noopener noreferrer',
                    className: 'ui-btn ui-btn-icon ui-btn-sm',
                    title: 'Open on LeetCode',
                    'aria-label': `Open ${p.name} on LeetCode`,
                  },
                  createIcon('open-new-window', { size: 14 })
                )
              );
            }
            if (p.gfg) {
              actions.appendChild(
                h(
                  'a',
                  {
                    href: p.gfg,
                    target: '_blank',
                    rel: 'noopener noreferrer',
                    className: 'ui-btn ui-btn-icon ui-btn-sm',
                    title: 'Open on GeeksforGeeks',
                    'aria-label': `Open ${p.name} on GeeksforGeeks`,
                  },
                  createIcon('book', { size: 14 })
                )
              );
            }

            for (const td of TAG_DEFS) {
              const active = pTags.includes(td.key);
              const tBtn = createButton({
                icon: td.icon,
                variant: 'icon',
                size: 'sm',
                ariaLabel: `${td.label} tag for ${p.name}`,
                title: td.label,
                onClick: () => toggleProblemTag(idStr, td.key),
              });
              tBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
              if (active) {
                tBtn.style.borderColor = 'var(--accent)';
                tBtn.style.color = 'var(--accent)';
              }
              actions.appendChild(tBtn);
            }

            actions.appendChild(
              createButton({
                icon: 'code',
                variant: 'icon',
                size: 'sm',
                ariaLabel: `View solution for ${p.name}`,
                title: 'Solution',
                onClick: () => openProblemModal(p),
              })
            );

            const nBtn = createButton({
              icon: 'notes',
              variant: 'icon',
              size: 'sm',
              ariaLabel: `Notes for ${p.name}`,
              title: 'Notes',
              onClick: () => {
                if (openNotes.has(idStr)) openNotes.delete(idStr);
                else openNotes.add(idStr);
                renderList();
              },
            });
            nBtn.setAttribute('aria-expanded', noteOpen ? 'true' : 'false');
            if (noteVal) nBtn.style.color = 'var(--accent)';
            actions.appendChild(nBtn);

            card.appendChild(
              h(
                'div',
                { className: `prob-row ${isSolved ? 'solved' : ''}` },
                h(
                  'div',
                  { className: 'prob-main' },
                  checkBtn,
                  h(
                    'button',
                    {
                      type: 'button',
                      className: 'prob-title-btn',
                      onClick: () => openProblemModal(p),
                    },
                    p.name
                  )
                ),
                actions
              )
            );

            if (noteOpen) {
              const ta = h('textarea', {
                className: 'ui-textarea',
                placeholder: 'Write invariants, time/space complexity, or edge cases...',
                'aria-label': `Note for ${p.name}`,
              });
              // Safe DOM property assignment — never interpolates note HTML into markup
              ta.value = noteVal;
              ta.addEventListener('change', () => saveProblemNote(idStr, ta.value));
              card.appendChild(h('div', { className: 'prob-note-box' }, ta));
            }
          }
        }

        listHost.appendChild(card);
      }

      if (!matchedAny) {
        listHost.appendChild(
          h(
            'div',
            { className: 'ui-panel', style: { textAlign: 'center' } },
            h('p', { className: 'page-sub' }, 'No problems match your active filters.')
          )
        );
      }
    };

    renderList();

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
            h('h1', { className: 'page-title' }, 'DSA Tracker'),
            h(
              'p',
              { className: 'page-sub' },
              '690 structured problems across 15 core patterns and topics.'
            )
          )
        ),
        statsRow,
        filterRow,
        h('div', { className: 'tracker-layout' }, sidebar, listHost)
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
