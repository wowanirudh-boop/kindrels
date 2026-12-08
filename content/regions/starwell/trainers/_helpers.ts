/**
 * Builders for the Starwell trainer data (track T24). Content writes plain strings; these
 * helpers brand the ids and fill the defaults, so each trainer reads as one short record.
 */
import type { RelLevel } from '../../../../src/contracts/bands';
import type { BattleFormat } from '../../../../src/contracts/battle';
import type {
  ClassId,
  FactionId,
  FamilyId,
  FormId,
  ItemId,
  RegionId,
  TrainerId,
} from '../../../../src/contracts/ids';
import type { Provenance } from '../../../../src/contracts/provenance';
import type { TeamMemberTemplate, TrainerDef, TrainerRole } from '../../../../src/contracts/trainer';

export const STARWELL_TRAINER_PROVENANCE: Provenance = {
  method: 'hand-written',
  author: 'assistant',
  brief: 'planning/tracks/T24.md (Starwell trainers, halls, faction battles and championship)',
  briefVersion: 1,
  reviewedBatch: 'unreviewed',
  date: '2026-12-07',
};

const REGION = 'starwell' as RegionId;

/** A team member: a family id, optionally `family@form` to pin the form, and a held item. */
export type MemberSpec = string | { family: string; form?: string; held?: string; offset?: number };

export function member(spec: MemberSpec): TeamMemberTemplate {
  const s = typeof spec === 'string' ? { family: spec } : spec;
  const [family, pinned] = s.family.split('@') as [string, string | undefined];
  const form = s.form ?? pinned;
  return {
    familyId: family as FamilyId,
    ...(form !== undefined ? { formOverride: form as FormId } : {}),
    ...(s.held !== undefined ? { heldItem: s.held as ItemId } : {}),
    ...(s.offset !== undefined ? { offset: s.offset } : {}),
  };
}

export interface TrainerSpec {
  /** Without the `starwell-` prefix. */
  id: string;
  name: string;
  title: string;
  role: TrainerRole;
  rel: RelLevel;
  story: number;
  team: readonly MemberSpec[];
  intro: string;
  defeat: string;
  /** Said when talked to again after the player has won (track NPC-CORE). */
  after?: string;
  ai: string;
  format?: BattleFormat;
  classId?: string;
  factionId?: string;
  archetype?: string;
}

export const trainerIdOf = (slug: string) => `starwell-${slug}` as TrainerId;

export function trainer(s: TrainerSpec): TrainerDef {
  return {
    id: trainerIdOf(s.id),
    name: s.name,
    title: s.title,
    role: s.role,
    regionId: REGION,
    relLevel: s.rel,
    storyPos: s.story,
    ...(s.classId !== undefined ? { classId: s.classId as ClassId } : {}),
    aiProfile: s.ai,
    team: {
      members: s.team.map(member),
      ...(s.archetype !== undefined ? { archetype: s.archetype } : {}),
    },
    format: s.format ?? 'singles',
    ...(s.factionId !== undefined ? { factionId: s.factionId as FactionId } : {}),
    intro: [s.intro],
    defeat: [s.defeat],
    ...(s.after !== undefined ? { after: [s.after] } : {}),
  };
}
