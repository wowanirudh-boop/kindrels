/**
 * Talents (design document §13; creatures-progression draft §3.9; REVIEW.md C25).
 *
 * Model (C25): a Kindrel's owned talent nodes are its active talents; there is no
 * separate activation toggle. Limits: at most one capstone (tier 5) and at most two
 * tier-4 nodes per Kindrel, plus exclusive groups inside a path. A trainer-class perk
 * may raise the tier-4 allowance on one Kindrel (`TalentAllowance`).
 */

import type { ArchetypeId, TalentId } from './ids';
import type { EffectSpec } from './move';

export type TalentTier = 1 | 2 | 3 | 4 | 5;

export interface TalentNodeDef {
  id: TalentId;
  name: string;
  tier: TalentTier;
  /** Talent points; a Kindrel has as many points as its level. */
  cost: number;
  effects: EffectSpec[];
  /** The form stage this node needs, if any. */
  minStage?: 1 | 2 | 3;
  /** Nodes sharing a group are mutually exclusive. */
  exclusiveGroup?: string;
}

/** A shared archetype tree (path) that forms draw three of. */
export interface ArchetypeDef {
  id: ArchetypeId;
  name: string;
  nodes: TalentNodeDef[];
}

/** Per-Kindrel limits on owned nodes. */
export interface TalentAllowance {
  capstones: number;
  tier4: number;
}

/** The default allowance (C25). */
export const TALENT_ALLOWANCE: Readonly<TalentAllowance> = Object.freeze({ capstones: 1, tier4: 2 });
