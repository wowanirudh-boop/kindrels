/**
 * The effect kinds the move catalog uses, with their parameters (combat draft §3.9).
 *
 * The battle effect registry (track T7) owns effect kinds and their behaviour; this list is
 * the catalog's side of that agreement, so the catalog can be validated before the registry
 * lands. Once the registry is merged, its validation replaces `effectSpecProblems`; any
 * difference in names or parameters is a one-place rename in `content/moves/_helpers.ts`.
 *
 * Common parameters: `chance` is a whole per cent (1–99; omitted = always); `self: true`
 * applies the effect to the user instead of the target.
 */
import { TERRAIN_IDS } from '../../../contracts/battle';
import type { EffectSpec } from '../../../contracts/move';
import { MAJOR_STATUS_IDS, VOLATILE_STATUS_IDS } from '../../../contracts/statuses';

/** Battle weathers a move may set (combat's mapping of `FieldWeather`, without 'none'). */
export const MOVE_WEATHERS = [
  'rain',
  'storm',
  'sun',
  'sandstorm',
  'snow',
  'fog',
  'gale',
  'starfall',
] as const;
/** Side conditions a move may set; `shards` and `caltrops` are hazards. */
export const MOVE_SIDE_CONDITIONS = ['barrier', 'ward', 'followingWind', 'shards', 'caltrops'] as const;
export const HAZARD_SIDE_CONDITIONS: readonly string[] = ['shards', 'caltrops'];
export const STAGE_STATS = ['atk', 'def', 'spa', 'spd', 'spe', 'accuracy', 'evasion'] as const;

type Check = (spec: EffectSpec) => string[];

const oneOf =
  (key: string, values: readonly string[]): Check =>
  (s) =>
    typeof s[key] === 'string' && values.includes(s[key] as string)
      ? []
      : [`${key} must be one of ${values.join(', ')}`];
const intIn =
  (key: string, lo: number, hi: number, optional = false): Check =>
  (s) => {
    const v = s[key];
    if (v === undefined && optional) return [];
    return Number.isInteger(v) && (v as number) >= lo && (v as number) <= hi
      ? []
      : [`${key} must be an integer ${lo}–${hi}`];
  };
const fraction =
  (key: string): Check =>
  (s) => {
    const v = s[key];
    return typeof v === 'number' && v > 0 && v <= 1 ? [] : [`${key} must be a fraction in (0, 1]`];
  };
const flag =
  (key: string): Check =>
  (s) =>
    s[key] === undefined || s[key] === true ? [] : [`${key} must be true or absent`];
const all =
  (...checks: Check[]): Check =>
  (s) =>
    checks.flatMap((c) => c(s));
const chance = intIn('chance', 1, 99, true);

/** Every kind the catalog may use, with a check of its parameters. */
export const CATALOG_EFFECT_KINDS: Readonly<Record<string, Check>> = Object.freeze({
  /** Stat stages: `{ stat, by: −3..3 (not 0), chance?, self? }`. */
  stages: all(
    oneOf('stat', STAGE_STATS),
    intIn('by', -3, 3),
    (s) => (s.by === 0 ? ['by must not be 0'] : []),
    chance,
    flag('self'),
  ),
  /** A major status: `{ status, chance? }`. */
  status: all(oneOf('status', MAJOR_STATUS_IDS), chance),
  /** A volatile status: `{ status, chance?, self? }`. */
  volatile: all(oneOf('status', VOLATILE_STATUS_IDS), chance, flag('self')),
  /** Restores a fraction of the target's maximum HP: `{ fraction }`. */
  heal: fraction('fraction'),
  /** Restores a fraction of the damage dealt: `{ fraction }`. */
  drain: fraction('fraction'),
  /** The user takes a fraction of the damage dealt: `{ fraction }`. */
  recoil: fraction('fraction'),
  /** Sets the weather for the override duration: `{ weather }`. */
  weather: oneOf('weather', MOVE_WEATHERS),
  /** Sets the terrain for the override duration: `{ terrain }`. */
  terrain: oneOf('terrain', TERRAIN_IDS),
  /** Adds a side condition on the move's target side: `{ id }`. */
  sideCondition: oneOf('id', MOVE_SIDE_CONDITIONS),
  /** Hits several times: `{ min, max }`, 2 ≤ min ≤ max ≤ 5. */
  multiHit: all(intIn('min', 2, 5), intIn('max', 2, 5), (s) =>
    (s.min as number) > (s.max as number) ? ['min must not exceed max'] : [],
  ),
  /** Raises the critical-hit stage for this move: `{ by: 1..2 }`. */
  critStage: intIn('by', 1, 2),
  /** The target loses stamina: `{ amount: 5..50 }`. */
  staminaDrain: intIn('amount', 5, 50),
  /** The user regains stamina: `{ amount: 5..50 }`. */
  restoreStamina: intIn('amount', 5, 50),
  /** Cures the target's major status: `{}`. */
  cure: () => [],
});

/** Problems with one effect spec; empty when the kind is known and its parameters are valid. */
export function effectSpecProblems(spec: EffectSpec): string[] {
  const check = CATALOG_EFFECT_KINDS[spec.kind];
  if (!check) return [`unknown effect kind "${spec.kind}"`];
  return check(spec).map((p) => `${spec.kind}: ${p}`);
}
