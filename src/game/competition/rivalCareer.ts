/**
 * The five persistent rivals' careers in the game (track CHAMP; design document §6 v0.8, v0.20,
 * v0.56; §5 v0.9). The engine's career model (`engine/rivals/career.ts`) is wired here:
 *
 * - **Definitions.** The five story rivals (`content/story/rivalTeams.ts`) become `RivalDef`s:
 *   their signature team is their starting roster, their AI profile and names are the story's,
 *   and each rival travels the five standard regions in its own order (a rotation by roster
 *   position), then the three advanced regions in their fixed order.
 * - **Seeding.** The `rivals` save slice is filled on first use (`ensureRivals`).
 * - **Milestones.** Careers step at the player's milestones (region entered, each crest, a won
 *   championship). They are derived from the save, not hooked into each event, and applied in
 *   order; the engine applies a milestone once, so `syncRivalCareers` may run at any time.
 *   A crest also gives each rival's Kindrels one counted journey battle against a type of the
 *   rival's current region (v0.20: expertise across their journeys, same rules and caps).
 * - **Battles.** A rival trainer's team (story slot, championship entrant or global invitee)
 *   is built from the rival's career: the roster it has now, its talents and its accumulated
 *   expertise (`careerTrainerDef`, `withRivalCareer`). Levels stay those of the trainer's band
 *   rules. After a battle with the player, the rival keeps what it learned (`recordRivalBattle`).
 *
 * Every function takes the game structurally (`RivalGame`), so the game module can call it
 * without an import cycle.
 */

import { rivalChampionshipLines } from '../../../content/story/rivalChampionshipLines';
import { RIVAL_TEAMS, rivalPlan } from '../../../content/story/rivalTeams';
import { bandFor, type LevelBand } from '../../contracts/bands';
import type { BattleResult, SideId } from '../../contracts/battle';
import type { ContentDb } from '../../contracts/content';
import {
  ADVANCED_REGION_IDS,
  type FamilyId,
  type RegionId,
  type RivalId,
  STANDARD_REGION_IDS,
  type TrainerId,
  type TypeId,
} from '../../contracts/ids';
import type { NpcTeam } from '../../contracts/npcTeam';
import type { SaveSlice, SliceHandle } from '../../contracts/save';
import type { TrainerDef } from '../../contracts/trainer';
import type { FlagState, WorldState } from '../../contracts/world';
import { finishRank } from '../../engine/competition/bracket';
import type { ChampionshipState } from '../../engine/competition/championship';
import { CHAMPIONSHIP_STORY_POS, type EntrantSpec } from '../../engine/competition/entrant';
import type { RosterFamily } from '../../engine/competition/rosterGen';
import { accrueExpertise } from '../../engine/progression/expertise/expertise';
import { autoAllocation } from '../../engine/progression/talents/allocate';
import {
  advanceRivalCareer,
  applyPlayerBattle,
  initRivals,
  type Milestone,
  type RivalDef,
  type RivalState,
  rivalEntrant,
  rivalRegion,
} from '../../engine/rivals';
import { combine32, createRng, fnv1a32 } from '../../engine/rng';
import type { SaveGame } from '../../engine/save';
import { crestsOf } from '../campaign/halls';
import { regionPack } from '../campaign/regions';
import { CHAMPIONSHIP_SLICE } from './championshipSlice';
import { RIVALS_SLICE } from './rivalsSlice';

/** What the career wiring needs from the game (the `SliceGame` fits). */
export interface RivalGame {
  readonly db: ContentDb;
  readonly save: SaveGame;
  readonly system: { handle<T>(game: SaveGame, slice: SaveSlice<T>): SliceHandle<T> };
  readonly world: { get(): WorldState };
  readonly flags: { get(): FlagState };
}

/** A rival's career trainer id (championships and the World Arena). */
export function rivalCareerTrainerId(id: RivalId | string): TrainerId {
  return `rival-${id}` as TrainerId;
}

/**
 * Each rival's starting career score, in tenths, by roster position: varied so that the five
 * do not enter their first championship as equals (minor decision, planning/gap-champ/STATUS.md).
 */
