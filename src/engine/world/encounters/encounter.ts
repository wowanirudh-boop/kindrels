/**
 * Wild encounters (world-regions draft §3.4).
 *
 * A step on a tile inside a habitat zone may start an encounter. The chance is
 * `rate = base × methodMod × itemMod`: the base rate of the habitat's method, the method's
 * modifier under the current weather (fog: walking ×1.25), and the item modifier (the Hush
 * Charm sets it to 0). After each battle the next `GRACE_STEPS` steps roll nothing.
 *
 * The form is rolled among the slots open in the current period and weather. Young legendary
 * slots have fixed odds; all other slots share the rest by weight. The
 * level comes from `rollLevel` on the band stored when the region was entered. Encounters carry
 * region, area, habitat, climate, weather and period for capture tagging and the record.
 */
import { type LevelBand, rollLevel } from '../../../contracts/bands';
import type { AreaId, HabitatId, ItemId } from '../../../contracts/ids';
import type { Rng } from '../../../contracts/rng';
import type {
  Climate,
  FieldWeather,
  HabitatDef,
  HabitatMethod,
  HabitatSlot,
  Period,
  WildEncounter,
} from '../../../contracts/world';
import { type CompiledArea, flagsAt, inRect, TILE_FLAGS } from '../format';
import { currentWeather, type WeatherTable, type WeatherZone, weatherRateMod } from './weather';

/** Base rates per step by method (the draft: walk 0.08, water 0.05, dig floor 0.04). */
export const BASE_RATES: Readonly<Partial<Record<HabitatMethod, number>>> = {
  walk: 0.08,
  water: 0.05,
  /** Dive zones are water: the water rate (this track's choice). */
  dive: 0.05,
  dig: 0.04,
};

/** Steps after a battle that never roll an encounter. */
export const GRACE_STEPS = 3;

/** Probabilities are rolled as integers out of this denominator. */
export const RATE_DENOMINATOR = 1_000_000;

/** The item modifier: 0 while the Hush Charm is active, else 1. Its item id is a parameter. */
export function encounterItemMod(activeItems: ReadonlySet<ItemId>, hushCharmId: ItemId | null): number {
  return hushCharmId !== null && activeItems.has(hushCharmId) ? 0 : 1;
}

/** `base × methodMod × itemMod` for one step. */
export function encounterRate(method: HabitatMethod, weather: FieldWeather, itemMod = 1): number {
  const base = BASE_RATES[method] ?? 0;
  return base * weatherRateMod(weather, method) * itemMod;
}

/** The climate at a tile: the climate zone it lies in, else the area's climate. */
export function climateAt(area: CompiledArea, x: number, y: number): Climate | undefined {
  const zones = area.meta.climateZones ?? [];
  for (const z of zones) if (inRect(z.rect, x, y)) return z.climate;
  return area.meta.climate;
}

/**
 * The weather zone of a tile: its climate zone (`<area>-zone-<n>`, with the zone's own
 * `weather` table if it has one), else the whole area. An `overrides` entry for the zone id
 * wins over both.
 */
export function weatherZoneAt(
  area: CompiledArea,
  x: number,
  y: number,
  overrides?: ReadonlyMap<string, WeatherTable>,
): WeatherZone | null {
  const zones = area.meta.climateZones ?? [];
  let zone: WeatherZone | null = null;
  zones.forEach((z, i) => {
    if (!zone && inRect(z.rect, x, y))
      zone = {
        id: `${area.meta.id}-zone-${i}`,
        climate: z.climate,
        ...(z.weather ? { table: z.weather } : {}),
      };
  });
  if (!zone && area.meta.climate) zone = { id: area.meta.id, climate: area.meta.climate };
  if (!zone) return null;
  const found: WeatherZone = zone;
  const table = overrides?.get(found.id);
  return table ? { ...found, table } : found;
}

/** The habitat zone a tile lies in (the first listed wins). */
export function habitatAt(area: CompiledArea, x: number, y: number): HabitatId | undefined {
  return area.habitats.find((h) => inRect(h.rect, x, y))?.habitatId;
}

/**
 * Whether a step onto (x, y) can roll for `habitat`: walk habitats roll on ENCOUNTER tiles,
 * water habitats on WATER tiles, dive habitats on DIVE tiles and dig habitats on any floor
 * tile of the zone (the underground "dig floor"). Fishing, shaking and static encounters
 * are started by an action, not a step.
 */
export function stepRolls(area: CompiledArea, x: number, y: number, method: HabitatMethod): boolean {
  const f = flagsAt(area, x, y);
  switch (method) {
    case 'walk':
      return (f & TILE_FLAGS.ENCOUNTER) !== 0;
    case 'water':
      return (f & TILE_FLAGS.WATER) !== 0 && (f & TILE_FLAGS.BRIDGE) === 0;
    case 'dive':
      return (f & TILE_FLAGS.DIVE) !== 0;
    case 'dig':
      return (f & (TILE_FLAGS.SOLID | TILE_FLAGS.WATER)) === 0;
    default:
      return false;
  }
}

/** Whether a slot is open in a period and weather (no list means always). */
export function slotOpen(slot: HabitatSlot, period: Period, weather: FieldWeather): boolean {
  if (slot.periods && slot.periods.length > 0 && !slot.periods.includes(period)) return false;
  if (slot.weather && slot.weather.length > 0 && !slot.weather.includes(weather)) return false;
  return true;
}

const SLOT_ODDS_DENOMINATOR = 1_000;

