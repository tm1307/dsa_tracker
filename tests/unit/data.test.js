import { describe, expect, it } from 'vitest';
import {
  createMemoryStore,
  exportAllProgress,
  importAllProgress,
  importLegacyStorage,
} from '../../src/data/index.js';
import { deriveSolvedSet } from '../../src/core/index.js';

function createMockStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    snapshot: () => Object.fromEntries(map.entries()),
  };
}

describe('data layer & legacy importer', () => {
  it('imports realistic legacy localStorage without mutating original keys', async () => {
    const raw = {
      a2z_solved: JSON.stringify({ 1: 1700000000000, 2: 1700086400000 }),
      a2z_notes: JSON.stringify({ 1: 'Use hash map', 2: '' }),
      cv_tags: JSON.stringify({ 1: ['revisit', 'key'], 2: ['unknown-tag'] }),
      cv_streak: JSON.stringify({ goal: 4, log: { '2026-12-09': 2, '2026-12-10': 3 } }),
      cv_subjects: JSON.stringify({ os_0_0: true }),
      cv_dev_subjects: JSON.stringify({ ai_0: true }),
      cv_company_solved: JSON.stringify({ 'two sum': 1700000000000 }),
      cv_cp_solved: JSON.stringify({ cf_800_1: true }),
      cv_planner: JSON.stringify({ totalQ: 50, days: 14 }),
      cv_notespace: JSON.stringify({
        studyNotes: [{ id: 'n1', title: 'Sliding Window', body: 'Expand right, shrink left' }],
        patternBookmarks: ['Two Pointers'],
      }),
      cv_theme: 'light',
    };
    const storage = createMockStorage(raw);
    const before = storage.snapshot();
    const store = createMemoryStore();

    const report = await importLegacyStorage(storage, store);
    expect(report.alreadyMigrated).toBe(false);
    expect(report.errors).toEqual([]);
    expect(report.imported.notes).toBe(1);
    expect(report.imported.tags).toBe(1);
    expect(report.imported.notesDrawerItems).toBe(2);

    const solved = deriveSolvedSet(await store.getLog());
    expect([...solved]).toEqual(['1', '2']);
    expect(await store.get('problemNotes', '1')).toBe('Use hash map');
    expect(await store.get('notesDrawer', 'patternBookmarks')).toEqual(['Two Pointers']);

    // Old keys remain untouched
    expect(storage.snapshot()).toEqual(before);

    // Second run is a no-op
    const second = await importLegacyStorage(storage, store);
    expect(second.alreadyMigrated).toBe(true);
  });

  it('tolerates corrupt JSON and wrong shapes during legacy import', async () => {
    const storage = createMockStorage({
      a2z_solved: '{corrupt-json',
      a2z_notes: JSON.stringify([1, 2, 3]),
      cv_tags: JSON.stringify({ 1: 'not-an-array', 2: ['tricky'] }),
      cv_streak: JSON.stringify({ log: { 'bad-date': -1, '2026-12-10': 1 } }),
    });
    const store = createMemoryStore();

    const report = await importLegacyStorage(storage, store);
    expect(report.errors.length).toBeGreaterThanOrEqual(2);
    expect(report.skipped).toBeGreaterThanOrEqual(2);
    expect(await store.get('problemTags', '2')).toEqual(['tricky']);
  });

  it('exports and imports validated JSON backups with confirm support', async () => {
    const store = createMemoryStore();
    await store.appendLog({ id: 'ev1', ts: 1700000000000, kind: 'solve', refId: '7' });
    await store.put('problemNotes', '7', 'Binary search on answer');

    const exported = await exportAllProgress(store);
    const json = JSON.stringify(exported);

    const target = createMemoryStore();
    const cancelled = await importAllProgress(target, json, () => false);
    expect(cancelled.cancelled).toBe(true);
    expect(await target.getLog()).toEqual([]);

    const bad = await importAllProgress(target, '{"version": 99}', () => true);
    expect(bad.ok).toBe(false);

    const ok = await importAllProgress(target, json, () => true);
    expect(ok.ok).toBe(true);
    expect(await target.get('problemNotes', '7')).toBe('Binary search on answer');
    expect(deriveSolvedSet(await target.getLog()).has('7')).toBe(true);
  });
});
