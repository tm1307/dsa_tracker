import { CURRENT_SCHEMA_VERSION, STORE_NAMES, runIdbMigrations } from './migrations.js';

/**
 * In-memory implementation of the AlgoNova store interface for Node/Vitest tests.
 * @returns {{
 *   get: (store: string, key: string) => Promise<unknown>,
 *   put: (store: string, key: string, value: unknown) => Promise<void>,
 *   delete: (store: string, key: string) => Promise<void>,
 *   getAllEntries: (store: string) => Promise<Record<string, unknown>>,
 *   appendLog: (event: { id: string, ts: number, kind: string, refId: string }) => Promise<void>,
 *   getLog: () => Promise<Array<{ id: string, ts: number, kind: string, refId: string }>>,
 *   replaceLog: (items: Array<{ id: string, ts: number, kind: string, refId: string }>) => Promise<void>,
 *   clearStore: (store: string) => Promise<void>,
 *   close: () => void,
 * }}
 */
export function createMemoryStore() {
  const tables = new Map(STORE_NAMES.map((name) => [name, new Map()]));
  const table = (name) => {
    if (!tables.has(name)) throw new Error(`Unknown store: ${name}`);
    return tables.get(name);
  };
  return {
    async get(store, key) {
      return table(store).get(String(key));
    },
    async put(store, key, value) {
      table(store).set(String(key), structuredClone(value));
    },
    async delete(store, key) {
      table(store).delete(String(key));
    },
    async getAllEntries(store) {
      return Object.fromEntries(
        [...table(store).entries()].map(([k, v]) => [k, structuredClone(v)])
      );
    },
    async appendLog(event) {
      table('activityLog').set(event.id, structuredClone(event));
    },
    async getLog() {
      return [...table('activityLog').values()].map((v) => structuredClone(v));
    },
    async replaceLog(items) {
      const t = table('activityLog');
      t.clear();
      for (const item of items) t.set(item.id, structuredClone(item));
    },
    async clearStore(store) {
      table(store).clear();
    },
    close() {},
  };
}

function wrapReq(req) {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

/**
 * Open the IndexedDB store implementing the same async interface as createMemoryStore.
 * @param {string} [dbName]
 * @returns {Promise<ReturnType<typeof createMemoryStore>>}
 */
export function openIndexedDbStore(dbName = 'algonova_db') {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is unavailable in this environment'));
      return;
    }
    const req = indexedDB.open(dbName, CURRENT_SCHEMA_VERSION);
    req.onupgradeneeded = (ev) => {
      runIdbMigrations(req.result, ev.oldVersion || 0, CURRENT_SCHEMA_VERSION);
    };
    req.onerror = () => reject(req.error);
    req.onsuccess = () => {
      const db = req.result;
      const runTx = (store, mode, fn) =>
        new Promise((res, rej) => {
          const tx = db.transaction(store, mode);
          const os = tx.objectStore(store);
          let out;
          Promise.resolve(fn(os))
            .then((val) => {
              out = val;
            })
            .catch(rej);
          tx.oncomplete = () => res(out);
          tx.onerror = () => rej(tx.error);
        });

      resolve({
        get: (store, key) => runTx(store, 'readonly', (os) => wrapReq(os.get(String(key)))),
        put: (store, key, value) =>
          runTx(store, 'readwrite', (os) => wrapReq(os.put(value, String(key)))),
        delete: (store, key) => runTx(store, 'readwrite', (os) => wrapReq(os.delete(String(key)))),
        getAllEntries: (store) =>
          runTx(store, 'readonly', async (os) => {
            const [keys, vals] = await Promise.all([
              wrapReq(os.getAllKeys()),
              wrapReq(os.getAll()),
            ]);
            const obj = {};
            for (let i = 0; i < keys.length; i++) obj[String(keys[i])] = vals[i];
            return obj;
          }),
        appendLog: (event) => runTx('activityLog', 'readwrite', (os) => wrapReq(os.put(event))),
        getLog: () => runTx('activityLog', 'readonly', (os) => wrapReq(os.getAll())),
        replaceLog: (items) =>
          runTx('activityLog', 'readwrite', (os) => {
            os.clear();
            for (const item of items) os.put(item);
          }),
        clearStore: (store) => runTx(store, 'readwrite', (os) => wrapReq(os.clear())),
        close: () => db.close(),
      });
    };
  });
}