function openSlots(slots: readonly HabitatSlot[], period: Period, weather: FieldWeather) {
  const ordinary: HabitatSlot[] = [];
  const fixed: HabitatSlot[] = [];
  let weight = 0;
  for (const slot of slots) {
    if (!slotOpen(slot, period, weather) || slot.weight <= 0) continue;
    if (slot.chancePerMille === undefined) {
      ordinary.push(slot);
      weight += slot.weight;
    } else fixed.push(slot);
  }
  return { ordinary, fixed, weight };
}

/** The open slots and their share of the total weight (for tests and the catalog screens). */
export function slotOdds(
  slots: readonly HabitatSlot[],
  period: Period,
  weather: FieldWeather,
): { slot: HabitatSlot; p: number }[] {
  const { ordinary, fixed, weight } = openSlots(slots, period, weather);
  if (weight === 0) return [];
  const reserved = fixed.reduce((sum, slot) => sum + (slot.chancePerMille ?? 0), 0);
  return [
    ...ordinary.map((slot) => ({
      slot,
      p: (slot.weight / weight) * (1 - reserved / SLOT_ODDS_DENOMINATOR),
    })),
    ...fixed.map((slot) => ({ slot, p: (slot.chancePerMille ?? 0) / SLOT_ODDS_DENOMINATOR })),
  ];
}

/** A fixed-odds draw when eligible, then a weighted draw among the open ordinary slots. */
export function rollSlot(
  slots: readonly HabitatSlot[],
  period: Period,
  weather: FieldWeather,
  rng: Rng,
): HabitatSlot | null {
  const { ordinary, fixed, weight } = openSlots(slots, period, weather);
  if (weight === 0) return null;
  if (fixed.length > 0) {
    let r = rng.int(0, SLOT_ODDS_DENOMINATOR - 1);
    for (const slot of fixed) {
      const chance = slot.chancePerMille ?? 0;
      if (r < chance) return slot;
      r -= chance;
    }
  }
  let r = rng.int(0, weight - 1);
  for (const s of ordinary) {
    if (r < s.weight) return s;
    r -= s.weight;
  }
  return null;
}

export interface EncounterContext {
  area: CompiledArea;
  x: number;
  y: number;
  habitats: ReadonlyMap<HabitatId, HabitatDef>;
  /** The band stored at region entry (`RegionState.band`). */
  band: LevelBand;
  period: Period;
  /** The in-game day (`WorldState.gameDay`), for the weather. */
  day: number;
  /** The weather seed (the save's seed). */
  seed: number;
  itemMod?: number;
  weatherOverrides?: ReadonlyMap<string, WeatherTable>;
}

/** The weather at the context's tile; `clear` where no climate applies (interiors). */
export function weatherAt(
  ctx: Pick<EncounterContext, 'area' | 'x' | 'y' | 'day' | 'period' | 'seed' | 'weatherOverrides'>,
): FieldWeather {
  const zone = weatherZoneAt(ctx.area, ctx.x, ctx.y, ctx.weatherOverrides);
  return zone ? currentWeather(zone, ctx.day, ctx.period, ctx.seed) : 'clear';
}

/** Builds the encounter for a rolled slot. */
export function makeEncounter(
  ctx: EncounterContext,
  habitat: HabitatDef,
  slot: HabitatSlot,
  weather: FieldWeather,
  rng: Rng,
): WildEncounter | null {
  const regionId = ctx.area.meta.regionId;
  if (regionId === 'hub') return null;
  return {
    formId: slot.formId,
    level: rollLevel(ctx.band, slot.relLevel, rng),
    regionId,
    areaId: ctx.area.meta.id as AreaId,
    habitatId: habitat.id,
    climate: climateAt(ctx.area, ctx.x, ctx.y) ?? habitat.climate,
    weather,
    period: ctx.period,
  };
}

/**
 * The encounter roll for a step onto (ctx.x, ctx.y), without grace steps: one `chance` draw
 * when the tile can roll, then the slot and level draws when it hits.
 */
export function rollEncounter(ctx: EncounterContext, rng: Rng): WildEncounter | null {
  const hid = habitatAt(ctx.area, ctx.x, ctx.y);
  const habitat = hid ? ctx.habitats.get(hid) : undefined;
  if (!habitat || !stepRolls(ctx.area, ctx.x, ctx.y, habitat.method)) return null;
  const weather = weatherAt(ctx);
  const rate = encounterRate(habitat.method, weather, ctx.itemMod ?? 1);
  const num = Math.min(RATE_DENOMINATOR, Math.max(0, Math.round(rate * RATE_DENOMINATOR)));
  if (num === 0 || !rng.chance(num, RATE_DENOMINATOR)) return null;
  const slot = rollSlot(habitat.slots, ctx.period, weather, rng);
  return slot ? makeEncounter(ctx, habitat, slot, weather, rng) : null;
}

/** An encounter started by an action (fishing, shaking a tree, a static one, a dig). */
export function rollHabitat(ctx: EncounterContext, habitat: HabitatDef, rng: Rng): WildEncounter | null {
  const weather = weatherAt(ctx);
  const slot = rollSlot(habitat.slots, ctx.period, weather, rng);
  return slot ? makeEncounter(ctx, habitat, slot, weather, rng) : null;
}

/** Grace steps between battles. Not saved: a loaded game starts with none. */
export class EncounterTracker {
  grace = 0;

  /** Call after every battle (wild or trainer). */
  afterBattle(): void {
    this.grace = GRACE_STEPS;
  }

  /** One finished step: a grace step rolls nothing, any other step rolls. */
  step(ctx: EncounterContext, rng: Rng): WildEncounter | null {
    if (this.grace > 0) {
      this.grace--;
      return null;
    }
    return rollEncounter(ctx, rng);
  }
}
