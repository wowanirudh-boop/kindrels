/** Parameter checks shared by effect kinds (the built-in, catalog, Call and talent kinds). */
import type { EffectSpec } from '../../../contracts/move';

export type Check = (spec: EffectSpec) => string | null;

export function checks(...fns: Check[]): (spec: EffectSpec) => string[] {
  return (spec) => fns.map((f) => f(spec)).filter((m): m is string => m !== null);
}

export const known =
  (...keys: string[]): Check =>
  (spec) => {
    const extra = Object.keys(spec).filter((k) => k !== 'kind' && !keys.includes(k));
    return extra.length ? `unknown parameter(s) ${extra.join(', ')}` : null;
  };
export const chance: Check = (s) =>
  s.chance === undefined ||
  (Number.isInteger(s.chance) && (s.chance as number) >= 1 && (s.chance as number) <= 100)
    ? null
    : 'chance must be an integer per cent in 1..100';
export const self: Check = (s) =>
  s.self === undefined || typeof s.self === 'boolean' ? null : 'self must be a boolean';
export const fraction: Check = (s) =>
  Number.isInteger(s.num) &&
  Number.isInteger(s.den) &&
  (s.num as number) > 0 &&
  (s.den as number) >= (s.num as number)
    ? null
    : 'num and den must be integers with 0 < num <= den';

/** An integer parameter in [lo, hi]. */
export const intIn =
  (key: string, lo: number, hi: number): Check =>
  (s) =>
    Number.isInteger(s[key]) && (s[key] as number) >= lo && (s[key] as number) <= hi
      ? null
      : `${key} must be an integer in ${lo}..${hi}`;
