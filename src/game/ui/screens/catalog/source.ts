/**
 * Catalog sources (track T26): from live game data (a content database plus the owned Kindrels,
 * and the `catalog` save slice once the game keeps one), or the 800-form fixture for review and
 * the browser checks.
 *
 * FIXTURE: the fixture keeps the screens' 30 pilot forms (they have art) and fills the field
 * index up to 800 with plain synthetic forms named "Fixture 123" in 392 families, 45 per region
 * plus 32 legendary families, and a 200-form catalog per region. Every value in it is a fixture
 * value, not content.
 */
import type { ContentDb } from '../../../../contracts/content';
import type { BaseStats, FamilyDef, FormDef, FormStage } from '../../../../contracts/form';
import {
  type ArchetypeId,
  type FamilyId,
  type FormId,
  familyId,
  formId,
  REGION_IDS,
  type RegionId,
  TYPE_IDS,
  type TypeId,
} from '../../../../contracts/ids';
import type { Kindrel } from '../../../../contracts/kindrel';
import type { CatalogState } from '../../../../contracts/save';
import type { HabitatDef, RegionCatalog } from '../../../../contracts/world';
import { fnv1a32 } from '../../../../engine/rng';
import { fixtureState } from '../fixtures';
import { orderedRegions, worldData } from '../map/regions';
import type { CatalogDb, CatalogSource } from './model';
import { seenAndCaught } from './model';

/** Areas placing each habitat, from the region data. */
function habitatAreaIndex(): Map<string, { id: string; name: string; regionId: string }[]> {
  const out = new Map<string, { id: string; name: string; regionId: string }[]>();
  for (const a of worldData().areas.values())
    for (const hid of a.habitats) {
      const list = out.get(hid) ?? [];
      list.push({ id: a.id, name: a.name, regionId: a.regionId });
      out.set(hid, list);
    }
  return out;
}

/** The region ids the Catalog lists: from region data, else the contract's eight. */
function regionList(): RegionId[] {
  const known = orderedRegions(worldData().regions).map((r) => r.id);
  return known.length ? known : [...REGION_IDS];
}

/** A source over live data: a content database and the player's Kindrels. */
export function catalogSource(
  db: Pick<ContentDb, 'forms' | 'families' | 'items' | 'moves' | 'catalogs'>,
  kindrels: readonly Kindrel[],
  state?: CatalogState | null,
): CatalogSource {
  const w = worldData();
  return {
    db,
    ...seenAndCaught(db, kindrels, state),
    habitats: w.habitats,
    habitatAreas: habitatAreaIndex(),
    regions: regionList(),
  };
}

// ---- Fixture ----------------------------------------------------------------------------------

/** The full game's form count (design document v0.50). */
export const FIXTURE_FORMS = 800;
/** Families per region in the fixture (45 per region, 392 in all with the legendaries). */
export const FIXTURE_FAMILIES_PER_REGION = 45;
export const FIXTURE_LEGENDARY_FAMILIES = 32;
/** Forms per region catalog (design document v0.50). */
export const FIXTURE_REGION_FORMS = 200;

const pad3 = (n: number) => String(n).padStart(3, '0');

function fixtureBase(seed: number, stage: FormStage): BaseStats {
  const total = 260 + stage * 90;
  const w = [0, 1, 2, 3, 4, 5].map((i) => 8 + ((seed >>> (i * 4)) & 15));
  const sum = w.reduce((a, b) => a + b, 0);
  const v = w.map((x) => Math.floor((x / sum) * total));
  return { hp: v[0] ?? 0, atk: v[1] ?? 0, def: v[2] ?? 0, spa: v[3] ?? 0, spd: v[4] ?? 0, spe: v[5] ?? 0 };
}

/** Family sizes for the synthetic families: 30 of three forms, 330 of two, 20 of one. */
function syntheticSizes(families: number, forms: number): number[] {
  // x of 3, y of 2, z of 1: x + y + z = families, 3x + 2y + z = forms.
  const x = 30;
  const y = forms - families - 2 * x;
  const z = families - x - y;
  if (y < 0 || z < 0) throw new Error('catalog fixture: impossible family sizes');
  const sizes = [...Array(x).fill(3), ...Array(y).fill(2), ...Array(z).fill(1)] as number[];
  // Interleave deterministically so stages mix along the index.
  return sizes.sort((a, b) => fnv1a32(`s${a}${b}`) - fnv1a32(`s${b}${a}`) || a - b);
}

export interface CatalogFixture {
  source: CatalogSource;
  /** The fixture database (for the detail page's item and move names). */
  db: CatalogDb;
}

/**
 * The 800-form fixture. `caughtShare` and `seenShare` (0..1) set how much is filled in;
 * `empty` gives a new game's catalog (nothing seen).
 */
