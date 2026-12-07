import { describe, expect, it } from 'vitest';
import { comboId, moveId, talentId, variantId } from '../../../contracts/ids';
import type { Kindrel } from '../../../contracts/kindrel';
import type { LibraryEntry, MoveDef } from '../../../contracts/move';
import { STAMINA_POOL } from '../../battle/core/constants';
import { MASTERY_RANK_POINTS, toEquippedMove } from '../library/mastery';
import { statsAt } from '../stats/stats';
import {
  createKindrel,
  formOf,
  LOADOUT_COMBO_SLOTS,
  LOADOUT_MOVE_SLOTS,
  seedNpcExpertise,
  toBattleKindrel,
} from './create';
import { F, lifecycleDb, M, T, testCapture, uid } from './lifecycle.fixture';

const db = lifecycleDb();

function seed(level: number): Kindrel {
  return createKindrel({ uid: uid(1), formId: F.seed, level, capture: testCapture(F.seed, level) }, db);
}

describe('createKindrel', () => {
  it('starts with zero EP and zero expertise at any level (v0.19, v0.22)', () => {
    const k = seed(300);
    expect(k.ep).toBe(0);
    expect(k.expertise).toEqual({});
    expect(k.talents).toEqual([]);
    expect(k.hp).toBe(statsAt(formOf(db, F.seed).base, 300).hp);
  });

  it('knows its learnset up to its level and equips the latest six', () => {
    expect(seed(4).library.map((l) => l.moveId)).toEqual([M.tackle, M.leaf]);
    const k = seed(12);
    expect(k.library.map((l) => l.moveId)).toEqual([M.tackle, M.leaf, M.bite, M.vine]);
    expect(k.loadout.moves).toEqual([M.tackle, M.leaf, M.bite, M.vine, null, null]);
    expect(k.loadout.moves).toHaveLength(LOADOUT_MOVE_SLOTS);
    expect(k.loadout.combos).toHaveLength(LOADOUT_COMBO_SLOTS);
  });

  it('refuses an unknown form', () => {
    expect(() =>
      createKindrel({ uid: uid(2), formId: 'nope' as never, level: 1, capture: testCapture(F.seed, 1) }, db),
    ).toThrow(/unknown form/);
  });
});

describe('toBattleKindrel (C4)', () => {
  it('derives stats, fractions, usable moves with variants, combos and active talents', () => {
    const base = seed(12);
    const k: Kindrel = {
      ...base,
      hp: 10,
      status: 'burn',
      expertise: { fire: 100, water: 0, air: 50 },
      talents: [T.bruiser1, talentId('fx-not-offered')],
      library: base.library.map((l) =>
        // Variants apply from mastery rank 3 (T9's `toEquippedMove`).
        l.moveId === M.leaf
          ? { ...l, variantId: variantId('fx-leaf-keen'), masteryPts: MASTERY_RANK_POINTS[2] }
          : l,
      ),
      combos: [
        {
          comboId: comboId('fx-pair'),
          name: 'Pair',
          components: [M.tackle, M.leaf],
          tier: 1,
          masteryPts: 0,
        },
        {
          comboId: comboId('fx-wing-pair'),
          name: 'Wing pair',
          components: [M.tackle, moveId('fx-gust')],
          tier: 1,
          masteryPts: 0,
        },
      ],
      loadout: {
        moves: [M.tackle, M.leaf, M.gust, null, null, null],
        combos: [comboId('fx-pair'), comboId('fx-wing-pair')],
      },
    };
    const b = toBattleKindrel(k, db);
    expect(b.types).toEqual(['grass']);
    expect(b.stats).toEqual(statsAt(formOf(db, F.seed).base, 12));
    expect(b.hp).toBe(10);
    expect(b.status).toBe('burn');
    expect(b.stamina).toBe(STAMINA_POOL);
    expect(b.expertise).toEqual({ fire: 0.3, air: 0.15 });
    // Gust needs wings: kept in the loadout, left out of the battle copy.
    const leaf = k.library.find((l) => l.moveId === M.leaf);
    expect(b.moves).toEqual([
      { moveId: M.tackle },
      toEquippedMove(leaf as LibraryEntry, db.moves.get(M.leaf) as MoveDef),
    ]);
    expect(b.moves[1]?.variantId).toBe('fx-leaf-keen');
    expect(b.moves[1]?.powerMul).toBeGreaterThanOrEqual(1.1);
    expect(b.combos.map((c) => c.comboId)).toEqual(['fx-pair']);
    expect(b.talents).toEqual([{ id: T.bruiser1, effects: [{ kind: 'fx-boost', by: 1 }] }]);
  });

  it('seeds NPC expertise through the contract helper', () => {
    expect(seedNpcExpertise(seed(5), ['fire'], 50).expertise).toEqual({ fire: 50 });
  });
});
