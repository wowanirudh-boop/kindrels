/**
 * The region packs (track I6): everything the game needs from one region's content, read from
 * `content/regions/<r>/` as each region lane and T24 wrote it. The content registry (`CONTENT`)
 * has no region packs yet (its `trainers`, `halls` and `regions` maps are empty), so this module
 * collects them itself with `import.meta.glob`, by export shape rather than by name, so a
 * region's trainers, halls and championship staff are picked up the moment they merge, with no
 * edit here:
 *
 * - `region.ts`: the `RegionDef` (an object with `id`, `hubArea`, `venueArea`, `climateMap`);
 * - `habitats/*.ts`: every exported array of habitats (deduplicated by habitat id);
 * - `world/scripts.ts`: every exported array of `interact` triggers;
 * - `trainers/index.ts`: `*_TRAINERS` (every `TrainerDef`), `*_PLACEMENTS` (tiles), `*_HALLS`
 *   (`HallDef`s), `*_COUNCIL_IDS`, `*_CHAMPION_ID`, `*_ENTRANT_NAMES`, `*_RETURNING` and the
 *   roster-family function (`<region>RosterFamilies(db)`), all optional.
 */
import type { ContentDb } from '../../contracts/content';
import {
  type FamilyId,
  type HabitatId,
  REGION_IDS,
  type RegionId,
  type TrainerId,
  type TypeId,
} from '../../contracts/ids';
import type { HallDef, TrainerDef } from '../../contracts/trainer';
import type { HabitatDef, RegionCatalog, RegionDef } from '../../contracts/world';

export type Facing = 'up' | 'down' | 'left' | 'right';

/** Where a trainer stands (T24's `TrainerPlacement`). */
export interface TrainerPlacement {
  trainerId: string;
  areaId: string;
  x: number;
  y: number;
  facing: Facing;
}

/** A returning named entrant of the championship (T24's `*_RETURNING`). */
export interface ReturningEntrant {
  trainer: TrainerDef;
  tier: 'D' | 'C' | 'B' | 'A' | 'S';
}

export interface RosterFamilyLike {
  familyId: FamilyId;
  types: readonly TypeId[];
}

/** An interact trigger as the region lanes write it (the script engine takes it as it is). */
export interface RegionTrigger {
  id: string;
  on: string;
  region: RegionId | 'hub';
  script: readonly unknown[];
  [k: string]: unknown;
}

export interface RegionPack {
  id: RegionId;
  def: RegionDef;
  habitats: readonly HabitatDef[];
  triggers: readonly RegionTrigger[];
  /** The region's catalog (wild forms), when the habitats module exports one. */
  catalog?: RegionCatalog;
  trainers: readonly TrainerDef[];
  placements: readonly TrainerPlacement[];
  halls: readonly HallDef[];
  councilIds: readonly TrainerId[];
  championId?: TrainerId;
  entrantNames: readonly string[];
  returning: readonly ReturningEntrant[];
  rosterFamilies?: (db: Pick<ContentDb, 'families' | 'forms'>) => RosterFamilyLike[];
}

type Mod = Record<string, unknown>;

const regionMods = import.meta.glob('../../../content/regions/*/region.ts', { eager: true }) as Record<
  string,
  Mod
>;
const habitatMods = import.meta.glob('../../../content/regions/*/habitats/*.ts', { eager: true }) as Record<
  string,
  Mod
>;
const scriptMods = import.meta.glob('../../../content/regions/*/world/scripts.ts', { eager: true }) as Record<
  string,
  Mod
>;
const trainerMods = import.meta.glob('../../../content/regions/*/trainers/index.ts', {
  eager: true,
}) as Record<string, Mod>;

/** The region folder a glob path names. */
function folderOf(path: string): string {
  const m = /\/regions\/([^/]+)\//.exec(path);
  return m?.[1] ?? '';
}

function modsFor(mods: Record<string, Mod>, folder: string): Mod[] {
  return Object.keys(mods)
    .sort()
    .filter((p) => folderOf(p) === folder)
    .map((p) => mods[p] as Mod);
}

/** Exports whose name ends with `suffix`, in name order. */
function exportsEnding(mod: Mod, suffix: string): unknown[] {
  return Object.keys(mod)
    .filter((k) => k.endsWith(suffix))
    .sort()
    .map((k) => mod[k]);
}

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null;

function isRegionDef(x: unknown): x is RegionDef {
  return isObj(x) && typeof x.id === 'string' && 'hubArea' in x && 'venueArea' in x && 'climateMap' in x;
}

function isHabitat(x: unknown): x is HabitatDef {
  return isObj(x) && typeof x.id === 'string' && Array.isArray(x.slots) && typeof x.method === 'string';
}

function isTrainerDef(x: unknown): x is TrainerDef {
  return isObj(x) && typeof x.id === 'string' && typeof x.role === 'string' && isObj(x.team);
}

function isHallDef(x: unknown): x is HallDef {
  return isObj(x) && typeof x.hallMasterId === 'string' && Array.isArray(x.juniorTrainerIds);
}

function isPlacement(x: unknown): x is TrainerPlacement {
  return isObj(x) && typeof x.trainerId === 'string' && typeof x.areaId === 'string';
}

function isTrigger(x: unknown): x is RegionTrigger {
  return isObj(x) && typeof x.id === 'string' && typeof x.on === 'string' && Array.isArray(x.script);
}

function isCatalog(x: unknown): x is RegionCatalog {
  return isObj(x) && Array.isArray(x.exclusive) && Array.isArray(x.shared);
}

