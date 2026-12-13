import {
  getDerivedSummary,
  loadCompanies,
  subscribeAppState,
  toggleActivity,
} from '../../data/index.js';
import { createButton, createPlatformLink, h } from '../../ui/index.js';
import { createCompanyLogo } from './logos.js';

let _unsub = null;

export async function mount(container) {
  unmount();
  container.replaceChildren(
    h(
      'div',
      { className: 'page-wrap' },
      h('p', { className: 'page-sub' }, 'Loading company sheets...')
    )
  );

  const { COMPANY_GROUPS, COMPANY_PROBLEMS } = await loadCompanies();
  const categories = ['All', ...Object.keys(COMPANY_GROUPS)];
  let selectedGroup = 'All';
  let query = '';
  let activeCompany = null;
  let diffFilter = 'all';

  const render = () => {
    const { companySolvedSet } = getDerivedSummary();

    if (activeCompany) {
      const list = (COMPANY_PROBLEMS[activeCompany] || []).filter(
        (p) => diffFilter === 'all' || p.d.toLowerCase() === diffFilter
      );
      const done = list.filter((p) =>
        companySolvedSet.has(`${activeCompany}:${p.t.toLowerCase()}`)
      ).length;

      container.replaceChildren(
        h(
          'div',
          { className: 'page-wrap' },
          h(
            'div',
            { className: 'page-header' },
            h(
              'div',
              { className: 'company-detail-head' },
              createCompanyLogo(activeCompany, { size: 'lg' }),
              h(
                'div',
                { style: { minWidth: 0 } },
                h('h1', { className: 'page-title', style: { marginBottom: '4px' } }, activeCompany),
                h(
                  'p',
                  { className: 'page-sub' },
                  `${done}/${list.length} solved in current filter`
                ),
                h(
                  'div',
                  { className: 'progress-track company-detail-progress' },
                  h('div', {
                    className: 'progress-fill',
                    style: {
                      width: `${list.length > 0 ? Math.round((done / list.length) * 100) : 0}%`,
                    },
                  })
                )
              )
            ),
            createButton({
              label: 'All Companies',
              icon: 'arrow-left',
              variant: 'secondary',
              onClick: () => {
                activeCompany = null;
                diffFilter = 'all';
                render();
              },
            })
          ),
          h(
            'div',
            { className: 'chip-row' },
            ...['all', 'easy', 'medium', 'hard'].map((df) =>
              h(
                'button',
                {
                  type: 'button',
                  className: `ui-chip ${diffFilter === df ? 'active' : ''}`,
                  onClick: () => {
                    diffFilter = df;
                    render();
                  },
                },
                df[0].toUpperCase() + df.slice(1)
              )
            )
          ),
          h(
            'div',
            { className: 'section-card' },
            ...list.map((p) => {
              const refId = `${activeCompany}:${p.t.toLowerCase()}`;
              const isSolved = companySolvedSet.has(refId);
              const checkBtn = createButton({
                icon: isSolved ? 'check-circle' : 'circle',
                variant: 'icon',
                size: 'sm',
                ariaLabel: `Mark ${p.t} solved`,
                onClick: () => toggleActivity('company_solve', 'company_unsolve', refId, isSolved),
              });
              if (isSolved) checkBtn.style.color = 'var(--success)';

              return h(
                'div',
                { className: `prob-row ${isSolved ? 'solved' : ''}` },
                h('div', { className: 'prob-main' }, checkBtn, h('span', null, p.t)),
                h(
                  'div',
                  { className: 'prob-actions' },
                  h('span', { className: `diff-pill ${p.d.toLowerCase()}` }, p.d),
                  p.l
                    ? createPlatformLink(p.l.includes('geeksforgeeks') ? 'gfg' : 'lc', p.l, p.t)
                    : null
                )
              );
            })
          )
        )
      );
      return;
    }

    const q = query.trim().toLowerCase();
    const allowed =
      selectedGroup === 'All' ? Object.keys(COMPANY_PROBLEMS) : COMPANY_GROUPS[selectedGroup] || [];
    const companies = allowed.filter(
      (c) => COMPANY_PROBLEMS[c] && (!q || c.toLowerCase().includes(q))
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
            h('h1', { className: 'page-title' }, 'Company Problem Sets'),
            h(
              'p',
              { className: 'page-sub' },
              `${Object.keys(COMPANY_PROBLEMS).length} companies organized by tier and frequency.`
            )
          )
        ),
        h(
          'div',
          { className: 'filter-toolbar' },
          h('input', {
            type: 'search',
            className: 'ui-input',
            placeholder: 'Search company...',
            value: query,
            'aria-label': 'Search companies',
            onInput: (ev) => {
              query = ev.target.value;
              render();
            },
          })
        ),
        h(
          'div',
          { className: 'chip-row' },
          ...categories.map((cat) =>
            h(
              'button',
              {
                type: 'button',
                className: `ui-chip ${selectedGroup === cat ? 'active' : ''}`,
                onClick: () => {
                  selectedGroup = cat;
                  render();
                },
              },
              cat
            )
          )
        ),
        h(
          'div',
          { className: 'grid-4' },
          ...companies.map((c) => {
            const probs = COMPANY_PROBLEMS[c] || [];
            const done = probs.filter((p) =>
              companySolvedSet.has(`${c}:${p.t.toLowerCase()}`)
            ).length;
            const pct = probs.length > 0 ? Math.round((done / probs.length) * 100) : 0;
            const groupName = Object.keys(COMPANY_GROUPS).find((g) =>
              (COMPANY_GROUPS[g] || []).includes(c)
            );
            return h(
              'button',
              {
                type: 'button',
                className: 'ui-panel company-card',
                onClick: () => {
                  activeCompany = c;
                  render();
                },
              },
              h(
                'div',
                { className: 'company-card-top' },
                createCompanyLogo(c, { size: 'md' }),
                h(
                  'div',
                  { className: 'company-card-meta' },
                  h('div', { className: 'company-card-name' }, c),
                  groupName ? h('span', { className: 'company-card-tier' }, groupName) : null
                )
              ),
              h(
                'div',
                { className: 'company-card-foot' },
                h(
                  'div',
                  { className: 'company-card-stats' },
                  h('span', { className: 'page-sub' }, `${done}/${probs.length} solved`),
                  h('span', { className: 'company-card-pct' }, `${pct}%`)
                ),
                h(
                  'div',
                  { className: 'progress-track' },
                  h('div', { className: 'progress-fill', style: { width: `${pct}%` } })
                )
              )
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
