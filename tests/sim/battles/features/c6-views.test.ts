/** C6 acceptance (track T13): views hide what they must, determinize gives legal states, runMany. */
import { describe, expect, it } from 'vitest';
import type { BattleAgent, BattleEvent, SideView } from '../../../../src/contracts/battle';
import { simulateBattle } from '../../../../src/engine/battle/core';
import { runMany } from '../../../../src/engine/battle/sim';
import { determinize, greedyAgent, randomAgent, stateProblems } from '../../../../src/engine/battle/view';
import { createRng } from '../../../../src/engine/rng';
import { CONTENT_DATA, randomBattle } from './content';

const STATES = 1000;
const FORBIDDEN_KEYS = ['sleepTurns', 'sleepByFoe', 'statusTurn', 'actions', 'call', 'command', 'commands'];

function keysOf(v: unknown, out = new Set<string>()): Set<string> {
  if (v && typeof v === 'object') {
    for (const [k, x] of Object.entries(v)) {
      out.add(k);
      keysOf(x, out);
    }
  }
  return out;
}

interface Seen {
  view: SideView;
  /** Moves the foe has shown, by uid, when this view was built. */
  shown: Map<string, Set<string>>;
  analysed: Set<string>;
  foeMoves: Map<string, string[]>;
}

/** Wraps an agent to record every view with what the foe had revealed by then. */
function spy(inner: BattleAgent, side: 0 | 1, out: Seen[], foeMoves: Map<string, string[]>): BattleAgent {
  const shown = new Map<string, Set<string>>();
  const analysed = new Set<string>();
  const copy = () => ({
    shown: new Map([...shown].map(([k, v]) => [k, new Set(v)])),
    analysed: new Set(analysed),
  });
  return {
    id: inner.id,
    chooseTurn(view, req, rng) {
      out.push({ view: structuredClone(view), ...copy(), foeMoves });
      return inner.chooseTurn(view, req, rng);
    },
    chooseReplacements: (view, req, rng) => inner.chooseReplacements(view, req, rng),
    observe(events: readonly BattleEvent[]) {
      for (const e of events) {
        const who = e.who as { side: number; uid: string } | undefined;
        if (!who || who.side === side) continue;
        if (e.kind === 'move') {
          const set = shown.get(who.uid) ?? new Set();
          set.add(e.moveId as string);
          shown.set(who.uid, set);
        }
        if (e.kind === 'reveal' && e.moves) analysed.add(who.uid);
      }
      inner.observe?.(events);
    },
  };
}

function collect(): Seen[] {
  const seen: Seen[] = [];
  for (let i = 0; seen.length < STATES; i++) {
    // Every other battle carries classes, held items and combos (track T13b).
    const setup = randomBattle(5000 + i, 6, 50, { kit: i % 2 === 1 });
    const movesOf = setup.sides.map(
      (s) => new Map(s.roster.map((k) => [k.uid as string, k.moves.map((m) => m.moveId as string)])),
    );
    simulateBattle(
      setup,
      [
        spy(randomAgent('a', CONTENT_DATA, { callPct: 60 }), 0, seen, movesOf[1] as Map<string, string[]>),
        spy(randomAgent('b', CONTENT_DATA, { callPct: 60 }), 1, seen, movesOf[0] as Map<string, string[]>),
      ],
      CONTENT_DATA,
      { createRng },
    );
  }
  return seen.slice(0, STATES);
}

describe('C6: views', () => {
  const seen = collect();

  it(`never hold unrevealed foe moves, sleep counters or commands (${STATES} states)`, () => {
    let revealedSomething = 0;
    for (const { view, shown, analysed, foeMoves } of seen) {
      for (const f of [...view.foe.active, ...view.foe.revealedBench]) {
        if (!f) continue;
        const allowed = analysed.has(f.uid) ? new Set(foeMoves.get(f.uid)) : (shown.get(f.uid) ?? new Set());
        for (const m of f.revealedMoves) expect(allowed.has(m), `${f.uid} ${m}`).toBe(true);
        if (f.revealedMoves.length > 0) revealedSomething++;
        expect(Object.keys(f)).not.toContain('kindrel');
      }
      const foeKeys = keysOf(view.foe);
      for (const key of FORBIDDEN_KEYS) expect(foeKeys.has(key), key).toBe(false);
      const ownKeys = keysOf(view.own);
      for (const key of ['sleepTurns', 'sleepByFoe', 'actions', 'command'])
        expect(ownKeys.has(key), key).toBe(false);
    }
    expect(revealedSomething).toBeGreaterThan(STATES / 4);
  });

  it('determinize builds legal states that keep every visible fact', () => {
    const rng = createRng(99).fork('ai:0');
    seen.forEach(({ view }, i) => {
      const { state, setup } = determinize(view, rng, CONTENT_DATA);
      expect(stateProblems(state, CONTENT_DATA)).toEqual([]);
      const foe = view.side === 0 ? 1 : 0;
      for (const f of view.foe.active) {
        if (!f) continue;
        const ks = state.sides[foe].roster.find((r) => r.k.uid === f.uid);
        expect(ks).toBeDefined();
        const moves = ks?.k.moves.map((m) => m.moveId) ?? [];
        for (const m of f.revealedMoves) expect(moves).toContain(m);
        expect(ks?.k.status ?? null).toBe(f.status);
      }
      const own = view.own.active[0];
      if (own) expect(state.sides[view.side].roster[own.rosterIndex]?.k).toEqual(own.kindrel);
      // Every 25th determinized setup also plays out as a battle.
      if (i % 25 === 0) {
        const r = simulateBattle(
          setup,
          [randomAgent('x', CONTENT_DATA), randomAgent('y', CONTENT_DATA)],
          CONTENT_DATA,
          {
            createRng,
          },
        ).result;
        expect(r.turns).toBeGreaterThan(0);
      }
    });
  });
});

describe('runMany', () => {
  const batch = () =>
    runMany({
      count: 40,
      setup: (i) => randomBattle(700 + i),
      agents: (i) =>
        i % 2
          ? [greedyAgent('a', CONTENT_DATA), randomAgent('b', CONTENT_DATA)]
          : [randomAgent('a', CONTENT_DATA), greedyAgent('b', CONTENT_DATA)],
      data: CONTENT_DATA,
      createRng,
      keepResults: true,
    });

  it('is reproducible', () => {
    const a = batch();
    expect(a.errors).toEqual([]);
    expect(a.battles).toBe(40);
    expect(batch()).toEqual(a);
  });

  it('records a battle that throws and carries on', () => {
    const bad: BattleAgent = {
      id: 'bad',
      chooseTurn: () => {
        throw new Error('boom');
      },
      chooseReplacements: () => [],
    };
    const s = runMany({
      count: 3,
      setup: (i) => randomBattle(i),
      agents: (i) => [i === 1 ? bad : greedyAgent('a', CONTENT_DATA), greedyAgent('b', CONTENT_DATA)],
      data: CONTENT_DATA,
      createRng,
    });
    expect(s.battles).toBe(2);
    expect(s.errors).toEqual([{ index: 1, message: 'boom' }]);
  });
});
