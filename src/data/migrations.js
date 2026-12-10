export const CURRENT_SCHEMA_VERSION = 1;

export const STORE_NAMES = [
  'activityLog',
  'problemNotes',
  'problemTags',
  'planner',
  'labProgress',
  'notesDrawer',
  'meta',
];

/**
 * Explicit schema migrations keyed by target version.
 * @type {Record<number, (db: IDBDatabase) => void>}
 */
export const MIGRATIONS = {
  1(db) {
    if (!db.objectStoreNames.contains('activityLog')) {
      db.createObjectStore('activityLog', { keyPath: 'id' });
    }
    for (const name of STORE_NAMES) {
      if (name === 'activityLog') continue;
      if (!db.objectStoreNames.contains(name)) {
        db.createObjectStore(name);
      }
    }
  },
};

/**
 * Run pending migrations on an IDBDatabase during onupgradeneeded.
 * @param {IDBDatabase} db
 * @param {number} oldVersion
 * @param {number} newVersion
 */
export function runIdbMigrations(db, oldVersion, newVersion) {
  for (let v = oldVersion + 1; v <= newVersion; v++) {
    const migrate = MIGRATIONS[v];
    if (typeof migrate === 'function') {
      migrate(db);
    }
  }
}
