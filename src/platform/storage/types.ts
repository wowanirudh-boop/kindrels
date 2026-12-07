/**
 * Key-value text storage for saves. The engine's save system declares the same shape
 * (`SaveStorage` in src/engine/save/storage.ts); the platform may not import the engine,
 * so the two match structurally and the game layer passes one to the other.
 */
export interface KeyValueStorage {
  /** 'indexeddb', 'localstorage' or 'memory'. */
  readonly kind: string;
  /** False for the in-memory store: nothing survives a reload. */
  readonly persistent: boolean;
  get(key: string): Promise<string | null>;
  /** Atomically: the current value of `key` (if any) moves to `backupKey`, then `key` = `value`. */
  rotate(key: string, backupKey: string, value: string): Promise<void>;
  set(key: string, value: string): Promise<void>;
  delete(key: string): Promise<void>;
  keys(): Promise<string[]>;
}
