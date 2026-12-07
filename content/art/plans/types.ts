/**
 * Local types for body plans and family briefs (planning/creature-design.md §3.3, §3.4).
 * They live in content until the integrator moves them into src/contracts.
 */
import type {
  AnatomyTag,
  BodyPlanId,
  BoneId,
  FormArt,
  HexColour,
  MotionProfile,
  PaletteSlot,
  SizeClass,
  SocketId,
} from '../../../src/contracts/art';
import type { FamilyId, FormId, RegionId, TypeId } from '../../../src/contracts/ids';

/** A body plan: bones, sockets and motion defaults only, never surface parts. */
export interface PlanDef {
  id: BodyPlanId;
  summary: string;
  /** Bones with their parent and rest pivot (yardstick coordinates). */
  bones: Partial<Record<BoneId, { parent: BoneId | null; pivot: [number, number] }>>;
  /** Default socket positions for the yardstick. */
  sockets: Record<SocketId, [number, number]>;
  motion: MotionProfile;
  /** Anatomy every form of this plan has unless its brief says otherwise. */
  baseAnatomy: AnatomyTag[];
  /** A neutral grey form at the plan's typical class, used in every line-up. */
  yardstick: FormArt;
}

export interface StageBrief {
  formId: FormId;
  name: string;
  stage: 1 | 2 | 3;
  /** The form it evolves from (branches name the same parent). */
  from?: FormId;
  cls: SizeClass;
  scale: number;
  types: [TypeId] | [TypeId, TypeId];
  /** What this stage adds (≤ 1 new feature). */
  change: string;
  anatomy: AnatomyTag[];
  /** Branch or evolution condition notes for creatures-progression. */
  branchNote?: string;
}

/** The family brief (template §3.4). */
export interface FamilyBrief {
  familyId: FamilyId;
  version: number;
  concept: string;
  /** At least two real-world sources, blended. */
  inspiration: string[];
  catalog: { kind: 'exclusive' | 'shared'; home: RegionId; tier?: 8 | 6 | 4 | 3 | 2; regions: RegionId[] };
  habitats: string[];
  plan: BodyPlanId;
  motion: string;
  typeLogic: string;
  palette: { base: HexColour; second: HexColour; accent: HexColour; extra?: HexColour };
  /** The slot that carries the primary type's colour cue. */
  typeCueSlot: PaletteSlot;
  /** At least one shape cue for the primary type (§3.2 table). */
  shapeCues: Partial<Record<TypeId, string>>;
  hook: string;
  anchors: string[];
  eyes: string;
  stages: StageBrief[];
  /** Look-alike watch: nearest roster forms and archetypes to avoid, described by features only. */
  lookAlikeWatch: string[];
  nameNotes: string;
  alternates: string[];
  lore: string;
}
