import { validateExportPayload } from '../core/index.js';

/**
 * Export all user progress from the store into a single JSON-serializable object.
 * @param {ReturnType<import('./store.js').createMemoryStore>} store
 * @returns {Promise<Record<string, unknown>>}
 */
export async function exportAllProgress(store) {
  const [activityLog, problemNotes, problemTags, planner, labProgress, notesDrawer] =
    await Promise.all([
      store.getLog(),
      store.getAllEntries('problemNotes'),
      store.getAllEntries('problemTags'),
      store.getAllEntries('planner'),
      store.getAllEntries('labProgress'),
      store.getAllEntries('notesDrawer'),
    ]);

  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    activityLog,
    problemNotes,
    problemTags,
    planner,
    labProgress,
    notesDrawer,
  };
}

/**
 * Validate and import a JSON backup string after confirmation.
 * @param {ReturnType<import('./store.js').createMemoryStore>} store
 * @param {string} jsonText
 * @param {(summary: { activityCount: number, notesCount: number, tagsCount: number, labsCount: number }) => Promise<boolean> | boolean} [confirmFn]
 * @returns {Promise<{ ok: boolean, cancelled?: boolean, errors?: string[], summary?: Record<string, number> }>}
 */
export async function importAllProgress(store, jsonText, confirmFn) {
  let parsed;
  try {
    parsed = JSON.parse(jsonText);
  } catch (err) {
    return { ok: false, errors: [`Invalid JSON: ${err.message}`] };
  }

  const check = validateExportPayload(parsed);
  if (!check.ok) {
    return { ok: false, errors: check.errors };
  }

  const summary = {
    activityCount: parsed.activityLog.length,
    notesCount: Object.keys(parsed.problemNotes || {}).length,
    tagsCount: Object.keys(parsed.problemTags || {}).length,
    labsCount: Object.keys(parsed.labProgress || {}).length,
  };

  if (typeof confirmFn === 'function') {
    const confirmed = await confirmFn(summary);
    if (!confirmed) {
      return { ok: false, cancelled: true, summary };
    }
  }

  await store.replaceLog(parsed.activityLog);

  const objectStores = ['problemNotes', 'problemTags', 'planner', 'labProgress', 'notesDrawer'];
  for (const name of objectStores) {
    await store.clearStore(name);
    const data = parsed[name] || {};
    for (const [k, v] of Object.entries(data)) {
      await store.put(name, k, v);
    }
  }

  return { ok: true, summary };
}
