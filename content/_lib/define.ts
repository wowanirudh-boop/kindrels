/**
 * Helpers content files use to define packs. A content file writes plain strings for ids;
 * the helper brands them, marks the pack for the registry and attaches the module's
 * provenance. The registry checks the id format and every reference.
 *
 *   export const MOVES = defineContent('move', PROVENANCE, [{ id: 'tide-lash', ... }]);
 */
import type { AreaSource } from '../../src/contracts/area';
import type { FormArt, FormArtModule } from '../../src/contracts/art';
import {
  type ContentEntryMap,
  type ContentKind,
  type ContentPack,
  PACK_MARK,
} from '../../src/contracts/content';
import type { FamilyData } from '../../src/contracts/form';
import type { Brand } from '../../src/contracts/ids';
import type { Provenance } from '../../src/contracts/provenance';
import type { TypeChart } from '../../src/contracts/typechart';

/** T with every branded id written as a plain string (arrays may be readonly, e.g. `as const`). */
export type Raw<T> =
  T extends Brand<string>
    ? string
    : T extends (...args: never[]) => unknown
      ? T
      : T extends readonly unknown[]
        ? { readonly [K in keyof T]: Raw<T[K]> }
        : T extends object
          ? { readonly [K in keyof T as K extends Brand<string> ? string : K]: Raw<T[K]> }
          : T;

/** Brands the ids in raw content. The registry validates them when it builds the database. */
function brand<T>(raw: Raw<T>): T {
  return raw as unknown as T;
}

export function defineContent<K extends ContentKind>(
  kind: K,
  provenance: Provenance,
  entries: readonly Raw<ContentEntryMap[K]>[],
): ContentPack<K> {
  return Object.freeze({
    [PACK_MARK]: 1 as const,
    kind,
    provenance,
    entries: entries.map((e) => brand<ContentEntryMap[K]>(e)),
  });
}

/** One family and all its forms (`content/families/<id>/data.ts`). */
export function defineFamily(provenance: Provenance, data: Raw<FamilyData>): ContentPack<'family'> {
  return defineContent('family', provenance, [data]);
}

/** The type chart (`content/types`); the registry accepts exactly one. */
export function defineTypeChart(provenance: Provenance, chart: TypeChart): ContentPack<'typeChart'> {
  return defineContent('typeChart', provenance, [chart]);
}

/** A family's art (`content/families/<id>/art.ts`). Art loads lazily, outside the registry. */
export function defineArt(provenance: Provenance, arts: readonly Raw<FormArt>[]): FormArtModule {
  return Object.freeze({ provenance, arts: arts.map((a) => brand<FormArt>(a)) });
}

/**
 * One Area (`content/regions/<id>/world/<area>.area.ts` exports `AREA = defineArea({...})`).
 * Areas are not registry packs: the area compile step (`npm run areas`) finds and checks them,
 * and the game loads them on demand.
 */
export function defineArea(area: AreaSource): AreaSource {
  return area;
}
