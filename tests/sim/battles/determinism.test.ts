/** Determinism and sealed commands (combat draft §3.1, §3.10; REVIEW C24). */
import { describe, expect, it } from 'vitest';
import type { BattleAgent, SideView, TurnCommand } from '../../../src/contracts/battle';
import { hashEvents, replacementOptions } from '../../../src/engine/battle/core';
import { kindrel, randomAgent, run, setup } from './helpers/fixtures';

const team = (p: string) => [
  kindrel(`${p}1`, { level: 30, types: ['fire'], moves: ['tap', 'surge', 'blast', 'shell'] }),
  kindrel(`${p}2`, { level: 32, types: ['water'], moves: ['quick', 'spark', 'mend'] }),
  kindrel(`${p}3`, { level: 28, types: ['ghost'], moves: ['strike', 'wild', 'spark'] }),
];
const battle = (seed: number) => setup(team('a'), team('b'), seed);
const agents = (): [BattleAgent, BattleAgent] => [randomAgent('a'), randomAgent('b')];

/** Plays back a command log; replacements take the first able bench member. */
function replayer(id: string, side: 0 | 1, log: readonly [TurnCommand, TurnCommand][]): BattleAgent {
  let i = 0;
  return {
    id,
    chooseTurn: () => (log[i++] as [TurnCommand, TurnCommand])[side],
    chooseReplacements: (view) => [replacementOptions(view)[0] as number],
  };
}

describe('determinism', () => {
  it('same seed and agents give the same event-log hash', () => {
    const a = run(battle(42), agents());
    const b = run(battle(42), agents());
    expect(hashEvents(a.events)).toBe(hashEvents(b.events));
    expect(a.result).toEqual(b.result);
    expect(a.result.turns).toBeGreaterThan(3);
  });

  it('a different seed gives a different log', () => {
    expect(hashEvents(run(battle(42), agents()).events)).not.toBe(
      hashEvents(run(battle(43), agents()).events),
    );
  });

  it('pins the golden hash of one battle', () => {
    const { events, result } = run(battle(7), agents());
    // Track T13b added only the CP change events: without them the log is T13's.
    expect(hashEvents(events.filter((e) => e.kind !== 'cp'))).toBe('5f278c1e');
    expect({ hash: hashEvents(events), turns: result.turns, winner: result.winner }).toMatchInlineSnapshot(`
      {
        "hash": "a9be72f5",
        "turns": 54,
        "winner": 0,
      }
    `);
  });

  it('replaying the command log reproduces the event log', () => {
    // Random agents replace with a random pick; use first-able replacements in both runs.
    const first = (id: string): BattleAgent => ({
      ...randomAgent(id),
      chooseReplacements: (v) => [replacementOptions(v)[0] as number],
    });
    const original = run(battle(99), [first('a'), first('b')]);
    const log = original.result.commandLog;
    const replay = run(battle(99), [replayer('a', 0, log), replayer('b', 1, log)]);
    expect(hashEvents(replay.events)).toBe(hashEvents(original.events));
  });

  it('the command and replacement logs together replay a battle with random replacements', () => {
    const original = run(battle(99), agents());
    const { commandLog, replacementLog } = original.result;
    expect(replacementLog.length).toBeGreaterThan(0);
    const player = (id: string, side: 0 | 1): BattleAgent => {
      const mine = replacementLog.filter((e) => e.side === side);
      let t = 0;
      let r = 0;
      return {
        id,
        chooseTurn: () => (commandLog[t++] as [TurnCommand, TurnCommand])[side],
        chooseReplacements: () => [(mine[r++] as { rosterIndex: number }).rosterIndex],
      };
    };
    const replay = run(battle(99), [player('a', 0), player('b', 1)]);
    expect(hashEvents(replay.events)).toBe(hashEvents(original.events));
    expect(replay.result.replacementLog).toEqual(replacementLog);
  });

  it('the order commands are collected in does not change the outcome or the views', () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const seen: [SideView[], SideView[]] = [[], []];
      const spy = (side: 0 | 1, inner: BattleAgent): BattleAgent => ({
        ...inner,
        chooseTurn: (view, req, rng) => {
          seen[side].push(structuredClone(view));
          return inner.chooseTurn(view, req, rng);
        },
      });
      const forward = run(battle(seed), [spy(0, randomAgent('a')), spy(1, randomAgent('b'))], [0, 1]);
      const viewsForward = seen.map((v) => [...v]);
      seen[0].length = 0;
      seen[1].length = 0;
      const reverse = run(battle(seed), [spy(0, randomAgent('a')), spy(1, randomAgent('b'))], [1, 0]);
      expect(hashEvents(reverse.events)).toBe(hashEvents(forward.events));
      expect(seen).toEqual(viewsForward);
    }
  });

  it('views never contain the other side’s command', () => {
    let leaked = false;
    const watcher: BattleAgent = {
      ...randomAgent('b'),
      chooseTurn: (view, req, rng) => {
        // The foe's revealed moves come only from earlier turns.
        if (JSON.stringify(view).includes('"actions"')) leaked = true;
        return randomAgent('b').chooseTurn(view, req, rng);
      },
    };
    run(battle(11), [randomAgent('a'), watcher]);
    expect(leaked).toBe(false);
  });
});
