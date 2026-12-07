/**
 * The world's clock from the device (world-regions draft §3.4, decision D9): day periods follow
 * the local time, and the in-game day for the weather is the local calendar day. The engine
 * never reads a clock; this is the game layer's adapter. `now` is a parameter for tests.
 */
import type { WorldClock } from './WorldSystems';

const MS_PER_DAY = 86_400_000;

export function deviceClock(alwaysDay: () => boolean, now: () => Date = () => new Date()): WorldClock {
  return {
    minuteOfDay: () => {
      const d = now();
      return d.getHours() * 60 + d.getMinutes();
    },
    day: () => {
      const d = now();
      return Math.floor((d.getTime() - d.getTimezoneOffset() * 60_000) / MS_PER_DAY);
    },
    alwaysDay,
  };
}
