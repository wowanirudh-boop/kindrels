/**
 * Events added by effects, statuses, the field and doubles. Like the core's events they are
 * plain JSON, public, and played in order by the UI.
 */
import type { SideId, StageStat, TerrainId } from '../../../contracts/battle';
import type { MajorStatusId, VolatileStatusId } from '../../../contracts/statuses';
import type { Who } from '../core/events';
import type { SideConditionId } from '../field/sideConditions';
import type { BattleWeather } from '../field/weather';

export type StatusFailReason = 'immune' | 'already' | 'terrain' | 'sleepLimit' | 'talent';
/** `contact`: a talent or held item hurt a foe whose contact move hit its holder (track T13b). */
export type EffectDamageCause = 'weather' | 'shards' | 'caltrops' | 'contact';
export type BlockCause = 'guarding' | 'terrain';

export type EffectEvent =
  | { kind: 'status'; who: Who; status: MajorStatusId }
  | { kind: 'statusFail'; who: Who; status: MajorStatusId; reason: StatusFailReason }
  | { kind: 'statusDamage'; who: Who; status: MajorStatusId | 'bound'; amount: number; hp: number }
  | { kind: 'cure'; who: Who; status: MajorStatusId }
  | { kind: 'asleep'; who: Who }
  | { kind: 'wake'; who: Who }
  | { kind: 'paralysisStop'; who: Who }
  | { kind: 'flinched'; who: Who }
  | { kind: 'confusedHit'; who: Who; amount: number; hp: number }
  | { kind: 'volatile'; who: Who; status: VolatileStatusId }
  | { kind: 'volatileFail'; who: Who; status: VolatileStatusId }
  | { kind: 'volatileEnd'; who: Who; status: VolatileStatusId }
  | { kind: 'stages'; who: Who; stat: StageStat; by: number; stage: number }
  | { kind: 'heal'; who: Who; amount: number; hp: number }
  | { kind: 'effectDamage'; who: Who; amount: number; hp: number; cause: EffectDamageCause }
  | { kind: 'weather'; weather: BattleWeather; turns: number | null }
  | { kind: 'terrain'; terrain: TerrainId | null; turns: number | null }
  | { kind: 'sideCondition'; side: SideId; condition: SideConditionId; layers: number }
  | { kind: 'sideConditionFail'; side: SideId; condition: SideConditionId }
  | { kind: 'sideConditionEnd'; side: SideId; condition: SideConditionId }
  | { kind: 'blocked'; who: Who; target: Who; cause: BlockCause }
  | { kind: 'redirect'; who: Who; from: Who; to: Who; cause: 'drawFire' | 'guardAlly' }
  | { kind: 'guardAlly'; who: Who }
  | { kind: 'staminaChange'; who: Who; amount: number; stamina: number }
  | { kind: 'revive'; who: Who; hp: number };
