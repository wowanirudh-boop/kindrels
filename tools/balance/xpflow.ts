/**
 * The XP flow of a non-grinding player (track NO-GRIND, owner decision v0.70 "1+2"): where natural
 * route XP brings the hall team at each hall's door, and how many levels two hours of grinding on
 * early routes buy, under the v0.12 reward (`legacy`) and the v0.70 reward with the over-levelling
 * stall (`current`).
 *
 * No battles are simulated: the player wins every battle it meets, and only the XP rules act. The
 * model, each region played at its k (`REGION_BY_K`):
 * - **The hall team** is what halls allow: the region's own starter (level 5, v0.63) and Kindrels
 *   caught in the region (eligibility, §21). One catch at the first visit to each walking habitat
 *   (the habitat's lowest level), up to eight. Kindrels from earlier regions do not count.
 * - **The route**: every placed trainer of the region in story order (route, story and faction
 *   trainers; hall juniors and the master inside their hall), each preceded by `NATURAL_WILD` wild
 *   battles in the walking habitat whose range starts closest below the trainer's own.
 * - **Participation**: the team's highest-level member fights every battle; one more joins against
 *   a team of two or more. Everyone else takes the bench share (0.3). Foes are the game's own
 *   `buildNpcTeam` teams on Normal (first-leg easing included) and wild levels drawn from the
 *   habitat slots.
 * The grade margin is the engine's (`hallGrade`).
 */
import { CONTENT } from '../../content/index';
import { bandFor, levelAt } from '../../src/contracts/bands';
import type { RegionId, TypeId } from '../../src/contracts/ids';
import type { Rng } from '../../src/contracts/rng';
import { type Difficulty, type TrainerDef, trainerOnDifficulty } from '../../src/contracts/trainer';
import type { HabitatDef } from '../../src/contracts/world';
import { type HallGrade, hallGrade } from '../../src/engine/halls';
import {
  ACTIVE_XP_SHARE,
  addXp,
  BENCH_XP_SHARE,
  baseXp,
  FIRST_LEG_ACTIVE_XP_SHARE,
  HALL_MASTER_XP_MEMBERS,
  hallMasterXp,
  levelStep,
  RELATIVE_XP_CAP,
  RELATIVE_XP_EXPONENT,
  totalXpTo,
  type XpPosition,
  xpReward,
} from '../../src/engine/progression/xp/xp';
import { createRng, deriveSeed, fnv1a32 } from '../../src/engine/rng';
import { buildNpcTeam } from '../../src/engine/trainers';
import { hallOfTrainer, regionPacks, teamSizeDeps } from '../../src/game/campaign/regions';
import { REGION_BY_K } from './difficulty';
import { NATURAL_WILD } from './naive';

/** `legacy`: v0.12, M = min(2.5, r^2.4). `current`: v0.70, with the over-levelling stall. */
export type XpRule = 'legacy' | 'current';

/** The level every regional starter joins at (v0.63; `REGION_STARTER_LEVEL`). */
export const FLOW_STARTER_LEVEL = 5;
/** The largest hall team (the party of eight, v0.65). */
export const FLOW_TEAM_MAX = 8;
/** Assumption: a wild battle, with the walk to find it, takes 40 seconds on early routes. */
export const GRIND_SECONDS_PER_BATTLE = 40;

/**
 * The XP rule's tunables, for lever searches (track NO-GRIND): with `setFlowParams`, the `current`
 * rule uses these instead of the engine's constants, and the hall grade uses this step.
 */
export interface XpParams {
  floor: number;
  trainerFactor: number;
  stepMin: number;
  stepDivisor: number;
  stallBase: number;
  /** Shares of an active participant and of a benched member. */
  active: number;
  bench: number;
}

let flowParams: XpParams | null = null;
let flowHallMembers = HALL_MASTER_XP_MEMBERS;
let padAdvancedMasters = 0;

/** What-if: pads every advanced-region (k ≥ 5) hall master to `n` members (0: as authored). */
export function setFlowPadAdvancedMasters(n = 0): void {
  padAdvancedMasters = n;
}

