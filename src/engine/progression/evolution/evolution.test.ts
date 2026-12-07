import { describe, expect, it } from 'vitest';
import type { Kindrel } from '../../../contracts/kindrel';
import { createKindrel, formOf, maxHpOf } from '../kindrel/create';
import { F, lifecycleDb, M, SUN_SHARD, T, testCapture, uid } from '../kindrel/lifecycle.fixture';
import { grantExplorationEp } from '../pipeline/applyBattle';
import { type EvoContext, EvolutionError, eligibleEdges, evolve } from './evolution';

const db = lifecycleDb();
const place = { regionId: 'terrace' as const, gameDay: 40 };
const noWhere: EvoContext = { inventory: {} };

function seed(level = 12, patch: Partial<Kindrel> = {}): Kindrel {
  return {
    ...createKindrel({ uid: uid(1), formId: F.seed, level, capture: testCapture(F.seed, level) }, db),
    ...patch,
  };
}

describe('evolution eligibility (§12)', () => {
  it('offers no edge without EP', () => {
    expect(eligibleEdges(seed(12, { ep: 0 }), db, noWhere)).toEqual([]);
    expect(eligibleEdges(seed(12, { ep: 99.9 }), db, noWhere)).toEqual([]);
    expect(eligibleEdges(seed(12, { ep: 100 }), db, noWhere).map((e) => e.to)).toEqual([F.sprig]);
  });

  it('needs every condition as well as EP', () => {
    const k = evolve(seed(12, { ep: 1000 }), F.sprig, db, noWhere, place).kindrel;
    expect(eligibleEdges(k, db, noWhere)).toEqual([]);
    expect(eligibleEdges(k, db, { inventory: { [SUN_SHARD]: 1 } }).map((e) => e.to)).toEqual([F.bloomSun]);
    expect(eligibleEdges(k, db, { inventory: {}, weather: 'fog' }).map((e) => e.to)).toEqual([F.bloomFog]);
    expect(() => evolve(k, F.bloomSun, db, noWhere, place)).toThrow(EvolutionError);
  });

  it('keeps accruing EP while the player postpones (v0.24)', () => {
    let party = [seed(12, { ep: 100 })];
    expect(eligibleEdges(party[0] as Kindrel, db, noWhere)).toHaveLength(1);
    party = grantExplorationEp(party, 12);
    party = grantExplorationEp(party, 8);
    expect(party[0]?.ep).toBe(120);
    expect(party[0]?.formId).toBe(F.seed);
  });
});

describe('evolve (§3.5 transaction)', () => {
  it('spends the threshold and keeps the surplus: 120 against 100 leaves 20 (v0.23)', () => {
    const r = evolve(seed(12, { ep: 120 }), F.sprig, db, noWhere, place);
    expect(r.kindrel.formId).toBe(F.sprig);
    expect(r.kindrel.ep).toBe(20);
  });

  it('keeps expertise, the HP ratio and the library; flags and unequips moves the new anatomy cannot use', () => {
    const before = seed(12, { ep: 100, expertise: { fire: 40 } });
    const max = maxHpOf(formOf(db, F.seed), 12);
    before.hp = Math.round(max / 2);
    expect(before.loadout.moves).toContain(M.bite);
    const r = evolve(before, F.sprig, db, noWhere, place);
    expect(r.kindrel.expertise).toEqual({ fire: 40 });
    expect(r.kindrel.library).toEqual(before.library);
    expect(r.unusableMoves).toEqual([M.bite]);
    expect(r.kindrel.loadout.moves).not.toContain(M.bite);
    expect(r.kindrel.hp).toBe(Math.round((before.hp * maxHpOf(formOf(db, F.sprig), 12)) / max));
  });

  it('refunds talents the new form does not offer and queues missed learnset moves', () => {
    const before = seed(12, { ep: 100, talents: [T.bruiser1, T.tempo1, T.seedExtra] });
    const r = evolve(before, F.sprig, db, noWhere, place);
    expect(r.kindrel.talents).toEqual([T.bruiser1]);
    expect(r.refundedTalents).toEqual([T.tempo1, T.seedExtra]);
    expect(r.newlyReady).toEqual([M.sting]);
    expect(r.kindrel.ready).toEqual([M.sting]);
    // Evolution never teaches: the library is unchanged.
    expect(r.kindrel.library.map((l) => l.moveId)).not.toContain(M.sting);
  });

  it('consumes the catalyst and records the milestone', () => {
    const mid = evolve(seed(30, { ep: 600 }), F.sprig, db, noWhere, place).kindrel;
    const r = evolve(
      mid,
      F.bloomSun,
      db,
      { inventory: { [SUN_SHARD]: 2 } },
      { regionId: 'fjord', gameDay: 90 },
    );
    expect(r.inventory).toEqual({ [SUN_SHARD]: 1 });
    expect(r.kindrel.ep).toBe(50);
    expect(r.kindrel.history.evolutions).toEqual([
      { from: F.seed, to: F.sprig, level: 30, regionId: 'terrace', gameDay: 40 },
      { from: F.sprig, to: F.bloomSun, level: 30, regionId: 'fjord', gameDay: 90 },
    ]);
    expect(evolve(mid, F.bloomSun, db, { inventory: { [SUN_SHARD]: 1 } }, place).inventory).toEqual({});
  });

  it('makes the branch choice permanent (v0.25)', () => {
    const mid = evolve(seed(30, { ep: 2000 }), F.sprig, db, noWhere, place).kindrel;
    const sun = evolve(mid, F.bloomSun, db, { inventory: { [SUN_SHARD]: 1 } }, place).kindrel;
    const everywhere: EvoContext = { inventory: { [SUN_SHARD]: 9 }, weather: 'fog' };
    expect(eligibleEdges(sun, db, everywhere)).toEqual([]);
    expect(() => evolve(sun, F.bloomFog, db, everywhere, place)).toThrow(EvolutionError);
    expect(() => evolve(sun, F.sprig, db, everywhere, place)).toThrow(EvolutionError);
  });

  it('refuses an edge without EP', () => {
    expect(() => evolve(seed(12, { ep: 50 }), F.sprig, db, noWhere, place)).toThrow(/100 EP needed/);
  });
});
