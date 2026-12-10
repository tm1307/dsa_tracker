const MS_PER_DAY = 86400000;

export const PRODUCTIVE_KINDS = new Set([
  'solve',
  'company_solve',
  'cp_solve',
  'subject_done',
  'dev_subject_done',
  'lab_task_pass',
  'lab_complete',
]);

const XP_BY_KIND = {
  solve: 20,
  company_solve: 20,
  cp_solve: 25,
  subject_done: 15,
  dev_subject_done: 15,
  lab_task_pass: 30,
  lab_complete: 50,
  checkpoint_pass: 15,
};

const VALID_TAGS = new Set(['revisit', 'tricky', 'key', 'important']);

/**
 * Convert a UTC epoch timestamp (ms) to a YYYY-MM-DD key in the given offset.
 * @param {number} ts
 * @param {number} [tzOffsetMinutes] - Minutes ahead of UTC (e.g. +330 for IST). Defaults to local offset.
 * @returns {string}
 */
export function toLocalDateKey(ts, tzOffsetMinutes = -new Date(ts).getTimezoneOffset()) {
  const shifted = new Date(ts + tzOffsetMinutes * 60000);
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const d = String(shifted.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Add deltaDays to a YYYY-MM-DD calendar key without DST drift.
 * @param {string} dateKey
 * @param {number} deltaDays
 * @returns {string}
 */
export function addDaysToDateKey(dateKey, deltaDays) {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return dt.toISOString().slice(0, 10);
}

/**
 * Create a normalized activity event.
 * @param {{ id?: string, ts?: number, kind: string, refId: string }} event
 * @returns {{ id: string, ts: number, kind: string, refId: string }}
 */
export function createActivityEvent(event) {
  if (!event || typeof event.kind !== 'string' || !event.kind.trim()) {
    throw new TypeError('Activity event requires a non-empty kind');
  }
  if (event.refId === undefined || event.refId === null || String(event.refId).trim() === '') {
    throw new TypeError('Activity event requires a non-empty refId');
  }
  const ts = typeof event.ts === 'number' && Number.isFinite(event.ts) ? event.ts : Date.now();
  const kind = event.kind.trim();
  const refId = String(event.refId).trim();
  const id =
    typeof event.id === 'string' && event.id.trim()
      ? event.id.trim()
      : `${ts}:${kind}:${refId}:${Math.random().toString(36).slice(2, 8)}`;
  return { id, ts, kind, refId };
}

/**
 * Append an event to an activity log immutably.
 * @param {Array<{ id: string, ts: number, kind: string, refId: string }>} log
 * @param {{ id?: string, ts?: number, kind: string, refId: string }} event
 * @returns {Array<{ id: string, ts: number, kind: string, refId: string }>}
 */
export function appendActivity(log, event) {
  const base = Array.isArray(log) ? log : [];
  return [...base, createActivityEvent(event)];
}

/**
 * Sort activity log chronologically while keeping insertion order for ties.
 * @param {Array<{ id: string, ts: number, kind: string, refId: string }>} log
 * @returns {Array<{ id: string, ts: number, kind: string, refId: string }>}
 */
export function sortActivityLog(log) {
  if (!Array.isArray(log)) return [];
  return log
    .map((entry, idx) => ({ entry, idx }))
    .filter(
      ({ entry }) =>
        entry &&
        typeof entry.kind === 'string' &&
        typeof entry.refId === 'string' &&
        typeof entry.ts === 'number' &&
        Number.isFinite(entry.ts)
    )
    .sort((a, b) => a.entry.ts - b.entry.ts || a.idx - b.idx)
    .map(({ entry }) => entry);
}

/**
 * Derive active refIds for a toggleable pair of event kinds (e.g. 'solve'/'unsolve').
 * @param {Array<{ id: string, ts: number, kind: string, refId: string }>} log
 * @param {string} addKind
 * @param {string} [removeKind]
 * @returns {Set<string>}
 */
export function deriveActiveSet(log, addKind, removeKind = '') {
  const set = new Set();
  for (const ev of sortActivityLog(log)) {
    if (ev.kind === addKind) set.add(ev.refId);
    else if (removeKind && ev.kind === removeKind) set.delete(ev.refId);
  }
  return set;
}

/**
 * Derive solved DSA problem IDs (as strings).
 * @param {Array} log
 * @returns {Set<string>}
 */
export function deriveSolvedSet(log) {
  return deriveActiveSet(log, 'solve', 'unsolve');
}

export function deriveCompanySolvedSet(log) {
  return deriveActiveSet(log, 'company_solve', 'company_unsolve');
}

export function deriveCpSolvedSet(log) {
  return deriveActiveSet(log, 'cp_solve', 'cp_unsolve');
}

export function deriveSubjectDoneSet(log) {
  return deriveActiveSet(log, 'subject_done', 'subject_undone');
}

export function deriveDevSubjectDoneSet(log) {
  return deriveActiveSet(log, 'dev_subject_done', 'dev_subject_undone');
}

export function deriveLabTasksPassedSet(log) {
  return deriveActiveSet(log, 'lab_task_pass');
}

export function deriveCompletedLabsSet(log) {
  return deriveActiveSet(log, 'lab_complete');
}

/**
 * Collect counts of productive events per local YYYY-MM-DD date key.
 * @param {Array} log
 * @param {number} [tzOffsetMinutes]
 * @returns {Map<string, number>}
 */
export function deriveDailyCounts(log, tzOffsetMinutes) {
  const counts = new Map();
  const seenPerDayRef = new Set();
  for (const ev of sortActivityLog(log)) {
    if (!PRODUCTIVE_KINDS.has(ev.kind) && ev.kind !== 'legacy_day') continue;
    const key =
      ev.kind === 'legacy_day' && /^\d{4}-\d{2}-\d{2}$/.test(ev.refId)
        ? ev.refId
        : toLocalDateKey(ev.ts, tzOffsetMinutes);
    if (ev.kind === 'legacy_day') {
      if (!counts.has(key)) counts.set(key, 1);
      continue;
    }
    const dedup = `${key}:${ev.kind}:${ev.refId}`;
    if (seenPerDayRef.has(dedup)) continue;
    seenPerDayRef.add(dedup);
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  return counts;
}

/**
 * Derive current streak, longest streak, and active days from the activity log.
 * @param {Array} log
 * @param {number} [nowTs]
 * @param {number} [tzOffsetMinutes]
 * @returns {{ current: number, longest: number, activeDays: number, activeToday: boolean }}
 */
export function deriveStreak(log, nowTs = Date.now(), tzOffsetMinutes) {
  const counts = deriveDailyCounts(log, tzOffsetMinutes);
  const days = [...counts.keys()].filter((d) => (counts.get(d) || 0) > 0).sort();
  if (days.length === 0) {
    return { current: 0, longest: 0, activeDays: 0, activeToday: false };
  }

  const daySet = new Set(days);
  const todayKey = toLocalDateKey(nowTs, tzOffsetMinutes);
  const yesterdayKey = addDaysToDateKey(todayKey, -1);
  const activeToday = daySet.has(todayKey);

  let current = 0;
  let cursor = activeToday ? todayKey : daySet.has(yesterdayKey) ? yesterdayKey : null;
  while (cursor && daySet.has(cursor)) {
    current++;
    cursor = addDaysToDateKey(cursor, -1);
  }

  let longest = 0;
  let run = 0;
  let prev = null;
  for (const d of days) {
    if (prev && addDaysToDateKey(prev, 1) === d) {
      run++;
    } else {
      run = 1;
    }
    if (run > longest) longest = run;
    prev = d;
  }

  return { current, longest, activeDays: days.length, activeToday };
}

/**
 * Derive heatmap cells for the past N days ending on nowTs's local date.
 * @param {Array} log
 * @param {number} [days]
 * @param {number} [nowTs]
 * @param {number} [tzOffsetMinutes]
 * @returns {Array<{ dateKey: string, count: number, level: number }>}
 */
export function deriveHeatmap(log, days = 91, nowTs = Date.now(), tzOffsetMinutes) {
  const counts = deriveDailyCounts(log, tzOffsetMinutes);
  const todayKey = toLocalDateKey(nowTs, tzOffsetMinutes);
  const cells = [];
  for (let i = days - 1; i >= 0; i--) {
    const dateKey = addDaysToDateKey(todayKey, -i);
    const count = counts.get(dateKey) || 0;
    const level = count === 0 ? 0 : count === 1 ? 1 : count <= 3 ? 2 : count <= 5 ? 3 : 4;
    cells.push({ dateKey, count, level });
  }
  return cells;
}

/**
 * Derive total XP and current level from unique achievement events in the log.
 * @param {Array} log
 * @returns {{ xp: number, level: number, currentLevelXp: number, nextLevelXp: number }}
 */
export function deriveXpAndLevel(log) {
  const earned = new Set();
  let xp = 0;
  for (const ev of sortActivityLog(log)) {
    const reward = XP_BY_KIND[ev.kind];
    if (!reward) continue;
    const key = `${ev.kind}:${ev.refId}`;
    if (earned.has(key)) continue;
    earned.add(key);
    xp += reward;
  }
  const perLevel = 150;
  const level = Math.floor(xp / perLevel) + 1;
  const currentLevelXp = xp % perLevel;
  return { xp, level, currentLevelXp, nextLevelXp: perLevel };
}

/**
 * Derive spaced-repetition revision queue from tags and review/solve history.
 * @param {Array} log
 * @param {Record<string, string[]>} tagsMap
 * @param {number} [nowTs]
 * @returns {Array<{ refId: string, tags: string[], lastReviewedTs: number, reviewCount: number, intervalDays: number, due: boolean, overdueDays: number }>}
 */
export function deriveRevisionQueue(log, tagsMap = {}, nowTs = Date.now()) {
  const lastTouch = new Map();
  const reviewCounts = new Map();

  for (const ev of sortActivityLog(log)) {
    if (ev.kind === 'solve' || ev.kind === 'review') {
      const prev = lastTouch.get(ev.refId) || 0;
      if (ev.ts > prev) lastTouch.set(ev.refId, ev.ts);
    }
    if (ev.kind === 'review') {
      reviewCounts.set(ev.refId, (reviewCounts.get(ev.refId) || 0) + 1);
    }
  }

  const intervals = [1, 3, 7, 14, 30];
  const queue = [];

  for (const [refId, rawTags] of Object.entries(tagsMap || {})) {
    if (!Array.isArray(rawTags)) continue;
    const cleanTags = rawTags.filter((t) => VALID_TAGS.has(t));
    if (cleanTags.length === 0) continue;

    const count = reviewCounts.get(refId) || 0;
    const intervalDays = intervals[Math.min(count, intervals.length - 1)];
    const lastReviewedTs = lastTouch.get(refId) || 0;
    const elapsedDays =
      lastReviewedTs > 0 ? (nowTs - lastReviewedTs) / MS_PER_DAY : intervalDays + 1;
    const overdueDays = Math.max(0, Math.floor(elapsedDays - intervalDays));
    const due = elapsedDays >= intervalDays;

    queue.push({
      refId: String(refId),
      tags: cleanTags,
      lastReviewedTs,
      reviewCount: count,
      intervalDays,
      due,
      overdueDays,
    });
  }

  return queue.sort((a, b) => Number(b.due) - Number(a.due) || b.overdueDays - a.overdueDays);
}

/**
 * Derive problem tracker counts and percentage.
 * @param {Array<{ id: number | string, difficulty: string }>} problems
 * @param {Set<string>} solvedSet
 * @returns {{ total: number, solved: number, easy: number, medium: number, hard: number, easyTotal: number, mediumTotal: number, hardTotal: number, pct: number }}
 */
export function deriveTrackerStats(problems, solvedSet) {
  const list = Array.isArray(problems) ? problems : [];
  const solved = solvedSet instanceof Set ? solvedSet : new Set();
  let solvedCount = 0;
  let easy = 0;
  let medium = 0;
  let hard = 0;
  let easyTotal = 0;
  let mediumTotal = 0;
  let hardTotal = 0;

  for (const p of list) {
    if (!p) continue;
    const diff = String(p.difficulty || '').toLowerCase();
    const isDone = solved.has(String(p.id));
    if (diff === 'easy') easyTotal++;
    else if (diff === 'medium') mediumTotal++;
    else if (diff === 'hard') hardTotal++;

    if (isDone) {
      solvedCount++;
      if (diff === 'easy') easy++;
      else if (diff === 'medium') medium++;
      else if (diff === 'hard') hard++;
    }
  }

  const total = list.length;
  const pct = total > 0 ? Math.round((solvedCount / total) * 100) : 0;
  return {
    total,
    solved: solvedCount,
    easy,
    medium,
    hard,
    easyTotal,
    mediumTotal,
    hardTotal,
    pct,
  };
}
