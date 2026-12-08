/**
 * Where a tile is, for conditional evolution (design document §12 v0.21, v0.25; track EVO).
 *
 * An evolution edge may need a habitat, a climate, underground ground or a weather. The world
 * answers those for the tile the player stands on: the habitat zone there (if any), the tile's
 * climate (its climate zone, else the area's), whether the ground is underground (an
 * underground area, or an underground habitat), and the weather of the tile's weather zone on
 * the current day and period. Interiors have no climate and so no weather.
 */
import type { HabitatId } from '../../../contracts/ids';
import type { Climate, FieldWeather, HabitatDef, Period } from '../../../contracts/world';
import type { CompiledArea } from '../format';
import { climateAt, habitatAt, weatherAt } from './encounter';
import type { WeatherTable } from './weather';

/** The place facts an evolution condition reads (the shape of `EvoContext` without the bag). */
export interface EvoPlace {
  habitatId?: HabitatId;
  climate?: Climate;
  underground: boolean;
  weather?: FieldWeather;
}

export interface EvoPlaceInput {
  area: CompiledArea;
  x: number;
  y: number;
  habitats: ReadonlyMap<HabitatId, HabitatDef>;
  day: number;
  period: Period;
  seed: number;
  weatherOverrides?: ReadonlyMap<string, WeatherTable>;
}

/** The habitat, climate, underground flag and weather at a tile. */
export function evoPlaceAt(i: EvoPlaceInput): EvoPlace {
  const habitatId = habitatAt(i.area, i.x, i.y);
  const climate = climateAt(i.area, i.x, i.y);
  const habitat = habitatId === undefined ? undefined : i.habitats.get(habitatId);
  const underground = i.area.meta.kind === 'underground' || (habitat?.underground ?? false);
  return {
    ...(habitatId !== undefined ? { habitatId } : {}),
    ...(climate !== undefined ? { climate, weather: weatherAt(i) } : {}),
    underground,
  };
}
