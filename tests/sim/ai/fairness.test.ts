/**
 * Fairness (TC3 acceptance): an agent's output is unchanged when the hidden foe command or
 * the battle RNG state changes. Agents see only their `SideView`, draw only from their own
 * stream, and never mutate what they are given.
 */
import { describe, expect, it } from 'vitest';
import type { BattleAgent, SideView, TurnCommand, TurnRequest } from '../../../src/contracts/battle';
import type { Rng } from '../../../src/contracts/rng';
import type { AiTier } from '../../../src/contracts/trainer';
import { hashEvents, simulateBattle } from '../../../src/engine/battle/core';
import { randomAgent } from '../../../src/engine/battle/view';
import { createRng } from '../../../src/engine/rng';
import { DATA, ITEM_DEFS, mirrorSetup, tierAgent } from './fixtures';

const TIERS: AiTier[] = [0, 1, 2, 3, 4];

/** Records what the agent was asked and what it answered. */
function recording(inner: BattleAgent) {
  const turns: { view: SideView; req: TurnRequest; cmd: TurnCommand }[] = [];
  const agent: BattleAgent = {
    id: inner.id,
    chooseTurn(view, req, rng) {
      const cmd = inner.chooseTurn(view, req, rng);
      turns.push({ view: structuredClone(view), req, cmd });
      return cmd;
    },
    chooseReplacements: (view, req, rng) => inner.chooseReplacements(view, req, rng),
    observe: (events) => inner.observe?.(events),
  };
  return { agent, turns };
}

/** A Random foe that plays Rest on turn `t` instead (a different hidden command). */
function deviating(t: number | null): BattleAgent {
  const inner = randomAgent('foe', DATA);
  return {
    id: 'foe',
    chooseTurn(view, req, rng) {
      const cmd = inner.chooseTurn(view, req, rng);
      return req.turn === t ? { actions: req.slots.map((slot) => ({ kind: 'rest', slot })) } : cmd;
    },
    chooseReplacements: (view, req, rng) => inner.chooseReplacements(view, req, rng),
    observe: (events) => inner.observe?.(events),
  };
}

const run = (seed: number, agents: [BattleAgent, BattleAgent], collectOrder: [0 | 1, 0 | 1] = [0, 1]) =>
  simulateBattle(mirrorSetup(seed, { size: 3 }), agents, DATA, {
    createRng,
    collectOrder,
    features: { items: ITEM_DEFS },
  });

/** An engine stream that fails the test if an agent with its own seed ever touches it. */
const poisoned: Rng = {
  int: () => {
    throw new Error('agent drew from the engine stream');
  },
  chance: () => {
    throw new Error('agent drew from the engine stream');
  },
  pick: () => {
    throw new Error('agent drew from the engine stream');
  },
  fork: () => {
    throw new Error('agent forked the engine stream');
  },
  snapshot: () => {
    throw new Error('agent read the engine stream');
  },
  restore: () => {
    throw new Error('agent wrote the engine stream');
  },
};

function deepFreeze<T>(o: T): T {
  if (o && typeof o === 'object') {
    for (const v of Object.values(o)) deepFreeze(v);
    Object.freeze(o);
  }
  return o;
}

describe.each(TIERS)('tier %i', (tier) => {
  it('gives the same command whatever the foe commits that turn (foe asked first)', () => {
    for (const t of [1, 2, 4]) {
      const ref = recording(tierAgent(tier, 'me', 11));
      run(301, [ref.agent, deviating(null)], [1, 0]);
      const alt = recording(tierAgent(tier, 'me', 11));
      run(301, [alt.agent, deviating(t)], [1, 0]);
      const a = ref.turns.find((x) => x.req.turn === t);
      const b = alt.turns.find((x) => x.req.turn === t);
      if (!a || !b) continue;
      expect(b.view).toEqual(a.view);
      expect(b.cmd).toEqual(a.cmd);
    }
  });

  it('plays the same battle whichever side is asked first', () => {
    const one = run(302, [tierAgent(tier, 'a', 5), tierAgent(2, 'b', 6)], [0, 1]);
    const two = run(302, [tierAgent(tier, 'a', 5), tierAgent(2, 'b', 6)], [1, 0]);
    expect(hashEvents(two.events)).toBe(hashEvents(one.events));
  });

  it('never touches the engine stream, never mutates its view, and answers a view the same way twice', () => {
    const rec = recording(tierAgent(tier, 'me', 21));
    run(303, [rec.agent, randomAgent('foe', DATA)]);
    for (const { view, req, cmd } of rec.turns.slice(0, 6)) {
      // A fresh agent with the same seed, asked about the turn-1 view, needs only the view.
      if (req.turn !== 1) continue;
      const fresh = tierAgent(tier, 'me', 21);
      expect(fresh.chooseTurn(deepFreeze(structuredClone(view)), req, poisoned)).toEqual(cmd);
    }
  });

  it('decides turn 1 the same whatever the battle seed (battle RNG state)', () => {
    const firsts = [401, 402, 403].map((battleSeed) => {
      const rec = recording(tierAgent(tier, 'me', 31));
      const setup = { ...mirrorSetup(500, { size: 3 }), seed: battleSeed };
      simulateBattle(setup, [rec.agent, randomAgent('foe', DATA)], DATA, {
        createRng,
        features: { items: ITEM_DEFS },
      });
      return rec.turns[0]?.cmd;
    });
    expect(firsts[1]).toEqual(firsts[0]);
    expect(firsts[2]).toEqual(firsts[0]);
  });
});

describe('doubles', () => {
  it.each([2, 3, 4] as AiTier[])(
    'tier %i plays the same doubles battle whichever side is asked first',
    (tier) => {
      const go = (order: [0 | 1, 0 | 1]) =>
        simulateBattle(
          mirrorSetup(304, { size: 4, format: 'doubles' }),
          [tierAgent(tier, 'a', 7), tierAgent(3, 'b', 8)],
          DATA,
          { createRng, collectOrder: order, features: { items: ITEM_DEFS } },
        );
      expect(hashEvents(go([1, 0]).events)).toBe(hashEvents(go([0, 1]).events));
    },
    60_000,
  );
});