/** Sets the hall-master XP team size the `current` rule uses (lever searches); default the engine's. */
export function setFlowHallMembers(n: number = HALL_MASTER_XP_MEMBERS): void {
  flowHallMembers = n;
}

/** Sets (or clears, with null) the tunables the `current` rule uses in this module. */
export function setFlowParams(p: XpParams | null): void {
  flowParams = p;
}

function stepOf(p: XpParams, level: number): number {
  return Math.max(p.stepMin, Math.floor((level + p.stepDivisor / 2) / p.stepDivisor));
}

/** The `current` reward with `p` in place of the engine's constants (rounded half up). */
export function rewardWith(
  p: XpParams,
  recipientLevel: number,
  foeLevel: number,
  foeYield: number,
  trainerOwned: boolean,
  share: number,
): number {
  const s = stepOf(p, recipientLevel);
  const d = recipientLevel - foeLevel;
  const g = d <= s ? 1 : p.stallBase ** (-(d - s) / s);
  const m = Math.max(
    p.floor,
    Math.min(RELATIVE_XP_CAP, (foeLevel / recipientLevel) ** RELATIVE_XP_EXPONENT) * g,
  );
  return Math.floor(
    baseXp(recipientLevel) * foeYield * (trainerOwned ? p.trainerFactor : 1) * share * m + 0.5,
  );
}

/** The hall grade under `p`'s step (else the engine's). */
function gradeUnder(teamTop: number, ace: number): HallGrade {
  if (!flowParams) return hallGrade(teamTop, ace);
  const step = stepOf(flowParams, ace);
  const over = teamTop - ace;
  return over <= 2 * step ? 3 : over <= 4 * step ? 2 : 1;
}

/** The level step the grade uses under the current tunables. */
export function flowStep(level: number): number {
  return flowParams ? stepOf(flowParams, level) : levelStep(level);
}

/** v0.12's trainer factor and active share, for the `legacy` rule (v0.70 tuned them to 1.25 and 0.6). */
export const V012_TRAINER_XP_FACTOR = 1.5;
export const V012_ACTIVE_XP_SHARE = 1;

/** One reward under `rule`. */
export function rewardUnder(
  rule: XpRule,
  recipientLevel: number,
  foeLevel: number,
  foeYield: number,
  trainerOwned: boolean,
  share: number,
): number {
  if (rule === 'current')
    return flowParams
      ? rewardWith(flowParams, recipientLevel, foeLevel, foeYield, trainerOwned, share)
      : xpReward({ recipientLevel, foeLevel, foeYield, trainerOwned, share });
  // v0.12, as the engine computed it before v0.70 (M quantised once to millionths).
  const m = Math.round(Math.min(RELATIVE_XP_CAP, (foeLevel / recipientLevel) ** RELATIVE_XP_EXPONENT) * 1e6);
  const num =
    BigInt(baseXp(recipientLevel)) *
    BigInt(Math.round(foeYield * 1000)) *
    BigInt(Math.round((trainerOwned ? V012_TRAINER_XP_FACTOR : 1) * 1000)) *
    BigInt(Math.round(share * 1000)) *
    BigInt(m);
  const den = 10n ** 15n;
  return Number((num + den / 2n) / den);
}

interface Member extends XpPosition {
  id: string;
}

interface Foe {
  level: number;
  yield: number;
}

const yieldOf = (formId: string) => CONTENT.forms.get(formId as never)?.xpYield ?? 1;

