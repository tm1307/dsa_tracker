import { deriveRevisionQueue, toLocalDateKey } from '../../core/index.js';
import {
  getAppState,
  getDerivedSummary,
  loadCompanies,
  loadProblems,
  loadSubjects,
  savePlannerEntry,
  subscribeAppState,
  toggleActivity,
} from '../../data/index.js';
import { createButton, createIcon, h } from '../../ui/index.js';

let _unsub = null;

function buildFrequencyMaps(companyProblems) {
  const freq = Object.create(null);
  const byProblem = Object.create(null);
  for (const [company, probs] of Object.entries(companyProblems || {})) {
    for (const p of probs) {
      const key = String(p.t || '')
        .toLowerCase()
        .trim();
      if (!key) continue;
      freq[key] = (freq[key] || 0) + 1;
      if (!byProblem[key]) byProblem[key] = [];
      if (!byProblem[key].includes(company)) byProblem[key].push(company);
    }
  }
  return { freq, byProblem };
}

function getCompanyMatchSet(target, companyProblems, companyGroups) {
  if (!target) return null;
  const names = new Set();
  const urls = new Set();
  const list = target.startsWith('group:') ? companyGroups[target.slice(6)] || [] : [target];

  for (const co of list) {
    for (const p of companyProblems[co] || []) {
      names.add(
        String(p.t || '')
          .toLowerCase()
          .trim()
      );
      if (p.l) urls.add(String(p.l).toLowerCase().replace(/\/$/, ''));
    }
  }
  return {
    names,
    urls,
    label: target.startsWith('group:') ? target.slice(6) : target,
  };
}

function isProblemInCompanySet(problem, matchSet) {
  if (!matchSet) return false;
  if (
    matchSet.names.has(
      String(problem.name || '')
        .toLowerCase()
        .trim()
    )
  )
    return true;
  if (problem.lc && matchSet.urls.has(String(problem.lc).toLowerCase().replace(/\/$/, ''))) {
    return true;
  }
  return false;
}

function getDifficultyWeights(difficultyMode, problems, solvedSet) {
  const counts = { Easy: { s: 0, t: 0 }, Medium: { s: 0, t: 0 }, Hard: { s: 0, t: 0 } };
  for (const p of problems) {
    const d = counts[p.difficulty] ? p.difficulty : 'Medium';
    counts[d].t++;
    if (solvedSet.has(String(p.id))) counts[d].s++;
  }
  const totalSolved = counts.Easy.s + counts.Medium.s + counts.Hard.s;
  const ePct = counts.Easy.t ? counts.Easy.s / counts.Easy.t : 0;
  const mPct = counts.Medium.t ? counts.Medium.s / counts.Medium.t : 0;

  if (difficultyMode === 'foundation') return { Easy: 55, Medium: 35, Hard: 10 };
  if (difficultyMode === 'interview') return { Easy: 15, Medium: 60, Hard: 25 };
  if (difficultyMode === 'stretch') return { Easy: 5, Medium: 35, Hard: 60 };
  if (totalSolved < 25 || ePct < 0.25) return { Easy: 50, Medium: 40, Hard: 10 };
  if (mPct < 0.45) return { Easy: 18, Medium: 58, Hard: 24 };
  return { Easy: 10, Medium: 45, Hard: 45 };
}

function estimateMinutes(problem, isRevision) {
  if (isRevision) return problem.difficulty === 'Hard' ? 22 : 15;
  if (problem.difficulty === 'Easy') return 20;
  if (problem.difficulty === 'Medium') return 30;
  return 45;
}

function formatDuration(mins) {
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem ? `${hrs}h ${rem}m` : `${hrs}h`;
}

function getPriorityTier(score) {
  if (score >= 300) return { text: 'HIGH FIT', cls: 'critical' };
  if (score >= 160) return { text: 'PRIORITY', cls: 'high' };
  return { text: 'QUEUED', cls: 'normal' };
}

function buildPriorityQueue({
  problems,
  solvedSet,
  problemTags,
  cfg,
  freqMap,
  companySet,
  diffWeights,
  sections,
  daysSinceStart,
}) {
  const focused = Array.isArray(cfg.focusTopics) ? cfg.focusTopics : [];
  const focusStrict = focused.length > 0 && cfg.focusMode !== 'boost';

  const items = [];
  for (const p of problems) {
    if (solvedSet.has(String(p.id))) continue;
    if (focusStrict && !focused.includes(p.section)) continue;

    let score = 0;
    if (focused.length > 0 && focused.includes(p.section)) score += 320;
    const inCompany = isProblemInCompanySet(p, companySet);
    if (inCompany) score += 280;

    const pTags = problemTags[String(p.id)] || [];
    if (pTags.includes('revisit')) score += 160;
    if (pTags.includes('important')) score += 140;
    if (pTags.includes('key')) score += 120;
    if (pTags.includes('tricky')) score += 110;

    score += (diffWeights[p.difficulty] || 30) * 2;
    const freq =
      freqMap[
        String(p.name || '')
          .toLowerCase()
          .trim()
      ] || 0;
    score += Math.min(120, freq * 3);

    const secIdx = sections.indexOf(p.section);
    if (secIdx >= 0) {
      const ratio = Math.min(1, daysSinceStart / Math.max(1, Number(cfg.days) || 60));
      score += ratio < 0.4 ? Math.max(0, sections.length - secIdx) * 2 : secIdx;
    }
    if (p.lc) score += 4;

    items.push({
      ...p,
      interviewFreq: freq,
      _matchesCompany: inCompany,
      _estMin: estimateMinutes(p, false),
      priorityScore: Math.round(score),
    });
  }

  return items.sort(
    (a, b) => b.priorityScore - a.priorityScore || b.interviewFreq - a.interviewFreq
  );
}

