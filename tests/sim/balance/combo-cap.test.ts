/**
 * The per-battle combo cap switch (track T25; owner decision: rules kept, cap off by default).
 * `BattleFeatureOptions.comboCap` limits the combos each side resolves in a battle; without it
 * nothing changes.
 */
import { describe, expect, it } from 'vitest';
import type { BattleResult, SideId } from '../../../src/contracts/battle';
import { simulateBattle } from '../../../src/engine/battle/core';
import type { BattleFeatureOptions } from '../../../src/engine/battle/features';
import { createRng } from '../../../src/engine/rng';
import { EVOLVED_FORMS, giveCombos, randomForms } from '../../../tools/balance/sims';
import { agent, BALANCE_DATA, balanceSetup, catalogTeam, ITEM_DEFS } from '../../../tools/balance/teams';

function battle(seed: number, features: BattleFeatureOptions, tier: 1 | 2 = 2) {
  const rng = createRng(seed);
  const forms = randomForms(rng, EVOLVED_FORMS, 4);
  const spec = {
    members: forms.map((f) => ({ form: f.id })),
    k: 3,
    role: 'entrantB' as const,
    relPos: 900,
    seed,
  };
  const a = giveCombos(catalogTeam(spec, 'a'), rng.fork('a'));
  const b = giveCombos(catalogTeam(spec, 'b'), rng.fork('b'));
  return simulateBattle(
    balanceSetup(a, b, seed),
    [agent(tier, 'a', seed + 1), agent(tier, 'b', seed + 2)],
    BALANCE_DATA,
    {
      createRng,
      features: { items: ITEM_DEFS, ...features },
    },
  );
}

const combosOf = (r: BattleResult, side: SideId) =>
  r.perKindrel
    .filter((p) => p.side === side)
    .reduce((s, p) => s + p.comboUses.reduce((x, u) => x + u.count, 0), 0);

const SEEDS = [101, 102, 103, 104, 105, 106];

describe('combo cap switch', () => {
  it('is off by default: the same battles as before, with combos used freely', () => {
    let total = 0;
    for (const seed of SEEDS) {
      const plain = battle(seed, {});
      const undef = battle(seed, { comboCap: undefined });
      expect(undef.result).toEqual(plain.result);
      total += combosOf(plain.result, 0) + combosOf(plain.result, 1);
    }
    // The teams carry only combo moves, so uncapped play uses several per battle.
    expect(total).toBeGreaterThan(SEEDS.length * 2);
  }, 120_000);

  it.each([0, 1, 2])(
    'holds each side to at most %i combos',
    (cap) => {
      for (const seed of SEEDS) {
        const { result, events } = battle(seed, { comboCap: cap });
        expect(combosOf(result, 0)).toBeLessThanOrEqual(cap);
        expect(combosOf(result, 1)).toBeLessThanOrEqual(cap);
        for (const side of [0, 1] as const)
          expect(
            events.filter((e) => e.kind === 'combo' && (e.who as { side: SideId }).side === side).length,
          ).toBeLessThanOrEqual(cap);
      }
    },
    120_000,
  );

  it('hides combos from a capped side, so even a random agent never sends an illegal one', () => {
    for (const seed of SEEDS) {
      expect(() => battle(seed, { comboCap: 1 }, 1)).not.toThrow();
    }
  }, 120_000);

  it('rejects a cap that is not a whole number', () => {
    expect(() => battle(1, { comboCap: -1 })).toThrow(/combo cap/);
    expect(() => battle(1, { comboCap: 1.5 })).toThrow(/combo cap/);
  });
});
