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
 *   roster-family function (`<region>RosterFamilies(db)`), all optional;
 * - `starters.ts`: `STARTERS`, the region's own ten first partners (owner direction v0.89,
 *   track STARTERS-CORE; species by track STARTERS-DATA). Every region must have one.
 */

import { YOUNG_LEGENDARY_HABITATS } from '../../../content/catalog/youngLegendaries';
import { CONTENT } from '../../../content/index';
import { withCouncilPlan } from '../../../content/story/councilPlans';
import type { ContentDb } from '../../contracts/content';
import type { FamilyData } from '../../contracts/form';
import {
  type FamilyId,
  type FormId,
  type HabitatId,
  REGION_IDS,
  type RegionId,
  type TrainerId,
  type TypeId,
} from '../../contracts/ids';
import { type Difficulty, type HallDef, type TrainerDef, trainerOnDifficulty } from '../../contracts/trainer';
import type { Climate, HabitatDef, HabitatSlot, RegionCatalog, RegionDef } from '../../contracts/world';
import { championOfEight, championSpread } from '../../engine/competition/championTeam';
import { hallMasterTeamSize } from '../../engine/halls';
import { EVOLVED_SPAWN_RULES, withEvolvedSlots } from '../../engine/world/encounters/evolved';
import { extractTrainerData } from './extract';
import type { ReturningEntrant, RosterFamilyLike, TrainerPlacement } from './types';

export type { Facing, ReturningEntrant, RosterFamilyLike, TrainerPlacement } from './types';

/** An interact trigger as the region lanes write it (the script engine takes it as it is). */
export interface RegionTrigger {
  id: string;
  on: string;
  region: RegionId | 'hub';
  script: readonly unknown[];
  [k: string]: unknown;
}

/**
 * A region's side quest as `content/_lib/sideQuest.ts` builds it (track NPC-CORE): the script
 * engine's quest shape (flag objectives) plus a title, exported from `world/scripts.ts` in an
 * array named `*_QUESTS`.
 */
export interface RegionQuest {
  id: string;
  region: RegionId;
  side?: boolean;
  title: string;
  stages: readonly { label: string; objective: { flag: string } }[];
  /** Who gave it (track TOWNLIFE-CORE: the quest log shows the giver). */
  giver?: { area: string; npc: string; speaker: string };
  /** The local story it comes from, in one line (track TOWNLIFE-CORE). */
  story?: string;
}

export interface RegionPack {
  id: RegionId;
  def: RegionDef;
  habitats: readonly HabitatDef[];
  triggers: readonly RegionTrigger[];
  /** The region's side quests (`*_QUESTS` in `world/scripts.ts`). */
  quests: readonly RegionQuest[];
  /**
   * The region's route beats, set-pieces and roadblocks (track TOWNLIFE-CORE): `enterTile`,
   * `enterArea` and `flag` triggers exported from `world/scripts.ts` in arrays named `*_BEATS`.
   */
  beats: readonly RegionTrigger[];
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
  /** The region's ten first partners (`content/regions/<r>/starters.ts`). */
  starters: RegionStarters;
}

/**
 * A region's first partners, as `content/regions/<r>/starters.ts` exports them (`STARTERS`;
 * owner direction v0.89: every region offers its own ten, at level 5).
 */
export interface RegionStarters {
  regionId: RegionId;
  level: number;
  choices: readonly [FormId, FormId, FormId, FormId, FormId, FormId, FormId, FormId, FormId, FormId];
}

/** The level every regional first partner joins at (owner direction v0.63). */
export const REGION_STARTER_LEVEL = 5;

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
const starterMods = import.meta.glob('../../../content/regions/*/starters.ts', { eager: true }) as Record<
  string,
  Mod
>;
const trainerMods = import.meta.glob('../../../content/regions/*/trainers/index.ts', {
  eager: true,
}) as Record<string, Mod>;

const familyMods = import.meta.glob('../../../content/families/*/data.ts', { eager: true }) as Record<
  string,
  { FAMILY?: { entries?: readonly FamilyData[] } }
>;

