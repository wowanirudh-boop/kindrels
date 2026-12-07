/** Major and volatile statuses (combat draft §3.6; REVIEW C22): one test per status and immunity. */
import { describe, expect, it } from 'vitest';
import type { BattleKindrel } from '../../../src/contracts/battle';
import type { MajorStatusId } from '../../../src/contracts/statuses';
import { legalActionsFromView } from '../../../src/engine/battle/core';
import {
  always,
  FX_DATA,
  fk,
  fxId,
  fxRun,
  fxSetup,
  idle,
  scripted,
  slotAgent,
  wall,
} from './helpers/effects';
import { ofKind } from './helpers/fixtures';

const uid = (e: Record<string, unknown>) => (e.who as { uid: string }).uid;

/** Inflicts `status` on `target` on turn 1, then both rest for `turns` turns. */
function afflict(status: MajorStatusId, target: BattleKindrel, turns = 3, seed = 1) {
  const move = {
    burn: 'burnIt',
    frostbite: 'frostIt',
    poison: 'poisonIt',
    venom: 'venomIt',
    paralysis: 'paralyseIt',
    sleep: 'sleepIt',
  }[status] as 'burnIt';
  const s = fxSetup([fk('user', { moves: [move] })], [target], { seed, rules: { turnLimit: turns } });
  return fxRun(s, [scripted('a', [[move]]), idle('b')]);
}