export function catalogFixture(o: { empty?: boolean } = {}): CatalogFixture {
  const fx = fixtureState();
  const base = fx.db;
  const forms = new Map<FormId, FormDef>(base.forms);
  const families = new Map<FamilyId, FamilyDef>(base.families);
  const regions = [...REGION_IDS];
  const homeCount = new Map<RegionId, number>(regions.map((r) => [r, 0]));
  for (const f of families.values()) homeCount.set(f.homeRegion, (homeCount.get(f.homeRegion) ?? 0) + 1);

  const synthFamilies =
    regions.length * FIXTURE_FAMILIES_PER_REGION + FIXTURE_LEGENDARY_FAMILIES - families.size;
  const sizes = syntheticSizes(synthFamilies, FIXTURE_FORMS - forms.size);
  let index = Math.max(0, ...[...forms.values()].map((f) => f.index));
  const paths = (base.forms.values().next().value as FormDef).talentPaths as readonly [
    ArchetypeId,
    ArchetypeId,
    ArchetypeId,
  ];
  sizes.forEach((size, fi) => {
    // Fill the regions to 45 home families each, then the legendary families.
    const home =
      regions.find((r) => (homeCount.get(r) ?? 0) < FIXTURE_FAMILIES_PER_REGION) ??
      (regions[fi % regions.length] as RegionId);
    const legendary = !regions.some((r) => (homeCount.get(r) ?? 0) < FIXTURE_FAMILIES_PER_REGION);
    homeCount.set(home, (homeCount.get(home) ?? 0) + 1);
    const famId = familyId(`fx-fam-${pad3(fi + 1)}`);
    const h = fnv1a32(famId);
    const t1 = TYPE_IDS[h % TYPE_IDS.length] as TypeId;
    const t2 = TYPE_IDS[(h >>> 8) % TYPE_IDS.length] as TypeId;
    const ids: FormId[] = [];
    for (let s = 0; s < size; s++) {
      const n = ++index;
      const id = formId(`fx-${pad3(n)}`);
      ids.push(id);
      const stage = (s + 1) as FormStage;
      const types: FormDef['types'] = stage > 1 && t2 !== t1 && (h >>> 16) % 3 === 0 ? [t1, t2] : [t1];
      forms.set(id, {
        id,
        index: n,
        familyId: famId,
        stage,
        final: s === size - 1,
        name: `Fixture ${pad3(n)}`,
        types,
        base: fixtureBase(fnv1a32(id), stage),
        anatomy: ['legs'],
        captureResistance: 30 + stage * 15,
        xpYield: legendary ? 1.5 : stage === 1 ? 0.8 : stage === 2 ? 1 : 1.25,
        talentPaths: paths,
        talentExtras: [],
        learnset: [],
        teachable: [],
        evolutions: [],
        obtain: [legendary ? 'legendary' : 'wild'],
        ...(legendary ? { legendary: true } : {}),
      });
    }
    // A plain chain; every family of three branches at its last edge in one family of ten.
    ids.forEach((id, i) => {
      const next = ids[i + 1];
      const f = forms.get(id) as FormDef;
      if (next)
        forms.set(id, {
          ...f,
          evolutions: [
            { to: next, ep: 80 + 40 * i, conditions: i === 1 ? [{ kind: 'weather', weather: 'rain' }] : [] },
          ],
        });
    });
    families.set(famId, {
      id: famId,
      root: ids[0] as FormId,
      forms: ids,
      homeRegion: home,
      branching: false,
    });
  });

  // Region catalogs: the home families' forms (legendaries included, exclusive to their home as in
  // the real catalogs), then shared forms from the next regions, to 200. Every form is in one.
  const all = [...forms.values()].sort((a, b) => a.index - b.index);
  const catalogs = new Map<RegionId, RegionCatalog>();
  regions.forEach((r, ri) => {
    const exclusive = all.filter((f) => families.get(f.familyId)?.homeRegion === r).map((f) => f.id);
    const shared: FormId[] = [];
    for (let step = 1; exclusive.length + shared.length < FIXTURE_REGION_FORMS && step < all.length; step++) {
      const f = all[(ri * 97 + step * 7) % all.length] as FormDef;
      if (families.get(f.familyId)?.homeRegion !== r && !shared.includes(f.id)) shared.push(f.id);
    }
    catalogs.set(r, { regionId: r, exclusive, shared });
  });

  const db: CatalogDb = { forms, families, items: base.items, moves: base.moves, catalogs };
  const live = seenAndCaught(db, [...fx.party, ...fx.storage]);
  if (!o.empty)
    for (const f of all) {
      const h = fnv1a32(`seen:${f.id}`) % 100;
      if (h < 30) live.caught.add(f.id);
      if (h < 58) live.seen.add(f.id);
    }
  else {
    live.caught.clear();
    live.seen.clear();
    live.caughtAt.clear();
  }
  // Fixture habitats: each region's first ten exclusive forms live in one habitat of its region,
  // placed in the region's first route when region data has one.
  const habitats = new Map<string, HabitatDef>();
  const habitatAreas = new Map<string, { id: string; name: string; regionId: string }[]>();
  const routes = [...worldData().areas.values()].filter((a) => a.kind === 'route');
  for (const r of regions) {
    const id = `fx-${r}-meadow`;
    habitats.set(id, {
      id: id as HabitatDef['id'],
      regionId: r,
      climate: 'plains',
      biome: 'fixture meadow',
      underground: false,
      method: 'walk',
      slots: (catalogs.get(r)?.exclusive ?? []).slice(0, 10).map((formId) => ({
        formId,
        weight: 10,
        relLevel: [100, 400],
        rarity: 'common',
      })),
    });
    const route = routes.find((a) => a.regionId === r);
    if (route) habitatAreas.set(id, [{ id: route.id, name: route.name, regionId: r }]);
  }
  return {
    db,
    source: { db, ...live, habitats, habitatAreas, regions },
  };
}
