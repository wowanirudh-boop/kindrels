import { describe, expect, it } from 'vitest';
import { comboId, type MoveId, moveId, talentId } from '../../../contracts/ids';
import type { Kindrel } from '../../../contracts/kindrel';
import type { TalentNodeDef } from '../../../contracts/talent';
import { FX_RECIPE, fxCatalog, fxDb, fxForm, fxKindrel } from '../learnsets/catalog.fixture';
import { equip } from '../library/library';
import { availableBasicCombos, type ComboContext, type ComboRequest, comboGate, createCombo } from './create';
import { comboRecipeIssues } from './recipes';
import { COMBO_POWER_MUL, comboCost, rolesCompatible } from './rules';

const final = fxForm('fx-final', ['fire'], ['claws'], true);
const young = fxForm('fx-young', ['fire'], ['claws'], false);
const db = fxDb([final, young]);
const ctx: ComboContext = { inBattle: false, stageLocked: false, atFacility: true, talents: [] };
const ids = (a: string, b: string): [MoveId, MoveId] => [moveId(a), moveId(b)];
const node = (tier: TalentNodeDef['tier'], kind: string): TalentNodeDef => ({
  id: talentId(`t-${tier}-${kind.toLowerCase()}`),
  name: kind,
  tier,
  cost: 5,
  effects: [{ kind }],
});
const at = (pts: number, form = final) =>
  fxKindrel(form, {
    'fire-status-1': pts,
    'fire-attack-1': pts,
    'fire-attack-2': pts,
    'fire-status-2': pts,
    'fire-status-3': pts,
  });
const gate = (k: Kindrel, req: ComboRequest, c: ComboContext = ctx) => comboGate(k, req, c, db)?.code ?? null;

describe('combo numbers (REVIEW N3)', () => {
  it('cost max(50, round(0.8(A+B))), signature 75, power ×0.7', () => {
    const m = fxCatalog();
    const basic = m.get(moveId('fire-attack-1'));
    const powerful = m.get(moveId('fire-attack-6'));
    if (!basic || !powerful) throw new Error('fixture');
    expect(comboCost(basic, basic, 1)).toBe(50);
    expect(comboCost(powerful, powerful, 2)).toBe(64);
    expect(comboCost(basic, basic, 4)).toBe(75);
    expect(COMBO_POWER_MUL).toBe(0.7);
  });

  it('role pairs follow §15 in either order', () => {
    expect(rolesCompatible('attack', 'prep')).toBe(true);
    expect(rolesCompatible('counter', 'defence')).toBe(true);
    expect(rolesCompatible('heal', 'attack')).toBe(false);
    expect(rolesCompatible('element', 'attack')).toBe(false);
  });
});

