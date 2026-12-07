/**
 * The field's state: weather and terrain (ambient plus an optional timed override) and
 * each side's conditions. Plain JSON, part of the battle state.
 */
import type { BattleEnvironment, SideId, TerrainId } from '../../../contracts/battle';
import { SIDE_CONDITIONS, type SideConditionId } from './sideConditions';
import { type BattleWeather, WEATHER_FROM_FIELD } from './weather';

export interface Timed<T> {
  id: T;
  turnsLeft: number;
}

export interface SideConditionState {
  /** Turns left; null for hazards. */
  turnsLeft: number | null;
  layers: number;
}

export interface FieldState {
  ambientWeather: BattleWeather;
  weatherOverride: Timed<BattleWeather> | null;
  ambientTerrain: TerrainId | null;
  terrainOverride: Timed<TerrainId> | null;
  sides: [SideFieldState, SideFieldState];
}

export type SideFieldState = Partial<Record<SideConditionId, SideConditionState>>;

export function initField(env: BattleEnvironment): FieldState {
  return {
    ambientWeather: WEATHER_FROM_FIELD[env.weather],
    weatherOverride: null,
    ambientTerrain: env.terrain ?? null,
    terrainOverride: null,
    sides: [{}, {}],
  };
}

export function currentWeather(f: FieldState): BattleWeather {
  return f.weatherOverride?.id ?? f.ambientWeather;
}

export function currentTerrain(f: FieldState): TerrainId | null {
  return f.terrainOverride?.id ?? f.ambientTerrain;
}

export function hasCondition(f: FieldState, side: SideId, id: SideConditionId): boolean {
  return f.sides[side][id] !== undefined;
}

/**
 * Adds a condition or a hazard layer. Returns false when it cannot stack further (a timed
 * condition already up, or a hazard at its layer limit).
 */
export function addCondition(f: FieldState, side: SideId, id: SideConditionId): boolean {
  const def = SIDE_CONDITIONS[id];
  const cur = f.sides[side][id];
  if (cur) {
    if (cur.layers >= def.maxLayers) return false;
    cur.layers++;
    return true;
  }
  f.sides[side][id] = { turnsLeft: def.turns, layers: 1 };
  return true;
}

/** The view's per-side map: turns left for timed conditions, layers for hazards. */
export function conditionsView(f: FieldState, side: SideId): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [id, c] of Object.entries(f.sides[side]))
    if (c) out[id] = c.turnsLeft === null ? c.layers : c.turnsLeft;
  return out;
}

/** Timed side conditions with their turns left (track T13b). */
export function timedConditionsView(f: FieldState, side: SideId): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [id, c] of Object.entries(f.sides[side])) if (c && c.turnsLeft !== null) out[id] = c.turnsLeft;
  return out;
}

/** Entry hazards with their layers (track T13b). */
export function hazardLayersView(f: FieldState, side: SideId): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [id, c] of Object.entries(f.sides[side])) if (c && c.turnsLeft === null) out[id] = c.layers;
  return out;
}
