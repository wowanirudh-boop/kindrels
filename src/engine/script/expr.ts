/**
 * Script expressions and variables (world-regions draft §3.8). Expressions are the flag
 * language the story engine already reads (`engine/story/flagExpr.ts`, same grammar), plus one
 * addition: `$name` is a script variable of the running script's region, stored in the
 * `flags` slice as `<region>-<name>`. So `$ferry-trips >= 3` in a Tidewater script reads
 * `tidewater-ferry-trips`.
 */
import type { FlagId, RegionId } from '../../contracts/ids';
import type { FlagExpr } from '../../contracts/story';
import type { FlagState } from '../../contracts/world';
import { evalFlagExpr } from '../story/flagExpr';

const LOCAL = /\$([a-z][a-z0-9]*(?:-[a-z0-9]+)*)/g;

/** The stored id of a region-namespaced script variable. */
export function scopedVar(region: RegionId | 'hub', name: string): FlagId {
  return `${region}-${name}` as FlagId;
}

/** Replaces each `$name` with its region-namespaced id. */
export function resolveLocals(expr: FlagExpr, region: RegionId | 'hub'): FlagExpr {
  return expr.replace(LOCAL, (_m, name: string) => scopedVar(region, name));
}

/** Evaluates an expression for a script running in `region`. */
export function evalScriptExpr(
  expr: FlagExpr | undefined,
  flags: FlagState,
  region: RegionId | 'hub',
): boolean {
  if (expr === undefined || expr.trim() === '') return true;
  return evalFlagExpr(resolveLocals(expr, region), flags);
}

/** The flag that counts an event: `event-count-<event>`. Expressions may read it. */
export function eventCountFlag(event: string): FlagId {
  return `event-count-${event}` as FlagId;
}

/** A number as an expression reads it (booleans 0/1, missing 0). */
export function numberOf(v: boolean | number | undefined): number {
  return typeof v === 'number' ? v : v ? 1 : 0;
}
