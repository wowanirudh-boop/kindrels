/**
 * The skill audit's harness (track SKILL-AUDIT): pins what the report's numbers rest on. The
 * heavy runs are `node tools/skill-audit/run.mjs all` (results in planning/skill-audit/); this
 * checks, at a tiny scale, that the arms are what the report says they are, that par and the
 * level offsets hold, that a measurement is deterministic, and that the committed data covers
 * every section.
 */
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { BattleSetup } from '../../../src/contracts/battle';
import { aceLevel, eventMeasures, playerTeam } from '../../../tools/skill-audit/core';
import { SECTIONS, SKILL_VARIANTS, SLICES } from '../../../tools/skill-audit/main';
import { opponentsFor } from '../../../tools/skill-audit/opponents';
import { measureOpp, playerPool, runSeed } from '../../../tools/skill-audit/skill';

const firstHall = () => {
  const o = opponentsFor(0).find((x) => x.cat === 'hallLeader');
  if (!o) throw new Error('no hall leader at k 0');
  return o;
};

describe('skill audit harness (SKILL-AUDIT)', () => {
  it('the masher never switches, Calls, combos or uses an item; the smart tier is compared each turn', () => {
    const cells = measureOpp(
      firstHall(),
      [
        { arm: 'masher', delta: 0 },
        { arm: 't2', delta: 0 },
      ],
      1,
      'normal',
    );
    const [m, t2] = cells;
    expect(m?.games).toBe(1);
    expect(m?.stats).toMatchObject({
      switches: 0,
      calls: 0,
      combos: 0,
      items: 0,
      statusMoves: 0,
      compared: 0,
    });
    expect(t2?.stats.compared).toBeGreaterThan(0);
    expect(t2?.stats.compared).toBeGreaterThanOrEqual(t2?.stats.greedySame ?? 0);
  });

  it('is deterministic: the same opponent, variants and runs give the same cells', () => {
    const v = [{ arm: 'masher' as const, delta: 5 }];
    expect(measureOpp(firstHall(), v, 1, 'normal')).toEqual(measureOpp(firstHall(), v, 1, 'normal'));
  });

  it('builds the player at par with the foe ace, plus the offset', () => {
    const o = firstHall();
    const foe = o.build(runSeed(o, 0), 'normal').roster;
    for (const delta of [0, 5, 10]) {
      const p = playerTeam({
        pool: playerPool(0),
        size: 3,
        k: 0,
        relPos: o.relPos,
        storyPos: o.storyPos,
        foeAce: aceLevel(foe),
        delta,
        seed: 1,
        regionId: o.region,
        format: o.format,
      });
      expect(aceLevel(p.roster)).toBe(aceLevel(foe) + delta);
      for (const k of p.roster) expect(k.hp).toBe(k.stats.hp);
    }
  });

  it('reads one-hit knock-outs and the turn a battle was decided from the events', () => {
    const k = (uid: string, hp: number) => ({ uid, stats: { hp }, hp });
    const setup = {
      sides: [{ roster: [k('a', 100)] }, { roster: [k('b', 100), k('c', 100)] }],
    } as unknown as BattleSetup;
    const who = (side: 0 | 1, uid: string) => ({ side, slot: 0, uid });
    const ev = [
      { kind: 'damage', who: who(0, 'a'), target: who(1, 'b'), amount: 100, hp: 0 },
      { kind: 'faint', who: who(1, 'b') },
      { kind: 'turnEnd', turn: 1 },
      { kind: 'damage', who: who(0, 'a'), target: who(1, 'c'), amount: 50, hp: 50 },
      { kind: 'turnEnd', turn: 2 },
      { kind: 'damage', who: who(0, 'a'), target: who(1, 'c'), amount: 50, hp: 0 },
      { kind: 'faint', who: who(1, 'c') },
      { kind: 'turnEnd', turn: 3 },
    ];
    expect(eventMeasures(ev, setup, 0)).toEqual({ kos: 2, oneHitKos: 1, decidedAt: 0 });
  });

  it('measures every category in every region it exists in', () => {
    const cats = new Set([0, 1, 2, 3, 4, 5, 6, 7].flatMap((k) => opponentsFor(k).map((o) => o.cat)));
    expect([...cats].sort()).toEqual(
      [
        'bracket',
        'champion',
        'council',
        'factionLeader',
        'hallLeader',
        'hallTrainer',
        'rival',
        'route',
        'wild',
      ].sort(),
    );
    expect(SKILL_VARIANTS.map((v) => `${v.arm}+${v.delta}`)).toContain('masher+10');
  });

  it('the committed results cover every section slice at full scale', () => {
    for (const s of SECTIONS)
      for (const x of SLICES[s]) {
        const f = `planning/skill-audit/data/${x === 'all' ? s : `${s}-${x}`}.json`;
        expect(existsSync(f), f).toBe(true);
        expect(JSON.parse(readFileSync(f, 'utf8')).scale, f).toBe('full');
      }
  });
});
