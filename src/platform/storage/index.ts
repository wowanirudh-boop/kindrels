import { createIndexedDbStorage } from './indexeddb';
import { createLocalStorage } from './localstorage';
import { createMemoryStorage } from './memory';
import type { KeyValueStorage } from './types';

export { BLOBS_STORE, createIndexedDbStorage, REFS_STORE, SAVE_DB_NAME } from './indexeddb';
export { createLocalStorage, LOCAL_STORAGE_PREFIX } from './localstorage';
export { createMemoryStorage } from './memory';
export type { KeyValueStorage } from './types';

/**
 * The best storage the browser offers: IndexedDB, then localStorage, then memory. The
 * caller should warn the player when the result is not `persistent`.
 */
export async function openSaveStorage(): Promise<KeyValueStorage> {
  try {
    return await createIndexedDbStorage();
  } catch {
    try {
      return createLocalStorage();
    } catch {
      return createMemoryStorage();
    }
  }
}
