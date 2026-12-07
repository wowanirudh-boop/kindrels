/**
 * Day periods (world-regions draft §3.4): morning 6–10, day 10–18, evening 18–20, night
 * 20–6. The engine never reads a clock: the game passes the local time in, as minutes since
 * midnight, and the "Always day" option pins the period to `day`.
 */
import type { Period } from '../../../contracts/world';

export const MINUTES_PER_DAY = 24 * 60;

/** The hour each period starts, in order through the day; night wraps past midnight. */
export const PERIOD_STARTS: readonly { period: Period; fromHour: number }[] = [
  { period: 'morning', fromHour: 6 },
  { period: 'day', fromHour: 10 },
  { period: 'evening', fromHour: 18 },
  { period: 'night', fromHour: 20 },
];

/** The period the "Always day" option shows. */
export const ALWAYS_DAY_PERIOD: Period = 'day';

export interface PeriodOptions {
  alwaysDay?: boolean;
}

/** The period at `minuteOfDay` (any integer; wrapped into one day). */
export function periodAt(minuteOfDay: number, opts: PeriodOptions = {}): Period {
  if (opts.alwaysDay) return ALWAYS_DAY_PERIOD;
  if (!Number.isFinite(minuteOfDay)) throw new RangeError(`minute of day must be finite, got ${minuteOfDay}`);
  const m = ((Math.floor(minuteOfDay) % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  const hour = m / 60;
  let current: Period = 'night';
  for (const s of PERIOD_STARTS) if (hour >= s.fromHour) current = s.period;
  return current;
}
