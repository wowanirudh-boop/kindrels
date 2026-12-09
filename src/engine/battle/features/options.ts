/**
 * What a battle needs beyond the contract's `BattleData` to resolve items, capture and
 * scouting. The game layer (launcher) fills it; tests pass fixtures.
 *
 * Contract proposal: `items` belongs in `BattleData` next to moves, combos and Calls.
 */
import type { BattleKindrel, ScoutKnowledge, SideId } from '../../../contracts/battle';
import type { ItemId } from '../../../contracts/ids';
import type { ItemDef } from '../../../contracts/item';
import type { CaptureFactors } from '../../progression/capture/odds';

/** The capture factors that do not change during the battle (§22; progression's odds). */
export type CaptureStaticFactors = Pick<
  CaptureFactors,
  'resistance' | 'orbQuality' | 'orbSpecialtyFits' | 'classBonus' | 'trainerCapability' | 'knowledge'
>;

export interface CaptureContext {
  /** The capturing side. */
  side: SideId;
  orbId: ItemId;
  /** The wild Kindrel's battle copy, as it is now. */
  target: BattleKindrel;
}

/** The static capture factors for one throw, or null when this orb cannot be used on it. */
export type CaptureResolver = (ctx: CaptureContext) => CaptureStaticFactors | null;

export interface BattleFeatureOptions {
  /** The item catalog (healing items and orbs). Without it no item can be used. */
  items?: ReadonlyMap<ItemId, ItemDef>;
  /** Capture factors; without it no capture is legal. */
  capture?: CaptureResolver;
  /** Scouting knowledge per side, from earlier encounters (trainers-competition's). */
  knowledge?: readonly [ScoutKnowledge | undefined, ScoutKnowledge | undefined];
  /**
   * Capture throws each side may make in this battle; absent means no limit (the wild
   * default). A rare expedition's legendary battle allows one (track I7, T27's rule).
   */
  captureThrows?: number;
  /** Added to every throw's class bonus (a fraction, at least 0): an expedition's retry bonus. */
  captureBonus?: number;
  /**
   * The per-battle combo cap (T25 switch, off by default): the most combos each side may
   * resolve in one battle. Undefined means no cap. Once a side reaches it, its combos are
   * illegal and its own view shows its Kindrels without combos, so agents stop offering them.
   */
  comboCap?: number;
  /**
   * A side whose Kindrels never drop below 1 HP, whatever the source (a region's practice catch,
   * track FIX-PROGRESS: an over-levelled partner one-shot the level-2 practice Kindrel every
   * try, so the practice could never be caught). Absent: no floor.
   */
  spareSide?: SideId;
}
