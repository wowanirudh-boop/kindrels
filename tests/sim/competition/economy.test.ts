/**
 * The championship wired to the economy (owner answer M6; T28's `onBattleSettled`): a won
 * battle pays its prize once, a lost one costs what it would have paid, and a bracket reset
 * cannot be farmed because a retried round keeps its prize key.
 */
import { describe, expect, it } from 'vitest';
import type { OnBattleSettled, TrainerBattleOutcome } from '../../../src/contracts/competition';
import { beginBattle, currentBattle, register, reportBattle } from '../../../src/engine/competition';
import type { BattleSettledOutcome } from '../../../src/engine/economy/settle';
import { createSliceRegistry, newGame, sliceHandle } from '../../../src/engine/save';
import { createEconomyService } from '../../../src/game/economy';
import { WALLET_SLICE } from '../../../src/game/economy/walletSlice';
import { championship } from './fixtures';

describe('championship outcomes feed the economy', () => {
  it('the contract outcome is what the economy settles', () => {
    const o: TrainerBattleOutcome = { trainerId: 'x' as never, role: 'route', won: true, prizeKey: 'x' };
    const asEconomy: BattleSettledOutcome = o;
    expect(asEconomy.prizeKey).toBe('x');
  });

  it('pays each round once across a bracket reset and charges every loss', () => {
    const registry = createSliceRegistry([WALLET_SLICE]);
    const wallet = sliceHandle(newGame(registry, 1), WALLET_SLICE);
    const eco = createEconomyService(wallet, () => ({ k: 0, difficulty: 'normal' }));
    const deltas: { label: string; won: boolean; delta: number }[] = [];
    const hook: OnBattleSettled = (o) => {
      deltas.push({
        label: o.prizeKey.split(':').at(-1) as string,
        won: o.won,
        delta: eco.onBattleSettled(o).delta,
      });
    };
    let s = register(championship(31));
    // Win twice, lose the round of 16, then win the same two rounds again.
    for (const won of [true, true, false, true, true]) {
      expect(currentBattle(s)).not.toBeNull();
      s = reportBattle(beginBattle(s, ['k']), won, { onBattleSettled: hook }).state;
    }
    expect(deltas.map((d) => d.label)).toEqual(['r64', 'r32', 'r16', 'r64', 'r32']);
    expect(deltas[0]?.delta).toBeGreaterThan(0);
    expect(deltas[1]?.delta).toBeGreaterThan(0);
    expect(deltas[2]?.delta).toBeLessThan(0);
    // The retried rounds were already paid.
    expect(deltas[3]?.delta).toBe(0);
    expect(deltas[4]?.delta).toBe(0);
    expect(wallet.get().marks).toBeGreaterThanOrEqual(0);
  });
});
