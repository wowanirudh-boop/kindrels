/**
 * Shared shapes and builders for the First Wilds trainers (track T24). Plain data, not a
 * registry pack: the region itself is not registered yet (`region.ts`), so a trainer pack
 * would carry dangling region references. The game lays the placements over the compiled
 * areas at load time, as the slice does with its own trainers.
 *
 * Ids: every trainer id is `first-wilds-<slug>`, so the eight regions' rosters never collide.
 */
import type { Direction } from '../../../../src/contracts/area';
import type { RelLevel } from '../../../../src/contracts/bands';
import type { BattleFormat } from '../../../../src/contracts/battle';
import type {
  AreaId,
  CallId,
  ClassId,
  FactionId,
  FamilyId,
  FormId,
  ItemId,
  MoveId,
  RegionId,
  RivalId,
  TrainerId,
} from '../../../../src/contracts/ids';
import type { Provenance } from '../../../../src/contracts/provenance';
import type {
  Difficulty,
  PlanArchetype,
  PlanSwitchRule,
  TeamMemberTemplate,
  TrainerDef,
  TrainerPlan,
  TrainerRole,
} from '../../../../src/contracts/trainer';
import { FIRST_WILDS_AFTER } from './after';

export const REGION: RegionId = 'first-wilds';

export const TRAINER_PROVENANCE: Provenance = {
  method: 'hand-written',
  author: 'assistant',
  brief: 'planning/tracks/T24.md',
  briefVersion: 1,
  reviewedBatch: 'unreviewed',
  date: '2026-12-07',
};

/** Where a trainer stands: a walkable tile of one of the region's areas. */
export interface TrainerSpot {
  trainerId: TrainerId;
  areaId: AreaId;
  x: number;
  y: number;
  facing: Direction;
}

/** A trainer and the tile it stands on (championship staff stand in the venue's own scenes). */
export interface PlacedTrainer {
  def: TrainerDef;
  spot?: TrainerSpot;
}

/**
 * One team member: a family id, or `[family, form]` to pin the form. Pins are used only where
 * the family branches at the stage story position picks: always where a branch lies outside
 * this region's catalog, and a few times to pick the branch that suits the team. A pinned form
 * is always a catalog form of exactly that stage (a validator checks it).
 */
export type Member = string | readonly [family: string, form: string] | KitMember;

/**
 * A member with an authored kit (track LEADERS-first-wilds): the moves it equips (only moves its
 * form learns by the trainer's level; a test checks it) and its held item. `f` is the family as
 * in the short forms (`family~offset` allowed); `form` pins a branch as `[family, form]` does.
 * Authored moves and items apply from the kit tiers `KIT_UNLOCK` names (k = 7 leaders have them).
 */
export interface KitMember {
  f: string;
  form?: string;
  moves?: readonly string[];
  item?: string;
  /** Owner decision v0.76: fielded only on these difficulties (absent: every difficulty). */
  difficulties?: readonly Difficulty[];
}

export interface TrainerRow {
  /** Slug; the id is `first-wilds-<slug>`. */
  id: string;
  name: string;
  title: string;
  role: TrainerRole;
  rel: RelLevel;
  /** Story position, per mille. */
  story: number;
  cls?: string;
  ai: string;
  format?: BattleFormat;
  faction?: string;
  team: readonly Member[];
  /** The trainer's game plan (track LEADERS-first-wilds; `TrainerDef.plan`). */
  plan?: PlanRow;
  /** Owner decision v0.76: the trainer exists only on these difficulties (absent: every one). */
  difficulties?: readonly Difficulty[];
  intro: string;
  defeat: string;
  /** Said when talked to after a win (track NPC-REGION); default: `FIRST_WILDS_AFTER[id]`. */
  after?: readonly string[];
  /** `[area, x, y, facing]`. */
  at?: readonly [string, number, number, Direction];
}

export const trainerIdOf = (slug: string) => `first-wilds-${slug}` as TrainerId;

/**
 * A game plan as authored (owner decision 2026-12-09, "1+2"; the contract is LEADERS-CORE's
 * `TrainerPlan`): plain strings, branded by `planOf`. `counter` is what the hall's trial teaches.
 */