export async function mount(container) {
  unmount();
  container.replaceChildren(
    h(
      'div',
      { className: 'page-wrap' },
      h('p', { className: 'page-sub' }, 'Loading Smart Study Planner & Priority Queue...')
    )
  );

  const [{ PROBLEMS }, { COMPANY_PROBLEMS, COMPANY_GROUPS }, { SUBJECTS }] = await Promise.all([
    loadProblems(),
    loadCompanies(),
    loadSubjects(),
  ]);

  const { freq: freqMap } = buildFrequencyMaps(COMPANY_PROBLEMS);
  const topics = [...new Set(PROBLEMS.map((p) => p.section))];
  const sortedTopics = [...topics].sort();
  const companyNames = Object.keys(COMPANY_PROBLEMS).sort();
  const groupNames = Object.keys(COMPANY_GROUPS || {});
  const problemsById = new Map(PROBLEMS.map((p) => [String(p.id), p]));

  let setupOpen = !getAppState().planner?.config?.setupCollapsed;
  let pqSearch = '';

  const buildCompanySelectOptions = (selectedVal) => [
    h('option', { value: '', selected: !selectedVal }, 'All Companies (General High-Yield)'),
    h(
      'optgroup',
      { label: 'Company Tiers' },
      ...groupNames.map((g) => {
        const val = `group:${g}`;
        return h('option', { value: val, selected: selectedVal === val }, g);
      })
    ),
    h(
      'optgroup',
      { label: 'Specific Companies' },
      ...companyNames.map((c) =>
        h(
          'option',
          { value: c, selected: selectedVal === c },
          `${c} (${COMPANY_PROBLEMS[c].length})`
        )
      )
    ),
  ];

  const render = () => {
    const state = getAppState();
    const { solvedSet, subjectDoneSet } = getDerivedSummary();
    const savedCfg = state.planner.config || {};
    const cfg = {
      totalQ: Number(savedCfg.totalQ) || 150,
      days: Number(savedCfg.days) || 60,
      hoursPerDay: Number(savedCfg.hoursPerDay) || 2,
      focusTopics: Array.isArray(savedCfg.focusTopics) ? savedCfg.focusTopics : [],
      focusMode: savedCfg.focusMode === 'boost' ? 'boost' : 'strict',
      difficultyMode: savedCfg.difficultyMode || 'adaptive',
      targetCompany: savedCfg.targetCompany || '',
      includeRevision: savedCfg.includeRevision !== false,
      includeCoreMix: savedCfg.includeCoreMix !== false,
      startDate: savedCfg.startDate || toLocalDateKey(Date.now()),
      setupCollapsed: Boolean(savedCfg.setupCollapsed),
    };

    const qPerDay = Number(savedCfg.qPerDay) || Math.max(1, Math.round(cfg.totalQ / cfg.days));
    const minPerQ =
      Number(savedCfg.minPerQ) || Math.max(10, Math.round((cfg.hoursPerDay * 60) / qPerDay));
    const todayKey = toLocalDateKey(Date.now());
    const startMs = new Date(`${cfg.startDate}T00:00:00`).getTime();
    const nowMs = new Date(`${todayKey}T00:00:00`).getTime();
    const daysSinceStart = Math.max(0, Math.floor((nowMs - startMs) / 86400000));
    const dayNum = Math.min(cfg.days, daysSinceStart + 1);
    const ratio = Math.min(1, daysSinceStart / Math.max(1, cfg.days));
    const phase =
      ratio < 0.35
        ? { name: 'Foundation', desc: 'Core patterns & consistency' }
        : ratio < 0.75
          ? { name: 'Momentum', desc: 'Company sets & speed' }
          : { name: 'Final Stretch', desc: 'Mixed drills & weak areas' };

    const deadlineDate = new Date(startMs + cfg.days * 86400000);
    const deadlineStr = deadlineDate.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

    const skippedMap = state.planner.skippedToday || {};
    const skippedSet = new Set(Array.isArray(skippedMap[todayKey]) ? skippedMap[todayKey] : []);
    const coreDoneMap = (state.planner.coreDoneToday || {})[todayKey] || {};

    const companySet = getCompanyMatchSet(
      cfg.targetCompany,
      COMPANY_PROBLEMS,
      COMPANY_GROUPS || {}
    );
    const diffWeights = getDifficultyWeights(cfg.difficultyMode, PROBLEMS, solvedSet);

    const priorityQueue = buildPriorityQueue({
      problems: PROBLEMS,
      solvedSet,
      problemTags: state.problemTags,
      cfg,
      freqMap,
      companySet,
      diffWeights,
      sections: topics,
      daysSinceStart,
    });

    const revQueueAll = deriveRevisionQueue(state.activityLog, state.problemTags);
    const revDue = cfg.includeRevision
      ? revQueueAll
          .filter((r) => r.due && !skippedSet.has(String(r.refId)))
          .slice(0, qPerDay >= 5 ? 2 : 1)
      : [];

    // Select curated Daily Queue from Priority Queue (distinct subsections when possible)
    const activePool = priorityQueue.filter((p) => !skippedSet.has(String(p.id)));
    const dailyDsa = [];
    const pickedIds = new Set(revDue.map((r) => String(r.refId)));
    const usedSubsections = new Set();

    const pickNextFromPool = (subset, allowSameSub = false) => {
      for (const p of subset) {
        const idStr = String(p.id);
        if (pickedIds.has(idStr)) continue;
        if (!allowSameSub && usedSubsections.has(p.subsection)) continue;
        pickedIds.add(idStr);
        usedSubsections.add(p.subsection);
        return p;
      }
      if (!allowSameSub) return pickNextFromPool(subset, true);
      return null;
    };

    const slotsRemaining = Math.max(1, qPerDay - revDue.length);
    if (companySet && dailyDsa.length < slotsRemaining) {
      const coHit = pickNextFromPool(activePool.filter((p) => p._matchesCompany));
      if (coHit) {
        dailyDsa.push({
          ...coHit,
          _role: 'COMPANY',
          _reason: `Asked at ${companySet.label} · ${coHit.subsection}`,
        });
      }
    }
    while (dailyDsa.length < slotsRemaining) {
      const next = pickNextFromPool(activePool);
      if (!next) break;
      const role = cfg.focusTopics.includes(next.section)
        ? 'FOCUS'
        : next._matchesCompany
          ? 'COMPANY'
          : next.difficulty === 'Hard'
            ? 'STRETCH'
            : 'PATTERN';
      const why =
        next.interviewFreq > 0
          ? `${next.interviewFreq} companies · ${next.subsection}`
          : next.subsection;
      dailyDsa.push({ ...next, _role: role, _reason: why });
    }

    // Core CS & Notes mix task
    const studyMixTasks = [];
    if (cfg.includeCoreMix && SUBJECTS.length > 0) {
      const daySeed = Math.floor(Date.now() / 86400000);
      const preferredOrder = ['dbms', 'oops', 'os', 'sd', 'cn'];
      const sid = preferredOrder[daySeed % preferredOrder.length];
      const subj = SUBJECTS.find((s) => s.id === sid) || SUBJECTS[0];
      let nodeIdx = subj.nodes.findIndex((_, idx) => !subjectDoneSet.has(`${subj.id}:${idx}`));
      if (nodeIdx < 0) nodeIdx = daySeed % subj.nodes.length;
      const node = subj.nodes[nodeIdx];
      const taskKey = `core-${subj.id}-${nodeIdx}`;
      studyMixTasks.push({
        key: taskKey,
        role: subj.id === 'dbms' ? 'SQL / DBMS' : subj.id === 'oops' ? 'LLD / OOP' : 'CORE CS',
        title: `${subj.name}: ${node.title}`,
        subtitle: node.desc,
        estMin: 20,
        done: Boolean(coreDoneMap[taskKey]),
      });
    }

    const dsaMin =
      revDue.reduce((sum) => sum + 15, 0) + dailyDsa.reduce((sum, p) => sum + p._estMin, 0);
    const coreMin = studyMixTasks.reduce((sum, t) => sum + t.estMin, 0);
    const totalEstMin = dsaMin + coreMin;
    const budgetMin = Math.round(cfg.hoursPerDay * 60);

    const updateOption = async (patch) => {
      await savePlannerEntry('config', { ...cfg, ...patch });
    };

    const rebalanceSchedule = async () => {
      const remainingQ = Math.max(1, cfg.totalQ - solvedSet.size);
      const daysLeft = Math.max(1, cfg.days - daysSinceStart);
      const nextQPerDay = Math.max(1, Math.ceil(remainingQ / daysLeft));
      const nextMinPerQ = Math.max(10, Math.round((cfg.hoursPerDay * 60) / nextQPerDay));
      await savePlannerEntry('config', { ...cfg, qPerDay: nextQPerDay, minPerQ: nextMinPerQ });
    };

    const extendDeadline = async (extraDays = 7) => {
      const nextDays = Math.min(365, cfg.days + extraDays);
      const remainingQ = Math.max(1, cfg.totalQ - solvedSet.size);
      const daysLeft = Math.max(1, nextDays - daysSinceStart);
      const nextQPerDay = Math.max(1, Math.ceil(remainingQ / daysLeft));
      await savePlannerEntry('config', {
        ...cfg,
        days: nextDays,
        qPerDay: nextQPerDay,
        minPerQ: Math.max(10, Math.round((cfg.hoursPerDay * 60) / nextQPerDay)),
      });
    };

    // ── Sprint Goal Setup Panel ──
    const focusSet = new Set(cfg.focusTopics);
    const goalForm = h(
      'form',
      {
        className: 'ui-panel',
        style: { marginBottom: '20px', display: setupOpen ? 'block' : 'none' },
        onSubmit: async (ev) => {
          ev.preventDefault();
          const fd = new FormData(ev.target);
          const nextTotal = Math.max(1, Math.min(690, Number(fd.get('totalQ')) || 150));
          const nextDays = Math.max(1, Math.min(365, Number(fd.get('days')) || 60));
          const nextHours = Math.max(0.5, Math.min(12, Number(fd.get('hoursPerDay')) || 2));
          const nextQPerDay = Math.max(1, Math.round(nextTotal / nextDays));
          await savePlannerEntry('config', {
            ...cfg,
            totalQ: nextTotal,
            days: nextDays,
            hoursPerDay: nextHours,
            qPerDay: nextQPerDay,
            minPerQ: Math.max(10, Math.round((nextHours * 60) / nextQPerDay)),
            difficultyMode: String(fd.get('difficultyMode') || 'adaptive'),
            targetCompany: String(fd.get('targetCompany') || ''),
            focusMode: String(fd.get('focusMode') || 'strict'),
            includeRevision: fd.get('includeRevision') === 'on',
            includeCoreMix: fd.get('includeCoreMix') === 'on',
            setupCollapsed: true,
          });
          setupOpen = false;
        },
      },
      h(
        'div',
        { className: 'pgs-grid' },
        h(
          'div',
          { style: { display: 'flex', flexDirection: 'column', gap: '12px' } },
          h('strong', { style: { fontSize: '15px' } }, 'Sprint Target & Time'),
          h(
            'p',
            { className: 'page-sub' },
            'Set your question target, prep timeline, and daily study hours.'
          ),
          h(
            'div',
            { className: 'grid-3' },
            h(
              'label',
              null,
              h(
                'div',
                { className: 'page-sub', style: { marginBottom: '4px' } },
                'Target questions'
              ),
              h('input', {
                type: 'number',
                name: 'totalQ',
                className: 'ui-input',
                value: String(cfg.totalQ),
                min: '1',
                max: '690',
              })
            ),
            h(
              'label',
              null,
              h(
                'div',
                { className: 'page-sub', style: { marginBottom: '4px' } },
                'Days to deadline'
              ),
              h('input', {
                type: 'number',
                name: 'days',
                className: 'ui-input',
                value: String(cfg.days),
                min: '1',
                max: '365',
              })
            ),
            h(
              'label',
              null,
              h('div', { className: 'page-sub', style: { marginBottom: '4px' } }, 'Hours / day'),
              h('input', {
                type: 'number',
                name: 'hoursPerDay',
                className: 'ui-input',
                value: String(cfg.hoursPerDay),
                min: '0.5',
                max: '12',
                step: '0.5',
              })
            )
          ),
          h(
            'div',
            { className: 'grid-3' },
            h(
              'div',
              { className: 'ui-panel', style: { padding: '10px', textAlign: 'center' } },
              h('strong', { style: { display: 'block', fontSize: '16px' } }, `${qPerDay}/day`),
              h('span', { className: 'page-sub' }, 'Pace')
            ),
            h(
              'div',
              { className: 'ui-panel', style: { padding: '10px', textAlign: 'center' } },
              h('strong', { style: { display: 'block', fontSize: '16px' } }, `~${minPerQ}m`),
              h('span', { className: 'page-sub' }, 'Per Problem')
            ),
            h(
              'div',
              { className: 'ui-panel', style: { padding: '10px', textAlign: 'center' } },
              h('strong', { style: { display: 'block', fontSize: '14px' } }, deadlineStr),
              h('span', { className: 'page-sub' }, 'Target Date')
            )
          )
        ),
        h(
          'div',
          { style: { display: 'flex', flexDirection: 'column', gap: '12px' } },
          h('strong', { style: { fontSize: '15px' } }, 'Focus, Company & Daily Mix'),
          h(
            'div',
            { className: 'grid-3' },
            h(
              'label',
              null,
              h(
                'div',
                { className: 'page-sub', style: { marginBottom: '4px' } },
                'Difficulty mode'
              ),
              h(
                'select',
                {
                  name: 'difficultyMode',
                  'aria-label': 'Difficulty mode',
                  className: 'ui-select',
                  style: { width: '100%' },
                  onChange: (ev) => updateOption({ difficultyMode: ev.target.value }),
                },
                h(
                  'option',
                  { value: 'adaptive', selected: cfg.difficultyMode === 'adaptive' },
                  'Adaptive (auto-scales)'
                ),
                h(
                  'option',
                  { value: 'foundation', selected: cfg.difficultyMode === 'foundation' },
                  'Foundation (Easy + Med)'
                ),
                h(
                  'option',
                  { value: 'interview', selected: cfg.difficultyMode === 'interview' },
                  'Interview Ready (Med + Hard)'
                ),
                h(
                  'option',
                  { value: 'stretch', selected: cfg.difficultyMode === 'stretch' },
                  'Stretch (Hard focus)'
                )
              )
            ),
            h(
              'label',
              null,
              h('div', { className: 'page-sub', style: { marginBottom: '4px' } }, 'Target company'),
              h(
                'select',
                {
                  name: 'targetCompany',
                  'aria-label': 'Target company',
                  className: 'ui-select',
                  style: { width: '100%' },
                  onChange: (ev) => updateOption({ targetCompany: ev.target.value }),
                },
                ...buildCompanySelectOptions(cfg.targetCompany)
              )
            ),
            h(
              'label',
              null,
              h('div', { className: 'page-sub', style: { marginBottom: '4px' } }, 'Topic scope'),
              h(
                'select',
                {
                  name: 'focusMode',
                  'aria-label': 'Topic scope',
                  className: 'ui-select',
                  style: { width: '100%' },
                  onChange: (ev) => updateOption({ focusMode: ev.target.value }),
                },
                h(
                  'option',
                  { value: 'strict', selected: cfg.focusMode === 'strict' },
                  'Selected topics only'
                ),
                h(
                  'option',
                  { value: 'boost', selected: cfg.focusMode === 'boost' },
                  'Prioritize selected'
                )
              )
            )
          ),
          h(
            'div',
            { style: { display: 'flex', flexWrap: 'wrap', gap: '16px' } },
            h(
              'label',
              {
                style: {
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  cursor: 'pointer',
                },
              },
              h('input', {
                type: 'checkbox',
                name: 'includeRevision',
                checked: cfg.includeRevision,
                onChange: (ev) => updateOption({ includeRevision: ev.target.checked }),
              }),
              'Spaced revision'
            ),
            h(
              'label',
              {
                style: {
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  cursor: 'pointer',
                },
              },
              h('input', {
                type: 'checkbox',
                name: 'includeCoreMix',
                checked: cfg.includeCoreMix,
                onChange: (ev) => updateOption({ includeCoreMix: ev.target.checked }),
              }),
              'Core CS / SQL / LLD & Notes'
            )
          ),
          h(
            'div',
            null,
            h(
              'div',
              {
                style: {
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '8px',
                },
              },
              h('span', { className: 'page-sub' }, 'Focus topics (click to filter immediately)'),
              cfg.focusTopics.length > 0
                ? createButton({
                    label: 'Clear topics',
                    size: 'sm',
                    variant: 'secondary',
                    onClick: () => updateOption({ focusTopics: [] }),
                  })
                : null
            ),
            h(
              'div',
              { className: 'chip-row', style: { marginBottom: 0 } },
              ...sortedTopics.map((t) => {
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
                      await updateOption({ focusTopics: [...next] });
                    },
                  },
                  t
                );
              })
            )
          ),
          h(
            'div',
            {
              style: { display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '4px' },
            },
            createButton({
              label: 'Save & Generate Daily Plan',
              type: 'submit',
              variant: 'primary',
              icon: 'check',
            })
          )
        )
      )
    );

    // ── Carryover Warning Banner ──
    const expectedSolved = Math.min(cfg.totalQ, daysSinceStart * qPerDay);
    const behindCount = Math.max(0, expectedSolved - solvedSet.size);
    const carryoverBanner =
      daysSinceStart >= 1 && behindCount > 0
        ? h(
            'div',
            {
              className: 'ui-panel',
              style: {
                marginBottom: '18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px',
                borderColor: 'var(--accent)',
              },
            },
            h(
              'div',
              null,
              h(
                'strong',
                { style: { color: 'var(--accent)', display: 'block' } },
                `Behind target by ${behindCount} question${behindCount > 1 ? 's' : ''}`
              ),
              h(
                'span',
                { className: 'page-sub' },
                'Rebalance remaining problems across remaining days or extend your deadline.'
              )
            ),
            h(
              'div',
              { style: { display: 'flex', gap: '8px' } },
              createButton({
                label: 'Rebalance Pace',
                size: 'sm',
                variant: 'secondary',
                onClick: rebalanceSchedule,
              }),
              createButton({
                label: '+7 Days',
                size: 'sm',
                variant: 'secondary',
                onClick: () => extendDeadline(7),
              })
            )
          )
        : null;

    // ── Inline Quick Filter Bar in Today's Plan ──
    const availableTopics = sortedTopics.filter((t) => !focusSet.has(t));
    const quickFilterBar = h(
      'div',
      { className: 'planner-filter-bar' },
      h(
        'div',
        { className: 'pfb-topics-row' },
        ...cfg.focusTopics.map((t) =>
          h(
            'span',
            { className: 'pfb-tag' },
            t,
            h(
              'button',
              {
                type: 'button',
                className: 'pfb-tag-rm',
                'aria-label': `Remove topic filter ${t}`,
                onClick: () =>
                  updateOption({ focusTopics: cfg.focusTopics.filter((x) => x !== t) }),
              },
              '×'
            )
          )
        ),
        h(
          'select',
          {
            className: 'ui-select',
            'aria-label': 'Add topic filter',
            onChange: async (ev) => {
              const val = ev.target.value;
              if (!val) return;
              await updateOption({ focusTopics: [...new Set([...cfg.focusTopics, val])] });
            },
          },
          h(
            'option',
            { value: '' },
            cfg.focusTopics.length ? '+ Add topic' : `Topic: All (${sortedTopics.length})`
          ),
          ...availableTopics.map((t) => h('option', { value: t }, t))
        ),
        cfg.focusTopics.length > 0
          ? createButton({
              label: 'Clear',
              size: 'sm',
              variant: 'secondary',
              onClick: () => updateOption({ focusTopics: [] }),
            })
          : null
      ),
      h(
        'div',
        { className: 'pfb-controls-row' },
        h(
          'select',
          {
            className: 'ui-select',
            'aria-label': 'Quick difficulty mode',
            onChange: (ev) => updateOption({ difficultyMode: ev.target.value }),
          },
          h(
            'option',
            { value: 'adaptive', selected: cfg.difficultyMode === 'adaptive' },
            'Diff: Adaptive'
          ),
          h(
            'option',
            { value: 'foundation', selected: cfg.difficultyMode === 'foundation' },
            'Diff: Foundation'
          ),
          h(
            'option',
            { value: 'interview', selected: cfg.difficultyMode === 'interview' },
            'Diff: Interview'
          ),
          h(
            'option',
            { value: 'stretch', selected: cfg.difficultyMode === 'stretch' },
            'Diff: Stretch'
          )
        ),
        h(
          'select',
          {
            className: 'ui-select',
            'aria-label': 'Quick target company',
            onChange: (ev) => updateOption({ targetCompany: ev.target.value }),
          },
          ...buildCompanySelectOptions(cfg.targetCompany)
        ),
        createButton({
          label: cfg.focusMode === 'boost' ? 'Scope: Boost' : 'Scope: Strict',
          size: 'sm',
          variant: 'secondary',
          onClick: () =>
            updateOption({ focusMode: cfg.focusMode === 'boost' ? 'strict' : 'boost' }),
        }),
        createButton({
          label: `Revision ${cfg.includeRevision ? 'On' : 'Off'}`,
          size: 'sm',
          variant: cfg.includeRevision ? 'primary' : 'secondary',
          onClick: () => updateOption({ includeRevision: !cfg.includeRevision }),
        }),
        createButton({
          label: `Core & Notes ${cfg.includeCoreMix ? 'On' : 'Off'}`,
          size: 'sm',
          variant: cfg.includeCoreMix ? 'primary' : 'secondary',
          onClick: () => updateOption({ includeCoreMix: !cfg.includeCoreMix }),
        })
      )
    );

    const renderProblemItem = (p, roleBadge, reasonText) => {
      const idStr = String(p.id);
      const isDone = solvedSet.has(idStr);
      return h(
        'div',
        { className: 'pq-item' },
        h(
          'div',
          { className: 'pq-left' },
          h('input', {
            type: 'checkbox',
            checked: isDone,
            'aria-label': `Mark ${p.name} solved`,
            onChange: () => toggleActivity('solve', 'unsolve', idStr, isDone),
          }),
          h('span', { className: 'pq-badge high' }, roleBadge),
          h(
            'div',
            { style: { minWidth: 0 } },
            h('strong', null, p.name),
            h('div', { className: 'page-sub' }, `${p.section} · ${reasonText}`)
          )
        ),
        h(
          'div',
          { style: { display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' } },
          h('span', { className: `diff-pill ${p.difficulty.toLowerCase()}` }, p.difficulty),
          h('span', { className: 'pq-score' }, `${p._estMin || 25}m`),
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
            : null,
          createButton({
            label: 'Skip',
            size: 'sm',
            variant: 'secondary',
            onClick: async () => {
              const cur = Array.isArray(skippedMap[todayKey]) ? skippedMap[todayKey] : [];
              await savePlannerEntry('skippedToday', {
                ...skippedMap,
                [todayKey]: [...new Set([...cur, idStr])],
              });
            },
          })
        )
      );
    };

    const todaySection = h(
      'section',
      { className: 'ui-panel' },
      h(
        'div',
        { className: 'page-header', style: { marginBottom: '12px' } },
        h(
          'div',
          null,
          h('h2', { style: { margin: 0, fontSize: '18px' } }, "Today's Study Plan"),
          h(
            'p',
            { className: 'page-sub' },
            `${revDue.length} revision due · ${dailyDsa.length} DSA problems · ~${formatDuration(totalEstMin)} / ${formatDuration(budgetMin)} budget`
          )
        ),
        skippedSet.size > 0
          ? createButton({
              label: `Restore ${skippedSet.size} skipped`,
              size: 'sm',
              variant: 'secondary',
              onClick: () => savePlannerEntry('skippedToday', { ...skippedMap, [todayKey]: [] }),
            })
          : null
      ),
      quickFilterBar,
      h(
        'div',
        { className: 'progress-track', style: { marginBottom: '14px' } },
        h('div', {
          className: 'progress-fill',
          style: {
            width: `${Math.min(100, Math.round((totalEstMin / Math.max(1, budgetMin)) * 100))}%`,
          },
        })
      ),
      h(
        'div',
        { className: 'pq-list' },
        ...revDue.map((r) => {
          const prob = problemsById.get(String(r.refId));
          if (!prob) return null;
          return renderProblemItem(
            { ...prob, _estMin: estimateMinutes(prob, true) },
            'REVISION',
            `${r.tags.join(', ') || 'retention'} · interval ${r.intervalDays}d`
          );
        }),
        ...dailyDsa.map((p) => renderProblemItem(p, p._role, p._reason)),
        ...studyMixTasks.map((t) =>
          h(
            'div',
            { className: 'pq-item' },
            h(
              'div',
              { className: 'pq-left' },
              h('input', {
                type: 'checkbox',
                checked: t.done,
                'aria-label': `Mark ${t.title} complete`,
                onChange: async () => {
                  await savePlannerEntry('coreDoneToday', {
                    ...(state.planner.coreDoneToday || {}),
                    [todayKey]: { ...coreDoneMap, [t.key]: !t.done },
                  });
                },
              }),
              h('span', { className: 'pq-badge critical' }, t.role),
              h(
                'div',
                null,
                h('strong', null, t.title),
                h('div', { className: 'page-sub' }, t.subtitle)
              )
            ),
            h(
              'div',
              { style: { display: 'flex', gap: '8px', alignItems: 'center' } },
              h('span', { className: 'pq-score' }, `${t.estMin}m`),
              h('a', { href: '#/subjects', className: 'ui-btn ui-btn-secondary ui-btn-sm' }, 'Open')
            )
          )
        )
      )
    );

    // ── Ranked Priority Queue ──
    const filteredPQ = pqSearch.trim()
      ? priorityQueue.filter((p) => {
          const q = pqSearch.trim().toLowerCase();
          return (
            p.name.toLowerCase().includes(q) ||
            p.section.toLowerCase().includes(q) ||
            p.subsection.toLowerCase().includes(q)
          );
        })
      : priorityQueue;

    const priorityQueueSection = h(
      'section',
      { className: 'ui-panel' },
      h(
        'div',
        { className: 'page-header', style: { marginBottom: '12px' } },
        h(
          'div',
          null,
          h('h2', { style: { margin: 0, fontSize: '18px' } }, 'Priority Queue'),
          h(
            'p',
            { className: 'page-sub' },
            `${filteredPQ.length} matching problems ranked by focus topic, company match, interview frequency, tags & difficulty`
          )
        ),
        h('input', {
          type: 'search',
          className: 'ui-input',
          style: { maxWidth: '240px' },
          placeholder: 'Search priority queue...',
          'aria-label': 'Search priority queue',
          value: pqSearch,
          onInput: (ev) => {
            pqSearch = ev.target.value;
            render();
          },
        })
      ),
      filteredPQ.length === 0
        ? h(
            'p',
            { className: 'page-sub' },
            'No remaining problems match your active priority queue filters.'
          )
        : h(
            'div',
            { className: 'pq-list' },
            ...filteredPQ.slice(0, 30).map((p, idx) => {
              const tier = getPriorityTier(p.priorityScore);
              const idStr = String(p.id);
              const isDone = solvedSet.has(idStr);
              return h(
                'div',
                { className: 'pq-item' },
                h(
                  'div',
                  { className: 'pq-left' },
                  h('span', { className: 'pq-rank' }, `#${idx + 1}`),
                  h('span', { className: `pq-badge ${tier.cls}` }, tier.text),
                  h(
                    'div',
                    { style: { minWidth: 0 } },
                    h('strong', null, p.name),
                    h('div', { className: 'page-sub' }, `${p.section} · ${p.subsection}`)
                  )
                ),
                h(
                  'div',
                  {
                    style: { display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' },
                  },
                  h('span', { className: 'pq-score' }, `Score ${p.priorityScore}`),
                  p.interviewFreq > 0
                    ? h('span', { className: 'pq-score' }, `${p.interviewFreq} co.`)
                    : null,
                  h('span', { className: `diff-pill ${p.difficulty.toLowerCase()}` }, p.difficulty),
                  h('span', { className: 'pq-score' }, `${p._estMin}m`),
                  createButton({
                    label: isDone ? 'Solved' : 'Mark Solved',
                    size: 'sm',
                    variant: isDone ? 'primary' : 'secondary',
                    onClick: () => toggleActivity('solve', 'unsolve', idStr, isDone),
                  }),
                  p.lc
                    ? h(
                        'a',
                        {
                          href: p.lc,
                          target: '_blank',
                          rel: 'noopener noreferrer',
                          className: 'ui-btn ui-btn-secondary ui-btn-sm',
                        },
                        createIcon('open-new-window', { size: 12 }),
                        'LC'
                      )
                    : null
                )
              );
            })
          )
    );

    // ── Sidebar: Sprint Progress + Weekly Consistency + Spaced Revision Summary ──
    const pct = Math.min(100, Math.round((solvedSet.size / Math.max(1, cfg.totalQ)) * 100));
    const delta = solvedSet.size - expectedSolved;
    const daysLeft = Math.max(0, cfg.days - daysSinceStart);
    const remainingQ = Math.max(0, cfg.totalQ - solvedSet.size);
    const neededRate = daysLeft > 0 ? Math.ceil(remainingQ / daysLeft) : remainingQ;

    const progressCard = h(
      'section',
      { className: 'ui-panel' },
      h(
        'div',
        { className: 'page-header', style: { marginBottom: '10px' } },
        h('h2', { style: { margin: 0, fontSize: '17px' } }, 'Sprint Progress'),
        h('span', { className: 'pd-meta-pill' }, `${pct}%`)
      ),
      h(
        'div',
        { className: 'progress-track', style: { marginBottom: '12px' } },
        h('div', { className: 'progress-fill', style: { width: `${pct}%` } })
      ),
      h(
        'div',
        { className: 'page-sub', style: { marginBottom: '12px' } },
        `${solvedSet.size} solved / ${cfg.totalQ} target · ${
          delta >= 0 ? `+${delta} ahead` : `${delta} vs expected`
        }`
      ),
      h(
        'div',
        { className: 'grid-2' },
        h(
          'div',
          { className: 'ui-panel', style: { padding: '10px', textAlign: 'center' } },
          h('strong', { style: { display: 'block', fontSize: '16px' } }, String(daysLeft)),
          h('span', { className: 'page-sub' }, 'Days Left')
        ),
        h(
          'div',
          { className: 'ui-panel', style: { padding: '10px', textAlign: 'center' } },
          h('strong', { style: { display: 'block', fontSize: '16px' } }, `${neededRate}/d`),
          h('span', { className: 'page-sub' }, 'Needed Rate')
        )
      )
    );

    // Weekly breakdown (Mon..Sun)
    const solvedByDay = Object.create(null);
    for (const ev of state.activityLog) {
      if (ev.kind === 'solve') {
        const dk = toLocalDateKey(ev.ts);
        solvedByDay[dk] = (solvedByDay[dk] || 0) + 1;
      }
    }
    const todayDate = new Date(`${todayKey}T12:00:00`);
    const dow = todayDate.getDay();
    const mondayOffset = dow === 0 ? -6 : 1 - dow;
    const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const weekDays = dayLabels.map((lbl, idx) => {
      const d = new Date(todayDate);
      d.setDate(todayDate.getDate() + mondayOffset + idx);
      const key = toLocalDateKey(d.getTime());
      const done = solvedByDay[key] || 0;
      const wpct = Math.min(100, Math.round((done / Math.max(1, qPerDay)) * 100));
      return { lbl, key, done, wpct, isToday: key === todayKey };
    });

    const weekCard = h(
      'section',
      { className: 'ui-panel' },
      h(
        'div',
        { className: 'page-header', style: { marginBottom: '6px' } },
        h('h2', { style: { margin: 0, fontSize: '17px' } }, 'This Week'),
        h('span', { className: 'pd-meta-pill' }, phase.name)
      ),
      h(
        'div',
        { className: 'week-grid' },
        ...weekDays.map((w) =>
          h(
            'div',
            { className: `wday ${w.isToday ? 'today' : ''}` },
            h('span', { className: 'wday-name' }, w.lbl),
            h('span', { className: 'wday-count' }, `${w.done}/${qPerDay}`),
            h(
              'div',
              { className: 'progress-track', style: { height: '5px' } },
              h('div', { className: 'progress-fill', style: { width: `${w.wpct}%` } })
            )
          )
        )
      )
    );

    const tagCounts = { revisit: 0, tricky: 0, key: 0, important: 0 };
    for (const arr of Object.values(state.problemTags || {})) {
      if (!Array.isArray(arr)) continue;
      for (const t of arr) {
        if (Object.prototype.hasOwnProperty.call(tagCounts, t)) tagCounts[t]++;
      }
    }
    const revMiniCard = h(
      'section',
      { className: 'ui-panel' },
      h(
        'div',
        { className: 'page-header', style: { marginBottom: '8px' } },
        h('h2', { style: { margin: 0, fontSize: '17px' } }, 'Spaced Revision'),
        h('a', { href: '#/revision', className: 'ui-btn ui-btn-secondary ui-btn-sm' }, 'Open')
      ),
      h(
        'p',
        { className: 'page-sub', style: { marginBottom: '10px' } },
        `${revQueueAll.filter((r) => r.due).length} problem(s) due for review`
      ),
      h(
        'div',
        { className: 'grid-2' },
        h(
          'div',
          { className: 'ui-panel', style: { padding: '8px', textAlign: 'center' } },
          h('strong', null, String(tagCounts.revisit)),
          h('div', { className: 'page-sub' }, 'Revisit')
        ),
        h(
          'div',
          { className: 'ui-panel', style: { padding: '8px', textAlign: 'center' } },
          h('strong', null, String(tagCounts.tricky)),
          h('div', { className: 'page-sub' }, 'Tricky')
        ),
        h(
          'div',
          { className: 'ui-panel', style: { padding: '8px', textAlign: 'center' } },
          h('strong', null, String(tagCounts.key)),
          h('div', { className: 'page-sub' }, 'Key')
        ),
        h(
          'div',
          { className: 'ui-panel', style: { padding: '8px', textAlign: 'center' } },
          h('strong', null, String(tagCounts.important)),
          h('div', { className: 'page-sub' }, 'Important')
        )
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
            h(
              'div',
              { style: { display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' } },
              h('h1', { className: 'page-title' }, 'Smart Study Planner'),
              h('span', { className: 'pd-meta-pill' }, `${phase.name} · Day ${dayNum}/${cfg.days}`)
            ),
            h(
              'p',
              { className: 'page-sub' },
              `${cfg.totalQ} questions target · ${qPerDay}/day · ${cfg.hoursPerDay}h daily budget · Target ${deadlineStr}`
            )
          ),
          h(
            'div',
            { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } },
            createButton({
              label: setupOpen ? 'Hide Setup' : 'Configure Plan',
              icon: 'settings',
              size: 'sm',
              variant: 'secondary',
              onClick: () => {
                setupOpen = !setupOpen;
                updateOption({ setupCollapsed: !setupOpen });
                render();
              },
            }),
            createButton({
              label: 'Rebalance Pace',
              icon: 'refresh',
              size: 'sm',
              variant: 'secondary',
              onClick: rebalanceSchedule,
            }),
            createButton({
              label: 'Reset',
              size: 'sm',
              variant: 'secondary',
              onClick: async () => {
                await savePlannerEntry('config', {
                  totalQ: 150,
                  days: 60,
                  hoursPerDay: 2,
                  qPerDay: 3,
                  minPerQ: 40,
                  focusTopics: [],
                  focusMode: 'strict',
                  difficultyMode: 'adaptive',
                  targetCompany: '',
                  includeRevision: true,
                  includeCoreMix: true,
                  startDate: todayKey,
                  setupCollapsed: false,
                });
                setupOpen = true;
              },
            })
          )
        ),
        goalForm,
        carryoverBanner,
        h(
          'div',
          { className: 'planner-workspace' },
          h('div', { className: 'planner-main-col' }, todaySection, priorityQueueSection),
          h('div', { className: 'planner-side-col' }, progressCard, weekCard, revMiniCard)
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
