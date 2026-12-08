import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../content/index';
import type { BattleData, BattleEvent, BattleFormat, TurnCommand } from '../../contracts/battle';
import { legalActionsFromView, replacementOptions, simulateBattle } from '../../engine/battle/core';
import { greedyAgent } from '../../engine/battle/view';
import { createRng } from '../../engine/rng';
import { BattleDriver } from './driver';
import { FIXTURE_FEATURES, fixtureBattle } from './fixtures';

const DATA: BattleData = {
  moves: CONTENT.moves,
  combos: CONTENT.combos,
  calls: CONTENT.calls,
  typeChart: CONTENT.typeChart,
};

function play(format: BattleFormat, kind: 'trainer' | 'wild', seed: number, offerPick?: 'first') {
  const { setup } = fixtureBattle({ format, kind, seed }, DATA);
  const driver = new BattleDriver(setup, DATA, {
    createRng,
    features: FIXTURE_FEATURES,
    foe: () => greedyAgent('npc', DATA),
  });
  const shown: BattleEvent[] = [];
  let step = driver.start();
  let replacePrompts = 0;
  let offerPrompts = 0;
  for (let guard = 0; guard < 400; guard++) {
    shown.push(...step.events);
    const p = step.prompt;
    if (p.kind === 'end') return { driver, shown, result: p.result, replacePrompts, offerPrompts, setup };
    if (p.kind === 'offer') {
      offerPrompts++;
      step = driver.answerOffer(offerPick ? (replacementOptions(p.view)[0] as number) : null);
      continue;
    }
    if (p.kind === 'replace') {
      replacePrompts++;
      // The fainted Kindrel's faint is shown before the player chooses.
      expect(shown.some((e) => e.kind === 'faint' && (e.who as { side: number }).side === 0)).toBe(true);
      step = driver.answerReplace(replacementOptions(p.view).slice(-p.req.slots.length));
      continue;
    }
    const cmd: TurnCommand = {
      actions: p.req.slots.map((slot) => {
        const list = legalActionsFromView(p.view, { slot, data: DATA }).filter((a) => a.kind !== 'switch');
        return list[0] ?? { kind: 'rest', slot };
      }),
    };
    step = driver.answerTurn(cmd);
  }
  throw new Error('battle did not end');
}

describe('BattleDriver', () => {
  it.each([
    ['singles', 'trainer', 1],
    ['doubles', 'trainer', 2],
    ['singles', 'wild', 3],
    ['doubles', 'wild', 4],
  ] as const)('%s %s: plays to the end and shows every event once, in order', (format, kind, seed) => {
    const { driver, shown, result, setup } = play(format, kind, seed);
    expect(result.turns).toBeGreaterThan(0);
    // Replaying the recorded answers gives exactly the events that were shown.
    const answers = [...driver.log()];
    let i = 0;
    const replay = simulateBattle(
      setup,
      [
        {
          id: 'player',
          chooseTurn: () => (answers[i++] as { cmd: TurnCommand }).cmd,
          chooseReplacements: () => (answers[i++] as { picks: number[] }).picks,
          chooseSwitchOffer: () => (answers[i++] as { pick: number | null }).pick,
        },
        greedyAgent('npc', DATA),
      ],
      DATA,
      { createRng, features: FIXTURE_FEATURES },
    );
    expect(shown).toEqual(replay.events);
    expect(shown.at(-1)?.kind).toBe('battleEnd');
  });

  it('offers a switch when the foe trainer sends in its next Kindrel; switching is free (v0.64)', () => {
    const runs = [5, 6, 7, 8].map((seed) => play('singles', 'trainer', seed, 'first'));
    const r = runs.find((x) => x.offerPrompts > 0);
    expect(r).toBeDefined();
    const ev = (r as NonNullable<typeof r>).shown;
    const at = ev.findIndex((e) => e.kind === 'switchIn' && (e as { reason?: string }).reason === 'offer');
    expect(at).toBeGreaterThan(0);
    // The offer's switch is followed by the foe's send-in and the next turn: no foe action between.
    expect(ev[at - 1]?.kind).toBe('switchOut');
    expect(ev.slice(at + 1, at + 3).map((e) => e.kind)).toEqual(['switchIn', 'turnStart']);
    // No offers in wild battles or doubles.
    expect(play('singles', 'wild', 3).offerPrompts).toBe(0);
    expect(play('doubles', 'trainer', 2).offerPrompts).toBe(0);
  });

  it('asks for replacements in a long trainer battle', () => {
    const runs = [5, 6, 7, 8].map((seed) => play('singles', 'trainer', seed));
    expect(runs.some((r) => r.replacePrompts > 0)).toBe(true);
  });

  it('keeps the prompt when an answer is illegal', () => {
    const { setup } = fixtureBattle({ format: 'singles', kind: 'trainer', seed: 9 }, DATA);
    const driver = new BattleDriver(setup, DATA, {
      createRng,
      features: FIXTURE_FEATURES,
      foe: () => greedyAgent('npc', DATA),
    });
    const first = driver.start();
    expect(first.prompt.kind).toBe('turn');
    expect(() => driver.answerTurn({ actions: [{ kind: 'switch', slot: 0, rosterIndex: 0 }] })).toThrow();
    expect(driver.step()).toBe(first);
    expect(driver.log()).toHaveLength(0);
  });
});
