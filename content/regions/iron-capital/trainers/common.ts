/**
 * Shared helpers for the Iron Capital trainers (track T24). Trainers here are plain data, not
 * registry packs: a trainer pack names its region, and no region is registered in the content
 * registry yet (as `region.ts` explains). The game and the tests read these modules directly.
 *
 * Levels and stages are never authored: `buildNpcTeam` derives them from the region band
 * (`relLevel`, per mille) and the story position (`storyPos`, per mille), and the kit, AI tier
 * and class use from the role and the completed-region count (trainers-competition draft §3.1).
 */
import type { RelLevel } from '../../../../src/contracts/bands';
import type { BattleFormat } from '../../../../src/contracts/battle';
import {
  type AreaId,
  type ClassId,
  type FactionId,
  type FamilyId,
  type FormId,
  type ItemId,
  type MoveId,
  type RegionId,
  type TrainerId,
  trainerId,
} from '../../../../src/contracts/ids';
import type { Provenance } from '../../../../src/contracts/provenance';
import type {
  Difficulty,
  TeamMemberTemplate,
  TrainerDef,
  TrainerPlan,
  TrainerRole,
} from '../../../../src/contracts/trainer';

export const IRON_CAPITAL_TRAINER_PROVENANCE: Provenance = {
  method: 'hand-written',
  author: 'assistant',
  brief: 'planning/tracks/T24.md; planning/trainers-competition.md §3.1–3.8; content/story/bible.md',
  briefVersion: 1,
  reviewedBatch: 'unreviewed',
  date: '2026-12-07',
};

export const REGION: RegionId = 'iron-capital';

/** The mechanical classes (draft §3.3); NPCs use them from kit tier 2. */
export const CLASS = {
  tactician: 'tactician' as ClassId,
  beastmaster: 'beastmaster' as ClassId,
  combat: 'combat-specialist' as ClassId,
  naturalist: 'naturalist' as ClassId,
  artificer: 'artificer' as ClassId,
  warden: 'warden' as ClassId,
} as const;

/** The AI archetypes (T15's profiles, design document §20). */
export type AiProfile =
  | 'aggressor'
  | 'counterSpecialist'
  | 'strategist'
  | 'attrition'
  | 'comboSpecialist'
  | 'adaptive'
  | 'opportunist'
  | 'defensive'
  | 'disruptor';

/**
 * A team member: a family id, or `family>form` to pin a branch form. A pinned form must be the
 * stage the story position gives (the region test checks it), so a pin only chooses a branch.
 * The object form also authors the member's plan (track LEADERS-iron-capital): its moves (from
 * kit tier 2; each must be one the form learns by its level, as the region test checks) and its
 * held item (from kit tier 3).
 */
export type MemberSpec =
  | string
  | {
      m: string;
      offset?: number;
      moves?: readonly string[];
      item?: string;
      /** The difficulties the member is fielded on (owner decision v0.76); absent: all. */
      on?: readonly Difficulty[];
      /**
       * A Hard and Master alternate for the member listed just before it (v0.76): the alternate
       * is fielded on Hard and Master, its twin on Casual and Normal, and both take the same
       * ladder position, so each difficulty's team keeps the same levels.
       */
      alt?: boolean;
    };

/** Casual and Normal: where an alternate's twin is fielded. */
export const EASY: readonly Difficulty[] = ['casual', 'normal'];
/** Hard and Master: where an alternate, or a Hard-and-Master-only trainer, is fielded. */
export const HARD: readonly Difficulty[] = ['hard', 'master'];

/** A Hard and Master alternate for the member listed just before it (see `MemberSpec.alt`). */
export const alt = (spec: MemberSpec): MemberSpec =>
  typeof spec === 'string' ? { m: spec, alt: true } : { ...spec, alt: true };

function member(spec: MemberSpec, offset?: number, on?: readonly Difficulty[]): TeamMemberTemplate {
  const raw = typeof spec === 'string' ? spec : spec.m;
  const [fam, form] = raw.split('>');
  const off = typeof spec === 'string' ? offset : (spec.offset ?? offset);
  const moves = typeof spec === 'string' ? undefined : spec.moves;
  const item = typeof spec === 'string' ? undefined : spec.item;
  return {
    familyId: fam as FamilyId,
    ...(form ? { formOverride: form as FormId } : {}),
    ...(moves && moves.length > 0 ? { moves: moves.map((x) => x as MoveId) } : {}),
    ...(item ? { heldItem: item as ItemId } : {}),
    ...(off ? { offset: off } : {}),
    ...(on ? { difficulties: [...on] } : {}),
  };
}

