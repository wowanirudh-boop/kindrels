/**
 * The campaign test start (track I6): a new game dropped into any region at a chosen
 * completed-region count k, for the browser checks (`&region=<id>&k=<n>` on test-hook builds,
 * wired by `../boot/title.ts`) and for headless sims. Pure: no Phaser, no window.
 *
 * What `campaignTestGame` sets up on a fresh `SliceGame`:
 * - chapter 0 counts as played (`CHAPTER_0_DONE`, chapter 0 seen) and the first partner as
 *   chosen (`STARTER_FLAG`), so no hub scene or offer runs;
 * - k regions complete (status `complete`, their championship flag set), chosen so the
 *   requested region can be booked: for a standard region, the other standard regions in the
 *   canonical order (so k is at most 4); for an advanced region, all five standard regions and
 *   the advanced ones before it (so k is exactly 5, 6 or 7). k is clamped to that range;
 * - the expedition to the region started at the travel desk's rule (`startExpedition`, so k is
 *   fixed at entry), and Tidewater's booked flag when the region is Tidewater;
 * - the player at the region's hub area spawn, with the respawn there;
 * - a party of three Kindrels caught in that region (hall-eligible there) at the middle of the
 *   band for k, forms drawn by seed from the region's catalog and habitats (forms the game's
 *   catalog holds), plus the new game's starting bag.
 *
 * `regionTestSpot` finds, from the compiled area data, a tile pair in encounter grass or a tile
 * facing a placed trainer, so a test can start right there instead of walking.
 */
import { TIDEWATER_BOOKED_FLAG } from '../../../content/hub/world/scripts';
import { bandFor, levelAt } from '../../contracts/bands';
import {
  ADVANCED_REGION_IDS,
  type AreaId,
  type FormId,
  REGION_IDS,
  type RegionId,
  STANDARD_REGION_IDS,
  type TrainerId,
} from '../../contracts/ids';
import type { Kindrel } from '../../contracts/kindrel';
import type { TrainerDef } from '../../contracts/trainer';
import type { RegionState, WorldState } from '../../contracts/world';
import { createKindrel } from '../../engine/progression/kindrel';
import { combine32, createRng, fnv1a32 } from '../../engine/rng';
import { mintKindrelUid, type SaveSystem } from '../../engine/save';
import { slotOpen } from '../../engine/world/encounters/encounter';
import {
  type CompiledArea,
  DIR_DELTA,
  type Direction,
  flagsAt,
  inRect,
  TILE_FLAGS,
  tryStep,
} from '../../engine/world/format';
import { championshipFlag, startExpedition } from '../../engine/world/travel';
import { CLASS_OFFER_LATER_FLAG } from '../slice/classOffer';
import { PLAYER_ID, SliceGame, type SliceGameOptions, STARTER_FLAG } from '../slice/game';
import { CHAPTER_0_DONE } from '../slice/story';
import { welcomeDoneFlag } from '../slice/welcome';
import { withSlicePlacements } from '../slice/world';
import { contentAreaSources } from '../world/areas';
import { AreaCache } from '../world/sim/areaCache';
import { campaignWorldInputs } from './play';
import { allHalls, hallOfTrainer, regionPack } from './regions';
import { campaignSightTriggers, sightLine } from './trainers';
import { veteranize } from './veteranStart';

/** The party size of a test start. */
export const TEST_PARTY_SIZE = 3;
/** Where in the band the test party stands (per mille: the middle). */
export const TEST_PARTY_POSITION = 500;

export interface CampaignTestOptions {
  region: RegionId;
  /** Completed regions; clamped by `testK`. Omitted: the smallest k the region allows. */
  k?: number;
  seed: number;
  /**
   * A veteran save (test builds only, `&veteran=1`): the completed regions played as a player
   * would have (story, trainers, halls, mending houses), a full grown party, storage, marks
   * and a bag. See `./veteranStart`.
   */
  veteran?: boolean;
}

