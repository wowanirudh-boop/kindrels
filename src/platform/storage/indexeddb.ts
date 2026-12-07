import type { KeyValueStorage } from './types';

/** The database the game's saves live in. */
export const SAVE_DB_NAME = 'kindrels';
/** Named keys, each pointing at a record in the blob store. */
export const REFS_STORE = 'refs';
/** The texts themselves, under auto-incremented ids. */
export const BLOBS_STORE = 'blobs';
const DB_VERSION = 1;

function request<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function done(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error('transaction aborted'));
  });
}

/** Calls `then` with a request's result inside the same transaction. */
function on<T>(req: IDBRequest<T>, then: (value: T) => void): void {
  req.onsuccess = () => then(req.result);
}

const isBlobId = (x: unknown): x is number => typeof x === 'number';

/**
 * Opens (creating if needed) the save database. Rejects when IndexedDB is unavailable.
 *
 * Names point at blobs, so `rotate` writes the new text once and re-points the backup
 * name at the old blob instead of copying several megabytes. Every operation is one
 * transaction, so a crash leaves either the old pair or the new pair.
 */
export async function createIndexedDbStorage(
  dbName = SAVE_DB_NAME,
  factory: IDBFactory | undefined = globalThis.indexedDB,
): Promise<KeyValueStorage> {
  if (!factory) throw new Error('IndexedDB is not available');
  const open = factory.open(dbName, DB_VERSION);
  open.onupgradeneeded = () => {
    const db = open.result;
    if (!db.objectStoreNames.contains(REFS_STORE)) db.createObjectStore(REFS_STORE);
    if (!db.objectStoreNames.contains(BLOBS_STORE))
      db.createObjectStore(BLOBS_STORE, { autoIncrement: true });
  };
  const db = await request(open);

  const begin = (mode: IDBTransactionMode) => {
    const tx = db.transaction([REFS_STORE, BLOBS_STORE], mode);
    return { tx, refs: tx.objectStore(REFS_STORE), blobs: tx.objectStore(BLOBS_STORE), finished: done(tx) };
  };

  /** Points `key` at a new blob holding `value`, and returns the blob it pointed at before. */
  const write = (
    refs: IDBObjectStore,
    blobs: IDBObjectStore,
    key: string,
    value: string,
    then: (old: unknown) => void,
  ) => {
    on(refs.get(key), (old) => {
      on(blobs.add(value), (id) => {
        refs.put(id, key);
        then(old);
      });
    });
  };

  return {
    kind: 'indexeddb',
    persistent: true,
    async get(key) {
      const { refs, blobs, finished } = begin('readonly');
      let out: string | null = null;
      on(refs.get(key), (id) => {
        if (isBlobId(id))
          on(blobs.get(id), (v) => {
            out = typeof v === 'string' ? v : null;
          });
      });
      await finished;
      return out;
    },
    async rotate(key, backupKey, value) {
      const { refs, blobs, finished } = begin('readwrite');
      write(refs, blobs, key, value, (old) => {
        on(refs.get(backupKey), (oldBackup) => {
          if (isBlobId(old)) refs.put(old, backupKey);
          if (isBlobId(oldBackup) && isBlobId(old)) blobs.delete(oldBackup);
        });
      });
      await finished;
    },
    async set(key, value) {
      const { refs, blobs, finished } = begin('readwrite');
      write(refs, blobs, key, value, (old) => {
        if (isBlobId(old)) blobs.delete(old);
      });
      await finished;
    },
    async delete(key) {
      const { refs, blobs, finished } = begin('readwrite');
      on(refs.get(key), (id) => {
        if (isBlobId(id)) blobs.delete(id);
        refs.delete(key);
      });
      await finished;
    },
    async keys() {
      const { refs, finished } = begin('readonly');
      const ks = await request(refs.getAllKeys());
      await finished;
      return ks.filter((k): k is string => typeof k === 'string');
    },
  };
}
