/**
 * Moves, the move library, combos and effect specs (REVIEW.md C5, C6; combat draft §3.2,
 * §3.7, §3.9; creatures-progression draft §3.7–3.8). Combat owns the schema's rules and
 * the catalog (track T9); player-facing text says "Move".
 */
import type { AnatomyTag } from './art';
import type { ComboId, MoveId, TypeId, VariantId } from './ids';

/**
 * One effect: a registered `kind` plus its parameters. Moves, talents, Calls, items,
 * weather, terrain and statuses all use it; data validation rejects unknown kinds.
 * Parameters stay JSON-compatible.
 */
export interface EffectSpec {
  readonly kind: string;
  readonly [param: string]: unknown;
}

/** A condition that arms a reactive Call or a conditional combo, e.g. `{ on: 'foeWindup' }`. */
export interface TriggerSpec {
  readonly on: string;
  readonly [param: string]: unknown;
}

export const MOVE_CATEGORIES = ['physical', 'special', 'status'] as const;
export type MoveCategory = (typeof MOVE_CATEGORIES)[number];

/** Stamina tiers; the cost of each tier is combat's (design document §16). */
export const STAMINA_TIERS = ['basic', 'defensive', 'advanced', 'powerful'] as const;
export type StaminaTier = (typeof STAMINA_TIERS)[number];

/** What a move can target (combat draft §3.7). */
export const TARGETS = [
  'self',
  'ally',
  'selfOrAlly',
  'foe',
  'anyOther',
  'allFoes',
  'allOthers',
  'ownSide',
  'foeSide',
  'field',
  'randomFoe',
] as const;
export type Target = (typeof TARGETS)[number];

/** Learn tier I–VI (renamed from "tier"); a level gate for learnsets and teaching. */
export type LearnTier = 1 | 2 | 3 | 4 | 5 | 6;

/** Roles that custom combos pair up (design document §15). */
export const COMBO_ROLES = [
  'prep',
  'attack',
  'defence',
  'counter',
  'debuff',
  'heal',
  'control',
  'element',
] as const;
export type ComboRole = (typeof COMBO_ROLES)[number];

/** What mastery ranks improve on this move; combat applies the effects. */
export const MASTERY_TRACKS = ['power', 'accuracy', 'stamina', 'effect'] as const;
export type MasteryTrack = (typeof MASTERY_TRACKS)[number];

/** Move tags: rules hooks (`guard`, `heal`, `interrupt`, ...) and teaching compatibility. */
export const MOVE_TAGS = [
  'contact',
  'guard',
  'heal',
  'interrupt',
  'sound',
  'charge',
  'recoil',
  'drain',
  'bite',
  'beam',
  'powder',
  'weather',
  'terrain',
  'hazard',
  'priority',
] as const;
export type MoveTag = (typeof MOVE_TAGS)[number];

/** A mastery variant, chosen at rank 3 and improved at rank 5; variants never stack. */
export interface MoveVariant {
  id: VariantId;
  name: string;
  powerMul?: number;
  accuracyAdd?: number;
  staminaCostMul?: number;
  effects?: EffectSpec[];
}

export interface MoveDef {
  id: MoveId;
  name: string;
  type: TypeId;
  category: MoveCategory;
  /** 0 for status moves. */
  power: number;
  /** Per cent; null never misses. */
  accuracy: number | null;
  /** −5..+5. */
  priority: number;
  target: Target;
  /** The stamina cost is derived from the tier by combat. */
  staminaTier: StaminaTier;
  tags: MoveTag[];
  effects: EffectSpec[];
  learnTier: LearnTier;
  /** Anatomy the user must have (C21); checked against `FormDef.anatomy`. Empty = any. */
  requires: AnatomyTag[];
  comboRole: ComboRole;
  masteryTrack: MasteryTrack;
  variants: MoveVariant[];
  description?: string;
}

/** One move in a Kindrel's permanent library (C6). Ranks are derived from points, never stored. */
export interface LibraryEntry {
  moveId: MoveId;
  masteryPts: number;
  variantId?: VariantId;
}

/** A move as the battle sees it, with the chosen variant already applied. */
export interface EquippedMove {
  moveId: MoveId;
  variantId?: VariantId;
  powerMul?: number;
  accuracyAdd?: number;
  staminaCostMul?: number;
}

/** Combo tiers: 1 basic and 2 custom are sequential, 3 conditional or reactive, 4 signature. */
export type ComboTier = 1 | 2 | 3 | 4;
export type ComboResolution = 'sequential' | 'conditional' | 'reactive' | 'signature';

/** A predefined (tier 1) combo recipe in the catalog. */
export interface ComboDef {
  id: ComboId;
  name: string;
  components: [MoveId, MoveId];
  resolution: ComboResolution;
  condition?: TriggerSpec;
  powerMul?: number;
  effects?: EffectSpec[];
}

/** A combo a Kindrel owns (stored on the Kindrel; survives evolution if both parts stay usable). */
export interface PlayerCombo {
  comboId: ComboId;
  name: string;
  components: [MoveId, MoveId];
  tier: ComboTier;
  trigger?: TriggerSpec;
  masteryPts: number;
}

/** The resolution each combo tier uses. */
export function comboResolutionsFor(tier: ComboTier): readonly ComboResolution[] {
  if (tier === 4) return ['signature'];
  if (tier === 3) return ['conditional', 'reactive'];
  return ['sequential'];
}