/** XP from one won battle to the whole team (participants and bench), under `rule`. */
function award(
  team: Member[],
  foes: readonly Foe[],
  trainer: boolean,
  rule: XpRule,
  bench: number = BENCH_XP_SHARE,
  firstLeg = false,
  hallMaster = false,
): Member[] {
  const order = [...team].sort((a, b) => b.level - a.level || (a.id < b.id ? -1 : 1));
  const active = new Set(order.slice(0, foes.length >= 2 ? 2 : 1).map((m) => m.id));
  return team.map((m) => {
    const activeShare =
      rule === 'legacy'
        ? V012_ACTIVE_XP_SHARE
        : firstLeg
          ? FIRST_LEG_ACTIVE_XP_SHARE
          : (flowParams?.active ?? ACTIVE_XP_SHARE);
    const share = active.has(m.id)
      ? activeShare
      : rule === 'current' && flowParams
        ? flowParams.bench
        : bench;
    let xp = 0;
    for (const f of foes) xp += rewardUnder(rule, m.level, f.level, f.yield, trainer, share);
    // v0.70 (after v0.72): a hall master's battle pays as if it fielded at most four. Not in v0.12.
    if (hallMaster && rule === 'current') xp = hallMasterXp(xp, foes.length, flowHallMembers);
    const p = addXp(m, xp);
    return { id: m.id, level: p.level, xpInLevel: p.xpInLevel };
  });
}

const top = (team: readonly Member[]) => Math.max(...team.map((m) => m.level));

function wildFoe(h: HabitatDef, k: number, rng: Rng): Foe {
  const total = h.slots.reduce((s, x) => s + x.weight, 0);
  const roll = rng.int(1, Math.max(1, total));
  let acc = 0;
  const slot =
    h.slots.find((x) => {
      acc += x.weight;
      return acc >= roll;
    }) ?? h.slots[0];
  if (!slot) throw new Error(`${h.id}: no slots`);
  return {
    level: levelAt(bandFor(k), rng.int(slot.relLevel[0], slot.relLevel[1])),
    yield: yieldOf(slot.formId),
  };
}

const lowOf = (h: HabitatDef) => Math.min(...h.slots.map((s) => s.relLevel[0]));

/** The walking habitat met before a trainer at band position `pos`. */
function habitatBefore(walk: readonly HabitatDef[], pos: number): HabitatDef | undefined {
  const below = walk.filter((h) => lowOf(h) <= pos).sort((a, b) => lowOf(b) - lowOf(a));
  return below[0] ?? [...walk].sort((a, b) => lowOf(a) - lowOf(b))[0];
}

function keepTypeOf(id: string): { keepType?: TypeId } {
  const identity = hallOfTrainer(id)?.identity;
  return identity !== undefined ? { keepType: identity } : {};
}

function trainerFoes(def: TrainerDef, k: number, seed: number, difficulty: Difficulty): Foe[] {
  const t = buildNpcTeam(
    def,
    { k, band: bandFor(k), difficulty, saveSeed: seed },
    // A hall master fields its hall's size on this difficulty (owner decision v0.76).
    { db: CONTENT, ...keepTypeOf(def.id), ...teamSizeDeps(def.id, difficulty) },
  );
  const foes = t.kindrels.map((x) => ({ level: x.level, yield: yieldOf(x.formId) }));
  // What-if (v0.74 before the advanced regions land their teams): pad advanced masters to `n`
  // with copies of their own members, strongest first.
  if (padAdvancedMasters > foes.length && def.role === 'hallMaster' && k >= 5) {
    const byLevel = [...foes].sort((a, b) => b.level - a.level);
    for (let i = 0; foes.length < padAdvancedMasters; i++) foes.push(byLevel[i % byLevel.length] as Foe);
  }
  return foes;
}

export interface HallArrival {
  k: number;
  regionId: RegionId;
  hall: string;
  /** The hall team's highest level at the door, and its size. */
  top: number;
  teamSize: number;
  /** The master's ace (Normal) and the band of its authored range at this k. */
  masterAce: number;
  bandLo: number;
  bandHi: number;
  /** The grade a win at this level earns. */
  grade: HallGrade;
  /** The hall team's mean level at the door. */
  mean: number;
  /** XP the whole team earned in the region before this door, from wild battles and from content. */
  wildXp: number;
  contentXp: number;
  /** The top member's XP into its level at the door. */
  topXpInLevel: number;
}

/** The team's total XP on the curve. */
function teamXp(team: readonly Member[]): number {
  return team.reduce((s, m) => s + totalXpTo(m.level) + m.xpInLevel, 0);
}