/**
 * Each member's ladder position and difficulties: an alternate shares its twin's position, and
 * the pair splits into Casual and Normal (the twin) and Hard and Master (the alternate).
 */
function positions(team: readonly MemberSpec[]): {
  pos: number[];
  on: (readonly Difficulty[] | undefined)[];
  n: number;
} {
  const pos: number[] = [];
  const on: (readonly Difficulty[] | undefined)[] = team.map((m) =>
    typeof m === 'string' ? undefined : m.on,
  );
  let next = 0;
  for (const [i, m] of team.entries()) {
    if (typeof m !== 'string' && m.alt) {
      if (i === 0) throw new Error('an alternate needs a twin listed before it');
      pos.push(pos[i - 1] as number);
      on[i - 1] = EASY;
      on[i] = HARD;
    } else pos.push(next++);
  }
  return { pos, on, n: next };
}

/** Shorthand for an authored member: family (or `family>form`), its four moves and an item. */
export const plan = (m: string, moves: readonly string[], item?: string): MemberSpec => ({
  m,
  moves,
  ...(item ? { item } : {}),
});

/**
 * Offsets that flatten a long team: the engine places member i at 30‰·i below the first
 * member; this lifts the later members so they climb by `step`‰ each and the last member, the
 * ace, sits at the drawn position. The first member is then `step·(n−1)`‰ below the ace.
 */
export function ladderOffsets(n: number, step = 10): number[] {
  return Array.from({ length: n }, (_, i) => 30 * i - step * (n - 1 - i));
}

export interface TrainerSpec {
  id: string;
  name: string;
  title: string;
  role: TrainerRole;
  rel: RelLevel;
  /** Story position, per mille. */
  s: number;
  cls?: ClassId;
  ai: AiProfile;
  format?: BattleFormat;
  /** Members in battle order; the last is the ace. */
  team: MemberSpec[];
  /**
   * Climb the team with `ladderOffsets` (hall masters, the High Council, the champion); a number
   * sets the climb per member in per mille (default 10; track T25c tunes some with a larger one).
   */
  ladder?: boolean | number;
  archetype?: string;
  faction?: FactionId;
  intro: string;
  defeat: string;
  /** Said when talked to after being beaten (track NPC-REGION). */
  after?: string;
  /** The trainer's game plan (LEADERS-CORE's contract; track LEADERS-iron-capital). */
  plan?: TrainerPlan;
  /** The difficulties the trainer exists on (owner decision v0.76); absent: all. */
  difficulties?: readonly Difficulty[];
}

export function trainer(t: TrainerSpec): TrainerDef {
  const { pos, on, n } = positions(t.team);
  const ladder = t.ladder ? ladderOffsets(n, typeof t.ladder === 'number' ? t.ladder : undefined) : [];
  const offsets = pos.map((p) => ladder[p]);
  return {
    id: trainerId(t.id),
    name: t.name,
    title: t.title,
    role: t.role,
    regionId: REGION,
    relLevel: t.rel,
    storyPos: t.s,
    ...(t.cls ? { classId: t.cls } : {}),
    aiProfile: t.ai,
    team: {
      members: t.team.map((m, i) => member(m, offsets[i], on[i])),
      ...(t.archetype ? { archetype: t.archetype } : {}),
    },
    format: t.format ?? 'singles',
    ...(t.faction ? { factionId: t.faction } : {}),
    intro: [t.intro],
    defeat: [t.defeat],
    ...(t.after ? { after: [t.after] } : {}),
    ...(t.plan ? { plan: t.plan } : {}),
    ...(t.difficulties ? { difficulties: [...t.difficulties] } : {}),
  };
}

/** Where a trainer stands: a walkable tile of one of the region's areas. */
export interface TrainerSpot {
  trainerId: TrainerId;
  areaId: AreaId;
  x: number;
  y: number;
  facing: 'up' | 'down' | 'left' | 'right';
}

export const spot = (
  id: string,
  area: string,
  x: number,
  y: number,
  facing: TrainerSpot['facing'] = 'down',
): TrainerSpot => ({ trainerId: id as TrainerId, areaId: area as AreaId, x, y, facing });

/**
 * The trainer as the team builder fields it on one difficulty (owner decision v0.76): only the
 * members whose `difficulties` include it. Until track DIFFICULTY's milestone 1 the engine reads
 * no `difficulties`, so the region's checks and sims use this to see each difficulty's team.
 */
export function fieldedOn(t: TrainerDef, difficulty: Difficulty): TrainerDef {
  return {
    ...t,
    team: {
      ...t.team,
      members: t.team.members.filter((m) => !m.difficulties || m.difficulties.includes(difficulty)),
    },
  };
}
