/** Guessed foe moves (track T15): learnset at level, strongest same-type per type; type fallback. */
import { describe, expect, it } from 'vitest';
import type { PublicKindrelView } from '../../../src/contracts/battle';
import type { FormDef } from '../../../src/contracts/form';
import { type FormId, formId, type KindrelUid, type MoveId, moveId } from '../../../src/contracts/ids';
import { BELIEVED_MOVES_MAX, makeBeliefs } from '../../../src/engine/ai';
import { statsAt } from '../../../src/engine/battle/core';
import { fxForm } from '../../../src/engine/progression/learnsets/catalog.fixture';
import { learnTierAt } from '../../../src/engine/progression/learnsets/tiers';
import { DATA } from './fixtures';

const moves = [...DATA.moves.values()];
const attacksOf = (type: string) =>
  moves
    .filter((m) => m.type === type && m.category !== 'status' && m.power > 0)
    .sort((a, b) => a.power - b.power);

function formWith(
  id: string,
  types: FormDef['types'],
  learnset: { level: number; moveId: MoveId }[],
): FormDef {
  return { ...fxForm(id, types), learnset };
}

const pub = (
  formId: FormId,
  level: number,
  types: PublicKindrelView['types'],
  revealed: MoveId[] = [],
): PublicKindrelView => ({
  uid: 'u1' as KindrelUid,
  formId,
  level,
  types,
  hpPct: 100,
  staminaPct: 100,
  status: null,
  volatiles: [],
  stages: {},
  expertiseBonus: 0,
  windup: false,
  revealedMoves: revealed,
  revealedTalents: [],
});

describe('beliefs', () => {
  const fire = attacksOf('fire');
  const water = attacksOf('water');
  const weak = fire[0] as (typeof fire)[number];
  const strong = fire[fire.length - 1] as (typeof fire)[number];
  const wet = water[water.length - 1] as (typeof water)[number];
  const form = formWith(
    'fx-guess',
    ['fire'],
    [
      { level: 1, moveId: weak.id },
      { level: 40, moveId: strong.id },
      { level: 5, moveId: wet.id },
    ],
  );
  const b = makeBeliefs(DATA, new Map([[form.id, form]]));

  it('guesses the strongest same-type attack in the learnset at the level', () => {
    expect(b.guessedMoves(form.id, 10, form.types)).toEqual([weak.id]);
    expect(b.guessedMoves(form.id, 40, form.types)).toEqual([strong.id]);
    // The water move is in the learnset but not same-type: not guessed.
    expect(b.guessedMoves(form.id, 40, form.types)).not.toContain(wet.id);
  });

  it('puts revealed moves first and caps the list at the loadout size', () => {
    const v = pub(form.id, 40, ['fire'], [wet.id]);
    expect(b.foeMoves(v)).toEqual([wet.id, strong.id]);
    const many = moves.slice(0, 8).map((m) => m.id);
    expect(b.foeMoves(pub(form.id, 40, ['fire'], many))).toHaveLength(BELIEVED_MOVES_MAX);
  });

  it('falls back to the catalog by type and learn tier for unknown forms', () => {
    const g = b.guessedMoves(formId('form-unknown'), 20, ['fire', 'water']);
    expect(g).toHaveLength(2);
    for (const [i, t] of ['fire', 'water'].entries()) {
      const m = DATA.moves.get(g[i] as MoveId);
      expect(m?.type).toBe(t);
      expect(m?.learnTier).toBeLessThanOrEqual(learnTierAt(20));
    }
  });

  it('uses the form base stats as the stat prior, else base 80', () => {
    expect(b.priors.stats?.(form.id, 30, ['fire'])).toEqual(statsAt(form.base, 30));
    const s = b.priors.stats?.(formId('form-unknown'), 30, ['fire']);
    expect(s).toEqual(statsAt({ hp: 80, atk: 80, def: 80, spa: 80, spd: 80, spe: 80 }, 30));
    expect(moveId('x')).toBe('x');
  });
});
