/** Small builders for the Fjord Isles' trainer data (track T24). */
import type { RelLevel } from '../../../../src/contracts/bands';
import type { BattleFormat } from '../../../../src/contracts/battle';
import type { AreaId, ClassId, FactionId, FamilyId, FormId, TrainerId } from '../../../../src/contracts/ids';
import type { Provenance } from '../../../../src/contracts/provenance';
import type { TeamMemberTemplate, TrainerDef, TrainerRole } from '../../../../src/contracts/trainer';

export const FJORD_TRAINERS_PROVENANCE: Provenance = {
  method: 'hand-written',
  author: 'assistant',
  brief: 'planning/tracks/T24.md (Fjord Isles trainers, halls and championship)',
  briefVersion: 1,
  reviewedBatch: 'unreviewed',
  date: '2026-12-07',
};

/**
 * A team member: a family, and the form to pin when the stage story position picks has a
 * branch outside the Fjord catalog (the validators check the pin's stage).
 */
export const m = (familyId: string, formOverride?: string): TeamMemberTemplate => ({
  familyId: familyId as FamilyId,
  ...(formOverride ? { formOverride: formOverride as FormId } : {}),
});

export interface TrainerSpec {
  id: string;
  name: string;
  title: string;
  role: TrainerRole;
  relLevel: RelLevel;
  storyPos: number;
  classId?: string;
  aiProfile: string;
  members: TeamMemberTemplate[];
  archetype?: string;
  format?: BattleFormat;
  factionId?: FactionId;
  intro: string[];
  defeat: string[];
  /** Said when talked to after the player has won (track NPC-REGION). */
  after?: string[];
}

export function trainer(s: TrainerSpec): TrainerDef {
  return {
    id: s.id as TrainerId,
    name: s.name,
    title: s.title,
    role: s.role,
    regionId: 'fjord',
    relLevel: s.relLevel,
    storyPos: s.storyPos,
    ...(s.classId ? { classId: s.classId as ClassId } : {}),
    aiProfile: s.aiProfile,
    team: { members: s.members, ...(s.archetype ? { archetype: s.archetype } : {}) },
    format: s.format ?? 'singles',
    ...(s.factionId ? { factionId: s.factionId } : {}),
    intro: s.intro,
    defeat: s.defeat,
    ...(s.after ? { after: s.after } : {}),
  };
}

/** A trainer standing in an outdoor area or a hall. */
export interface PlacedTrainer {
  areaId: AreaId;
  trainer: TrainerDef;
}

export const placed = (areaId: string, t: TrainerDef): PlacedTrainer => ({
  areaId: areaId as AreaId,
  trainer: t,
});
