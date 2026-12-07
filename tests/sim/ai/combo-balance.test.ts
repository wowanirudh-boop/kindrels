/**
 * The combo balance check (track T13c goal 5; helpers in `./comboBalance`). Bars: no single
 * combo above 50% of a tier's side-turns; a team with combos wins at most 65% against the
 * same team without them.
 *
 * The default suite plays a fast slice with T15's mirror teams (a third of the Kindrels
 * carry one catalog combo). The full run adds more battles, tier 4, and the `full` teams,
 * where every Kindrel carries two combos that fill its four move slots:
 *   COMBO_BALANCE=full npx vitest run tests/sim/ai/combo-balance.test.ts
 *
 * Known result (2026-12-07, reported to the integrator): with `full` teams, combos on wins
 * 80–90% at tiers 1–3, far above the bar; no named constant within the owner's rules brings
 * it down (see the pull request). The full run therefore fails its on/off bar until the owner
 * decides.
 */
import { describe, expect, it } from 'vitest';
import type { AiTier } from '../../../src/contracts/trainer';
import {
  combosOnVsOff,
  comboUsage,
  MAX_COMBOS_ON_RATE,
  MAX_SINGLE_COMBO_SHARE,
  type TeamKind,
} from './comboBalance';

const FULL = process.env.COMBO_BALANCE === 'full';

function check(tier: AiTier, kind: TeamKind, n: number, size: number) {
  const u = comboUsage(tier, kind, n, size, 9_000_000);
  const o = combosOnVsOff(tier, kind, n, size, 9_100_000);
  console.log(
    `combos ${kind} tier ${tier}: ${(u.share * 100).toFixed(1)}% of turns are combos; most used ` +
      `${u.top ? `${u.top.comboId} (${(u.top.share * 100).toFixed(1)}%)` : 'none'}; combos on vs off ` +
      `${o.wins}-${o.losses}-${o.draws} (${(o.rate * 100).toFixed(1)}%)`,
  );
  expect(u.errors + o.errors).toBe(0);
  expect(u.top?.share ?? 0).toBeLessThanOrEqual(MAX_SINGLE_COMBO_SHARE);
  expect(o.rate).toBeLessThanOrEqual(MAX_COMBOS_ON_RATE);
}

describe.skipIf(FULL)('combo balance, fast slice (T15 teams)', () => {
  // [tier, battles]: enough battles that the on/off rate is not one lucky slice.
  it.each([
    [1, 60],
    [2, 60],
    [3, 30],
  ] as [AiTier, number][])('tier %i, %i battles', (tier, n) => check(tier, 'fixture', n, 6), 300_000);
});

describe.runIf(FULL)('combo balance, full run', () => {
  it.each([
    [0, 'fixture', 120],
    [1, 'fixture', 120],
    [2, 'fixture', 120],
    [3, 'fixture', 120],
    [4, 'fixture', 20],
    [0, 'full', 120],
    [1, 'full', 120],
    [2, 'full', 120],
    [3, 'full', 60],
    [4, 'full', 20],
  ] as [AiTier, TeamKind, number][])(
    'tier %i, %s teams, %i battles',
    (tier, kind, n) => check(tier, kind, n, 6),
    3_600_000,
  );
});
