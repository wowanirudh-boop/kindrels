/**
 * Key-value text storage for saves: the contract's `SaveStorage` (get, rotate, delete) plus what
 * the platform adds to describe and manage the store.
 */
import type { SaveStorage } from '../../contracts/save';

export interface KeyValueStorage extends SaveStorage {
  /** 'indexeddb', 'localstorage' or 'memory'. */
  readonly kind: string;
  /** False for the in-memory store: nothing survives a reload. */
  readonly persistent: boolean;
  set(key: string, value: string): Promise<void>;
  keys(): Promise<string[]>;
}