export const RIVAL_START_CAREER_TENTHS: readonly number[] = Object.freeze([40, 30, 35, 25, 20]);

/** A rival's own order of regions: the five standard ones rotated by its roster position. */
export function rivalRegionOrder(index: number): RegionId[] {
  const n = STANDARD_REGION_IDS.length;
  const standard = STANDARD_REGION_IDS.map((_, i) => STANDARD_REGION_IDS[(i + index) % n] as RegionId);
  return [...standard, ...ADVANCED_REGION_IDS];
}

/** The five story rivals as the engine's `RivalDef`s. */
export function storyRivalDefs(): RivalDef[] {
  return RIVAL_TEAMS.map((t, i) => ({
    id: t.rivalId,
    trainerId: rivalCareerTrainerId(t.rivalId),
    name: t.name,
    aiProfile: t.ai,
    regionOrder: rivalRegionOrder(i),
    startFamilies: t.team.map((m) => m.family as FamilyId),
    startCareerTenths: RIVAL_START_CAREER_TENTHS[i] ?? 20,
  }));
}

function handle(g: RivalGame) {
  return g.system.handle(g.save, RIVALS_SLICE);
}

/** The saved rivals, seeded from the story on first use. */
export function ensureRivals(g: RivalGame): RivalState[] {
  const h = handle(g);
  const saved = h.get().rivals;
  if (saved.length > 0) return saved;
  const rivals = initRivals(storyRivalDefs(), g.save.seed, bandFor(0));
  h.set({ rivals });
  return rivals;
}

/** The families a rival may catch in a region: the region's roster families, else its home families. */
export function regionFamilies(db: ContentDb, regionId: RegionId): RosterFamily[] {
  const pack = regionPack(regionId);
  const fromPack = pack?.rosterFamilies?.(db) ?? [];
  if (fromPack.length > 0) return fromPack.map((f) => ({ familyId: f.familyId, types: [...f.types] }));
  const out: RosterFamily[] = [];
  for (const f of db.families.values()) {
    if (f.homeRegion !== regionId) continue;
    const root = db.forms.get(f.root);
    if (root && !root.legendary) out.push({ familyId: f.id, types: root.types });
  }
  return out.sort((a, b) => (a.familyId < b.familyId ? -1 : a.familyId > b.familyId ? 1 : 0));
}

/** A rival's finish rank in a completed championship, by rival id. */
function finishesOf(s: ChampionshipState | undefined): Record<string, number> {
  const out: Record<string, number> = {};
  if (!s?.bracket) return out;
  for (const e of s.entrants) {
    if (e.source !== 'rival' || e.rivalId === undefined) continue;
    const rank = finishRank(s.bracket, e.id);
    if (rank !== null) out[e.rivalId] = rank;
  }
  return out;
}

/** The milestones the save shows, in the order they happened. */
export function playerMilestones(g: RivalGame): Milestone[] {
  const world = g.world.get();
  const flags = g.flags.get();
  const champs = g.system.handle(g.save, CHAMPIONSHIP_SLICE).get().byRegion;
  const entered = (
    Object.entries(world.regions) as [RegionId, NonNullable<WorldState['regions'][RegionId]>][]
  )
    .filter(([, r]) => r !== undefined)
    .sort((a, b) => a[1].completedAtEntry - b[1].completedAtEntry || (a[0] < b[0] ? -1 : 1));
  const out: Milestone[] = [];
  for (const [regionId, r] of entered) {
    const k = r.completedAtEntry;
    const band: LevelBand = { lo: r.band.lo, hi: r.band.hi };
    out.push({ kind: 'regionEntered', regionId, k, band });
    const halls = regionPack(regionId)?.def.hallIds ?? [];
    const crests = crestsOf(flags, regionId);
    for (const hallId of crests) {
      const hallIndex = halls.indexOf(hallId);
      if (hallIndex >= 0) out.push({ kind: 'crest', regionId, hallIndex, hallCount: halls.length, k, band });
    }
    const c = champs[regionId];
    if (c?.stage === 'complete')
      out.push({ kind: 'championshipEnd', regionId, k, band, finishes: finishesOf(c) });
  }
  return out;
}

