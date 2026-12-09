/**
 * Small builders for the Canopy Ruins' trainer data (track T24). Plain data: the engine builds
 * every team when its battle is built (`buildNpcTeam`), from the band, `relLevel`, `storyPos`
 * and the completed-region count.
 */
import type { RelLevel } from '../../../../src/contracts/bands';
import type { BattleFormat } from '../../../../src/contracts/battle';
import type {
  ClassId,
  FactionId,
  FamilyId,
  FormId,
  ItemId,
  MoveId,
  RegionId,
  TalentId,
  TrainerId,
} from '../../../../src/contracts/ids';
import type {
  Difficulty,
  TeamMemberTemplate,
  TrainerDef,
  TrainerPlan,
  TrainerRole,
} from '../../../../src/contracts/trainer';

export const REGION: RegionId = 'canopy';

/** The six classes of trainers-competition §3.3. */
export type CanopyClass =
  | 'tactician'
  | 'beastmaster'
  | 'combat-specialist'
  | 'naturalist'
  | 'artificer'
  | 'warden';

/** The AI profile archetypes (trainers-competition §3.2). */
export type CanopyProfile =
  | 'aggressor'
  | 'counterSpecialist'
  | 'strategist'
  | 'attrition'
  | 'comboSpecialist'
  | 'adaptive'
  | 'opportunist'
  | 'defensive'
  | 'disruptor';

/** A team member: a family, optionally a pinned form (for a branch outside the catalog) and an offset. */
export function m(
  family: string,
  opts: {
    form?: string;
    offset?: number;
    moves?: string[];
    item?: string;
    talents?: string[];
    /** Owner decision v0.76: fielded only on these difficulties. */
    difficulties?: Difficulty[];
  } = {},
): TeamMemberTemplate {
  return {
    familyId: family as FamilyId,
    ...(opts.form !== undefined ? { formOverride: opts.form as FormId } : {}),
    ...(opts.offset !== undefined ? { offset: opts.offset } : {}),
    ...(opts.moves !== undefined ? { moves: opts.moves as MoveId[] } : {}),
    ...(opts.item !== undefined ? { heldItem: opts.item as ItemId } : {}),
    ...(opts.talents !== undefined ? { talents: opts.talents as TalentId[] } : {}),
    ...(opts.difficulties !== undefined ? { difficulties: opts.difficulties } : {}),
  };
}

export interface TrainerSpec {
  id: string;
  name: string;
  title: string;
  role: TrainerRole;
  rel: RelLevel;
  story: number;
  cls: CanopyClass;
  ai: CanopyProfile;
  team: TeamMemberTemplate[];
  intro: string;
  defeat: string;
  /** What the trainer says when talked to again after losing (track NPC-REGION). */
  after?: string;
  format?: BattleFormat;
  faction?: string;
  archetype?: string;
  /** The game plan the AI plays (LEADERS-CORE's `TrainerPlan`; track LEADERS-canopy). */
  plan?: TrainerPlan;
  /** Owner decision v0.76: the trainer exists only on these difficulties. */
  difficulties?: Difficulty[];
}

export function trainer(s: TrainerSpec): TrainerDef {
  return {
    id: s.id as TrainerId,
    name: s.name,
    title: s.title,
    role: s.role,
    regionId: REGION,
    relLevel: s.rel,
    storyPos: s.story,
    classId: s.cls as ClassId,
    aiProfile: s.ai,
    ...(s.plan !== undefined ? { plan: s.plan } : {}),
    ...(s.difficulties !== undefined ? { difficulties: s.difficulties } : {}),
    team: { members: s.team, ...(s.archetype !== undefined ? { archetype: s.archetype } : {}) },
    format: s.format ?? 'singles',
    ...(s.faction !== undefined ? { factionId: s.faction as FactionId } : {}),
    intro: [s.intro],
    defeat: [s.defeat],
    ...(s.after !== undefined ? { after: [s.after] } : {}),
  };
}
