/** The registered save slices (REVIEW.md C15). Each area registers its own slice. */
import { isSliceKey, type SaveSlice, type SliceKey, sliceVersionConsistent } from '../../contracts/save';

// The registry stores slices of different data types side by side.
// biome-ignore lint/suspicious/noExplicitAny: a heterogeneous list; each slice checks its own data.
export type AnySlice = SaveSlice<any>;

export interface SliceRegistry {
  register<T>(slice: SaveSlice<T>): SaveSlice<T>;
  get(key: string): AnySlice | undefined;
  /** In registration order. */
  all(): readonly AnySlice[];
}

/** Checks a slice definition; throws on a duplicate key, a bad key or an inconsistent version. */
export function checkSlice(slice: AnySlice): void {
  if (!isSliceKey(slice.key)) throw new Error(`save slice "${slice.key}" is not a known slice key`);
  if (!sliceVersionConsistent(slice))
    throw new Error(
      `save slice "${slice.key}": version ${slice.version} must equal migrations.length + 1 (${slice.migrations.length + 1})`,
    );
}

export function createSliceRegistry(slices: readonly AnySlice[] = []): SliceRegistry {
  const byKey = new Map<SliceKey, AnySlice>();
  const registry: SliceRegistry = {
    register(slice) {
      checkSlice(slice);
      if (byKey.has(slice.key)) throw new Error(`save slice "${slice.key}" is registered twice`);
      byKey.set(slice.key, slice);
      return slice;
    },
    get(key) {
      return isSliceKey(key) ? byKey.get(key) : undefined;
    },
    all() {
      return [...byKey.values()];
    },
  };
  for (const s of slices) registry.register(s);
  return registry;
}