/** A place to stand. */
export interface TestSpot {
  areaId: AreaId;
  x: number;
  y: number;
  facing: Direction;
  /** For a trainer spot: the trainer faced. */
  trainerId?: TrainerId;
}

/** What a browser check reads about a region test start (`window.__kindrelsTestStart`). */
export interface RegionTestInfo {
  region: RegionId;
  /** k fixed at entry. */
  k: number;
  /** Null when no encounter grass rolls only forms the game's catalog holds. */
  grass: TestSpot | null;
  /** Null when the region has no placed trainer yet. */
  trainer: TestSpot | null;
  /**
   * A tile one step beside a trainer's sight line, facing into it: one step forward walks into
   * the line and the trainer challenges. Null when no trainer has such a tile.
   */
  sight: TestSpot | null;
  /** Beside the master of the region's first hall (`hallSpot`); null without a hall. */
  hall: TestSpot | null;
}

declare global {
  interface Window {
    __kindrelsTestStart?: RegionTestInfo;
  }
}

/** An area lookup (the play loop's `AreaCache.get`, or a sim's). */
export type AreaLookup = (id: string) => CompiledArea | undefined;

/** The play loop's areas (content areas with the slice's and the regions' placements). */
export function testAreas(): { ids: string[]; lookup: AreaLookup } {
  const sources = withSlicePlacements(campaignWorldInputs().areaSources(contentAreaSources()));
  const cache = new AreaCache(sources);
  return { ids: [...sources.keys()], lookup: (id) => cache.get(id) };
}

/** The spot kinds a test start may begin at. */
export const TEST_SPOTS = ['hub', 'grass', 'trainer', 'sight', 'hall'] as const;
export type TestSpotKind = (typeof TEST_SPOTS)[number];

const isStandard = (id: RegionId) => (STANDARD_REGION_IDS as readonly string[]).includes(id);

/** The k range a region can be booked at: [0, 4] standard, [5 + i, 5 + i] advanced. */
export function kRange(region: RegionId): readonly [number, number] {
  if (isStandard(region)) return [0, STANDARD_REGION_IDS.length - 1];
  const i = (ADVANCED_REGION_IDS as readonly string[]).indexOf(region);
  const k = STANDARD_REGION_IDS.length + i;
  return [k, k];
}

/** k clamped to what the region allows (non-integers round down; none gives the minimum). */
export function testK(region: RegionId, k?: number): number {
  const [lo, hi] = kRange(region);
  if (k === undefined || !Number.isFinite(k)) return lo;
  return Math.min(hi, Math.max(lo, Math.floor(k)));
}

/** The regions a test start marks complete before booking `region` at `k` (clamped). */
export function completedFor(region: RegionId, k?: number): RegionId[] {
  const n = testK(region, k);
  return REGION_IDS.filter((r) => r !== region && (isStandard(r) || !isStandard(region))).slice(0, n);
}

/** The forms a test party may use: the region's catalog and habitat forms the db holds. */
export function regionForms(region: RegionId, has: (id: FormId) => boolean): FormId[] {
  const pack = regionPack(region);
  const ids = [
    ...(pack?.catalog?.exclusive ?? []),
    ...(pack?.catalog?.shared ?? []),
    ...(pack?.habitats ?? []).flatMap((h) => h.slots.map((s) => s.formId)),
  ];
  return [...new Set(ids)].filter(has).sort();
}

