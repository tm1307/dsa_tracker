import { deriveRevisionQueue } from '../../core/index.js';
import {
  getAppState,
  getDerivedSummary,
  loadCompanies,
  loadProblems,
  savePlannerEntry,
  subscribeAppState,
  toggleActivity,
} from '../../data/index.js';
import { createButton, createIcon, h } from '../../ui/index.js';

let _unsub = null;

export async function mount(container) {
  unmount();
  container.replaceChildren(
    h(
      'div',
      { className: 'page-wrap' },
      h('p', { className: 'page-sub' }, 'Loading Smart Planner...')
    )
  );

  const [{ PROBLEMS }, { COMPANY_PROBLEMS }] = await Promise.all([loadProblems(), loadCompanies()]);

  const topics = [...new Set(PROBLEMS.map((p) => p.section))];
  const companyNames = Object.keys(COMPANY_PROBLEMS).sort();
  let setupOpen = false;

  const render = () => {
    const state = getAppState();
    const { solvedSet } = getDerivedSummary();
    const cfg = state.planner.config || {
      totalQ: 120,
      days: 30,
      qPerDay: 4,
      focusTopics: [],
      difficultyMode: 'adaptive',
      targetCompany: '',
      includeRevision: true,
    };
    const totalTarget = Number(cfg.totalQ) || 120;
    const days = Number(cfg.days) || 30;
    const qPerDay = Math.max(1, Math.round(totalTarget / days));

    const pct = Math.min(100, Math.round((solvedSet.size / Math.max(1, totalTarget)) * 100));

    // Build today's study queue
    const focusSet = new Set(Array.isArray(cfg.focusTopics) ? cfg.focusTopics : []);
    const companySet = new Set(
      cfg.targetCompany && COMPANY_PROBLEMS[cfg.targetCompany]
        ? COMPANY_PROBLEMS[cfg.targetCompany].map((p) => p.t.toLowerCase().trim())
        : []
    );

    const revQueue = cfg.includeRevision
      ? deriveRevisionQueue(state.activityLog, state.problemTags)
          .filter((r) => r.due)
          .slice(0, 2)
      : [];

    const candidates = PROBLEMS.filter((p) => {
      if (solvedSet.has(String(p.id))) return false;
      if (focusSet.size > 0 && !focusSet.has(p.section)) return false;
      if (companySet.size > 0 && !companySet.has(p.name.toLowerCase().trim())) return false;
      return true;
    }).slice(0, Math.max(1, qPerDay - revQueue.length));

    const goalForm = h(
      'form',
      {
        className: 'ui-panel',
        style: { marginBottom: '20px', display: setupOpen ? 'grid' : 'none', gap: '12px' },
        onSubmit: async (ev) => {
          ev.preventDefault();
          const fd = new FormData(ev.target);
          const nextTotal = Math.max(10, Number(fd.get('totalQ')) || 120);
          const nextDays = Math.max(1, Number(fd.get('days')) || 30);
          const nextCfg = {
            ...cfg,
            totalQ: nextTotal,
            days: nextDays,
            qPerDay: Math.max(1, Math.round(nextTotal / nextDays)),
            targetCompany: String(fd.get('targetCompany') || ''),
            includeRevision: fd.get('includeRevision') === 'on',
          };
          await savePlannerEntry('config', nextCfg);
          setupOpen = false;
          render();
        },
      },
      h(
        'div',
        { className: 'grid-3' },
        h(
          'label',
          null,
          h('div', { className: 'page-sub', style: { marginBottom: '4px' } }, 'Target Questions'),
          h('input', {
            type: 'number',
            name: 'totalQ',
            className: 'ui-input',
            value: String(totalTarget),
            min: '10',
            max: '690',
          })
        ),
        h(
          'label',
          null,
          h('div', { className: 'page-sub', style: { marginBottom: '4px' } }, 'Sprint Days'),
          h('input', {
            type: 'number',
            name: 'days',
            className: 'ui-input',
            value: String(days),
            min: '1',
            max: '365',
          })
        ),
        h(
          'label',
          null,
          h('div', { className: 'page-sub', style: { marginBottom: '4px' } }, 'Target Company'),
          h(
            'select',
            { name: 'targetCompany', className: 'ui-select', style: { width: '100%' } },
            h('option', { value: '' }, 'All Companies'),
            ...companyNames.map((c) =>
              h('option', { value: c, selected: cfg.targetCompany === c }, c)
            )
          )
        )
      ),
      h(
        'label',
        { style: { display: 'inline-flex', alignItems: 'center', gap: '8px' } },
        h('input', {
          type: 'checkbox',
          name: 'includeRevision',
          checked: cfg.includeRevision !== false,
        }),
        'Include due spaced-revision problems in daily plan'
      ),
      h(
        'div',
        { style: { display: 'flex', justifyContent: 'flex-end', gap: '8px' } },
        createButton({
          label: 'Cancel',
          variant: 'secondary',
          size: 'sm',
          onClick: () => {
            setupOpen = false;
            render();
          },
        }),
        createButton({ label: 'Save Sprint Plan', type: 'submit', variant: 'primary', size: 'sm' })
      )
    );

    const topicFilterRow = h(
      'div',
      { className: 'chip-row' },
      ...topics.map((t) => {
        const active = focusSet.has(t);
        return h(
          'button',
          {
            type: 'button',
            className: `ui-chip ${active ? 'active' : ''}`,
            'aria-pressed': active ? 'true' : 'false',
            onClick: async () => {
              const next = new Set(focusSet);
              if (next.has(t)) next.delete(t);
              else next.add(t);
              await savePlannerEntry('config', { ...cfg, focusTopics: [...next] });
            },
          },
          t
        );
      })
    );

    const todayList = h(
      'section',
      { className: 'ui-panel', style: { marginBottom: '20px' } },
      h(
        'div',
        { className: 'page-header', style: { marginBottom: '12px' } },
        h(
          'div',
          null,
          h(
            'h2',
            { style: { margin: 0, fontSize: '18px' } },
            `Today's Study Queue (${qPerDay}/day)`
          ),
          h(
            'p',
            { className: 'page-sub' },
            `${revQueue.length} revision due · ${candidates.length} new problems queued`
          )
        )
      ),
      candidates.length === 0 && revQueue.length === 0
        ? h(
            'p',
            { className: 'page-sub' },
            'No matching problems remaining — widen your topic or company filters.'
          )
        : h(
            'div',
            { style: { display: 'flex', flexDirection: 'column', gap: '8px' } },
            ...candidates.map((p) => {
              const idStr = String(p.id);
              const isDone = solvedSet.has(idStr);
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
                  h('strong', null, p.name),
                  h(
                    'div',
                    { className: 'page-sub' },
                    `${p.section} · ${p.subsection} · ${p.difficulty}`
                  )
                ),
                h(
                  'div',
                  { style: { display: 'flex', gap: '8px', alignItems: 'center' } },
                  p.lc
                    ? h(
                        'a',
                        {
                          href: p.lc,
                          target: '_blank',
                          rel: 'noopener noreferrer',
                          className: 'ui-btn ui-btn-sm',
                        },
                        'Solve',
                        createIcon('open-new-window', { size: 13 })
                      )
                    : null,
                  createButton({
                    label: isDone ? 'Solved' : 'Mark Solved',
                    icon: isDone ? 'check-circle' : 'circle',
                    size: 'sm',
                    variant: isDone ? 'secondary' : 'primary',
                    onClick: () => toggleActivity('solve', 'unsolve', idStr, isDone),
                  })
                )
              );
            })
          )
    );

    const progressCard = h(
      'section',
      { className: 'ui-panel' },
      h(
        'div',
        { style: { display: 'flex', justifyContent: 'space-between', marginBottom: '8px' } },
        h('strong', null, 'Sprint Progress'),
        h(
          'span',
          { style: { fontFamily: 'var(--font-mono)' } },
          `${solvedSet.size}/${totalTarget} (${pct}%)`
        )
      ),
      h(
        'div',
        { className: 'progress-track' },
        h('div', { className: 'progress-fill', style: { width: `${pct}%` } })
      )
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
            h('h1', { className: 'page-title' }, 'Smart Study Planner'),
            h(
              'p',
              { className: 'page-sub' },
              'Adaptive daily queue synced with your DSA Tracker and revision intervals.'
            )
          ),
          createButton({
            label: setupOpen ? 'Hide Setup' : 'Configure Sprint',
            icon: 'settings',
            variant: 'secondary',
            onClick: () => {
              setupOpen = !setupOpen;
              render();
            },
          })
        ),
        goalForm,
        topicFilterRow,
        todayList,
        progressCard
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
