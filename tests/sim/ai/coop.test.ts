/**
 * The AI and cooperative combos made reachable (owner decision, GDD v0.59; track T25b): a
 * recipe in either order, a self-target support aimed at the ally, Coordinate at 2 CP.
 */
import { describe, expect, it } from 'vitest';
import type { MoveDef } from '../../../src/contracts/move';
import { AgentMemory, PROFILES } from '../../../src/engine/ai';
import { type Ctx, coopCommand, isCoopRecipe } from '../../../src/engine/ai/search';
import { DEFAULT_EFFECTS } from '../../../src/engine/battle/effects/kinds';
import { makeForecast } from '../../../src/engine/battle/view';
import { beliefs, callsFor, DATA, kindrelOf, spot, tierAgent } from './fixtures';

const RECIPES = [...DATA.combos.values()].sort((a, b) => (a.id < b.id ? -1 : 1));
const move = (id: string) => DATA.moves.get(id as never) as MoveDef;
const attackPair = RECIPES.find((r) => r.components.every((id) => move(id).category !== 'status'));
const selfSupport = RECIPES.find(
  (r) => move(r.components[0]).category === 'status' && move(r.components[0]).target === 'self',
);

function ctxOf(view: Ctx['view']): Ctx {
  return {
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
}

describe('AI and cooperative combos (GDD v0.59)', () => {
  it('the catalog has an attack-pair recipe and a self-support recipe to test with', () => {
    expect(attackPair).toBeDefined();
    expect(selfSupport).toBeDefined();
  });

  it('recognises a recipe in either order', () => {
    const [a, b] = attackPair?.components ?? [];
    const { view } = spot(
      tierAgent(2, 'a', 1),
      [kindrelOf('m', ['normal'], [a as string])],
      [kindrelOf('f', ['normal'], [])],
    );
    const ctx = ctxOf(view);
    expect(isCoopRecipe(ctx, a as string, b as string)).toBe(true);
    expect(isCoopRecipe(ctx, b as string, a as string)).toBe(true);
    expect(isCoopRecipe(ctx, a as string, a as string)).toBe(false);
  });

  it('aims a self-target support at the ally whose move completes the recipe', () => {
    const [support, attack] = selfSupport?.components ?? [];
    const me = [
      kindrelOf('m1', ['normal'], [support as string]),
      kindrelOf('m2', ['normal'], [attack as string]),
    ];
    const { view } = spot(
      tierAgent(2, 'a', 1),
      me,
      [kindrelOf('f1', ['normal'], []), kindrelOf('f2', ['normal'], [])],
      {
        format: 'doubles',
        calls: callsFor('doubles'),
      },
    );
    const cmd = coopCommand(
      ctxOf(view),
      {
        actions: [
          { kind: 'move', slot: 0, moveId: support as never },
          { kind: 'move', slot: 1, moveId: attack as never, target: { side: 1, slot: 0 } },
        ],
      },
      'coordinate' as never,
    );
    expect(cmd?.call).toEqual({ callId: 'coordinate' });
    expect(cmd?.actions[0]).toMatchObject({ kind: 'move', slot: 0, target: { side: 0, slot: 1 } });
    expect(cmd?.actions[1]).toMatchObject({ kind: 'move', slot: 1, target: { side: 1, slot: 0 } });
    // No recipe, no Coordinate.
    expect(
      coopCommand(
        ctxOf(view),
        {
          actions: [
            { kind: 'move', slot: 0, moveId: support as never },
            { kind: 'move', slot: 1, moveId: support as never },
          ],
        },
        'coordinate' as never,
      ),
    ).toBeNull();
  });

  it('Smart (tier 2) calls Coordinate when its two allies’ moves make a recipe', () => {
    const [a, b] = attackPair?.components ?? [];
    const me = [kindrelOf('m1', ['normal'], [b as string]), kindrelOf('m2', ['normal'], [a as string])];
    const foes = [
      kindrelOf('f1', ['normal'], [], { base: 120 }),
      kindrelOf('f2', ['normal'], [], { base: 120 }),
    ];
    const { cmd } = spot(tierAgent(2, 'a', 1), me, foes, { format: 'doubles', calls: callsFor('doubles') });
    expect(cmd.call?.callId).toBe('coordinate');
    expect(cmd.actions.filter((x) => x.kind === 'move')).toHaveLength(2);
  });
});
