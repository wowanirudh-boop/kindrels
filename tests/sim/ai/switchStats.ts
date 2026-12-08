/**
 * AI voluntary switch statistics over seeded AI-vs-AI battles (track SWITCH-K). A voluntary
 * switch is a plain switch action or a Withdraw Call's switch, per side per battle.
 */

import type { BattleFormat, TurnCommand } from '../../../src/contracts/battle';
import type { AiTier } from '../../../src/contracts/trainer';
import { mirrorSetup, play, tierAgent } from './fixtures';

export interface SwitchStats {
  battles: number;
  /** Per side per battle. */
  mean: number;
  max: number;
  turnsMean: number;
}

function voluntary(c: TurnCommand): number {
  return c.actions.filter((a) => a.kind === 'switch').length + (c.call?.withdraw ? 1 : 0);
}

export function switchStats(
  tier: AiTier,
  battles: number,
  o: { first?: number; format?: BattleFormat; size?: number } = {},
): SwitchStats {
  const first = o.first ?? 7000;
  const counts: number[] = [];
  let turns = 0;
  for (let i = 0; i < battles; i++) {
    const seed = first + i;
    const setup = mirrorSetup(seed, { size: o.size ?? 6, format: o.format ?? 'singles' });
    const { result } = play(setup, [tierAgent(tier, 'a', seed * 2 + 1), tierAgent(tier, 'b', seed * 2 + 2)]);
    const per = [0, 0];
    for (const [a, b] of result.commandLog) {
      per[0] = (per[0] ?? 0) + voluntary(a);
      per[1] = (per[1] ?? 0) + voluntary(b);
    }
    counts.push(...per);
    turns += result.commandLog.length;
  }
  return {
    battles,
    mean: counts.reduce((s, x) => s + x, 0) / counts.length,
    max: Math.max(...counts),
    turnsMean: turns / battles,
  };
}