describe('major statuses', () => {
  const cases: [MajorStatusId, number | null, string[]][] = [
    ['burn', 16, ['fire']],
    ['frostbite', 16, ['ice']],
    ['poison', 8, ['poison', 'metal']],
    ['paralysis', null, ['electric']],
  ];
  for (const [status, div, immune] of cases) {
    it(`${status}: applies${div ? `, 1/${div} of max HP at end of turn` : ''}`, () => {
      const { events, result } = afflict(status, wall('t'));
      expect(ofKind(events, 'status')).toMatchObject([{ status }]);
      const ticks = ofKind(events, 'statusDamage').map((e) => e.amount);
      expect(ticks).toEqual(div ? [1, 2, 3].map(() => 100000 / div) : []);
      expect(result.perKindrel.find((p) => p.uid === 't')?.finalStatus).toBe(status);
    });
    for (const type of immune)
      it(`${status}: ${type} types are immune`, () => {
        const { events } = afflict(status, wall('t', { types: [type as 'fire'] }));
        expect(ofKind(events, 'status')).toEqual([]);
        expect(ofKind(events, 'statusFail')).toMatchObject([{ status, reason: 'immune' }]);
      });
  }

  it('burn halves physical damage, frostbite halves special damage', () => {
    const hit = (status: MajorStatusId | null, move: 'tap' | 'spark') => {
      const s = fxSetup([fk('a', { status, moves: [move] })], [wall('t')], { rules: { turnLimit: 1 } });
      return ofKind(fxRun(s, [always('a', move), idle()]).events, 'damage')[0]?.amount as number;
    };
    expect(Math.abs(hit('burn', 'tap') - hit(null, 'tap') / 2)).toBeLessThanOrEqual(1);
    expect(hit('burn', 'spark')).toBe(hit(null, 'spark'));
    expect(Math.abs(hit('frostbite', 'spark') - hit(null, 'spark') / 2)).toBeLessThanOrEqual(1);
    expect(hit('frostbite', 'tap')).toBe(hit(null, 'tap'));
  });

  it('venom: n/16 on the n-th end of turn, reset by switching out', () => {
    const s = fxSetup([fk('user', { moves: ['venomIt'] })], [wall('t'), wall('t2')], {
      rules: { turnLimit: 6 },
    });
    const { events } = fxRun(s, [
      scripted('a', [['venomIt']]),
      scripted('b', [['rest', 'rest', 'rest', 1, 0]]),
    ]);
    const t = ofKind(events, 'statusDamage')
      .filter((e) => uid(e) === 't')
      .map((e) => e.amount);
    // Turns 1–3 on the field (1/16, 2/16, 3/16); out on turn 4; back on turn 5: 1/16, 2/16.
    expect(t).toEqual([6250, 12500, 18750, 6250, 12500]);
  });

  it('venom: Poison and Metal types are immune', () => {
    for (const type of ['poison', 'metal'] as const)
      expect(ofKind(afflict('venom', wall('t', { types: [type] })).events, 'statusFail')).toMatchObject([
        { reason: 'immune' },
      ]);
  });

  it('paralysis: about one action in four is lost', () => {
    let lost = 0;
    let tries = 0;
    for (let seed = 1; seed <= 400; seed++) {
      const s = fxSetup([fk('p', { status: 'paralysis', moves: ['tap'] })], [wall('t')], {
        seed,
        rules: { turnLimit: 1 },
      });
      const { events } = fxRun(s, [always('a', 'tap'), idle()]);
      tries++;
      if (ofKind(events, 'paralysisStop').length) lost++;
    }
    expect(Math.abs(lost / tries - 0.25)).toBeLessThan(0.07);
  });

  it('sleep: cannot act for 1–3 turns, then wakes; no type is immune', () => {
    const lengths = new Set<number>();
    for (let seed = 1; seed <= 60; seed++) {
      const s = fxSetup(
        [fk('user', { moves: ['sleepIt'], stats: { spe: 500 } })],
        [wall('t', { types: ['ghost'] })],
        {
          seed,
          rules: { turnLimit: 6 },
        },
      );
      const { events } = fxRun(s, [scripted('a', [['sleepIt']]), always('b', 'tap')]);
      const asleep = ofKind(events, 'asleep').length;
      lengths.add(asleep);
      expect(ofKind(events, 'wake')).toHaveLength(1);
      // Every turn after waking, it acts.
      expect(ofKind(events, 'move').filter((e) => uid(e) === 't')).toHaveLength(6 - asleep);
    }
    expect([...lengths].sort()).toEqual([1, 2, 3].map((n) => n + 1));
  });

  it('sleep: the other side can keep only one of a side’s Kindrels asleep', () => {
    const s = fxSetup([fk('user', { moves: ['sleepIt'], stats: { spe: 500 } })], [wall('t1'), wall('t2')], {
      rules: { turnLimit: 2 },
    });
    const { events } = fxRun(s, [scripted('a', [['sleepIt', 'sleepIt']]), scripted('b', [['rest', 1]])]);
    expect(ofKind(events, 'status')).toMatchObject([{ status: 'sleep' }]);
    expect(ofKind(events, 'statusFail')).toMatchObject([{ status: 'sleep', reason: 'sleepLimit' }]);
  });

  it('a Kindrel with a major status cannot get another', () => {
    const { events } = afflict('burn', wall('t', { status: 'poison' }));
    expect(ofKind(events, 'statusFail')).toMatchObject([{ reason: 'already' }]);
  });

  it('a statusImmunity talent blocks its status', () => {
    const t = wall('t', { talents: [[{ kind: 'statusImmunity', status: 'burn' }]] });
    expect(ofKind(afflict('burn', t).events, 'statusFail')).toMatchObject([{ reason: 'talent' }]);
  });
});

