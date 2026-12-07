/**
 * Battle weather (combat draft §3.6, D6). The battle inherits the spot's `FieldWeather` as
 * ambient weather for the whole battle; a move may override it for a few turns, then the
 * ambient weather returns. The mapping is one to one, so the view can report the current
 * battle weather as a `FieldWeather`.
 */
import type { TypeId } from '../../../contracts/ids';
import type { MoveCategory } from '../../../contracts/move';
import type { FieldWeather } from '../../../contracts/world';

export const BATTLE_WEATHERS = [
  'none',
  'rain',
  'storm',
  'sun',
  'sandstorm',
  'snow',
  'fog',
  'gale',
  'starfall',
] as const;
export type BattleWeather = (typeof BATTLE_WEATHERS)[number];

/** FieldWeather → battle weather. */
export const WEATHER_FROM_FIELD: Readonly<Record<FieldWeather, BattleWeather>> = Object.freeze({
  clear: 'none',
  rain: 'rain',
  storm: 'storm',
  heat: 'sun',
  sandstorm: 'sandstorm',
  snow: 'snow',
  fog: 'fog',
  wind: 'gale',
  starfall: 'starfall',
});

/** Battle weather → FieldWeather (the inverse, for the view). */
export const WEATHER_TO_FIELD: Readonly<Record<BattleWeather, FieldWeather>> = Object.freeze(
  Object.fromEntries(Object.entries(WEATHER_FROM_FIELD).map(([f, b]) => [b, f])) as Record<
    BattleWeather,
    FieldWeather
  >,
);

export function isBattleWeather(w: unknown): w is BattleWeather {
  return typeof w === 'string' && (BATTLE_WEATHERS as readonly string[]).includes(w);
}

/** Turns a move-set weather lasts before the ambient weather returns. */
export const WEATHER_OVERRIDE_TURNS = 5;

/** Damage multiplier on a move of `type` per weather (§3.6; Fog, Gale, Starfall low confidence). */
export const WEATHER_TYPE_MUL: Readonly<Record<BattleWeather, Partial<Record<TypeId, number>>>> =
  Object.freeze({
    none: {},
    rain: { water: 1.5, fire: 0.5 },
    storm: { water: 1.5, fire: 0.5, electric: 1.2 },
    sun: { fire: 1.5, water: 0.5 },
    sandstorm: {},
    snow: {},
    fog: { dark: 1.2, ghost: 1.2 },
    gale: { air: 1.3 },
    starfall: { astra: 1.3, dark: 0.8 },
  });

/** Sandstorm chip: 1/16 of max HP at end of turn to every Kindrel not of these types. */
export const SANDSTORM_CHIP_DIVISOR = 16;
export const SANDSTORM_IMMUNE: readonly TypeId[] = ['rock', 'terra', 'metal'];

/** Defensive boosts: Rock special defence ×1.5 in sandstorm, Ice defence ×1.5 in snow. */
export const WEATHER_DEFENCE_MUL = 1.5;

/** Fog: all accuracy ×9/10. Storm: electric moves never miss. */
export const FOG_ACCURACY: readonly [number, number] = [9, 10];

/** Gale: Air-type Speed ×1.2. */
export const GALE_AIR_SPEED_MUL = 1.2;

export function weatherDamageMul(w: BattleWeather, moveType: TypeId | null): number {
  if (moveType === null) return 1;
  return WEATHER_TYPE_MUL[w][moveType] ?? 1;
}

/** The multiplier on the defender's defence stat for one hit. */
export function weatherDefenceMul(
  w: BattleWeather,
  defenderTypes: readonly TypeId[],
  category: Exclude<MoveCategory, 'status'>,
): number {
  if (w === 'sandstorm' && category === 'special' && defenderTypes.includes('rock'))
    return WEATHER_DEFENCE_MUL;
  if (w === 'snow' && category === 'physical' && defenderTypes.includes('ice')) return WEATHER_DEFENCE_MUL;
  return 1;
}

export function weatherSpeedMul(w: BattleWeather, types: readonly TypeId[]): number {
  return w === 'gale' && types.includes('air') ? GALE_AIR_SPEED_MUL : 1;
}

/** Whether a move of this type skips the accuracy roll. */
export function weatherNeverMisses(w: BattleWeather, moveType: TypeId | null): boolean {
  return w === 'storm' && moveType === 'electric';
}

export function takesSandChip(w: BattleWeather, types: readonly TypeId[]): boolean {
  return w === 'sandstorm' && !types.some((t) => SANDSTORM_IMMUNE.includes(t));
}