/** One natural run through region k under `rule`: the hall team's level at every hall door. */
export function naturalRegion(
  k: number,
  rule: XpRule,
  seed: number,
  difficulty: Difficulty = 'normal',
  bench: number = BENCH_XP_SHARE,
  wildPerTrainer: number = NATURAL_WILD,
): HallArrival[] {
  const regionId = REGION_BY_K[k] as RegionId;
  const pack = regionPacks().get(regionId);
  if (!pack) throw new Error(`no region ${regionId}`);
  const rng = createRng(deriveSeed(seed, fnv1a32(`${regionId}:${k}`)));
  const band = bandFor(k);
  const byId = new Map(pack.trainers.map((t) => [t.id as string, t]));
  const halls = [...pack.halls].sort((a, b) => a.storyPos - b.storyPos);
  const hallStaff = new Set(
    halls.flatMap((h) => [h.hallMasterId as string, ...h.juniorTrainerIds.map(String)]),
  );
  const placed = new Set(pack.placements.map((p) => p.trainerId as string));
  const field = pack.trainers
    .filter(
      (t) =>
        placed.has(t.id) &&
        // A difficulty-only trainer (owner decision v0.76) is met only on its difficulties.
        trainerOnDifficulty(t, difficulty) &&
        !hallStaff.has(t.id) &&
        !['hallMaster', 'champion', 'councillor'].includes(t.role),
    )
    .sort((a, b) => a.storyPos - b.storyPos || a.relLevel[0] - b.relLevel[0] || (a.id < b.id ? -1 : 1));
  const walk = pack.habitats.filter((h) => h.method === 'walk');
  const visited = new Set<string>();
  let team: Member[] = [{ id: 'starter', level: FLOW_STARTER_LEVEL, xpInLevel: 0 }];
  // XP the team earned from wild battles and from content (trainers, halls) so far.
  let wildXp = 0;
  let contentXp = 0;
  // The first region's first leg (k = 0, before its first crest) keeps the full active share (v0.70).
  let firstLeg = k === 0;

  const wilds = (pos: number) => {
    const h = habitatBefore(walk, pos);
    if (!h) return;
    if (!visited.has(h.id)) {
      visited.add(h.id);
      if (team.length < FLOW_TEAM_MAX)
        team.push({ id: `c${team.length}`, level: levelAt(band, lowOf(h)), xpInLevel: 0 });
    }
    for (let i = 0; i < wildPerTrainer; i++) {
      const was = teamXp(team);
      team = award(team, [wildFoe(h, k, rng)], false, rule, bench, firstLeg);
      wildXp += teamXp(team) - was;
    }
  };
  const fight = (def: TrainerDef) => {
    wilds(def.relLevel[0]);
    const was = teamXp(team);
    team = award(team, trainerFoes(def, k, seed, difficulty), true, rule, bench, firstLeg);
    contentXp += teamXp(team) - was;
  };

  const out: HallArrival[] = [];
  let next = 0;
  for (const hall of halls) {
    for (; next < field.length && (field[next] as TrainerDef).storyPos <= hall.storyPos; next++)
      fight(field[next] as TrainerDef);
    for (const j of hall.juniorTrainerIds) {
      const def = byId.get(j);
      if (def && trainerOnDifficulty(def, difficulty)) fight(def);
    }
    const master = byId.get(hall.hallMasterId);
    if (!master) continue;
    const ace = Math.max(...trainerFoes(master, k, seed, difficulty).map((f) => f.level));
    const t = top(team);
    out.push({
      k,
      regionId,
      hall: hall.id,
      top: t,
      teamSize: team.length,
      masterAce: ace,
      bandLo: levelAt(band, master.relLevel[0]),
      bandHi: levelAt(band, master.relLevel[1]),
      grade: gradeUnder(t, ace),
      mean: team.reduce((x, m) => x + m.level, 0) / team.length,
      wildXp,
      contentXp,
      topXpInLevel:
        [...team].sort((x, y) => y.level - x.level || y.xpInLevel - x.xpInLevel)[0]?.xpInLevel ?? 0,
    });
    const was = teamXp(team);
    team = award(team, trainerFoes(master, k, seed, difficulty), true, rule, bench, firstLeg, true);
    contentXp += teamXp(team) - was;
    firstLeg = false;
  }
  return out;
}