describe('volatile statuses', () => {
  it('confused: 2–4 turns, about a third of attempts hit itself for 40 power', () => {
    let hits = 0;
    let tries = 0;
    const spans = new Set<number>();
    for (let seed = 1; seed <= 200; seed++) {
      const s = fxSetup([fk('user', { moves: ['daze'], stats: { spe: 500 } })], [wall('t')], {
        seed,
        rules: { turnLimit: 6 },
      });
      const { events } = fxRun(s, [scripted('a', [['daze']]), always('b', 'tap')]);
      const self = ofKind(events, 'confusedHit');
      const end = events.findIndex((e) => e.kind === 'volatileEnd');
      const turnsConfused = events.slice(0, end).filter((e) => e.kind === 'turnStart').length;
      spans.add(turnsConfused - 1);
      tries += turnsConfused;
      hits += self.length;
      for (const h of self) expect(h.amount).toBeGreaterThan(0);
    }
    expect([...spans].sort()).toEqual([2, 3, 4]);
    expect(Math.abs(hits / tries - 1 / 3)).toBeLessThan(0.07);
  });

  it('flinch: works only when the user acts before the target', () => {
    const run = (userSpe: number) => {
      const s = fxSetup(
        [fk('user', { moves: ['jab'], stats: { spe: userSpe } })],
        [wall('t', { stats: { spe: 100, hp: 100000, def: 5000, spd: 5000 } })],
        {
          rules: { turnLimit: 1 },
        },
      );
      return fxRun(s, [always('a', 'jab'), always('b', 'tap')]).events;
    };
    expect(ofKind(run(500), 'flinched')).toHaveLength(1);
    const slow = run(10);
    expect(ofKind(slow, 'flinched')).toHaveLength(0);
    expect(ofKind(slow, 'volatileFail')).toMatchObject([{ status: 'flinch' }]);
  });

  it('bound: 1/8 of max HP per turn, no switching, ends when the binder leaves', () => {
    const s = fxSetup(
      [fk('user', { moves: ['cinch'], stats: { spe: 500 } }), fk('user2')],
      [wall('t'), wall('t2')],
      { rules: { turnLimit: 3 } },
    );
    const seen: boolean[] = [];
    const b = slotAgent('b', (view, slot) => {
      seen.push(legalActionsFromView(view, { slot }).some((x) => x.kind === 'switch'));
      return { kind: 'rest', slot };
    });
    const { events } = fxRun(s, [scripted('a', [['cinch', 1]]), b]);
    expect(ofKind(events, 'statusDamage')).toMatchObject([{ status: 'bound', amount: 12500 }]);
    expect(seen).toEqual([true, false, true]);
    expect(ofKind(events, 'volatileEnd')).toMatchObject([{ status: 'bound' }]);
  });

  it('provoked: no status moves for 3 turns', () => {
    const s = fxSetup(
      [fk('user', { moves: ['goad'], stats: { spe: 500 } })],
      [wall('t', { moves: ['tap', 'limber'] })],
      {
        rules: { turnLimit: 5 },
      },
    );
    const canSharpen: boolean[] = [];
    const b = slotAgent('b', (view, slot) => {
      const legal = legalActionsFromView(view, { slot, data: FX_DATA });
      canSharpen.push(legal.some((x) => x.kind === 'move' && x.moveId === fxId('limber')));
      return { kind: 'rest', slot };
    });
    fxRun(s, [scripted('a', [['goad']]), b]);
    expect(canSharpen).toEqual([true, false, false, false, true]);
  });

  it('provoked: a status move in the command is rejected', () => {
    const s = fxSetup(
      [fk('user', { moves: ['goad'], stats: { spe: 500 } })],
      [wall('t', { moves: ['tap', 'limber'] })],
      {
        rules: { turnLimit: 3 },
      },
    );
    expect(() => fxRun(s, [scripted('a', [['goad']]), always('b', 'limber')])).toThrow(/illegal action/);
  });

  it('guarding: blocks moves aimed at the holder this turn only', () => {
    const s = fxSetup([fk('user', { moves: ['tap'] })], [wall('t', { moves: ['bulwark'] })], {
      rules: { turnLimit: 2 },
    });
    const { events } = fxRun(s, [always('a', 'tap'), scripted('b', [['bulwark']])]);
    expect(ofKind(events, 'blocked')).toMatchObject([{ cause: 'guarding' }]);
    expect(ofKind(events, 'damage')).toHaveLength(1);
  });

  it('volatiles clear when the holder switches out', () => {
    const s = fxSetup([fk('user', { moves: ['daze'], stats: { spe: 500 } })], [wall('t'), wall('t2')], {
      rules: { turnLimit: 3 },
    });
    const vols: string[][] = [];
    const b = slotAgent('b', (view, slot, req) => {
      vols.push([
        ...(view.own.bench.find((k) => k.uid === 't')?.volatiles ?? view.own.active[0]?.volatiles ?? []),
      ]);
      return req.turn === 2 ? { kind: 'switch', slot, rosterIndex: 1 } : { kind: 'rest', slot };
    });
    fxRun(s, [scripted('a', [['daze']]), b]);
    expect(vols).toEqual([[], ['confused'], []]);
  });
});
