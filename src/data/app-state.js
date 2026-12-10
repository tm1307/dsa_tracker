import {
  createActivityEvent,
  deriveCompanySolvedSet,
  deriveCompletedLabsSet,
  deriveCpSolvedSet,
  deriveDevSubjectDoneSet,
  deriveLabTasksPassedSet,
  deriveSolvedSet,
  deriveStreak,
  deriveSubjectDoneSet,
  deriveXpAndLevel,
} from '../core/index.js';
import { exportAllProgress, importAllProgress } from './export-import.js';
import { importLegacyStorage } from './legacy-import.js';
import { createMemoryStore, openIndexedDbStore } from './store.js';

let _storePromise = null;
let _state = {
  ready: false,
  activityLog: [],
  problemNotes: {},
  problemTags: {},
  planner: {},
  labProgress: {},
  notesDrawer: { studyNotes: [], patternBookmarks: [] },
};
const _listeners = new Set();

function notify() {
  for (const fn of _listeners) {
    try {
      fn(_state);
    } catch (err) {
      console.error('[AlgoNova state listener]', err);
    }
  }
}

async function getStore() {
  if (!_storePromise) {
    _storePromise = (async () => {
      let store;
      try {
        store = await openIndexedDbStore('algonova_db');
      } catch {
        store = createMemoryStore();
      }
      try {
        await importLegacyStorage(window.localStorage, store);
      } catch (err) {
        console.error('[AlgoNova legacy import]', err);
      }
      await reloadFromStore(store);
      return store;
    })();
  }
  return _storePromise;
}

async function reloadFromStore(store) {
  const [activityLog, problemNotes, problemTags, planner, labProgress, notesDrawer] =
    await Promise.all([
      store.getLog(),
      store.getAllEntries('problemNotes'),
      store.getAllEntries('problemTags'),
      store.getAllEntries('planner'),
      store.getAllEntries('labProgress'),
      store.getAllEntries('notesDrawer'),
    ]);

  _state = {
    ready: true,
    activityLog,
    problemNotes,
    problemTags,
    planner,
    labProgress,
    notesDrawer: {
      studyNotes: Array.isArray(notesDrawer.studyNotes) ? notesDrawer.studyNotes : [],
      patternBookmarks: Array.isArray(notesDrawer.patternBookmarks)
        ? notesDrawer.patternBookmarks
        : [],
    },
  };
  notify();
}

export async function initAppState() {
  await getStore();
  return _state;
}

export function getAppState() {
  return _state;
}

export function subscribeAppState(fn) {
  _listeners.add(fn);
  return () => _listeners.delete(fn);
}

export function getDerivedSummary() {
  const { activityLog } = _state;
  return {
    solvedSet: deriveSolvedSet(activityLog),
    companySolvedSet: deriveCompanySolvedSet(activityLog),
    cpSolvedSet: deriveCpSolvedSet(activityLog),
    subjectDoneSet: deriveSubjectDoneSet(activityLog),
    devSubjectDoneSet: deriveDevSubjectDoneSet(activityLog),
    labTasksPassedSet: deriveLabTasksPassedSet(activityLog),
    completedLabsSet: deriveCompletedLabsSet(activityLog),
    streak: deriveStreak(activityLog),
    xp: deriveXpAndLevel(activityLog),
  };
}

export async function recordActivity(kind, refId) {
  const store = await getStore();
  const ev = createActivityEvent({ kind, refId: String(refId) });
  await store.appendLog(ev);
  _state = { ..._state, activityLog: [..._state.activityLog, ev] };
  notify();
  return ev;
}

export async function toggleActivity(addKind, removeKind, refId, currentlyActive) {
  return recordActivity(currentlyActive ? removeKind : addKind, refId);
}

export async function saveProblemNote(id, text) {
  const store = await getStore();
  const key = String(id);
  const val = String(text || '');
  const next = { ..._state.problemNotes };
  if (val.trim()) {
    await store.put('problemNotes', key, val);
    next[key] = val;
  } else {
    await store.delete('problemNotes', key);
    delete next[key];
  }
  _state = { ..._state, problemNotes: next };
  notify();
}

export async function toggleProblemTag(id, tagKey) {
  const store = await getStore();
  const key = String(id);
  const current = Array.isArray(_state.problemTags[key]) ? [..._state.problemTags[key]] : [];
  const idx = current.indexOf(tagKey);
  if (idx >= 0) current.splice(idx, 1);
  else current.push(tagKey);

  const next = { ..._state.problemTags };
  if (current.length > 0) {
    await store.put('problemTags', key, current);
    next[key] = current;
  } else {
    await store.delete('problemTags', key);
    delete next[key];
  }
  _state = { ..._state, problemTags: next };
  notify();
}

export async function savePlannerEntry(key, value) {
  const store = await getStore();
  await store.put('planner', key, value);
  _state = { ..._state, planner: { ..._state.planner, [key]: value } };
  notify();
}

export async function saveLabProgress(labId, value) {
  const store = await getStore();
  await store.put('labProgress', String(labId), value);
  _state = { ..._state, labProgress: { ..._state.labProgress, [String(labId)]: value } };
  notify();
}

export async function saveNotesDrawerData(key, value) {
  const store = await getStore();
  await store.put('notesDrawer', key, value);
  _state = { ..._state, notesDrawer: { ..._state.notesDrawer, [key]: value } };
  notify();
}

export async function exportUserBackup() {
  const store = await getStore();
  return exportAllProgress(store);
}

export async function importUserBackup(jsonText, confirmFn) {
  const store = await getStore();
  const result = await importAllProgress(store, jsonText, confirmFn);
  if (result.ok) {
    await reloadFromStore(store);
  }
  return result;
}
