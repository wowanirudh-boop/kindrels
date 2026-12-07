/**
 * Side conditions (combat draft §3.6): screens, Following Wind and entry hazards. Data
 * driven: each id has a duration (or none, for hazards) and a layer limit.
 */
import type { BattleFormat } from '../../../contracts/battle';
import type { MoveCategory } from '../../../contracts/move';

export const SIDE_CONDITION_IDS = ['barrier', 'ward', 'followingWind', 'shards', 'caltrops'] as const;
export type SideConditionId = (typeof SIDE_CONDITION_IDS)[number];

export interface SideConditionDef {
  /** Turns it lasts; null for hazards, which stay until removed. */
  turns: number | null;
  maxLayers: number;
  /** A screen halves (singles) or cuts by a third (doubles) hits of this category. */
  screen?: Exclude<MoveCategory, 'status'>;
  hazard?: boolean;
}

export const SIDE_CONDITIONS: Readonly<Record<SideConditionId, SideConditionDef>> = Object.freeze({
  barrier: { turns: 5, maxLayers: 1, screen: 'physical' },
  ward: { turns: 5, maxLayers: 1, screen: 'special' },
  followingWind: { turns: 4, maxLayers: 1 },
  shards: { turns: null, maxLayers: 1, hazard: true },
  caltrops: { turns: null, maxLayers: 3, hazard: true },
});

export function isSideConditionId(c: unknown): c is SideConditionId {
  return typeof c === 'string' && (SIDE_CONDITION_IDS as readonly string[]).includes(c);
}

/** Screens: ×0.5 in singles, ×2/3 in doubles. */
export function screenMul(format: BattleFormat): number {
  return format === 'doubles' ? 2 / 3 : 0.5;
}

/** Following Wind doubles Speed. */
export const FOLLOWING_WIND_SPEED_MUL = 2;

/** Shards: on entry, max HP × Rock effectiveness / 8. */
export const SHARDS_DIVISOR = 8;

/** Caltrops: on entry (grounded only), max HP × num / den by layer count. */
export const CALTROPS_FRACTION: readonly (readonly [number, number])[] = [
  [0, 1],
  [1, 8],
  [1, 6],
  [1, 4],
];

export function shardsDamage(maxHp: number, rockEffectiveness: number): number {
  if (rockEffectiveness === 0) return 0;
  return Math.max(1, Math.floor((maxHp * rockEffectiveness) / SHARDS_DIVISOR));
}

export function caltropsDamage(maxHp: number, layers: number): number {
  const [n, d] = CALTROPS_FRACTION[Math.min(layers, CALTROPS_FRACTION.length - 1)] as readonly [
    number,
    number,
  ];
  return n === 0 ? 0 : Math.max(1, Math.floor((maxHp * n) / d));
}