/** Each rival's Kindrels fight one journey battle against `types` (v0.20, the player's rules). */
export function accrueJourney(r: RivalState, types: readonly TypeId[]): RivalState {
  if (types.length === 0) return r;
  const pair = { dealt: 1, taken: 1, foeTypes: types };
  return {
    ...r,
    members: r.members.map((m) => ({
      ...m,
      expertise: accrueExpertise(m.expertise, pair, { ratio: 1, faintedAndLost: false, firstMeeting: false }),
    })),
  };
}

function journeyTypes(g: RivalGame, r: RivalState, m: Milestone): TypeId[] {
  const pool = regionFamilies(g.db, rivalRegion(r, m.k));
  if (pool.length === 0) return [];
  const key = m.kind === 'crest' ? `crest:${m.regionId}:${m.hallIndex}` : m.kind;
  const rng = createRng(combine32(g.save.seed >>> 0, fnv1a32(`${r.id}|journey|${key}`)));
  return [...rng.pick(pool).types];
}

/** Applies every milestone not yet applied to every rival; returns the saved rivals. */
export function syncRivalCareers(g: RivalGame): RivalState[] {
  let rivals = ensureRivals(g);
  const deps = { saveSeed: g.save.seed, familiesOf: (r: RegionId) => regionFamilies(g.db, r) };
  let changed = false;
  for (const m of playerMilestones(g))
    rivals = rivals.map((r) => {
      const next = advanceRivalCareer(r, m, deps);
      if (next === r) return r;
      changed = true;
      return m.kind === 'crest' ? accrueJourney(next, journeyTypes(g, r, m)) : next;
    });
  rivals = rivals.map((r) => {
    const next = allocateRivalTalents(g.db, r);
    if (next !== r) changed = true;
    return next;
  });
  if (changed) handle(g).set({ rivals });
  return rivals;
}

/**
 * Rivals spend their talent points as they level (track CHAMP v2; §6 v0.8 "talents"), by the
 * engine's own `autoAllocation` that NPC team building uses: along the family root form's first
 * path, keeping what each Kindrel already owns. In battle, `buildNpcTeam` still applies the
 * role's kit gate (`npcTalents`), so a rival shows talents only where its band allows them.
 * Returns the same object when nothing changes.
 */
export function allocateRivalTalents(db: ContentDb, r: RivalState): RivalState {
  let changed = false;
  const members = r.members.map((m) => {
    const fam = db.families.get(m.familyId as FamilyId);
    const form = fam ? db.forms.get(fam.root) : undefined;
    const primary = form?.talentPaths[0];
    if (!form || !primary) return m;
    const talents = autoAllocation(form, m.level, m.talents, primary, db);
    if (talents.length === m.talents.length && talents.every((t, i) => t === m.talents[i])) return m;
    changed = true;
    return { ...m, talents };
  });
  return changed ? { ...r, members } : r;
}

/** The rivals as championship entrants for a region at `k` (§5 v0.9: rivals enter the bracket). */
export function rivalEntrantsFor(g: RivalGame, band: LevelBand, k: number): EntrantSpec[] {
  return syncRivalCareers(g).map((r) => rivalEntrant(r, band, k));
}

function rivalOf(g: RivalGame, def: Pick<TrainerDef, 'rivalId' | 'role'>): RivalState | undefined {
  if (def.role !== 'rival' || def.rivalId === undefined) return undefined;
  return handle(g)
    .get()
    .rivals.find((r) => r.id === def.rivalId);
}

/**
 * The career roster a story battle fields, `n` Kindrels: the rival's lead first, then the rest
 * of its roster with its newest catch always in, so the team visibly grows between encounters.
 */
export function careerLineup<T>(members: readonly T[], n: number): T[] {
  if (n <= 0) return [];
  if (members.length <= n) return [...members];
  const head = members.slice(0, n - 1);
  const newest = members[members.length - 1] as T;
  return [...head, newest];
}