/** Natural arrivals for every region at its k, under `rule`. */
export function naturalCampaign(
  rule: XpRule,
  seed: number,
  bench: number = BENCH_XP_SHARE,
  wildPerTrainer: number = NATURAL_WILD,
  difficulty: Difficulty = 'normal',
): HallArrival[] {
  return REGION_BY_K.flatMap((_, k) => naturalRegion(k, rule, seed, difficulty, bench, wildPerTrainer));
}

/**
 * Owner decision v0.75 (content, not wild battles, brings the player to level): the content-only
 * run. No optional wild battles; catches are kept (a catch is not a grind battle), so each walking
 * habitat still adds its first catch to the hall team.
 */
export function contentOnlyCampaign(seed: number, difficulty: Difficulty = 'normal'): HallArrival[] {
  return naturalCampaign('current', seed, BENCH_XP_SHARE, 0, difficulty);
}

/** A trainer of the content brief: this many Kindrels at the target level (route trainers field 1–3). */
export const BRIEF_TRAINER_SIZE = 3;

export interface ContentShortfall {
  hall: string;
  k: number;
  regionId: RegionId;
  /** The content-only arrival, the floor (ace − 4) and the levels missing. */
  top: number;
  floor: number;
  levels: number;
  /** XP the top member still needs, and trainer battles of the brief's shape that give it. */
  xp: number;
  trainerLevel: number;
  battles: number;
}

/**
 * What content a hall still needs for its content-only arrival to reach ace − 4: the XP the
 * top member is missing, and how many extra trainer battles (`BRIEF_TRAINER_SIZE` Kindrels at the
 * floor level, won with the top member active) give it, fought before the hall. Cumulative from
 * the region's start: an earlier hall's extra battles count toward later ones.
 */
export function contentShortfall(a: HallArrival): ContentShortfall | null {
  const floor = a.masterAce - 4;
  if (a.top >= floor) return null;
  const xp = totalXpTo(floor) - (totalXpTo(a.top) + a.topXpInLevel);
  const mid = Math.round((a.top + floor) / 2);
  const per =
    BRIEF_TRAINER_SIZE *
    xpReward({
      recipientLevel: mid,
      foeLevel: floor,
      foeYield: 1,
      trainerOwned: true,
      // The active share after the first leg (conservative for a first hall, which pays the full share).
      share: ACTIVE_XP_SHARE,
    });
  return {
    hall: a.hall,
    k: a.k,
    regionId: a.regionId,
    top: a.top,
    floor,
    levels: floor - a.top,
    xp,
    trainerLevel: floor,
    battles: Math.ceil(xp / Math.max(1, per)),
  };
}

export interface GrindRun {
  regionId: RegionId;
  rule: XpRule;
  battles: number;
  /** The grinder's level before and after. */
  from: number;
  to: number;
}

/**
 * Two hours (by default) of grinding in a standard region's first two walking habitats at k = 0,
 * by a lone lead that fights every battle at full share, from `fromLevel`.
 */
export function grindEarlyRoutes(
  regionId: RegionId,
  rule: XpRule,
  fromLevel: number,
  seconds = 2 * 3600,
  seed = 7,
  firstLeg = false,
): GrindRun {
  const pack = regionPacks().get(regionId);
  if (!pack) throw new Error(`no region ${regionId}`);
  const walk = pack.habitats
    .filter((h) => h.method === 'walk')
    .sort((a, b) => lowOf(a) - lowOf(b))
    .slice(0, 2);
  const rng = createRng(deriveSeed(seed, fnv1a32(`grind:${regionId}`)));
  const battles = Math.floor(seconds / GRIND_SECONDS_PER_BATTLE);
  let lead: Member = { id: 'lead', level: fromLevel, xpInLevel: 0 };
  for (let i = 0; i < battles; i++) {
    const h = walk[i % walk.length] as HabitatDef;
    [lead] = award([lead], [wildFoe(h, 0, rng)], false, rule, BENCH_XP_SHARE, firstLeg) as [Member];
  }
  return { regionId, rule, battles, from: fromLevel, to: lead.level };
}
