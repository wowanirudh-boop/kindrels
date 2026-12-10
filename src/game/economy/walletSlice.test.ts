import { describe, expect, it } from 'vitest';
import { STARTING_MARKS } from '../../../content/economy/prices';
import { trainerId } from '../../contracts/ids';
import { sliceVersionConsistent } from '../../contracts/save';
import { prizeFor } from '../../engine/economy/prizes';
import { createSliceRegistry, decode, encode, newGame, sliceHandle } from '../../engine/save';
import { TRAINER_SLICE } from '../trainer/trainerSlice';
import { WORLD_SLICE } from '../world/worldSlice';
import { createEconomyService } from './economy';
import { ECONOMY_STRINGS } from './strings';
import { WALLET_SLICE } from './walletSlice';

describe('wallet slice', () => {
  it('is a consistent version-1 slice that starts with the new-game balance', () => {
    expect(WALLET_SLICE.key).toBe('wallet');
    expect(sliceVersionConsistent(WALLET_SLICE)).toBe(true);
    expect(WALLET_SLICE.init()).toEqual({ marks: STARTING_MARKS, paid: [] });
    expect(WALLET_SLICE.validate(WALLET_SLICE.init())).toBe(true);
  });

  it('starts fresh when a save from before the slice existed is loaded', () => {
    const old = createSliceRegistry([WORLD_SLICE, TRAINER_SLICE]);
    const text = encode(old, newGame(old, 5), { gameVersion: '0.0.1', savedAt: 'x' });
    const registry = createSliceRegistry([WORLD_SLICE, TRAINER_SLICE, WALLET_SLICE]);
    const back = decode(registry, text);
    expect(back.ok).toBe(true);
    if (!back.ok) return;
    expect(back.notes).toContainEqual({ kind: 'added', key: 'wallet' });
    expect(sliceHandle(back.game, WALLET_SLICE).get()).toEqual({ marks: STARTING_MARKS, paid: [] });
  });

  it('round-trips a balance and the paid prizes through the settlement hook', () => {
    const registry = createSliceRegistry([WALLET_SLICE]);
    const game = newGame(registry, 9);
    const h = sliceHandle(game, WALLET_SLICE);
    const eco = createEconomyService(h, () => ({ k: 2, difficulty: 'normal' }));
    const seen: number[] = [];
    const off = eco.onSettlement((s) => seen.push(s.delta));
    const won = eco.onBattleSettled({
      trainerId: trainerId('route-hiker-1'),
      role: 'route',
      won: true,
      prizeKey: '',
    });
    expect(won.delta).toBe(prizeFor({ role: 'route' }, { k: 2 }));
    off();
    eco.onBattleSettled({ trainerId: trainerId('route-hiker-1'), role: 'route', won: true, prizeKey: '' });
    expect(seen).toEqual([won.delta]);
    const back = decode(registry, encode(registry, game, { gameVersion: '0', savedAt: 'x' }));
    expect(back.ok).toBe(true);
    if (!back.ok) return;
    expect(sliceHandle(back.game, WALLET_SLICE).get()).toEqual({
      marks: STARTING_MARKS + won.delta,
      paid: ['route-hiker-1'],
    });
  });

  it('rejects malformed wallets', () => {
    const bad = [
      null,
      [],
      { marks: -1, paid: [] },
      { marks: 1.5, paid: [] },
      { marks: '10', paid: [] },
      { marks: 10 },
      { marks: 10, paid: ['b', 'a'] },
      { marks: 10, paid: ['a', 'a'] },
      { marks: 10, paid: [''] },
      { marks: 1e12, paid: [] },
    ];
    for (const b of bad) expect(WALLET_SLICE.validate(b), JSON.stringify(b)).toBe(false);
    expect(WALLET_SLICE.validate({ marks: 0, paid: ['a', 'b'] })).toBe(true);
  });

  it('names the currency through one string id', () => {
    // Owner decision v0.81: currency renamed from marks to coins.
    expect(ECONOMY_STRINGS['economy.currency']).toEqual({ one: 'coin', other: 'coins' });
  });
});