const arraysOf = <T>(values: unknown[], guard: (x: unknown) => x is T): T[] =>
  values.filter(Array.isArray).flatMap((a) => ((a as unknown[]).every(guard) ? (a as T[]) : []));

function uniqueById<T>(list: readonly T[], key: (t: T) => string): T[] {
  const seen = new Map<string, T>();
  for (const t of list) if (!seen.has(key(t))) seen.set(key(t), t);
  return [...seen.values()];
}

function buildPack(folder: string): RegionPack | null {
  const def = modsFor(regionMods, folder)
    .flatMap((m) => Object.values(m))
    .find(isRegionDef);
  if (!def) return null;
  const habMods = modsFor(habitatMods, folder);
  const habitats = uniqueById(
    arraysOf(
      habMods.flatMap((m) => exportsEnding(m, '_HABITATS')),
      isHabitat,
    ),
    (h) => h.id as string,
  );
  const catalog = habMods.flatMap((m) => exportsEnding(m, '_CATALOG')).find(isCatalog);
  const triggers = uniqueById(
    arraysOf(
      modsFor(scriptMods, folder).flatMap((m) => Object.values(m)),
      isTrigger,
    ).filter((t) => t.on === 'interact'),
    (t) => t.id,
  );
  const tm = modsFor(trainerMods, folder)[0] ?? {};
  const trainers = uniqueById(arraysOf(exportsEnding(tm, '_TRAINERS'), isTrainerDef), (t) => t.id as string);
  const staff = arraysOf(exportsEnding(tm, '_CHAMPIONSHIP_STAFF'), isTrainerDef);
  const allTrainers = uniqueById([...trainers, ...staff], (t) => t.id as string);
  const placements = arraysOf(exportsEnding(tm, '_PLACEMENTS'), isPlacement);
  const halls = arraysOf(exportsEnding(tm, '_HALLS'), isHallDef);
  const councilIds = (exportsEnding(tm, '_COUNCIL_IDS').find(Array.isArray) ?? []) as TrainerId[];
  const championId = exportsEnding(tm, '_CHAMPION_ID').find((x) => typeof x === 'string') as
    | TrainerId
    | undefined;
  const entrantNames = (exportsEnding(tm, '_ENTRANT_NAMES').find(Array.isArray) ?? []) as string[];
  const returning = (exportsEnding(tm, '_RETURNING').find(Array.isArray) ?? []) as ReturningEntrant[];
  const rosterFamilies = Object.keys(tm)
    .filter((k) => k.endsWith('RosterFamilies') && typeof tm[k] === 'function')
    .map((k) => tm[k] as RegionPack['rosterFamilies'])[0];
  // Hall order is the region's `hallIds` (story order); halls it does not list follow.
  const order = new Map(def.hallIds.map((id, i) => [id as string, i]));
  const sortedHalls = [...halls].sort(
    (a, b) => (order.get(a.id) ?? 99) - (order.get(b.id) ?? 99) || (a.id < b.id ? -1 : 1),
  );
  return {
    id: def.id,
    def,
    habitats,
    triggers,
    ...(catalog ? { catalog } : {}),
    trainers: allTrainers,
    placements,
    halls: sortedHalls,
    councilIds,
    ...(championId ? { championId } : {}),
    entrantNames,
    returning,
    ...(rosterFamilies ? { rosterFamilies } : {}),
  };
}

let cached: ReadonlyMap<RegionId, RegionPack> | null = null;

/** Every region pack, in the canonical region order (`REGION_IDS`). */
export function regionPacks(): ReadonlyMap<RegionId, RegionPack> {
  if (cached) return cached;
  const folders = new Set(Object.keys(regionMods).map(folderOf));
  const out = new Map<RegionId, RegionPack>();
  for (const id of REGION_IDS) {
    if (!folders.has(id)) continue;
    const p = buildPack(id);
    if (p) out.set(p.id, p);
  }
  cached = out;
  return out;
}

export function regionPack(id: RegionId | string): RegionPack | undefined {
  return regionPacks().get(id as RegionId);
}

/**
 * Every region's habitats. With `forms`, only catalog forms spawn (track I6 goal 5): slots naming
 * a form the database lacks (a region still on stand-in forms) are dropped, and a habitat left
 * empty is dropped with them.
 */
export function allHabitats(forms?: Pick<ContentDb['forms'], 'has'>): HabitatDef[] {
  const all = uniqueById(
    [...regionPacks().values()].flatMap((p) => p.habitats),
    (h) => h.id as HabitatId as string,
  );
  if (!forms) return all;
  return all
    .map((h) => {
      const slots = h.slots.filter((s) => forms.has(s.formId));
      return slots.length === h.slots.length ? h : { ...h, slots };
    })
    .filter((h) => h.slots.length > 0);
}

/** Every region's trainers (region data; the slice's stand-ins are added by the caller). */
export function allRegionTrainers(): TrainerDef[] {
  return [...regionPacks().values()].flatMap((p) => p.trainers);
}

/** Every region's halls. */
export function allHalls(): HallDef[] {
  return [...regionPacks().values()].flatMap((p) => p.halls);
}

/** The hall a trainer belongs to (master or hall trainer), if any. */
export function hallOfTrainer(id: TrainerId | string): HallDef | undefined {
  return allHalls().find((h) => h.hallMasterId === id || (h.juniorTrainerIds as string[]).includes(id));
}

/** True when the region has its own trainers from T24 (the slice's stand-ins then step aside). */
export function hasRegionTrainers(id: RegionId | string): boolean {
  return (regionPack(id)?.trainers.length ?? 0) > 0;
}
