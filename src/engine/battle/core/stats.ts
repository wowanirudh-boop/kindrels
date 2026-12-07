/**
 * The stat curve the battle core relies on (REVIEW N1; DECISIONS.md):
 *   E(L) = 400L / (400 + L),  stat = ⌊B·E/50⌋ + 5,  HP = ⌊B·E/50 + E⌋ + 10.
 *
 * A local stand-in for progression's stat functions (track T4). The engine itself needs only
 * `effectiveLevel` (the damage level term); fixtures and calibration use the stat functions.
 * When T4 lands, re-export its functions from here and nothing else changes.
 */
import type { BaseStats, StatKey } from '../../../contracts/form';

/** The effective level: a smooth curve with diminishing gains, 1 → ~1, 1000 → ~286. */
export function effectiveLevel(level: number): number {
  return (400 * level) / (400 + level);
}

/** A non-HP stat at a level. */
export function statAt(base: number, level: number): number {
  return Math.floor((base * effectiveLevel(level)) / 50) + 5;
}

/** Max HP at a level. */
export function hpAt(base: number, level: number): number {
  const e = effectiveLevel(level);
  return Math.floor((base * e) / 50 + e) + 10;
}

/** All six stats of a form at a level. */
export function statsAt(base: BaseStats, level: number): Record<StatKey, number> {
  return {
    hp: hpAt(base.hp, level),
    atk: statAt(base.atk, level),
    def: statAt(base.def, level),
    spa: statAt(base.spa, level),
    spd: statAt(base.spd, level),
    spe: statAt(base.spe, level),
  };
}
