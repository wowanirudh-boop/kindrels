import type { KeyValueStorage } from './types';

/** Prefix that keeps the game's keys apart from anything else on the origin. */
export const LOCAL_STORAGE_PREFIX = 'kindrels:';

/**
 * The fallback when IndexedDB is missing. Synchronous and capped at about 5 M characters
 * per origin, so large collections may not fit; `rotate` writes the backup first so a
 * quota failure on the second write still leaves the previous save in the backup key.
 */
export function createLocalStorage(ls: Storage | undefined = globalThis.localStorage): KeyValueStorage {
  if (!ls) throw new Error('localStorage is not available');
  const k = (key: string) => LOCAL_STORAGE_PREFIX + key;
  return {
    kind: 'localstorage',
    persistent: true,
    async get(key) {
      return ls.getItem(k(key));
    },
    async rotate(key, backupKey, value) {
      const old = ls.getItem(k(key));
      if (old !== null) ls.setItem(k(backupKey), old);
      ls.setItem(k(key), value);
    },
    async set(key, value) {
      ls.setItem(k(key), value);
    },
    async delete(key) {
      ls.removeItem(k(key));
    },
    async keys() {
      const out: string[] = [];
      for (let i = 0; i < ls.length; i++) {
        const key = ls.key(i);
        if (key?.startsWith(LOCAL_STORAGE_PREFIX)) out.push(key.slice(LOCAL_STORAGE_PREFIX.length));
      }
      return out;
    },
  };
}
