/**
 * Fairness (TC3 acceptance): an agent's output is unchanged when the hidden foe command or
 * the battle RNG state changes. Agents see only their `SideView`, draw only from their own
 * stream, and never mutate what they are given.
 */
import { describe, expect, it } from 'vitest';
import type {
  BattleAgent,
  BattleEvent,
  SideView,
  TurnCommand,
  TurnRequest,
} from '../../../src/contracts/battle';
import { callId, moveId } from '../../../src/contracts/ids';
import type { Rng } from '../../../src/contracts/rng';
import type { AiTier } from '../../../src/contracts/trainer';
import { AgentMemory, PROFILES } from '../../../src/engine/ai';
import { type Ctx, callVariants, ownOptions } from '../../../src/engine/ai/search';
import { hashEvents, simulateBattle } from '../../../src/engine/battle/core';
import { DEFAULT_EFFECTS } from '../../../src/engine/battle/effects/kinds';
import { makeForecast, randomAgent } from '../../../src/engine/battle/view';
import { createRng } from '../../../src/engine/rng';
import { beliefs, DATA, ITEM_DEFS, ITEMS, kindrelOf, mirrorSetup, spot, tierAgent } from './fixtures';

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

it('gives an observer public battle events without revealing the replay seed or exact foe gauges', () => {
  const seen: BattleEvent[] = [];
  const replay: BattleEvent[] = [];
  const seed = 6931;
  const inner = tierAgent(4, 'p', 1);
  const game = simulateBattle(
    mirrorSetup(seed, { size: 2 }),
    [{ ...inner, observe: (events) => seen.push(...events) }, deviating(null)],
    DATA,
    { createRng, features: { items: ITEM_DEFS }, onReplayEvents: (events) => replay.push(...events) },
  );
  expect(seen).toContainEqual({ kind: 'battleStart', format: 'singles', battleKind: 'trainer' });
  expect(seen.some((e) => e.kind === 'move')).toBe(true);
  for (const event of seen) {
    for (const field of ['seed', 'hp', 'stamina', 'rosterIndex']) expect(event).not.toHaveProperty(field);
  }
  expect(replay).toEqual(game.events);
  expect(replay[0]).toMatchObject({ kind: 'battleStart', seed });
  expect(replay.find((e) => e.kind === 'switchIn')).toHaveProperty('hp');
  expect(replay.find((e) => e.kind === 'damage')).toHaveProperty('hp');
});

it('uses live item allowance, charged actions and current Call costs', () => {
  const injured = kindrelOf('user', ['normal'], ['shoulder-bump']);
  injured.hp = Math.floor(injured.hp / 2);
  const { view } = spot(
    tierAgent(1, 'user', 1),
    [injured],
    [kindrelOf('foe', ['normal'], ['shoulder-bump'])],
  );
  const rally = callId('rally');
  const ctx: Ctx = {
    view: {
      ...view,
      own: {
        ...view.own,
        itemsLeft: {},
        itemUsesLeft: 0,
        cp: 2,
        callIds: [rally],
        callCosts: [{ callId: rally, cp: 3 }],
      },
    },
    data: DATA,
    beliefs: beliefs(),
    forecast: makeForecast(DATA, beliefs().priors),
    profile: PROFILES.adaptive,
    memory: new AgentMemory(ITEMS),
    registry: DEFAULT_EFFECTS,
    me: 0,
    foe: 1,
  };
  const rules = { switches: true, combos: true, items: true, withdraw: true, statusMoves: true };
  expect(ownOptions(ctx, 0, rules).every(({ action }) => action.kind !== 'item')).toBe(true);
  const command: TurnCommand = { actions: [{ kind: 'rest', slot: 0 }] };
  expect(callVariants(ctx, command)).toEqual([]);
  const own = ctx.view.own.active[0];
  if (!own) throw new Error('missing active Kindrel');
  const charging = { kind: 'move', slot: 0, moveId: moveId('shoulder-bump') } as const;
  const chargingView = { ...ctx.view, own: { ...ctx.view.own, active: [{ ...own, charging }] } };
  expect(ownOptions({ ...ctx, view: chargingView }, 0, rules)).toEqual([{ slot: 0, action: charging }]);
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
