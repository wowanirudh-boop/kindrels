/** Each tier does what §3.2 describes (track T15). */
import { describe, expect, it } from 'vitest';
import type { OwnKindrelView, SideView } from '../../../src/contracts/battle';
import { callId, type TypeId } from '../../../src/contracts/ids';
import { createAiAgent } from '../../../src/engine/ai';
import { effectiveness } from '../../../src/engine/battle/types';
import { createRng } from '../../../src/engine/rng';
import { attacks, DATA, ITEMS, kindrelOf, mirrorSetup, play, spot, tierAgent } from './fixtures';

const TYPES = [...new Set([...DATA.moves.values()].map((m) => m.type))].sort() as TypeId[];

/** An attacking type and a defending type it cannot touch. */
function immunity(): [TypeId, TypeId] {
  for (const a of TYPES)
    for (const d of TYPES)
      if (effectiveness(DATA.typeChart, a, [d]) === 0 && attacks(a).length > 0) return [a, d];
  throw new Error('no immunity in the chart');
}

describe('tier 0, Wild', () => {
  it('uses only damaging moves and never Calls, switches or items', () => {
    const { result } = play(mirrorSetup(2001, { size: 3 }), [tierAgent(0, 'w', 1), tierAgent(1, 'b', 2)]);
    for (const [c] of result.commandLog) {
      expect(c.call).toBeUndefined();
      for (const a of c.actions) {
        expect(['move', 'rest']).toContain(a.kind);
        if (a.kind === 'move') expect(DATA.moves.get(a.moveId)?.category).not.toBe('status');
      }
    }
  });
});

describe('tier 1, Basic', () => {
  it('never switches by choice, even when every attack it has is blocked by immunity (v0.64)', () => {
    const [att, def] = immunity();
    const other = TYPES.find(
      (t) => t !== att && effectiveness(DATA.typeChart, t, [def]) > 0 && attacks(t).length > 0,
    ) as TypeId;
    const me = kindrelOf(
      'm',
      [att],
      attacks(att)
        .slice(0, 2)
        .map((m) => m.id),
    );
    const bench = kindrelOf('n', [other], [attacks(other)[0]?.id as string]);
    const foe = kindrelOf('f', [def], [attacks(def)[0]?.id as string]);
    const { cmd } = spot(tierAgent(1, 'b', 1), [me, bench], [foe]);
    expect(cmd.actions[0]?.kind).not.toBe('switch');
  });

  it('attacks with its best expected damage otherwise, and calls Rally at low stamina', () => {
    const fire = attacks('fire');
    const weak = fire[fire.length - 1]?.id as string;
    const strong = fire[0]?.id as string;
    const me = kindrelOf('m', ['fire'], [weak, strong], { stamina: 50 });
    const foe = kindrelOf('f', ['normal'], [attacks('normal')[0]?.id as string]);
    const calm = spot(tierAgent(1, 'b', 1), [me], [foe], { calls: [callId('rally')] });
    expect(calm.cmd.actions[0]).toMatchObject({ kind: 'move', moveId: strong });
    const tired = spot(tierAgent(1, 'b', 1), [{ ...me, stamina: 20 }], [foe], {
      calls: [callId('rally')],
      carryStamina: true,
    });
    expect(tired.cmd.call?.callId).toBe('rally');
  });
});

describe('tier 2, Smart', () => {
  it('cures a status with Recover and heals with an item when low', () => {
    const me = kindrelOf('m', ['water'], [attacks('water')[0]?.id as string], { status: 'burn' });
    const foe = kindrelOf('f', ['normal'], [attacks('normal')[0]?.id as string]);
    const sick = spot(tierAgent(2, 's', 1), [me], [foe], { calls: [callId('recover')] });
    expect(sick.cmd.call?.callId).toBe('recover');
    // At 25% the foe's strongest attack would knock it out; at 75% it would not.
    const low = kindrelOf('m', ['water'], [attacks('water').at(-1)?.id as string], { hpPct: 25 });
    const big = [...DATA.moves.values()]
      .filter(
        (m) => m.category === 'physical' && m.accuracy === 100 && m.priority === 0 && m.effects.length === 0,
      )
      .sort((x, y) => y.power - x.power || (x.id < y.id ? -1 : 1))[0];
    const hitter = kindrelOf('f', [big?.type as TypeId], [big?.id as string], { level: 45 });
    const hurt = spot(createAiAgent('s', { tier: 2, data: DATA, items: ITEMS, seed: 1 }), [low], [hitter], {
      items: true,
    });
    expect(hurt.cmd.actions[0]?.kind).toBe('item');
  });

  it('replaces a fainted Kindrel with the best matchup', () => {
    const [att, def] = immunity();
    const foe = kindrelOf(
      'f',
      [att],
      attacks(att)
        .slice(0, 1)
        .map((m) => m.id),
    );
    const walled = kindrelOf('w', [def], [attacks(def)[0]?.id as string]);
    const prey = kindrelOf('p', ['normal'], [attacks('normal').at(-1)?.id as string], { base: 60 });
    const lead = kindrelOf('l', ['normal'], [attacks('normal')[0]?.id as string]);
    const { view } = spot(tierAgent(2, 's', 1), [lead, prey, walled], [foe]);
    const fainted = view.own.active[0] as OwnKindrelView;
    const v: SideView = {
      ...view,
      own: {
        ...view.own,
        active: [null],
        bench: [...view.own.bench, { ...fainted, hpPct: 0, kindrel: { ...fainted.kindrel, hp: 0 } }],
      },
    };
    const pick = tierAgent(2, 's', 1).chooseReplacements(v, { side: 0, slots: [0] }, createRng(1));
    expect(pick).toEqual([2]);
  });
});

describe('tiers 3 and 4', () => {
  it('Expert and Master score Calls and items in the matrix and finish doubles and boss battles', () => {
    for (const tier of [3, 4] as const) {
      const d = play(mirrorSetup(2101, { size: 4, format: 'doubles' }), [
        tierAgent(tier, 'x', 1),
        tierAgent(2, 'y', 2),
      ]);
      expect(['allFainted', 'turnLimit']).toContain(d.result.endReason);
      const calls = d.result.commandLog.filter(([c]) => c.call !== undefined).length;
      expect(calls).toBeGreaterThan(0);
      const boss = mirrorSetup(2102, { size: 3 });
      boss.kind = 'boss';
      boss.rules = { ...boss.rules, actionsPerTurn: 2 };
      const b = play(boss, [tierAgent(2, 'p', 3), tierAgent(tier, 'boss', 4)]);
      expect(b.result.commandLog.some(([, c]) => c.actions.length === 2)).toBe(true);
    }
  }, 60_000);

  it('Expert takes a sure knockout instead of setting up', () => {
    const fire = attacks('fire');
    const setup = [...DATA.moves.values()].find(
      (m) =>
        m.effects.some(
          (e) =>
            e.kind === 'stages' &&
            e.self === true &&
            (e.stat === 'atk' || e.stat === 'spa') &&
            (e.by as number) > 0,
        ) && m.category === 'status',
    );
    const me = kindrelOf('m', ['fire'], [setup?.id as string, fire[0]?.id as string], { base: 110 });
    const foe = kindrelOf('f', ['grass'], [attacks('grass')[0]?.id as string], { hpPct: 15, base: 60 });
    const { cmd } = spot(tierAgent(3, 'e', 1), [me], [foe]);
    expect(cmd.actions[0]).toMatchObject({ kind: 'move', moveId: fire[0]?.id });
  });
});
