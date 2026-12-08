/** The AI switch gate (owner direction v0.64, track SWITCH-K). */
import { describe, expect, it } from 'vitest';
import type { TypeId } from '../../../src/contracts/ids';
import type { AiTier } from '../../../src/contracts/trainer';
import { aiSwitchJustified, switchThreat } from '../../../src/engine/ai/switchGate';
import { SWITCH_RULES } from '../../../src/engine/battle/core';
import { effectiveness } from '../../../src/engine/battle/types';
import { attacks, DATA, kindrelOf, spot, tierAgent } from './fixtures';
import { switchStats } from './switchStats';

const TYPES = [...new Set([...DATA.moves.values()].map((m) => m.type))].sort() as TypeId[];
const eff = (a: TypeId, d: TypeId) => effectiveness(DATA.typeChart, a, [d]);
const hasAttack = (t: TypeId) => attacks(t).length > 0;
const atk = (t: TypeId) => attacks(t)[0]?.id as string;

/** Me (X) under super-effective STAB pressure from the foe (Y); a bench member Z resists Y and hits Y neutrally. */
function pressured(): { x: TypeId; y: TypeId; z: TypeId } {
  for (const y of TYPES)
    for (const x of TYPES)
      for (const z of TYPES)
        if (
          hasAttack(x) &&
          hasAttack(y) &&
          hasAttack(z) &&
          eff(y, x) > 1 &&
          eff(x, y) >= 1 &&
          eff(y, z) < 1 &&
          eff(z, y) >= 1
        )
          return { x, y, z };
  throw new Error('no such triple in the chart');
}

/** An unfavourable but not super-effective matchup: the foe resists me, I take neutral hits. */
function unfavourable(): { x: TypeId; y: TypeId; z: TypeId } {
  for (const x of TYPES)
    for (const y of TYPES)
      for (const z of TYPES)
        if (
          hasAttack(x) &&
          hasAttack(y) &&
          hasAttack(z) &&
          eff(y, x) === 1 &&
          eff(x, y) === 1 &&
          eff(z, y) > 1 &&
          eff(y, z) < 1
        )
          return { x, y, z };
  throw new Error('no such triple in the chart');
}

const FREE = { rules: { switchLimits: false } };

function ctxOf(x: TypeId, y: TypeId, z: TypeId) {
  const me = kindrelOf('m', [x], [atk(x)]);
  const bench = kindrelOf('n', [z], [atk(z)]);
  const foe = kindrelOf('f', [y], [atk(y)]);
  const { view } = spot(tierAgent(2, 's', 1), [me, bench], [foe], FREE);
  return { ctx: { view, data: DATA }, me, bench, foe };
}

describe('AI switch gate', () => {
  it('a super-effective threat and a switch-in that resists it and hits back justify a switch', () => {
    const { x, y, z } = pressured();
    const { ctx } = ctxOf(x, y, z);
    expect(switchThreat(ctx, 0)?.types).toContain(y);
    expect(aiSwitchJustified(ctx, 0, ctx.view.own.bench[0] as never)).toBe(true);
  });

  it('a merely unfavourable matchup is not enough, even with a better switch-in', () => {
    const { x, y, z } = unfavourable();
    const { ctx } = ctxOf(x, y, z);
    expect(switchThreat(ctx, 0)).toBeNull();
    expect(aiSwitchJustified(ctx, 0, ctx.view.own.bench[0] as never)).toBe(false);
    for (const tier of [2, 3, 4] as const) {
      const me = kindrelOf('m', [x], [atk(x)]);
      const bench = kindrelOf('n', [z], [atk(z)]);
      const foe = kindrelOf('f', [y], [atk(y)]);
      const { cmd } = spot(tierAgent(tier, 't', 3), [me, bench], [foe], FREE);
      expect(cmd.actions[0]?.kind, `tier ${tier}`).not.toBe('switch');
      expect(cmd.call?.withdraw, `tier ${tier}`).toBeUndefined();
    }
  });

  it('a switch-in that does not resist the threat is refused', () => {
    const { x, y } = pressured();
    // The switch-in shares my type: the threat is still super effective on it.
    const { ctx } = ctxOf(x, y, x);
    expect(aiSwitchJustified(ctx, 0, ctx.view.own.bench[0] as never)).toBe(false);
  });

  it('lower tiers (Wild, Basic) never switch by choice', () => {
    expect(SWITCH_RULES.AI_MIN_TIER).toBe(2);
    const { x, y, z } = pressured();
    for (const tier of [0, 1] as AiTier[]) {
      const me = kindrelOf('m', [x], [atk(x)]);
      const bench = kindrelOf('n', [z], [atk(z)]);
      const foe = kindrelOf('f', [y], [atk(y)]);
      const { cmd } = spot(tierAgent(tier, 't', 3), [me, bench], [foe], FREE);
      expect(cmd.actions[0]?.kind, `tier ${tier}`).not.toBe('switch');
    }
    const s = switchStats(1, 4, { first: 9100 });
    expect(s.max).toBe(0);
  });

  // The 8 seeded battles (7000-7007) in two cases of 4 so each stays well inside the default time.
  it.each([7000, 7004])(
    'seeded AI-vs-AI battles stay within the cap (regression; STATUS has the before/after table; seeds from %i)',
    (first) => {
      const s = switchStats(3, 4, { first });
      expect(s.max).toBeLessThanOrEqual(SWITCH_RULES.MAX_VOLUNTARY);
      // Before v0.64 the same seeds averaged 8.8 voluntary switches per side per battle (max 15).
      expect(s.mean).toBeLessThan(2.5);
    },
  );
});
