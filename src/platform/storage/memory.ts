import type { KeyValueStorage } from './types';

/** An in-memory store: Node tests, and the last resort when the browser offers no storage. */
export function createMemoryStorage(initial?: Iterable<[string, string]>): KeyValueStorage {
  const map = new Map<string, string>(initial);
  return {
    kind: 'memory',
    persistent: false,
    async get(key) {
      return map.get(key) ?? null;
    },
    async rotate(key, backupKey, value) {
      const old = map.get(key);
      if (old !== undefined) map.set(backupKey, old);
      map.set(key, value);
    },
    async set(key, value) {
      map.set(key, value);
    },
    async delete(key) {
      map.delete(key);
    },
    async keys() {
      return [...map.keys()];
    },
  };
}
