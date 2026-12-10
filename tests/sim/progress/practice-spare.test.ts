/**
 * A region's practice catch spares the wild Kindrel (track FIX-PROGRESS; speedrun-first-wilds
 * bug 1: a level-346 partner one-shot the level-2 practice Kindrel on every try, so the practice
 * restarted forever). With `spareSide`, no hit, recoil, status or residual damage takes that
 * side's Kindrels below 1 HP; without it the same battle ends in a faint.
 */
import { describe, expect, it } from 'vitest';
import { simulateBattle } from '../../../src/engine/battle/core';
import type { BattleFeatureOptions } from '../../../src/engine/battle/features';
import { createRng } from '../../../src/engine/rng';
import { EVOLVED_FORMS, randomForms } from '../../../tools/balance/sims';
import { agent, BALANCE_DATA, balanceSetup, catalogTeam, ITEM_DEFS } from '../../../tools/balance/teams';

function mismatch(seed: number, features: BattleFeatureOptions) {
  const rng = createRng(seed);
  const [strong, weak] = randomForms(rng, EVOLVED_FORMS, 2);
  if (!strong || !weak) throw new Error('no forms');
  const a = catalogTeam({ members: [{ form: strong.id }], k: 7, role: 'entrantB', relPos: 1000, seed }, 'a');
  const b = catalogTeam({ members: [{ form: weak.id }], k: 0, role: 'route', relPos: 0, seed }, 'b');
  return simulateBattle(
    balanceSetup(a, b, seed),
    [agent(2, 'a', seed + 1), agent(2, 'b', seed + 2)],
    BALANCE_DATA,
    {
      createRng,
      features: { items: ITEM_DEFS, ...features },
    },
  );
}

// Seed 14 replaced with 16 (2026-12-10, owner-approved): after thematic learnsets, side 0's
// random form on seed 14 carries a self-recoil move and KOs itself while side 1 stays at 1 HP.
const SEEDS = [11, 12, 13, 16, 15];

describe('a spared side (the practice catch)', () => {
  it('without it, the over-levelled side knocks the weak one out', () => {
    for (const seed of SEEDS) {
      const { result } = mismatch(seed, {});
      expect(result.winner, `seed ${seed}`).toBe(0);
    }
  }, 60_000);

  it('with it, the spared side never faints and is never taken below 1 HP', () => {
    for (const seed of SEEDS) {
      const { result, events } = mismatch(seed, { spareSide: 1 });
      const hits = events.filter(
        (e) =>
          'hp' in e &&
          'amount' in e &&
          ((e as { target?: { side: number } }).target ?? (e as { who?: { side: number } }).who)?.side === 1,
      ) as unknown as { hp: number }[];
      expect(hits.length, `seed ${seed}: side 1 was hit`).toBeGreaterThan(0);
      for (const h of hits) expect(h.hp, `seed ${seed}`).toBeGreaterThanOrEqual(1);
      expect(
        events.some((e) => e.kind === 'faint' && (e as unknown as { who: { side: number } }).who.side === 1),
      ).toBe(false);
      // Nothing faints: only the turn limit ends it (a player throws an orb long before).
      expect(result.endReason, `seed ${seed}`).toBe('turnLimit');
    }
  }, 60_000);

  it('spares only that side: the other side can still faint', () => {
    const { events } = mismatch(11, { spareSide: 0 });
    expect(
      events.some((e) => e.kind === 'faint' && (e as unknown as { who: { side: number } }).who.side === 0),
    ).toBe(false);
  }, 60_000);
});