/** A new game set up as described above. Throws for a region with no pack. */
export function campaignTestGame(
  system: SaveSystem,
  o: CampaignTestOptions,
  lookup: AreaLookup,
  opts: SliceGameOptions = {},
): SliceGame {
  const pack = regionPack(o.region);
  if (!pack) throw new Error(`no region pack for "${o.region}"`);
  const g = SliceGame.create(system, o.seed, opts);

  const done = completedFor(o.region, o.k);
  if (o.veteran) veteranize(g, o.region, done, o.seed, lookup);

  const flags = g.flags.get() as Record<string, boolean | number>;
  flags[CHAPTER_0_DONE] = true;
  flags[STARTER_FLAG] = true;
  // Track CLASS: no class offer interrupts a test start (Menu → Trainer still chooses one).
  flags[CLASS_OFFER_LATER_FLAG] = true;
  g.markChapterSeen(0);

  let w: WorldState = g.world.get();
  const regions: Partial<Record<RegionId, RegionState>> = { ...w.regions };
  // A veteran save's regions were completed by play; the plain start marks them complete.
  if (!o.veteran)
    done.forEach((r, i) => {
      regions[r] = { status: 'complete', completedAtEntry: i, band: { ...bandFor(i) }, visitedAreas: [] };
      flags[championshipFlag(r)] = true;
    });
  w = startExpedition({ ...w, regions, activeRegion: null }, o.region);
  // The regional welcome (owner direction v0.63) is skipped: the test party stands in for it.
  // A veteran save set it for the completed regions as played and leaves R's to run on arrival.
  if (!o.veteran) for (const r of [...done, o.region]) flags[welcomeDoneFlag(r)] = true;
  if (o.region === 'tidewater') flags[TIDEWATER_BOOKED_FLAG] = true;
  g.flags.set(flags as never);

  const hub = pack.def.hubArea as AreaId;
  const spawn = lookup(hub)?.spawn ?? { x: 0, y: 0, facing: 'down' as Direction };
  g.world.set({
    ...w,
    position: { areaId: hub, x: spawn.x, y: spawn.y, facing: spawn.facing },
    respawn: hub,
  });

  if (!o.veteran) g.setParty(testParty(g, o.region, done.length, o.seed));
  return g;
}

/** Three Kindrels caught in the region at the middle of the band for k. */
function testParty(g: SliceGame, region: RegionId, k: number, seed: number): Kindrel[] {
  let pool = regionForms(region, (id) => g.db.forms.has(id));
  if (pool.length === 0) pool = [...g.db.forms.keys()].sort();
  const rng = createRng(combine32(seed, fnv1a32(`test-party:${region}`)));
  const shuffled = [...pool];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = rng.int(0, i);
    [shuffled[i], shuffled[j]] = [shuffled[j] as FormId, shuffled[i] as FormId];
  }
  const level = levelAt(bandFor(k), TEST_PARTY_POSITION);
  const uidRng = rng.fork('uid');
  const taken = new Set<string>();
  const out: Kindrel[] = [];
  for (let i = 0; i < TEST_PARTY_SIZE; i++) {
    const formId = shuffled[i % shuffled.length] as FormId;
    const uid = mintKindrelUid(uidRng, taken);
    taken.add(uid);
    out.push(
      createKindrel(
        {
          uid,
          formId,
          level,
          capture: {
            method: 'beam',
            regionId: region,
            gameDay: g.world.get().gameDay,
            realTime: 0,
            level,
            formId,
            originalTrainer: PLAYER_ID,
          },
        },
        g.db,
      ),
    );
  }
  return out;
}

// ---- Spots ---------------------------------------------------------------------------------

const DIRS: readonly Direction[] = ['up', 'down', 'left', 'right'];
const NO_CAPS = new Set<never>();

/** The region's areas, the hub area first, then by id. */
function regionAreas(region: RegionId, areaIds: Iterable<string>, lookup: AreaLookup): CompiledArea[] {
  const hub = regionPack(region)?.def.hubArea as string | undefined;
  return [...areaIds]
    .sort((a, b) => (a === hub ? -1 : b === hub ? 1 : a < b ? -1 : 1))
    .map(lookup)
    .filter((a): a is CompiledArea => !!a && a.meta.regionId === region);
}

function occupiedBy(area: CompiledArea): (x: number, y: number) => boolean {
  const taken = new Set(area.objects.filter((o) => o.kind !== 'dig').map((o) => `${o.x},${o.y}`));
  return (x, y) => taken.has(`${x},${y}`);
}

