/**
 * The AI's worth of lasting status effects (track T25b, balance proposal P4): own stat raises,
 * weather, terrain and screens are valued by their forecast change in the next hits, so a
 * raise or a field the user's attacks cannot use is worth nothing and a field that helps the
 * foe more is worth less.
 */
import { describe, expect, it } from 'vitest';
import type { BattleKindrel, SideView } from '../../../src/contracts/battle';
import type { MoveDef } from '../../../src/contracts/move';
import { AgentMemory, PROFILES } from '../../../src/engine/ai';
import { type Ctx, lastingView, lastingWorth, PAYOFF } from '../../../src/engine/ai/search';
import { DEFAULT_EFFECTS } from '../../../src/engine/battle/effects/kinds';
import { fighterAt, makeForecast } from '../../../src/engine/battle/view';
import { beliefs, DATA, kindrelOf, spot, tierAgent } from './fixtures';

const move = (id: string) => DATA.moves.get(id as never) as MoveDef;
const ofType = (type: string, category: MoveDef['category']) =>
  [...DATA.moves.values()]
    .filter((m) => m.type === type && m.category === category && m.power >= 60 && (m.accuracy ?? 100) === 100)
    .sort((a, b) => a.power - b.power || (a.id < b.id ? -1 : 1))[0] as MoveDef;

function worth(me: BattleKindrel, foe: BattleKindrel, statusId: string): number {
  const { view } = spot(tierAgent(2, 'a', 1), [me], [foe]);
  const ctx: Ctx = {
    view,
    data: DATA,
    beliefs: beliefs(),
    forecast: makeForecast(DATA, beliefs().priors),
    profile: PROFILES.adaptive,
    memory: new AgentMemory(),
    registry: DEFAULT_EFFECTS,
    me: 0,
    foe: 1,
  };
  const user = fighterAt(view as SideView, { side: 0, slot: 0 }, ctx.beliefs.priors);
  const target = fighterAt(view as SideView, { side: 1, slot: 0 }, ctx.beliefs.priors);
  if (!user || !target) throw new Error('no fighters');
  const after = lastingView(ctx, view, user, move(statusId));
  return after ? lastingWorth(ctx, view, after, user, target) : 0;
}

describe('AI worth of lasting status effects (P4)', () => {
  const zap = ofType('electric', 'special');
  const punch = ofType('fighting', 'physical');
  const blast = ofType('fire', 'special');
  const bite = ofType('dark', 'physical');

  it('values a terrain by the boost to the user’s own best hit, and none when it boosts nothing it has', () => {
    const foe = kindrelOf('f', ['normal'], [punch.id], { base: 90 });
    const withZap = worth(kindrelOf('m', ['electric'], [zap.id, 'charged-field']), foe, 'charged-field');
    const noZap = worth(kindrelOf('m', ['fire'], [blast.id, 'charged-field']), foe, 'charged-field');
    expect(withZap).toBeGreaterThan(0);
    expect(noZap).toBe(0);
  });

  it('values a terrain less when it also boosts the foe', () => {
    const me = kindrelOf('m', ['electric'], [zap.id, 'charged-field']);
    const plain = worth(me, kindrelOf('f', ['normal'], [punch.id]), 'charged-field');
    const shared = worth(me, kindrelOf('f', ['electric'], [zap.id]), 'charged-field');
    expect(shared).toBeLessThan(plain);
  });

  it('values a Special Attack raise only for a user with special attacks', () => {
    const foe = kindrelOf('f', ['normal'], [punch.id], { base: 110 });
    const special = worth(kindrelOf('m', ['fire'], [blast.id, 'dark-scheme']), foe, 'dark-scheme');
    const physical = worth(kindrelOf('m', ['dark'], [bite.id, 'dark-scheme']), foe, 'dark-scheme');
    expect(special).toBeGreaterThan(0);
    expect(physical).toBe(0);
  });

  it('values a Special Defence screen only against a foe believed to have special attacks', () => {
    // On turn 1 the AI knows only its type-based guess: psychic guesses a special attack,
    // fighting a physical one.
    const me = kindrelOf('m', ['normal'], [punch.id, 'lumen-ward']);
    const vsSpecial = worth(me, kindrelOf('f', ['psychic'], [blast.id]), 'lumen-ward');
    const vsPhysical = worth(me, kindrelOf('f', ['fighting'], [punch.id]), 'lumen-ward');
    expect(vsSpecial).toBeGreaterThan(0);
    expect(vsPhysical).toBe(0);
  });

  it('stays modest: worth at most the horizon times the gain in one hit plus a speed flip', () => {
    const foe = kindrelOf('f', ['normal'], [punch.id], { base: 110 });
    const w = worth(kindrelOf('m', ['fire'], [blast.id, 'dark-scheme']), foe, 'dark-scheme');
    expect(w).toBeLessThanOrEqual(PAYOFF.SETUP_HORIZON * (100 + PAYOFF.SPEED_FLIP));
    expect(PAYOFF.SETUP_HORIZON).toBeLessThanOrEqual(2);
  });
});