export interface PlanRow {
  archetype: PlanArchetype;
  lead?: string;
  win?: readonly string[];
  keys?: readonly string[];
  masterLevelMoves?: readonly string[];
  setup?: number;
  switch?: PlanSwitchRule;
  calls?: readonly string[];
  counter: string;
}

export function planOf(p: PlanRow): TrainerPlan {
  return {
    archetype: p.archetype,
    ...(p.lead !== undefined ? { lead: p.lead as FamilyId } : {}),
    ...(p.win ? { winCondition: p.win.map((f) => f as FamilyId) } : {}),
    ...(p.keys ? { keyMoves: p.keys.map((m) => m as MoveId) } : {}),
    ...(p.masterLevelMoves ? { masterLevelMoves: p.masterLevelMoves.map((m) => m as MoveId) } : {}),
    ...(p.setup !== undefined ? { setupStages: p.setup } : {}),
    ...(p.switch !== undefined ? { switchRule: p.switch } : {}),
    ...(p.calls ? { keyCalls: p.calls.map((c) => c as CallId) } : {}),
    counter: p.counter,
  };
}

/** A `~-60` suffix on the family adds a level offset in per mille of the band (track T25c). */
export function memberOf(m: Member): TeamMemberTemplate {
  const k: KitMember = typeof m === 'string' ? { f: m } : 'f' in m ? m : { f: m[0], form: m[1] };
  const [family = '', off] = k.f.split('~');
  return {
    familyId: family as FamilyId,
    ...(k.form !== undefined ? { formOverride: k.form as FormId } : {}),
    ...(k.moves ? { moves: k.moves.map((id) => id as MoveId) } : {}),
    ...(k.item !== undefined ? { heldItem: k.item as ItemId } : {}),
    ...(k.difficulties ? { difficulties: [...k.difficulties] } : {}),
    ...(off ? { offset: Number(off) } : {}),
  };
}

/** Builds a trainer and its spot from one authored row. */
export function row(r: TrainerRow): PlacedTrainer {
  const id = trainerIdOf(r.id);
  const after = r.after ?? FIRST_WILDS_AFTER[r.id];
  const def: TrainerDef = {
    id,
    name: r.name,
    title: r.title,
    role: r.role,
    regionId: REGION,
    relLevel: r.rel,
    storyPos: r.story,
    ...(r.cls !== undefined ? { classId: r.cls as ClassId } : {}),
    aiProfile: r.ai,
    team: { members: r.team.map(memberOf) },
    ...(r.plan !== undefined ? { plan: planOf(r.plan) } : {}),
    ...(r.difficulties ? { difficulties: [...r.difficulties] } : {}),
    format: r.format ?? 'singles',
    ...(r.faction !== undefined ? { factionId: r.faction as FactionId } : {}),
    intro: [r.intro],
    defeat: [r.defeat],
    ...(after ? { after: [...after] } : {}),
  };
  if (!r.at) return { def };
  const [areaId, x, y, facing] = r.at;
  return { def, spot: { trainerId: id, areaId: areaId as AreaId, x, y, facing } };
}

// ---- Faction battles (trainers-competition draft §3.6; story bible §6.1) ----

/**
 * The §17 faction battle formats. `single` is an ordinary trainer battle; `endurance` is a
 * column fought back to back without recovery; `twoOnOne` is doubles against two trainers
 * with the player alone; `guard` protects an NPC; `coopRival` is doubles beside a rival
 * against two trainers; `boss` is the faction leader's battle.
 */
export const FACTION_BATTLE_KINDS = [
  'single',
  'endurance',
  'twoOnOne',
  'guard',
  'coopRival',
  'boss',
] as const;
export type FactionBattleKind = (typeof FACTION_BATTLE_KINDS)[number];

export interface FactionBattleDef {
  id: string;
  kind: FactionBattleKind;
  factionId: FactionId;
  areaId: AreaId;
  storyPos: number;
  /** The trainers fought, in order. */
  trainerIds: TrainerId[];
  /** The rival fighting beside the player (`coopRival`). */
  allyRivalId?: RivalId;
  note: string;
}

/**
 * A faction's battle doctrine, the same shape as the hall engine's `FactionDoctrine` (content
 * may not import the engine; a test checks the two agree).
 */
export interface FactionDoctrineData {
  stageBias: number;
  preferredFormats: ('singles' | 'doubles')[];
  profileBias?: string;
  signatureCall?: CallId;
}
