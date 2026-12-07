/** What effect kinds may do to a battle. The effect runtime implements it. */
import type { BattleFormat, SideId, StageStat, TerrainId } from '../../../contracts/battle';
import type { MajorStatusId, VolatileStatusId } from '../../../contracts/statuses';
import type { BattleState, KindrelState } from '../core/state';
import type { SideConditionId } from '../field/sideConditions';
import type { BattleWeather } from '../field/weather';

export interface EffectHost {
  readonly state: BattleState;
  readonly format: BattleFormat;
  /** One draw from the effect stream: true with probability pct/100 (no draw at 100). */
  roll(pct: number): boolean;
  inflictStatus(target: KindrelState, status: MajorStatusId, source: KindrelState | null): boolean;
  addVolatile(target: KindrelState, status: VolatileStatusId, source: KindrelState): boolean;
  changeStage(target: KindrelState, stat: StageStat, by: number): void;
  heal(target: KindrelState, amount: number): void;
  recoil(user: KindrelState, amount: number): void;
  cure(target: KindrelState): void;
  setWeather(weather: BattleWeather): void;
  setTerrain(terrain: TerrainId): void;
  addSideCondition(side: SideId, id: SideConditionId): void;
  guardAlly(user: KindrelState): void;
}