/** No warp, gate or object on the tile, and nothing that needs a capability. */
function plainTile(area: CompiledArea, x: number, y: number, occupied: (x: number, y: number) => boolean) {
  const f = flagsAt(area, x, y);
  const blocked = TILE_FLAGS.SOLID | TILE_FLAGS.WATER | TILE_FLAGS.DIVE | TILE_FLAGS.CLIMB | TILE_FLAGS.DARK;
  return (
    (f & blocked) === 0 &&
    !occupied(x, y) &&
    !area.warps.some((w) => w.x === x && w.y === y) &&
    !area.gates.some((g) => inRect(g.rect, x, y))
  );
}

/**
 * A tile in walk-encounter grass whose right-hand neighbour is grass of the same zone and
 * reachable both ways, in a habitat with a midday slot open in any weather; the player stands
 * on the left tile facing right, and walking right and left rolls an encounter on each step.
 * Only zones whose midday forms are all in the game's catalog count (`hasForm`): a wild battle
 * with a form the catalog lacks cannot be set up.
 */
export function grassSpot(
  region: RegionId,
  areaIds: Iterable<string>,
  lookup: AreaLookup,
  hasForm: (id: FormId) => boolean,
): TestSpot | null {
  const habitats = new Map((regionPack(region)?.habitats ?? []).map((h) => [h.id as string, h]));
  for (const area of regionAreas(region, areaIds, lookup)) {
    const occupied = occupiedBy(area);
    for (const zone of area.habitats) {
      const h = habitats.get(zone.habitatId);
      if (h?.method !== 'walk' || !h.slots.some((s) => slotOpen(s, 'day', 'clear') && !s.weather?.length))
        continue;
      // Every form the zone can roll at midday must be one the game can battle.
      const daySlots = h.slots.filter((s) => !s.periods?.length || s.periods.includes('day'));
      if (!daySlots.every((s) => hasForm(s.formId))) continue;
      const [rx, ry, rw, rh] = zone.rect;
      for (let y = ry; y < ry + rh; y++)
        for (let x = rx; x < rx + rw - 1; x++) {
          const grass = (tx: number) => (flagsAt(area, tx, y) & TILE_FLAGS.ENCOUNTER) !== 0;
          if (!grass(x) || !grass(x + 1)) continue;
          if (!plainTile(area, x, y, occupied) || !plainTile(area, x + 1, y, occupied)) continue;
          const z = area.elevation[y * area.width + x] ?? 0;
          const there = tryStep(area, x, y, z, 'right', { caps: NO_CAPS, occupied });
          if (!there.ok || there.kind !== 'walk' || there.x !== x + 1) continue;
          const back = tryStep(area, x + 1, y, there.z, 'left', { caps: NO_CAPS, occupied });
          if (!back.ok || back.x !== x) continue;
          return { areaId: area.meta.id, x, y, facing: 'right' };
        }
    }
  }
  return null;
}

/**
 * A free tile next to a placed trainer, facing them: any NPC object the game knows as a
 * trainer, except hall masters (their battle needs the hall order). Route trainers first.
 */
export function trainerSpot(
  region: RegionId,
  areaIds: Iterable<string>,
  lookup: AreaLookup,
  trainers: ReadonlyMap<TrainerId, TrainerDef>,
): TestSpot | null {
  return spotBeside(region, areaIds, lookup, (id) => {
    const def = trainers.get(id as TrainerId);
    if (!def || hallOfTrainer(id)?.hallMasterId === id) return null;
    // Only a trainer every difficulty has (v0.76: a Hard- or Master-only trainer is absent on Normal).
    if (def.difficulties?.length) return null;
    return def.role === 'route' ? 0 : 1;
  });
}

/**
 * A free tile next to the master of the region's first hall in story order, facing them (track
 * BATTLE-INTRO: a hall battle in the browser). The test party is hall-eligible there and no
 * crest comes first, so talking starts the hall battle. Null when the region has no hall.
 */
export function hallSpot(region: RegionId, areaIds: Iterable<string>, lookup: AreaLookup): TestSpot | null {
  const first = regionPack(region)?.def.hallIds[0];
  const master = first ? allHallsOf(region).find((h) => h.id === first)?.hallMasterId : undefined;
  if (!master) return null;
  return spotBeside(region, areaIds, lookup, (id) => (id === master ? 0 : null));
}

