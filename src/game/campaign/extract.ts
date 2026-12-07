/**
 * Reads one region's T24 trainer module (track I6). The eight region lanes wrote their trainer
 * data in eight shapes: plain `TrainerDef` lists, `{ def, at }` and `{ def, spot }` spots,
 * `{ areaId, trainer }` pairs with no tile, placements keyed `trainerId`/`areaId` or
 * `trainer`/`area` (the latter without the region prefix), hall order on the region, in a
 * `*_HALL_IDS` list or in a `*_REGION_WITH_HALLS` copy, roster families as a function, as
 * `{ familyId, types }` rows or as bare family ids. Rather than one adapter per region, this
 * walks every export (arrays and plain objects, a few levels deep) and recognises each piece
 * by its shape. A test (`tests/sim/campaign/regions.test.ts`) checks every region's result.
 */
import type { ContentDb } from '../../contracts/content';
import type { FamilyId, HallId, TrainerId, TypeId } from '../../contracts/ids';
import type { HallDef, TrainerDef } from '../../contracts/trainer';
import type { RegionDef } from '../../contracts/world';
import type { Facing, ReturningEntrant, RosterFamilyLike, TrainerPlacement } from './types';

type Obj = Record<string, unknown>;
const isObj = (x: unknown): x is Obj => typeof x === 'object' && x !== null && !Array.isArray(x);
const FACINGS: readonly string[] = ['up', 'down', 'left', 'right'];
const TIERS: readonly string[] = ['D', 'C', 'B', 'A', 'S'];

export function isTrainerDef(x: unknown): x is TrainerDef {
  return (
    isObj(x) &&
    typeof x.id === 'string' &&
    typeof x.role === 'string' &&
    isObj(x.team) &&
    Array.isArray(x.relLevel)
  );
}

export function isHallDef(x: unknown): x is HallDef {
  return (
    isObj(x) &&
    typeof x.id === 'string' &&
    typeof x.hallMasterId === 'string' &&
    Array.isArray(x.juniorTrainerIds)
  );
}

/** Every value reachable from the module's exports (arrays, plain objects, Map values). */
function walk(mod: Obj, maxDepth = 4): unknown[] {
  const out: unknown[] = [];
  const seen = new Set<unknown>();
  const visit = (v: unknown, depth: number) => {
    if (typeof v !== 'object' || v === null || seen.has(v)) return;
    seen.add(v);
    out.push(v);
    if (depth >= maxDepth) return;
    if (Array.isArray(v)) for (const x of v) visit(x, depth + 1);
    else if (v instanceof Map) for (const x of v.values()) visit(x, depth + 1);
    else for (const x of Object.values(v)) visit(x, depth + 1);
  };
  for (const k of Object.keys(mod).sort()) visit(mod[k], 0);
  return out;
}

export interface ExtractedTrainers {
  trainers: TrainerDef[];
  placements: TrainerPlacement[];
  halls: HallDef[];
  hallOrder: HallId[];
  councilIds: TrainerId[];
  championId?: TrainerId;
  entrantNames: string[];
  returning: ReturningEntrant[];
  rosterFamilies?: (db: Pick<ContentDb, 'families' | 'forms'>) => RosterFamilyLike[];
}

const exportsEnding = (mod: Obj, suffix: string): unknown[] =>
  Object.keys(mod)
    .filter((k) => k.endsWith(suffix))
    .sort()
    .map((k) => mod[k]);