/**
 * A rival trainer's definition with its career roster (story slots: same size and band offsets
 * as authored; championship entrants already carry the career roster). Unchanged for any other
 * trainer, or before the rivals are seeded.
 */
export function careerTrainerDef(g: RivalGame, def: TrainerDef): TrainerDef {
  if (def.role !== 'rival' || def.rivalId === undefined) return def;
  syncRivalCareers(g);
  const r = rivalOf(g, def);
  if (!r || r.members.length === 0) return def;
  if (def.storyPos === CHAMPIONSHIP_STORY_POS || def.id === r.trainerId) {
    // A championship or World Arena entrant already carries the career roster: add its talents,
    // and its championship plan (track LEADERS-CORE) unless the def has one.
    const used = new Set<string>();
    const plan = def.plan ?? rivalPlan(def.rivalId, 'championship');
    return {
      ...def,
      ...(plan ? { plan } : {}),
      team: {
        ...def.team,
        members: def.team.members.map((x) => {
          const m = r.members.find((c) => c.familyId === x.familyId && !used.has(c.uid));
          if (!m) return x;
          used.add(m.uid);
          return m.talents.length > 0 ? { ...x, talents: [...m.talents] } : x;
        }),
      },
    };
  }
  const authored = def.team.members;
  const picked = careerLineup(r.members, authored.length);
  return {
    ...def,
    team: {
      ...def.team,
      members: picked.map((m, i) => {
        const offset = authored[i]?.offset;
        return {
          familyId: m.familyId as FamilyId,
          ...(m.talents.length > 0 ? { talents: [...m.talents] } : {}),
          ...(offset ? { offset } : {}),
        };
      }),
    },
  };
}

/**
 * A built rival team with the career's identity: each Kindrel takes the uid, capture region and
 * expertise of the career member of its family (expertise: the higher of the seeded and the
 * career points per type, both under the same cap).
 */
export function withRivalCareer(g: RivalGame, def: TrainerDef, team: NpcTeam): NpcTeam {
  const r = rivalOf(g, def);
  if (!r) return team;
  const used = new Set<string>();
  const kindrels = team.kindrels.map((k) => {
    const family = g.db.forms.get(k.formId)?.familyId;
    const m = r.members.find((x) => x.familyId === family && !used.has(x.uid));
    if (!m) return k;
    used.add(m.uid);
    const expertise = { ...k.expertise };
    for (const [t, p] of Object.entries(m.expertise) as [TypeId, number][])
      expertise[t] = Math.max(expertise[t] ?? 0, p);
    return {
      ...k,
      uid: m.uid as typeof k.uid,
      capture: { ...k.capture, regionId: m.captureRegion },
      expertise,
    };
  });
  return { ...team, kindrels };
}

/**
 * A rival entrant's championship lines (track CHAMP v2; `content/story/rivalChampionshipLines.ts`):
 * its intro and defeat boxes for this region's championship, or the World Arena's (`world`).
 * Any other trainer is returned unchanged.
 */
export function withRivalLines(def: TrainerDef, where: RegionId | 'world' | 'global'): TrainerDef {
  if (def.role !== 'rival' || def.rivalId === undefined) return def;
  const lines = rivalChampionshipLines(def.rivalId, where === 'global' ? 'world' : where);
  return lines ? { ...def, intro: [...lines.intro], defeat: [...lines.defeat] } : def;
}

/** After a battle with a rival: the rival keeps its new expertise and its record (v0.20). */
export function recordRivalBattle(
  g: RivalGame,
  def: Pick<TrainerDef, 'rivalId' | 'role'>,
  result: BattleResult,
  rivalSide: SideId = 1,
): RivalState | undefined {
  const r = rivalOf(g, def);
  if (!r) return undefined;
  const next = applyPlayerBattle(r, result, rivalSide);
  const h = handle(g);
  h.set({ rivals: h.get().rivals.map((x) => (x.id === r.id ? next : x)) });
  return next;
}
