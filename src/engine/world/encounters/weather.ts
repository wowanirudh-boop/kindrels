/**
 * Field weather per zone (world-regions draft §3.4, decision D5). Each climate has a default
 * table that a zone may override; the weather of a zone on an in-game day and period is a
 * seeded hash of (seed, zone, day, period) read against the table, so it is the same every
 * time it is asked and needs no saved state. A climate zone's override comes from its
 * `weather` table in the area data, or from the caller's override map (which wins).
 */
import {
  type Climate,
  FIELD_WEATHERS,
  type FieldWeather,
  type HabitatMethod,
  type Period,
  type WeatherTable,
} from '../../../contracts/world';
import { fnv1a32, mix32 } from '../../rng';

/** Moved to the contracts (track I2); re-exported for existing callers. */
export type { WeatherTable, WeatherWeight } from '../../../contracts/world';

/**
 * The climate defaults. The weather sets are the draft's table; the weights are this track's
 * (clear is the most common everywhere). Tunable.
 */
export const CLIMATE_WEATHER: Readonly<Record<Climate, WeatherTable>> = {
  hot: [
    { weather: 'clear', weight: 60 },
    { weather: 'heat', weight: 25 },
    { weather: 'storm', weight: 15 },
  ],
  cold: [
    { weather: 'clear', weight: 50 },
    { weather: 'snow', weight: 35 },
    { weather: 'fog', weight: 15 },
  ],
  plains: [
    { weather: 'clear', weight: 60 },
    { weather: 'rain', weight: 25 },
    { weather: 'wind', weight: 15 },
  ],
  arid: [
    { weather: 'clear', weight: 55 },
    { weather: 'sandstorm', weight: 25 },
    { weather: 'heat', weight: 20 },
  ],
  coast: [
    { weather: 'clear', weight: 50 },
    { weather: 'rain', weight: 20 },
    { weather: 'storm', weight: 10 },
    { weather: 'fog', weight: 20 },
  ],
  forest: [
    { weather: 'clear', weight: 55 },
    { weather: 'rain', weight: 25 },
    { weather: 'fog', weight: 20 },
  ],
};

/** Weather that changes an encounter method's rate (the draft: fog makes walking ×1.25). */
export const WEATHER_RATE_MODS: Readonly<
  Partial<Record<FieldWeather, Partial<Record<HabitatMethod, number>>>>
> = {
  fog: { walk: 1.25 },
};

export function weatherRateMod(weather: FieldWeather, method: HabitatMethod): number {
  return WEATHER_RATE_MODS[weather]?.[method] ?? 1;
}

/** The hash of (seed, zone, day, period) as an unsigned 32-bit integer. */
export function weatherHash(seed: number, zone: string, day: number, period: Period): number {
  return mix32(fnv1a32(`${zone}|${Math.floor(day)}|${period}`, mix32(seed >>> 0)) ^ (seed >>> 0));
}

/** The outcome at a 32-bit hash: the hash read as a fraction of the table's total weight. */
export function weatherFromHash(table: WeatherTable, hash: number): FieldWeather {
  const total = table.reduce((s, w) => s + w.weight, 0);
  if (!(total > 0)) throw new Error('a weather table needs a positive total weight');
  // hash × total < 2^32 × 2^20 stays exact in a double.
  let r = Math.floor(((hash >>> 0) * total) / 0x1_0000_0000);
  for (const w of table) {
    if (r < w.weight) return w.weather;
    r -= w.weight;
  }
  // Unreachable with positive weights.
  return table[table.length - 1]?.weather ?? 'clear';
}

export interface WeatherZone {
  /** A stable id: the area id, or `<area>-zone-<n>` for a climate zone. */
  id: string;
  climate: Climate;
  /** Replaces the climate's default table. */
  table?: WeatherTable;
}

/** The weather of a zone on an in-game day and period. */
export function currentWeather(zone: WeatherZone, day: number, period: Period, seed = 0): FieldWeather {
  const table = zone.table ?? CLIMATE_WEATHER[zone.climate];
  return weatherFromHash(table, weatherHash(seed, zone.id, day, period));
}

/** Problems with a weather table: positive whole weights, known weathers, a positive total. */
export function weatherTableProblems(table: WeatherTable): string[] {
  const out: string[] = [];
  if (table.length === 0) out.push('the weather table is empty');
  for (const w of table) {
    if (!(FIELD_WEATHERS as readonly string[]).includes(w.weather))
      out.push(`unknown weather "${w.weather}"`);
    if (!Number.isSafeInteger(w.weight) || w.weight <= 0)
      out.push(`${w.weather}: weight must be a whole number > 0`);
  }
  return out;
}
