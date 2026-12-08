/** Terrace hall trials (track LEADERS-terrace). */
import type { FieldWeather } from '../../../../src/contracts/world';

/**
 * Each hall's standing weather, by hall id: the hall's area holds it as a climate zone over the
 * whole floor, so every battle inside (juniors and master) is fought in it.
 */
export const TERRACE_HALL_WEATHER: Readonly<Record<string, FieldWeather>> = {
  'terrace-icefall': 'snow',
  'terrace-ropehang': 'wind',
  'terrace-cinder': 'heat',
};