export function extractTrainerData(mod: Obj, region: RegionDef): ExtractedTrainers {
  const values = walk(mod);
  const trainers = new Map<string, TrainerDef>();
  for (const v of values) if (isTrainerDef(v) && !trainers.has(v.id)) trainers.set(v.id, v);
  /** A trainer id as written, or with the region prefix the data left off. */
  const resolve = (id: string): string | undefined =>
    trainers.has(id) ? id : trainers.has(`${region.id}-${id}`) ? `${region.id}-${id}` : undefined;

  const placements = new Map<string, TrainerPlacement>();
  const place = (id: string | undefined, at: Obj, trainerFacing?: unknown) => {
    if (!id || placements.has(id)) return;
    const areaId = typeof at.areaId === 'string' ? at.areaId : typeof at.area === 'string' ? at.area : null;
    if (!areaId) return;
    const f = at.facing ?? trainerFacing;
    const facing = (typeof f === 'string' && FACINGS.includes(f) ? f : 'down') as Facing;
    const tiled = typeof at.x === 'number' && typeof at.y === 'number';
    placements.set(id, {
      trainerId: id,
      areaId,
      facing,
      ...(typeof at.npc === 'string' ? { npcId: at.npc } : {}),
      ...(tiled ? { x: at.x as number, y: at.y as number } : {}),
    });
  };
  // Tiled placements first (an untiled pair for the same trainer then adds nothing).
  for (const v of values) {
    if (!isObj(v) || isTrainerDef(v)) continue;
    if (isTrainerDef(v.def) && isObj(v.at)) place(v.def.id, v.at);
    else if (isTrainerDef(v.def) && isObj(v.spot)) place(v.def.id, v.spot);
    else if (typeof v.x === 'number' && typeof v.y === 'number') {
      const id =
        typeof v.trainerId === 'string' ? v.trainerId : typeof v.trainer === 'string' ? v.trainer : null;
      if (id) place(resolve(id), v);
      else if (isTrainerDef(v.trainer)) place(v.trainer.id, v);
    }
  }
  for (const v of values)
    if (isObj(v) && typeof v.areaId === 'string' && isTrainerDef(v.trainer) && typeof v.x !== 'number')
      place(v.trainer.id, v);

  const halls = new Map<string, HallDef>();
  for (const v of values) if (isHallDef(v) && !halls.has(v.id)) halls.set(v.id, v);
  // Hall order: the region's own list, else the trainer module's, else the halls as listed.
  const withHalls = values.find(
    (v): v is RegionDef => isObj(v) && v.id === region.id && Array.isArray(v.hallIds) && v.hallIds.length > 0,
  );
  const idLists = [
    region.hallIds,
    withHalls?.hallIds ?? [],
    ...exportsEnding(mod, '_HALL_IDS').filter(Array.isArray),
    [...halls.keys()],
  ] as unknown[][];
  const hallOrder = (idLists.find(
    (l) => l.length > 0 && l.every((x) => typeof x === 'string' && halls.has(x)),
  ) ?? []) as HallId[];

  // A region may bundle its championship data in one object (`TIDEWATER_CHAMPIONSHIP`).
  const bundle = exportsEnding(mod, '_CHAMPIONSHIP').find(isObj) as Obj | undefined;
  const all = [...trainers.values()];
  const byRel = (a: TrainerDef, b: TrainerDef) => (a.relLevel[0] ?? 0) - (b.relLevel[0] ?? 0);
  const listedCouncil = [bundle?.councilIds, ...exportsEnding(mod, '_COUNCIL_IDS')].find(
    (l) => Array.isArray(l) && l.every((x) => typeof x === 'string' && trainers.has(x)),
  ) as TrainerId[] | undefined;
  const councilIds =
    listedCouncil ??
    all
      .filter((t) => t.role === 'councillor')
      .sort(byRel)
      .map((t) => t.id);
  const championId =
    ([bundle?.championId, ...exportsEnding(mod, '_CHAMPION_ID')].find(
      (x) => typeof x === 'string' && trainers.has(x),
    ) as TrainerId | undefined) ?? all.find((t) => t.role === 'champion')?.id;

  const entrantNames = ([...exportsEnding(mod, '_ENTRANT_NAMES'), bundle?.names, bundle?.entrantNames].find(
    (l) => Array.isArray(l) && l.length > 0,
  ) ?? []) as string[];

  const returning: ReturningEntrant[] = [];
  for (const list of [
    ...exportsEnding(mod, '_RETURNING'),
    ...exportsEnding(mod, '_RETURNING_ENTRANTS'),
    bundle?.returning,
  ]) {
    if (!Array.isArray(list)) continue;
    for (const r of list) {
      if (!isObj(r) || typeof r.tier !== 'string' || !TIERS.includes(r.tier)) continue;
      const def = isTrainerDef(r.trainer)
        ? r.trainer
        : typeof r.trainerId === 'string'
          ? trainers.get(resolve(r.trainerId) ?? '')
          : undefined;
      if (def && !returning.some((x) => x.trainer.id === def.id))
        returning.push({ trainer: def, tier: r.tier as ReturningEntrant['tier'] });
    }
  }

  const rosterFamilies = rosterFamiliesOf(
    bundle?.rosterFamilies ? { _ROSTER_FAMILIES: bundle.rosterFamilies, ...mod } : mod,
  );
  return {
    trainers: all,
    placements: [...placements.values()],
    halls: [...halls.values()],
    hallOrder,
    councilIds,
    ...(championId ? { championId } : {}),
    entrantNames,
    returning,
    ...(rosterFamilies ? { rosterFamilies } : {}),
  };
}

/** The region's roster families, from whichever shape the region exports. */
function rosterFamiliesOf(mod: Obj): ExtractedTrainers['rosterFamilies'] {
  const fn = Object.keys(mod).find((k) => /RosterFamilies$/.test(k) && typeof mod[k] === 'function');
  if (fn) return mod[fn] as ExtractedTrainers['rosterFamilies'];
  const list = [...exportsEnding(mod, '_ROSTER_FAMILIES'), ...exportsEnding(mod, '_ROSTER_FAMILY_IDS')].find(
    Array.isArray,
  ) as unknown[] | undefined;
  if (!list || list.length === 0) return undefined;
  if (list.every((x) => isObj(x) && typeof x.familyId === 'string' && Array.isArray(x.types)))
    return () => list as RosterFamilyLike[];
  if (!list.every((x) => typeof x === 'string')) return undefined;
  // Bare family ids: the types are the family's final-stage form's.
  return (db) =>
    (list as FamilyId[]).flatMap((id) => {
      const fam = db.families.get(id);
      if (!fam) return [];
      const forms = fam.forms.map((f) => db.forms.get(f)).filter((f) => f !== undefined);
      const top = forms.reduce<(typeof forms)[number] | undefined>(
        (a, f) => (!a || f.stage > a.stage ? f : a),
        undefined,
      );
      return top ? [{ familyId: id, types: [...top.types] as TypeId[] }] : [];
    });
}
