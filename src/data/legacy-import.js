import { createActivityEvent, isPlainObject } from '../core/index.js';

export const LEGACY_KEYS = [
  'a2z_solved',
  'a2z_notes',
  'cv_tags',
  'cv_streak',
  'cv_subjects',
  'cv_dev_subjects',
  'cv_company_solved',
  'cv_planner',
  'cv_notespace',
  'cv_cp_solved',
  'cv_theme',
];

const VALID_TAGS = new Set(['revisit', 'tricky', 'key', 'important']);

function safeParseJson(raw, key, errors) {
  if (raw === null || raw === undefined) return { present: false, value: null };
  try {
    return { present: true, value: JSON.parse(raw) };
  } catch (err) {
    errors.push(`Corrupt JSON in "${key}": ${err.message}`);
    return { present: true, value: null, corrupt: true };
  }
}

function normalizeTs(val) {
  return typeof val === 'number' && Number.isFinite(val) && val > 0 ? val : 0;
}

/**
 * Perform one-time validated migration from legacy localStorage keys into the store.
 * Leaves all legacy localStorage keys intact. Never crashes on corrupt data.
 * @param {Pick<Storage, 'getItem'>} storage
 * @param {Awaited<ReturnType<import('./store.js').openIndexedDbStore>>} store
 * @returns {Promise<{
 *   alreadyMigrated: boolean,
 *   imported: Record<string, number>,
 *   skipped: number,
 *   errors: string[]
 * }>}
 */
export async function importLegacyStorage(storage, store) {
  const existingFlag = await store.get('meta', 'legacy_migrated_v1');
  if (existingFlag === true) {
    return { alreadyMigrated: true, imported: {}, skipped: 0, errors: [] };
  }

  const errors = [];
  let skipped = 0;
  const imported = {
    activityEvents: 0,
    notes: 0,
    tags: 0,
    plannerKeys: 0,
    notesDrawerItems: 0,
    themePreserved: 0,
  };

  const read = (key) => {
    try {
      return storage && typeof storage.getItem === 'function' ? storage.getItem(key) : null;
    } catch (err) {
      errors.push(`Failed reading "${key}": ${err.message}`);
      return null;
    }
  };

  const appendMapEvents = async (key, kind, allowNumericTs = true) => {
    const parsed = safeParseJson(read(key), key, errors);
    if (!parsed.present || parsed.corrupt) return;
    if (!isPlainObject(parsed.value)) {
      errors.push(`Expected object for "${key}"`);
      skipped++;
      return;
    }
    for (const [refId, val] of Object.entries(parsed.value)) {
      if (!refId || (!val && val !== 0)) {
        skipped++;
        continue;
      }
      if (val === false) continue;
      const ts = allowNumericTs ? normalizeTs(val) : 0;
      const ev = createActivityEvent({
        id: `legacy:${kind}:${refId}`,
        ts,
        kind,
        refId: String(refId),
      });
      await store.appendLog(ev);
      imported.activityEvents++;
    }
  };

  await appendMapEvents('a2z_solved', 'solve', true);
  await appendMapEvents('cv_company_solved', 'company_solve', true);
  await appendMapEvents('cv_cp_solved', 'cp_solve', true);
  await appendMapEvents('cv_subjects', 'subject_done', false);
  await appendMapEvents('cv_dev_subjects', 'dev_subject_done', false);

  // Notes
  const rawNotes = safeParseJson(read('a2z_notes'), 'a2z_notes', errors);
  if (rawNotes.present && !rawNotes.corrupt) {
    if (!isPlainObject(rawNotes.value)) {
      errors.push('Expected object for "a2z_notes"');
      skipped++;
    } else {
      for (const [id, text] of Object.entries(rawNotes.value)) {
        if (typeof text !== 'string') {
          skipped++;
          continue;
        }
        const trimmed = text.trim();
        if (!trimmed) continue;
        await store.put('problemNotes', String(id), trimmed);
        imported.notes++;
      }
    }
  }

  // Tags
  const rawTags = safeParseJson(read('cv_tags'), 'cv_tags', errors);
  if (rawTags.present && !rawTags.corrupt) {
    if (!isPlainObject(rawTags.value)) {
      errors.push('Expected object for "cv_tags"');
      skipped++;
    } else {
      for (const [id, list] of Object.entries(rawTags.value)) {
        if (!Array.isArray(list)) {
          skipped++;
          continue;
        }
        const clean = [...new Set(list.filter((t) => typeof t === 'string' && VALID_TAGS.has(t)))];
        if (clean.length === 0) continue;
        await store.put('problemTags', String(id), clean);
        imported.tags++;
      }
    }
  }

  // Historical streak days
  const rawStreak = safeParseJson(read('cv_streak'), 'cv_streak', errors);
  if (rawStreak.present && !rawStreak.corrupt) {
    if (!isPlainObject(rawStreak.value)) {
      errors.push('Expected object for "cv_streak"');
      skipped++;
    } else {
      if (typeof rawStreak.value.goal === 'number' && rawStreak.value.goal > 0) {
        await store.put('planner', 'dailyGoal', rawStreak.value.goal);
      }
      if (isPlainObject(rawStreak.value.log)) {
        for (const [dateKey, count] of Object.entries(rawStreak.value.log)) {
          if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey) || typeof count !== 'number' || count < 0) {
            skipped++;
            continue;
          }
          const ts = Date.parse(`${dateKey}T12:00:00Z`) || 0;
          await store.appendLog(
            createActivityEvent({
              id: `legacy:day:${dateKey}`,
              ts,
              kind: 'legacy_day',
              refId: dateKey,
            })
          );
          imported.activityEvents++;
        }
      }
    }
  }

  // Planner
  const rawPlanner = safeParseJson(read('cv_planner'), 'cv_planner', errors);
  if (rawPlanner.present && !rawPlanner.corrupt) {
    if (!isPlainObject(rawPlanner.value)) {
      errors.push('Expected object for "cv_planner"');
      skipped++;
    } else {
      await store.put('planner', 'config', rawPlanner.value);
      imported.plannerKeys++;
    }
  }

  // NoteSpace -> global Notes drawer
  const rawNs = safeParseJson(read('cv_notespace'), 'cv_notespace', errors);
  if (rawNs.present && !rawNs.corrupt) {
    if (!isPlainObject(rawNs.value)) {
      errors.push('Expected object for "cv_notespace"');
      skipped++;
    } else {
      const studyNotes = Array.isArray(rawNs.value.studyNotes)
        ? rawNs.value.studyNotes.filter((n) => isPlainObject(n) && typeof n.title === 'string')
        : [];
      const patternBookmarks = Array.isArray(rawNs.value.patternBookmarks)
        ? rawNs.value.patternBookmarks.filter((b) => typeof b === 'string')
        : [];
      await store.put('notesDrawer', 'studyNotes', studyNotes);
      await store.put('notesDrawer', 'patternBookmarks', patternBookmarks);
      imported.notesDrawerItems += studyNotes.length + patternBookmarks.length;
    }
  }

  // Theme stays in localStorage
  const themeVal = read('cv_theme');
  if (themeVal === 'light' || themeVal === 'dark') {
    imported.themePreserved = 1;
  }

  await store.put('meta', 'legacy_migrated_v1', true);
  await store.put('meta', 'legacy_migration_report', {
    migratedAt: Date.now(),
    imported,
    skipped,
    errors,
  });

  return { alreadyMigrated: false, imported, skipped, errors };
}
