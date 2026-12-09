/** What effect kinds may do to a battle. The effect runtime implements it. */
import type { BattleFormat, SideId, StageStat, TerrainId } from '../../../contracts/battle';
import type { MajorStatusId, VolatileStatusId } from '../../../contracts/statuses';
import type { BattleState, KindrelState } from '../core/state';
import type { SideConditionId } from '../field/sideConditions';
import type { BattleWeather } from '../field/weather';

/**
 * The battle features (Calls, combos; track T13) that Call effect kinds reach. The feature
 * runtime implements it; a battle without one gets `NO_FEATURES`, which ignores every call.
 */
export interface FeatureHost {
  /** Analyse: the target's equipped moves and/or talents become visible to the other side. */
  reveal(target: KindrelState, moves: boolean, talents: boolean): void;
  /** Brace: damage the target takes this turn is multiplied by `mul`. */
  brace(target: KindrelState, mul: number): void;
  /** Disrupt: the target's charge breaks (charge moves; it pays half the cost). */
  disrupt(target: KindrelState): void;
  /** Coordinate: the side's second hit on one target this turn gets `1 + bonus`. */
  coordinate(side: SideId, bonus: number): void;
  /** Disrupt: the target's move or combo this turn costs `add` more stamina. */
  surcharge(target: KindrelState, add: number): void;
  /** Focus with the Combat Specialist's change: the target's moves this turn hit ×mul (track T13b). */
  powerBoost?(target: KindrelState, mul: number): void;
  /** Extra turns for weather and terrain this side sets (the Naturalist's passive; track T13b). */
  fieldTurnsAdd?(side: SideId): number;
  /** The HP the Kindrel cannot drop below (1 on a spared side, else 0; track FIX-PROGRESS). */
  hpFloor?(ks: KindrelState): number;
}

export const NO_FEATURES: FeatureHost = Object.freeze({
  reveal() {},
  brace() {},
  disrupt() {},
  coordinate() {},
  surcharge() {},
});

export interface EffectHost {
  readonly state: BattleState;
  readonly format: BattleFormat;
  readonly features: FeatureHost;
  /** One draw from the effect stream: true with probability pct/100 (no draw at 100). */
  roll(pct: number): boolean;
  /** One draw from the effect stream: an integer in [lo, hi] (no draw when lo = hi). */
  int(lo: number, hi: number): number;
  inflictStatus(target: KindrelState, status: MajorStatusId, source: KindrelState | null): boolean;
  addVolatile(target: KindrelState, status: VolatileStatusId, source: KindrelState): boolean;
  changeStage(target: KindrelState, stat: StageStat, by: number): void;
  heal(target: KindrelState, amount: number): void;
  recoil(user: KindrelState, amount: number): void;
  cure(target: KindrelState): void;
  /** `by` is the Kindrel that set it (its side's class may lengthen it). */
  setWeather(weather: BattleWeather, by?: KindrelState): void;
  setTerrain(terrain: TerrainId, by?: KindrelState): void;
  addSideCondition(side: SideId, id: SideConditionId): void;
  guardAlly(user: KindrelState): void;
  /** Adds stamina (up to the pool); a negative amount drains it (down to 0). */
  changeStamina(target: KindrelState, amount: number): void;
  /** Clears these volatiles from the target (each that it has ends with an event). */
  clearVolatiles(target: KindrelState, ids: readonly VolatileStatusId[]): void;
  /** Brings a fainted, benched Kindrel back with `amount` HP. */
  revive(target: KindrelState, amount: number): void;
}
