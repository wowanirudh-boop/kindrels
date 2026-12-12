/**
 * Forms and families (REVIEW.md C3, C7, C17, C21, O5, D10, D11; creatures-progression
 * draft §3.1, §3.5, §3.7). One `FormDef`; size belongs to art (`FormArt.size`), stamina is a
 * fixed pool owned by combat, and catalog membership belongs to `RegionCatalog`.
 * `FormDef.anatomy` is the single anatomy source: the art lint checks `FormArt.anatomy`
 * against it, and moves check `MoveDef.requires` against it.
 */
import type { AnatomyTag } from './art';
import type {
  ArchetypeId,
  FamilyId,
  FormId,
  HabitatId,
  ItemId,
  MoveId,
  RegionId,
  TalentId,
  TypeId,
} from './ids';
import type { MoveTag } from './move';
import type { TalentNodeDef } from './talent';
import type { Climate, FieldWeather } from './world';

export const STAT_KEYS = ['hp', 'atk', 'def', 'spa', 'spd', 'spe'] as const;
export type StatKey = (typeof STAT_KEYS)[number];
/** Base stats; identical for every Kindrel of a form (no per-individual variation, R04). */
export type BaseStats = Readonly<Record<StatKey, number>>;

export type Ability =
  | 'Levitate'
  | 'Shell Lock'
  | 'Deep Roots'
  | 'Venom Rush'
  | 'Undertow Grip'
  | 'Stonehide'
  | 'Slipstream'
  | 'Veil'
  | 'Last Charge'
  | 'Cornered'
  | 'Riposte'
  | 'Second Wind';
export type FormStage = 1 | 2 | 3;

export const OBTAIN_METHODS = ['wild', 'evolution', 'gift', 'starter', 'excavation', 'legendary'] as const;
export type ObtainMethod = (typeof OBTAIN_METHODS)[number];

/** One level-up move. */
export interface LearnEntry {
  level: number;
  moveId: MoveId;
}

/** Conditions on an evolution edge; all must hold. No trade, friendship, time or record gates. */
export type EvoCondition =
  /** Consumed on evolution. */
  | { kind: 'catalyst'; itemId: ItemId }
  | { kind: 'habitat'; habitatId?: HabitatId; climate?: Climate; underground?: boolean }
  | { kind: 'weather'; weather: FieldWeather }
  | { kind: 'technique'; moveId: MoveId; minMasteryRank: 0 | 1 | 2 | 3 | 4 | 5 }
  | { kind: 'talent'; talentId: TalentId }
  /** Expertise against a type, in points (C8). */
  | { kind: 'expertise'; type: TypeId; minPoints: number };

export interface EvolutionEdge {
  to: FormId;
  /** EP spent by this edge; the surplus is kept. */
  ep: number;
  conditions: EvoCondition[];
}

export interface FormDef {
  id: FormId;
  /** Field-index order: 1..800 for the catalog slots, 801 and up for pilot families outside the catalog. */
  index: number;
  familyId: FamilyId;
  stage: FormStage;
  final: boolean;
  name: string;
  types: readonly [TypeId] | readonly [TypeId, TypeId];
  base: BaseStats;
  /** The single anatomy source (C21). */
  anatomy: AnatomyTag[];
  /** 1..100, higher is harder to capture (§22). */
  captureResistance: number;
  /** XP multiplier: 0.8 stage 1, 1.0 middle, 1.25 final, 1.5 legendary. */
  xpYield: number;
  talentPaths: readonly [ArchetypeId, ArchetypeId, ArchetypeId];
  /** Family-specific nodes (2–4). */
  talentExtras: TalentNodeDef[];
  learnset: LearnEntry[];
  /** Ordered authoring plan that the learnset generator lays onto the shared level schedule. */
  movePlan?: MoveId[];
  /** Extra moves higher-tier NPCs may add. */
  npcExtras?: MoveId[];
  /** Tags of externally taught moves this form accepts (manuals, tutors). */
  teachable: MoveTag[];
  /** Empty for final forms. */
  evolutions: EvolutionEdge[];
  obtain: ObtainMethod[];
  legendary?: boolean;
}

export interface FamilyDef {
  id: FamilyId;
  root: FormId;
  forms: FormId[];
  homeRegion: RegionId;
  branching: boolean;
}

/** A family brief's world-facing facts (D13): the habitats and climates each form lives in. */
export interface FamilyHabitatBrief {
  formId: FormId;
  /** Free-text habitat names from the brief, e.g. 'mangrove shallows'. */
  habitats: string[];
  climates: Climate[];
  underground: boolean;
}

/** What `content/families/<id>/data.ts` defines: one family and all its forms. */
export interface FamilyData {
  family: FamilyDef;
  forms: FormDef[];
  /** Habitat facts per form, from the brief; feeds `formHabitatClimates`. */
  habitats?: FamilyHabitatBrief[];
}
