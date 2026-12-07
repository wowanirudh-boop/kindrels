/**
 * Test helpers for the save system, usable from any layer's tests: a map-backed
 * `SaveStorage` with fault injection. Not used by the game.
 */
import type { SaveStorage } from './storage';

export interface MapSaveStorage extends SaveStorage {
  readonly map: Map<string, string>;
}

export function createMapSaveStorage(): MapSaveStorage {
  const map = new Map<string, string>();
  return {
    map,
    async get(key) {
      return map.get(key) ?? null;
    },
    async rotate(key, backupKey, value) {
      const old = map.get(key);
      if (old !== undefined) map.set(backupKey, old);
      map.set(key, value);
    },
    async delete(key) {
      map.delete(key);
    },
  };
}