describe('combo tier gates', () => {
  it('tier 1 needs a recipe and both components at rank 1', () => {
    expect(gate(at(7.99), { tier: 1, components: FX_RECIPE.components })).toBe('insufficient');
    expect(gate(at(8), { tier: 1, components: FX_RECIPE.components })).toBeNull();
    expect(gate(at(8), { tier: 1, components: ids('fire-attack-1', 'fire-status-1') })).toBe('incompatible');
    expect(availableBasicCombos(at(8), db)).toEqual([comboId('fx-recipe')]);
    const made = createCombo(at(8), { tier: 1, components: FX_RECIPE.components }, ctx, db);
    expect(made.ok && made.value.combos[0]).toMatchObject({
      comboId: 'fx-recipe',
      name: 'Fx Recipe',
      tier: 1,
    });
    if (made.ok) expect(gate(made.value, { tier: 1, components: FX_RECIPE.components })).toBe('incompatible');
  });

  it('tier 2 needs rank 3, a compatible role pair, a facility and a name', () => {
    const req: ComboRequest = {
      tier: 2,
      components: ids('fire-attack-1', 'fire-attack-2'),
      name: 'Double Heat',
    };
    expect(gate(at(35), req)).toBe('insufficient');
    expect(gate(at(36), req)).toBeNull();
    expect(gate(at(36), req, { ...ctx, atFacility: false })).toBe('insufficient');
    expect(gate(at(36), { ...req, name: ' ' })).toBe('incompatible');
    // heal (status 3) + attack is not a compatible pair.
    expect(gate(at(36), { ...req, components: ids('fire-status-3', 'fire-attack-1') })).toBe('incompatible');
    // defence (status 2) + heal (status 3) is.
    expect(gate(at(36), { ...req, components: ids('fire-status-2', 'fire-status-3') })).toBeNull();
  });

  it('tier 3 needs rank 4, the reactive talent and a trigger', () => {
    const req: ComboRequest = {
      tier: 3,
      components: ids('fire-attack-1', 'fire-attack-2'),
      name: 'Answer',
      trigger: { on: 'foeWindup' },
      resolution: 'reactive',
    };
    const withTalent = { ...ctx, talents: [node(2, 'comboReactive')] };
    expect(gate(at(55), req, withTalent)).toBe('insufficient');
    expect(gate(at(56), req, ctx)).toBe('insufficient');
    expect(gate(at(56), { ...req, trigger: undefined }, withTalent)).toBe('incompatible');
    expect(gate(at(56), req, withTalent)).toBeNull();
    const made = createCombo(at(56), req, withTalent, db);
    expect(made.ok && made.value.combos[0]?.trigger).toEqual({ on: 'foeWindup' });
  });

  it('tier 4 needs a final form, rank 5, a capstone with the signature effect, and one at a time', () => {
    const req: ComboRequest = {
      tier: 4,
      components: ids('fire-attack-1', 'fire-attack-2'),
      name: 'Last Light',
    };
    const cap = { ...ctx, talents: [node(5, 'comboSignature')] };
    expect(gate(at(79), req, cap)).toBe('insufficient');
    expect(gate(at(80, young), req, cap)).toBe('insufficient');
    expect(gate(at(80), req, { ...ctx, talents: [node(4, 'comboSignature')] })).toBe('insufficient');
    expect(gate(at(80), req, cap)).toBeNull();
    const made = createCombo(at(80), req, cap, db);
    if (!made.ok) throw new Error(made.error.text);
    expect(gate(made.value, { ...req, components: ids('fire-attack-2', 'fire-attack-1') }, cap)).toBe(
      'insufficient',
    );
  });

  it('is refused under a stage lock or in battle, and for moves the form cannot use', () => {
    const req: ComboRequest = { tier: 1, components: FX_RECIPE.components };
    expect(gate(at(8), req, { ...ctx, stageLocked: true })).toBe('championshipStage');
    expect(gate(at(8), req, { ...ctx, inBattle: true })).toBe('inBattle');
    const k = fxKindrel(final, { 'fire-attack-3': 40, 'fire-attack-1': 40 });
    const ok = { tier: 2 as const, components: ids('fire-attack-3', 'fire-attack-1'), name: 'Rake' };
    expect(gate(k, ok)).toBeNull();
    expect(gate({ ...k, formId: fxForm('fx-bare', ['fire']).id }, ok, ctx)).not.toBeNull();
  });

  it('a created combo can be equipped; after losing a component’s anatomy it cannot', () => {
    const k = fxKindrel(final, { 'fire-attack-3': 40, 'fire-attack-1': 40 });
    const made = createCombo(
      k,
      { tier: 2, components: ids('fire-attack-3', 'fire-attack-1'), name: 'Rake' },
      ctx,
      db,
    );
    if (!made.ok) throw new Error(made.error.text);
    const id = made.value.combos[0]?.comboId ?? comboId('x');
    expect(equip(made.value, { moves: [], combos: [id] }, ctx, db).ok).toBe(true);
    const bare = fxForm('fx-bare', ['fire']);
    const dbBare = fxDb([bare]);
    expect(equip({ ...made.value, formId: bare.id }, { moves: [], combos: [id] }, ctx, dbBare).ok).toBe(
      false,
    );
  });
});

describe('recipe validation', () => {
  it('accepts the fixture recipe and rejects bad ones', () => {
    const moves = fxCatalog();
    expect(comboRecipeIssues([FX_RECIPE], moves)).toEqual([]);
    const bad = [
      { ...FX_RECIPE, id: comboId('a'), name: 'A', components: ids('fire-attack-1', 'fire-attack-1') },
      { ...FX_RECIPE, id: comboId('b'), name: 'B', components: ids('fire-attack-4', 'fire-attack-1') },
      { ...FX_RECIPE, id: comboId('c'), name: 'C', components: ids('fire-status-3', 'fire-attack-1') },
      { ...FX_RECIPE, id: comboId('d'), name: 'D', components: ids('nope', 'fire-attack-1') },
    ];
    expect(comboRecipeIssues(bad, moves).map((i) => i.comboId)).toEqual(['a', 'b', 'c', 'd']);
  });
});
