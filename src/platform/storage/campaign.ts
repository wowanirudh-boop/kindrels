import type { SaveStorage } from '../../contracts/save';
import { createIndexedDbStorage } from './indexeddb';

// Keep existing slots in place until this browser can no longer fit a save and its
// backup. Once a slot moves, both copies stay together in IndexedDB.
export function campaignStorage(legacy: SaveStorage): SaveStorage {
  const db = createIndexedDbStorage('kindrels-campaign').catch(() => null);
  return {
    async get(key) {
      const store = await db;
      return (await store?.get(key)) ?? legacy.get(key);
    },
    async rotate(key, backup, value) {
      const store = await db;
      if (!store) return legacy.rotate(key, backup, value);
      if ((await store.get(key)) === null) {
        try {
          return await legacy.rotate(key, backup, value);
        } catch (error) {
          if (!(error instanceof DOMException && error.name === 'QuotaExceededError')) throw error;
        }
        const old = await legacy.get(key);
        if (old !== null) await store.set(key, old);
      }
      await store.rotate(key, backup, value);
      await legacy.delete(key);
      await legacy.delete(backup);
    },
    async delete(key) {
      await legacy.delete(key);
      await (await db)?.delete(key);
    },
  };
}
