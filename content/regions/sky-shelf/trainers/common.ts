/**
 * Shared shapes and helpers for the Sky Shelf trainers (track T24). Plain data, not registry
 * packs, as with the region's areas and habitats: the game and the tests read these modules
 * directly (the registry knows no Sky Shelf region or areas to check references against).
 *
 * Levels and stages follow trainers-competition §3.1: `relLevel` is per mille of the band the
 * region stores at first entry, `storyPos` is the region's story progress (per mille) and picks
 * the evolution stage with the role's bonus. AI tier and kit come from the role and k when the
 * battle is built, so nothing here names them. Prizes are paid by role (`content/economy/prizes.ts`):
 * hall juniors use the route role, so they pay route prizes, as the economy plan assumes.
 */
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
  TalentId,
  TrainerId,
} from '../../../../src/contracts/ids';
import type { Provenance } from '../../../../src/contracts/provenance';
import type {
  TeamMemberTemplate,
  TrainerDef,
  TrainerPlan,
  TrainerRole,
} from '../../../../src/contracts/trainer';
import { SKY_SHELF_AFTER_LINES } from './after';

export const SKY_SHELF_TRAINER_PROVENANCE: Provenance = {
  method: 'hand-written',
  author: 'assistant',
  brief: 'planning/tracks/T24.md (Sky Shelf trainers, halls, faction battles, championship)',
  briefVersion: 1,
  reviewedBatch: 'unreviewed',
  date: '2026-12-07',
};

/** A championship entrant tier (the competition engine's `EntrantTier`, written plainly). */
export type EntrantTierName = 'D' | 'C' | 'B' | 'A' | 'S';

export type Facing = 'up' | 'down' | 'left' | 'right';

/**
 * Where a trainer stands. Either a free tile (the game lays an NPC there, as the slice does with
 * its own trainers) or an NPC marker the area already has (`objectId`), such as the laboratory's
 * `lab-core`. No area file is edited for placement.
 */
export type TrainerPlacement =
  | { trainerId: TrainerId; areaId: AreaId; x: number; y: number; facing: Facing }
  | { trainerId: TrainerId; areaId: AreaId; objectId: string };

/** A team member: the family, and a pinned form where a branch or a regional form must be avoided. */
export function member(familyId: string, formOverride?: string, offset?: number): TeamMemberTemplate {
  return {
    familyId: familyId as FamilyId,
    ...(formOverride !== undefined ? { formOverride: formOverride as FormId } : {}),
    ...(offset !== undefined ? { offset } : {}),
  };
}

/**
 * A member with an authored kit (track LEADERS-sky-shelf): the moves that carry the trainer's plan,
 * and optionally a held item and talents. Moves must be in the form's learnset at or below the
 * level the member fields when the region is first entered (k = 5); the region tests check it.
 * The engine equips authored moves from kit tier 2 and held items from kit tier 3, which every
 * leader reaches at k ≥ 5.
 */
export function kitted(
  familyId: string,
  moves: readonly string[],
  o: { form?: string; item?: string; talents?: readonly string[]; offset?: number } = {},
): TeamMemberTemplate {
  return {
    ...member(familyId, o.form, o.offset),
    moves: moves.map((m) => m as MoveId),
    ...(o.item !== undefined ? { heldItem: o.item as ItemId } : {}),
    ...(o.talents !== undefined ? { talents: o.talents.map((t) => t as TalentId) } : {}),
  };
}

/** Typed ids for plans. */
export const fam = (id: string) => id as FamilyId;
export const mv = (...ids: string[]) => ids.map((id) => id as MoveId);
export const call = (id: string) => id as CallId;

export interface TrainerSpec {
  id: string;
  name: string;
  title: string;
  role: TrainerRole;
  relLevel: RelLevel;
  storyPos: number;
  aiProfile: string;
  members: TeamMemberTemplate[];
  intro: string;
  defeat: string;
  format?: BattleFormat;
  classId?: string;
  archetype?: string;
  factionId?: FactionId;
  /** The trainer's game plan (LEADERS-CORE's contract; track LEADERS-sky-shelf). */
  plan?: TrainerPlan;
}

/** A Sky Shelf trainer definition from its spec. */
export function trainer(s: TrainerSpec): TrainerDef {
  return {
    id: s.id as TrainerId,
    name: s.name,
    title: s.title,
    role: s.role,
    regionId: 'sky-shelf',
    relLevel: s.relLevel,
    storyPos: s.storyPos,
    ...(s.classId !== undefined ? { classId: s.classId as ClassId } : {}),
    aiProfile: s.aiProfile,
    ...(s.plan !== undefined ? { plan: s.plan } : {}),
    team: { members: s.members, ...(s.archetype !== undefined ? { archetype: s.archetype } : {}) },
    format: s.format ?? 'singles',
    ...(s.factionId !== undefined ? { factionId: s.factionId } : {}),
    intro: [s.intro],
    defeat: [s.defeat],
    ...(SKY_SHELF_AFTER_LINES[s.id]
      ? { after: [...(SKY_SHELF_AFTER_LINES[s.id] as readonly string[])] }
      : {}),
  };
}

export const area = (id: string) => id as AreaId;
export const tid = (id: string) => id as TrainerId;
