import { describe, expect, it } from 'vitest';
import {
  appendActivity,
  deriveHeatmap,
  deriveRevisionQueue,
  deriveSolvedSet,
  deriveStreak,
  deriveTrackerStats,
  deriveXpAndLevel,
  toLocalDateKey,
} from '../../src/core/index.js';

describe('core activity derivations', () => {
  it('handles an empty activity log cleanly', () => {
    const empty = [];
    expect(deriveSolvedSet(empty).size).toBe(0);
    expect(deriveStreak(empty, Date.UTC(2026, 11, 10), 0)).toEqual({
      current: 0,
      longest: 0,
      activeDays: 0,
      activeToday: false,
    });
    expect(deriveXpAndLevel(empty)).toEqual({
      xp: 0,
      level: 1,
      currentLevelXp: 0,
      nextLevelXp: 150,
    });
    const heat = deriveHeatmap(empty, 7, Date.UTC(2026, 11, 10), 0);
    expect(heat).toHaveLength(7);
    expect(heat.every((c) => c.count === 0 && c.level === 0)).toBe(true);
  });

  it('respects timezone offsets and day boundaries', () => {
    // 2026-12-10T20:00:00Z is 2026-12-10 in UTC (0) and 2026-12-11 in IST (+330)
    const ts = Date.UTC(2026, 11, 10, 20, 0, 0);
    expect(toLocalDateKey(ts, 0)).toBe('2026-12-10');
    expect(toLocalDateKey(ts, 330)).toBe('2026-12-11');

    let log = [];
    log = appendActivity(log, {
      id: 'e1',
      ts: Date.UTC(2026, 11, 9, 23, 59, 0),
      kind: 'solve',
      refId: '1',
    });
    log = appendActivity(log, {
      id: 'e2',
      ts: Date.UTC(2026, 11, 10, 0, 1, 0),
      kind: 'solve',
      refId: '2',
    });

    const utcStreak = deriveStreak(log, Date.UTC(2026, 11, 10, 12, 0, 0), 0);
    expect(utcStreak.current).toBe(2);
    expect(utcStreak.longest).toBe(2);
    expect(utcStreak.activeToday).toBe(true);

    // In IST (+330), 23:59 UTC on Dec 9 is 05:29 IST on Dec 10, so both fall on Dec 10
    const istStreak = deriveStreak(log, Date.UTC(2026, 11, 10, 12, 0, 0), 330);
    expect(istStreak.current).toBe(1);
    expect(istStreak.activeDays).toBe(1);
  });

  it('deduplicates same-day events and prevents XP farming on toggle', () => {
    const day1 = Date.UTC(2026, 11, 10, 10, 0, 0);
    let log = [];
    log = appendActivity(log, { id: '1', ts: day1, kind: 'solve', refId: '42' });
    log = appendActivity(log, { id: '2', ts: day1 + 1000, kind: 'unsolve', refId: '42' });
    log = appendActivity(log, { id: '3', ts: day1 + 2000, kind: 'solve', refId: '42' });

    expect([...deriveSolvedSet(log)]).toEqual(['42']);
    expect(deriveXpAndLevel(log).xp).toBe(20);
    const heat = deriveHeatmap(log, 1, day1, 0);
    expect(heat[0].count).toBe(1);
  });

  it('derives revision queue and tracker stats accurately', () => {
    const now = Date.UTC(2026, 11, 10, 12, 0, 0);
    const fiveDaysAgo = now - 5 * 86400000;
    const log = [
      { id: '1', ts: fiveDaysAgo, kind: 'solve', refId: '10' },
      { id: '2', ts: now - 1000, kind: 'review', refId: '11' },
    ];
    const queue = deriveRevisionQueue(
      log,
      { 10: ['revisit'], 11: ['tricky'], 12: ['invalid'] },
      now
    );
    expect(queue).toHaveLength(2);
    expect(queue[0].refId).toBe('10');
    expect(queue[0].due).toBe(true);
    expect(queue[1].refId).toBe('11');
    expect(queue[1].due).toBe(false);

    const stats = deriveTrackerStats(
      [
        { id: 1, difficulty: 'Easy' },
        { id: 2, difficulty: 'Medium' },
        { id: 3, difficulty: 'Hard' },
      ],
      new Set(['1', '3'])
    );
    expect(stats).toEqual({
      total: 3,
      solved: 2,
      easy: 1,
      medium: 0,
      hard: 1,
      easyTotal: 1,
      mediumTotal: 1,
      hardTotal: 1,
      pct: 67,
    });
  });
});
