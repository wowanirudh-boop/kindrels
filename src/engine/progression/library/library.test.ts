import { describe, expect, it } from 'vitest';
import { comboId, moveId } from '../../../contracts/ids';
import type { Kindrel } from '../../../contracts/kindrel';
import { fxDb, fxForm, fxKindrel } from '../learnsets/catalog.fixture';
import { canUse, equip, equippedMoves, learnMove, libraryContext } from './library';
import { LOADOUT_SLOTS } from './loadout';

const free = { inBattle: false, stageLocked: false };
const form = fxForm('fx-blaze', ['fire'], ['claws']);
const db = fxDb([form, fxForm('fx-smooth', ['fire'])]);
const k = fxKindrel(form, {
  'fire-attack-1': 10,
  'fire-attack-3': 0,
  'fire-status-1': 0,
  'water-attack-2': 0,
});
const ids = (...xs: string[]) => xs.map((x) => moveId(x));

function ok(r: ReturnType<typeof equip>): Kindrel {
  if (!r.ok) throw new Error(r.error.text);
  return r.value;
}

describe('equip (owner answer M1a: 4 moves + 2 combos, from one constant)', () => {
  it('has 4 move slots and 2 combo slots; an unequipped move stays learned and can be equipped again', () => {
    expect(LOADOUT_SLOTS).toEqual({ moves: 4, combos: 2 });
    const kk = fxKindrel(form, {
      'fire-attack-1': 10,
      'fire-attack-2': 10,
      'fire-status-1': 10,
      'fire-status-2': 10,
      'water-attack-2': 10,
    });
    const four = ids('fire-attack-1', 'fire-attack-2', 'fire-status-1', 'fire-status-2');
    const a = ok(equip(kk, { moves: four, combos: [] }, free, db));
    expect(a.loadout.moves).toEqual(four);
    expect(equip(kk, { moves: [...four, moveId('water-attack-2')], combos: [] }, free, db).ok).toBe(false);
    // Swap fire-attack-1 out: it stays in the library with its mastery...
    const b = ok(
      equip(
        a,
        { moves: ids('water-attack-2', 'fire-attack-2', 'fire-status-1', 'fire-status-2'), combos: [] },
        free,
        db,
      ),
    );
    expect(b.library.find((e) => e.moveId === 'fire-attack-1')?.masteryPts).toBe(10);
    // ...and can be equipped again outside battle (never in battle).
    const again = ids('fire-attack-1', 'fire-attack-2', 'fire-status-1', 'fire-status-2');
    expect(ok(equip(b, { moves: again, combos: [] }, free, db)).loadout.moves).toEqual(again);
    expect(equip(b, { moves: again, combos: [] }, libraryContext(null, true), db).ok).toBe(false);
  });

  it('equips library moves and pads to the slot counts', () => {
    const out = ok(equip(k, { moves: ids('fire-attack-1', 'fire-attack-3'), combos: [] }, free, db));
    expect(out.loadout.moves).toHaveLength(LOADOUT_SLOTS.moves);
    expect(out.loadout.combos).toHaveLength(LOADOUT_SLOTS.combos);
    expect(out.loadout.moves.slice(0, 2)).toEqual(ids('fire-attack-1', 'fire-attack-3'));
    expect(equippedMoves(out, db).map((m) => m.moveId)).toEqual(ids('fire-attack-1', 'fire-attack-3'));
  });

  it('is refused under a championship stage lock, and in battle', () => {
    const lockedCtx = libraryContext({ locked: true });
    const r = equip(k, { moves: ids('fire-attack-1'), combos: [] }, lockedCtx, db);
    expect(r).toEqual({ ok: false, error: expect.objectContaining({ code: 'championshipStage' }) });
    const b = equip(k, { moves: ids('fire-attack-1'), combos: [] }, libraryContext(null, true), db);
    expect(!b.ok && b.error.code).toBe('inBattle');
  });

  it('refuses unknown, unlearned, repeated, incompatible and too many moves', () => {
    const code = (moves: string[], kk: Kindrel = k) => {
      const r = equip(kk, { moves: ids(...moves), combos: [] }, free, db);
      return r.ok ? 'ok' : r.error.code;
    };
    expect(code(['fire-attack-2'])).toBe('incompatible');
    expect(code(['fire-attack-1', 'fire-attack-1'])).toBe('incompatible');
    expect(code(['nope'])).toBe('incompatible');
    expect(code(['fire-attack-3'], { ...k, formId: fxForm('fx-smooth', ['fire']).id })).toBe('incompatible');
    expect(code(Array(LOADOUT_SLOTS.moves + 1).fill('fire-attack-1'))).toBe('insufficient');
  });

  it('follows a different slot count when given one', () => {
    const slots = { moves: 3, combos: 1 };
    const out = equip(k, { moves: ids('fire-attack-1'), combos: [] }, free, db, slots);
    expect(out.ok && out.value.loadout.moves).toHaveLength(3);
    const tooMany = equip(
      k,
      {
        moves: ids('fire-attack-1', 'fire-attack-3', 'fire-status-1', 'water-attack-2'),
        combos: [],
      },
      free,
      db,
      slots,
    );
    expect(tooMany.ok).toBe(false);
  });

  it('equips owned usable combos only, with both components at the mastery rank', () => {
    const withCombo: Kindrel = {
      ...k,
      library: k.library.map((e) => (e.moveId === 'fire-status-1' ? { ...e, masteryPts: 8 } : e)),
      combos: [
        {
          comboId: comboId('fx-recipe'),
          name: 'Fx',
          components: ids('fire-status-1', 'fire-attack-1') as never,
          tier: 1,
          masteryPts: 0,
        },
      ],
    };
    expect(equip(withCombo, { moves: [], combos: [comboId('fx-recipe')] }, free, db).ok).toBe(true);
    expect(equip(k, { moves: [], combos: [comboId('fx-recipe')] }, free, db).ok).toBe(false);
    // fire-status-1 below rank 1 (8 points): owned but not equippable.
    const r = equip(
      { ...withCombo, library: k.library },
      { moves: [], combos: [comboId('fx-recipe')] },
      free,
      db,
    );
    expect(!r.ok && r.error.text).toMatch(/mastery rank 1/);
  });

  it('learning adds at mastery 0, clears ready, keeps existing mastery, and is refused in battle', () => {
    const kk = { ...k, ready: ids('fire-attack-2') };
    const r = learnMove(kk, moveId('fire-attack-2'), free);
    expect(r.ok && r.value.library.at(-1)).toEqual({ moveId: 'fire-attack-2', masteryPts: 0 });
    expect(r.ok && r.value.ready).toEqual([]);
    const again = learnMove(k, moveId('fire-attack-1'), free);
    expect(again.ok && again.value.library[0]?.masteryPts).toBe(10);
    expect(learnMove(k, moveId('fire-attack-2'), { inBattle: true, stageLocked: false }).ok).toBe(false);
  });

  it('canUse checks anatomy', () => {
    expect(canUse({ anatomy: ['claws'] }, { requires: ['claws'] })).toBe(true);
    expect(canUse({ anatomy: [] }, { requires: ['claws'] })).toBe(false);
    expect(canUse({ anatomy: [] }, { requires: [] })).toBe(true);
  });
});