const allHallsOf = (region: RegionId) => allHalls().filter((h) => h.regionId === region);

/** The best-ranked NPC's free neighbouring tile (lower rank first; null rank: never). */
function spotBeside(
  region: RegionId,
  areaIds: Iterable<string>,
  lookup: AreaLookup,
  rank: (id: string) => number | null,
): TestSpot | null {
  let best: { spot: TestSpot; r: number } | null = null;
  for (const area of regionAreas(region, areaIds, lookup)) {
    const occupied = occupiedBy(area);
    for (const o of area.objects) {
      if (o.kind !== 'npc') continue;
      const r = rank(o.id);
      if (r === null || (best && best.r <= r)) continue;
      for (const facing of DIRS) {
        const x = o.x - DIR_DELTA[facing].dx;
        const y = o.y - DIR_DELTA[facing].dy;
        if (x < 0 || y < 0 || x >= area.width || y >= area.height) continue;
        if (!plainTile(area, x, y, occupied)) continue;
        if ((flagsAt(area, x, y) & TILE_FLAGS.ENCOUNTER) !== 0) continue;
        best = { spot: { areaId: area.meta.id, x, y, facing, trainerId: o.id as TrainerId }, r };
        break;
      }
    }
  }
  return best?.spot ?? null;
}

/**
 * A free tile beside a trainer's sight line, facing into it (`RegionTestInfo.sight`): the tile
 * is plain, off encounter grass and outside every sight line of its area, and one step forward
 * walks onto a tile of the trainer's line. Areas in `regionAreas` order, route trainers first.
 */
export function sightSpot(
  region: RegionId,
  areaIds: Iterable<string>,
  lookup: AreaLookup,
  trainers: ReadonlyMap<TrainerId, TrainerDef>,
): TestSpot | null {
  const triggers = campaignSightTriggers(lookup).filter((t) => t.region === region);
  const rank = (actor: string) => (trainers.get(actor as TrainerId)?.role === 'route' ? 0 : 1);
  for (const area of regionAreas(region, areaIds, lookup)) {
    const occupied = occupiedBy(area);
    const lines = new Map<string, { x: number; y: number }[]>();
    for (const t of triggers.filter((x) => x.areaId === area.meta.id)) {
      // Only a trainer every difficulty has (v0.76: a Hard- or Master-only trainer is absent on Normal).
      if (trainers.get(t.actor as TrainerId)?.difficulties?.length) continue;
      const o = area.objects.find((x) => x.kind === 'npc' && x.id === t.actor);
      if (o?.kind === 'npc')
        lines.set(t.actor, sightLine(area, { x: o.x, y: o.y, facing: o.facing ?? 'down' }));
    }
    const seen = new Set([...lines.values()].flat().map((p) => `${p.x},${p.y}`));
    const actors = [...lines.keys()].sort((a, b) => rank(a) - rank(b) || (a < b ? -1 : 1));
    for (const actor of actors)
      for (const p of lines.get(actor) ?? [])
        for (const facing of DIRS) {
          const x = p.x - DIR_DELTA[facing].dx;
          const y = p.y - DIR_DELTA[facing].dy;
          if (x < 0 || y < 0 || x >= area.width || y >= area.height || seen.has(`${x},${y}`)) continue;
          if (!plainTile(area, x, y, occupied) || (flagsAt(area, x, y) & TILE_FLAGS.ENCOUNTER) !== 0)
            continue;
          const z = area.elevation[y * area.width + x] ?? 0;
          const step = tryStep(area, x, y, z, facing, { caps: NO_CAPS, occupied });
          if (!step.ok || step.kind !== 'walk' || step.x !== p.x || step.y !== p.y) continue;
          return { areaId: area.meta.id, x, y, facing, trainerId: actor as TrainerId };
        }
  }
  return null;
}
