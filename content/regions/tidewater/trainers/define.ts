/**
 * Shapes and helpers for the Tidewater trainer data (track T24). Plain data, like the region
 * and habitat modules: the content registry has no region or area packs yet, so a `trainer` or
 * `hall` pack would fail its reference checks. The game and the tests read these modules
 * directly; the registry can take them as packs once regions are registered.
 */
import type { RelLevel } from '../../../../src/contracts/bands';
import type { BattleFormat } from '../../../../src/contracts/battle';
import type {
  AreaId,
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

export const TRAINER_PROVENANCE: Provenance = {
  method: 'hand-written',
  author: 'assistant',
  brief: 'planning/tracks/T24.md (Tidewater trainers, halls and championship)',
  briefVersion: 1,
  reviewedBatch: 'unreviewed',
  date: '2026-12-07',
};

export const REGION: RegionId = 'tidewater';

/** Facing, as the world's area format writes it. */
export type Facing = 'up' | 'down' | 'left' | 'right';

/** Where a trainer stands in the world: an NPC object the game lays over the compiled area. */
export interface TrainerPlacement {
  trainerId: TrainerId;
  areaId: AreaId;
  x: number;
  y: number;
  facing: Facing;
}

/** One authored trainer and, for trainers who stand in the world, where. */
export interface TrainerSpot {
  def: TrainerDef;
  at?: Omit<TrainerPlacement, 'trainerId'>;
}

/** A team member: a family, optionally pinned to a form, holding an item. */
export interface MemberSpec {
  family: string;
  /** Pins the form; needed where story position lands on a branch with a form outside the catalog. */
  form?: string;
  item?: string;
  /** Level offset in per mille of the band (`TeamMemberTemplate.offset`). */
  offset?: number;
}

/**
 * Member shorthand: `'boughkin'`, or `'tarnewtle>tarwarden'` to pin the form, `@item` for a held
 * item, `~-60` for a level offset in per mille of the band (track T25c).
 */
export type Member = string | MemberSpec;

function member(m: Member): TeamMemberTemplate {
  const spec: MemberSpec =
    typeof m === 'string'
      ? (() => {
          const [body = '', off] = m.split('~');
          const [head = '', item] = body.split('@');
          const [family = '', form] = head.split('>');
          return {
            family,
            ...(form ? { form } : {}),
            ...(item ? { item } : {}),
            ...(off ? { offset: Number(off) } : {}),
          };
        })()
      : m;
  return {
    familyId: spec.family as FamilyId,
    ...(spec.form ? { formOverride: spec.form as FormId } : {}),
    ...(spec.item ? { heldItem: spec.item as ItemId } : {}),
    ...(spec.offset ? { offset: spec.offset } : {}),
  };
}

export interface TrainerSpec {
  id: string;
  name: string;
  title: string;
  role: TrainerRole;
  rel: RelLevel;
  story: number;
  ai: string;
  team: readonly Member[];
  intro: string;
  defeat: string;
  /** What the beaten trainer says when talked to again (track NPC-REGION): a tip, a hint or a bit of character. */
  after?: string;
  format?: BattleFormat;
  classId?: string;
  archetype?: string;
  factionId?: string;
  at?: [area: string, x: number, y: number, facing: Facing];
}

/** Builds a `TrainerDef` (and its placement) from the compact spec. */
export function trainer(s: TrainerSpec): TrainerSpot {
  const def: TrainerDef = {
    id: s.id as TrainerId,
    name: s.name,
    title: s.title,
    role: s.role,
    regionId: REGION,
    relLevel: s.rel,
    storyPos: s.story,
    ...(s.classId ? { classId: s.classId as ClassId } : {}),
    aiProfile: s.ai,
    team: {
      members: s.team.map(member),
      ...(s.archetype ? { archetype: s.archetype } : {}),
    },
    format: s.format ?? 'singles',
    ...(s.factionId ? { factionId: s.factionId as FactionId } : {}),
    intro: [s.intro],
    defeat: [s.defeat],
    ...(s.after ? { after: [s.after] } : {}),
  };
  if (!s.at) return { def };
  const [area, x, y, facing] = s.at;
  return { def, at: { areaId: area as AreaId, x, y, facing } };
}

/** The placements of a list of spots, for the game to lay over the compiled areas. */
export function placementsOf(spots: readonly TrainerSpot[]): TrainerPlacement[] {
  return spots.flatMap((s) => (s.at ? [{ trainerId: s.def.id, ...s.at }] : []));
}