let undergroundCache: Set<FormId> | undefined;
/** The forms whose brief has them live underground (`FamilyData.habitats[].underground`). */
export function formUnderground(): ReadonlySet<FormId> {
  if (!undergroundCache)
    undergroundCache = new Set(
      Object.values(familyMods).flatMap((m) =>
        (m.FAMILY?.entries ?? []).flatMap((e) =>
          (e.habitats ?? []).filter((h) => h.underground).map((h) => h.formId),
        ),
      ),
    );
  return undergroundCache;
}

let climatesCache: Map<FormId, readonly Climate[]> | undefined;
/** The climates each form's brief names (`FamilyData.habitats`). */
export function formClimates(): ReadonlyMap<FormId, readonly Climate[]> {
  if (!climatesCache)
    climatesCache = new Map(
      Object.values(familyMods).flatMap((m) =>
        (m.FAMILY?.entries ?? []).flatMap((e) =>
          (e.habitats ?? []).map((h) => [h.formId, h.climates] as const),
        ),
      ),
    );
  return climatesCache;
}

/**
 * The forms the evolved wild layer may add in a region: its catalog (track CATALOG's regional
 * catalog when the content has one, else the region pack's own).
 */
export function evolvedCatalog(catalog: RegionCatalog): Set<FormId> {
  const c = CONTENT.catalogs.get(catalog.regionId) ?? catalog;
  return new Set<FormId>(
    [...c.exclusive, ...c.shared].filter((id) => {
      const form = CONTENT.forms.get(id);
      // The former single-form families retain their original family ID on the final form.
      return !form?.final || String(form.id) !== String(form.familyId);
    }),
  );
}

/** Add fixed-odds young legendary slots after ordinary evolved slots have been chosen. */
function withYoungLegendaries(region: RegionId, habitats: readonly HabitatDef[]): HabitatDef[] {
  const pools = new Map(habitats.map((h) => [h.id as string, h]));
  const extra = new Map<string, HabitatSlot[]>();
  for (const [familyId, first, middle] of YOUNG_LEGENDARY_HABITATS[region]) {
    const family = CONTENT.families.get(familyId as FamilyId);
    for (const [stage, pool, chancePerMille] of [
      [1, first, 5],
      [2, middle, 1],
    ] as const) {
      const form = family?.forms.map((id) => CONTENT.forms.get(id)).find((f) => f?.stage === stage);
      const levels = pools.get(pool)?.slots[0]?.relLevel;
      if (!levels || !form?.legendary || form.final || !form.obtain.includes('wild'))
        throw new Error(`invalid young legendary stage ${stage} for ${familyId} in ${pool}`);
      const [lo, hi] = levels;
      const mid = Math.floor((lo + hi) / 2);
      const slot: HabitatSlot = {
        formId: form.id,
        weight: 1,
        chancePerMille,
        relLevel: stage === 1 ? [lo, mid] : [mid, hi],
        rarity: 'very-rare',
      };
      extra.set(pool, [...(extra.get(pool) ?? []), slot]);
    }
  }
  return habitats.map((h) => {
    const slots = extra.get(h.id);
    return slots ? { ...h, slots: [...h.slots, ...slots] } : h;
  });
}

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

function isTrigger(x: unknown): x is RegionTrigger {
  return isObj(x) && typeof x.id === 'string' && typeof x.on === 'string' && Array.isArray(x.script);
}

function isStarters(x: unknown): x is { regionId: string; level: number; choices: readonly string[] } {
  return (
    isObj(x) &&
    typeof x.regionId === 'string' &&
    typeof x.level === 'number' &&
    Array.isArray(x.choices) &&
    x.choices.length === 10 &&
    x.choices.every((c) => typeof c === 'string')
  );
}

/** The region's `STARTERS`; a region without a valid file is a content error. */
function startersFor(folder: string, id: RegionId): RegionStarters {
  const found = modsFor(starterMods, folder)
    .map((m) => m.STARTERS)
    .find(isStarters);
  if (found && found.regionId === id)
    return {
      regionId: id,
      level: found.level,
      choices: [...found.choices] as unknown as RegionStarters['choices'],
    };
  throw new Error(`region "${id}" has no valid content/regions/${folder}/starters.ts (STARTERS)`);
}

