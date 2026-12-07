/**
 * Endurance stages (REVIEW N2; DECISIONS.md): stamina and HP carry over between battles with
 * no recovery; only benched regeneration (+5 per turn) refills during a battle.
 */
import { describe, expect, it } from 'vitest';
import type { BattleKindrel, BattleResult } from '../../../src/contracts/battle';
import { agent, kindrel, ofKind, prefers, run, setup } from './helpers/fixtures';

const team = () => [
  kindrel('lead', { level: 60, moves: ['blast', 'surge', 'tap'] }),
  kindrel('second', { level: 60, moves: ['blast', 'surge', 'tap'] }),
  kindrel('third', { level: 60, moves: ['surge', 'tap'] }),
];
const foe = (n: number) => [kindrel(`foe${n}a`, { level: 45 }), kindrel(`foe${n}b`, { level: 45 })];

/** The next battle's roster: HP and stamina from the last result, nothing restored. */
function carry(roster: BattleKindrel[], result: BattleResult): BattleKindrel[] {
  return roster.map((k) => {
    const r = result.perKindrel.find((p) => p.uid === k.uid);
    return r ? { ...k, hp: r.finalHp, stamina: r.finalStamina, status: r.finalStatus } : k;
  });
}

describe('endurance fixture', () => {
  it('carries stamina and HP through three battles in a row', () => {
    let roster = team();
    const history: { start: Record<string, number>; end: Record<string, number> }[] = [];
    for (let n = 1; n <= 3; n++) {
      const s = setup(roster, foe(n), 100 + n, { carryStamina: true });
      const { result, events } = run(s, [prefers('me', 'blast', 'surge', 'tap'), prefers('foe', 'tap')]);
      expect(result.winner).toBe(0);
      const lead = ofKind(events, 'switchIn')[0] as { who: { uid: string }; stamina: number };
      history.push({
        start: { [lead.who.uid]: lead.stamina },
        end: Object.fromEntries(
          result.perKindrel.filter((p) => p.side === 0).map((p) => [p.uid, p.finalStamina]),
        ),
      });
      roster = carry(roster, result);
    }
    for (let n = 1; n < 3; n++) {
      const [uid, stamina] = Object.entries(history[n]?.start ?? {})[0] as [string, number];
      expect(stamina).toBe(history[n - 1]?.end[uid]);
      expect(stamina).toBeLessThan(100);
    }
  });

  it('without carry-over every battle starts at full stamina', () => {
    const tired = team().map((k) => ({ ...k, stamina: 20 }));
    const { events } = run(setup(tired, foe(1), 1, { carryStamina: false }), [
      prefers('me', 'tap'),
      prefers('foe', 'tap'),
    ]);
    expect(ofKind(events, 'switchIn')[0]?.stamina).toBe(100);
  });

  it('benched Kindrels regain 5 per turn', () => {
    const tired = team().map((k) => ({ ...k, stamina: 0 }));
    const s = setup(tired, [kindrel('wall', { stats: { hp: 100000, def: 5000 } })], 1, {
      carryStamina: true,
      turnLimit: 6,
    });
    const { events } = run(s, [
      agent('me', () => ({ kind: 'rest', slot: 0 })),
      agent('w', () => ({ kind: 'rest', slot: 0 })),
    ]);
    const third = ofKind(events, 'regen').filter((e) => e.uid === 'third');
    expect(third.map((e) => e.stamina)).toEqual([5, 10, 15, 20, 25, 30]);
  });
});