function isQuest(x: unknown): x is RegionQuest {
  return isObj(x) && typeof x.id === 'string' && typeof x.title === 'string' && Array.isArray(x.stages);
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
  const authored = uniqueById(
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
  const beats = uniqueById(
    arraysOf(
      modsFor(scriptMods, folder).flatMap((m) => exportsEnding(m, '_BEATS')),
      isTrigger,
    ).filter((t) => t.on === 'enterTile' || t.on === 'enterArea' || t.on === 'flag'),
    (t) => t.id,
  );
  const quests = uniqueById(
    arraysOf(
      modsFor(scriptMods, folder).flatMap((m) => exportsEnding(m, '_QUESTS')),
      isQuest,
    ),
    (q) => q.id,
  );
  const tm = modsFor(trainerMods, folder)[0] ?? {};
  const t = extractTrainerData(tm, def);
  const rosterFamilies =
    t.rosterFamilies ??
    (catalog ? (db: Pick<ContentDb, 'families' | 'forms'>) => catalogRosterFamilies(catalog, db) : undefined);
  // The High Council's plans (track LEADERS-CORE) where the region wrote none.
  const planned = t.trainers.map((x) => (t.councilIds.includes(x.id) ? withCouncilPlan(x) : x));
  const trainers = t.championId
    ? planned.map((x) => (x.id === t.championId ? championOfRegion(x, t, rosterFamilies) : x))
    : planned;
  // Rare evolved forms join the authored first-stage tables (track EVO, design document v0.21),
  // never in the region's first leg: only past the first hall's level (early wilds stay
  // first-stage, as early trainers do, §10 rule 1).
  const firstHall = t.halls.find((h) => h.id === t.hallOrder[0]) ?? t.halls[0];
  const habitats = catalog
    ? withEvolvedSlots({
        habitats: authored,
        forms: CONTENT.forms,
        catalog: evolvedCatalog(catalog),
        formClimates: (id) => formClimates().get(id),
        formUnderground: (id) => formUnderground().has(id),
        ...(firstHall
          ? { rules: { minStage2Rel: Math.max(EVOLVED_SPAWN_RULES.minStage2Rel, firstHall.relLevel[0] + 1) } }
          : {}),
      })
    : authored;
  return {
    id: def.id,
    def: { ...def, hallIds: t.hallOrder },
    habitats: withYoungLegendaries(def.id, habitats),
    triggers,
    quests,
    beats,
    ...(catalog ? { catalog } : {}),
    trainers,
    placements: t.placements,
    halls: t.halls,
    councilIds: t.councilIds,
    ...(t.championId ? { championId: t.championId } : {}),
    entrantNames: t.entrantNames,
    returning: t.returning,
    starters: startersFor(folder, def.id),
    ...(t.rosterFamilies
      ? { rosterFamilies: t.rosterFamilies }
      : catalog
        ? {
            rosterFamilies: (db: Pick<ContentDb, 'families' | 'forms'>) => catalogRosterFamilies(catalog, db),
          }
        : {}),
  };
}

/**
 * A regional champion with eight Kindrels (owner decision v0.67; track CHAMP v3): the authored
 * six, then two from the region's own roster families by the champion's type identity, never
 * repeating a High Council family while others remain (`championOfEight`). Levels follow the
 * P6 rule unchanged: the ace keeps its band position, the added members sit below it.
 */
function championOfRegion(
  def: TrainerDef,
  t: { trainers: readonly TrainerDef[]; councilIds: readonly string[] },
  rosterFamilies: ((db: Pick<ContentDb, 'families' | 'forms'>) => RosterFamilyLike[]) | undefined,
): TrainerDef {
  const pool = rosterFamilies?.(CONTENT) ?? [];
  const council = new Set(
    t.trainers
      .filter((x) => t.councilIds.includes(x.id))
      .flatMap((x) => x.team.members.map((m) => m.familyId)),
  );
  const typesOf = (f: string) => {
    const fam = CONTENT.families.get(f as never);
    return fam ? CONTENT.forms.get(fam.root)?.types : undefined;
  };
  const eight = championOfEight(
    def,
    pool.map((f) => ({ familyId: f.familyId, types: [...f.types] })),
    typesOf,
    council,
  );
  // Eight against eight, balanced back (track CHAMP v4): the wider champion spread.
  return championSpread(eight, def.team.members.length);
}

/**
 * The roster families of a region that exports none (the Starwell Desert leaves it to the
 * game): every non-legendary family whose first stage and every final-stage form are in the
 * region's catalog and whose final forms share one type set (the rule Canopy's
 * `canopyRosterFamilies` applies). Sorted by family id.
 */
export function catalogRosterFamilies(
  catalog: RegionCatalog,
  db: Pick<ContentDb, 'families' | 'forms'>,
): RosterFamilyLike[] {
  const inCatalog = new Set<string>([...catalog.exclusive, ...catalog.shared]);
  const out: RosterFamilyLike[] = [];
  for (const fam of db.families.values()) {
    const forms = fam.forms.map((id) => db.forms.get(id)).filter((f) => f !== undefined);
    const root = db.forms.get(fam.root);
    if (!root || !inCatalog.has(root.id) || root.legendary) continue;
    const top = Math.max(...forms.map((f) => f.stage));
    const finals = forms.filter((f) => f.stage === top);
    const key = (t: readonly TypeId[]) => [...t].sort().join('/');
    const first = finals[0];
    if (!first || !finals.every((f) => inCatalog.has(f.id) && key(f.types) === key(first.types))) continue;
    out.push({ familyId: fam.id, types: [...first.types] });
  }
  return out.sort((a, b) => (a.familyId < b.familyId ? -1 : 1));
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

/** Every region's side quests (track NPC-CORE). */
export function allRegionQuests(): RegionQuest[] {
  return [...regionPacks().values()].flatMap((p) => p.quests);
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

/**
 * Owner decision v0.76 (GDD §17, §20): a hall master's team size on `difficulty`, from its hall's
 * place in its region's hall order and the region's tier (`hallMasterTeamSize`). Undefined for a
 * trainer that masters no hall.
 */
export function hallMasterSizeOf(id: TrainerId | string, difficulty: Difficulty): number | undefined {
  const hall = hallOfTrainer(id);
  if (hall?.hallMasterId !== id) return undefined;
  const pack = regionPack(hall.regionId);
  const pos = (pack?.def.hallIds ?? []).indexOf(hall.id);
  if (!pack || pos < 0) return undefined;
  return hallMasterTeamSize(pos, pack.def.tier, difficulty);
}

/** `NpcTeamDeps.teamSize` for a trainer on `difficulty`: a hall master's size, else nothing. */
export function teamSizeDeps(id: TrainerId | string, difficulty: Difficulty): { teamSize?: number } {
  const n = hallMasterSizeOf(id, difficulty);
  return n === undefined ? {} : { teamSize: n };
}

/**
 * A region's trainers that exist on `difficulty` (owner decision v0.76: `TrainerDef.difficulties`).
 * Story and XP models and the no-grind checks count only these.
 */
export function trainersOn(pack: Pick<RegionPack, 'trainers'>, difficulty: Difficulty): TrainerDef[] {
  return pack.trainers.filter((t) => trainerOnDifficulty(t, difficulty));
}

/** True when the region has its own trainers from T24 (the slice's stand-ins then step aside). */
export function hasRegionTrainers(id: RegionId | string): boolean {
  return (regionPack(id)?.trainers.length ?? 0) > 0;
}

/** A region's ten first partners (owner direction v0.89). */
export function regionStarters(id: RegionId | string): RegionStarters {
  const pack = regionPack(id);
  if (!pack) throw new Error(`no region pack for "${id}"`);
  return pack.starters;
}

/** Every form any region offers as a first partner, in region order, without repeats. */
export function allRegionStarterForms(): FormId[] {
  return [...new Set(REGION_IDS.flatMap((r) => regionStarters(r).choices))];
}
