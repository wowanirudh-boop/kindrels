import { describe, expect, it } from 'vitest';
import { comboId, type MoveId, moveId, talentId } from '../../../contracts/ids';
import type { Kindrel } from '../../../contracts/kindrel';
import type { MoveDef } from '../../../contracts/move';
import type { TalentNodeDef } from '../../../contracts/talent';
import { FX_RECIPE, fxCatalog, fxDb, fxForm, fxKindrel } from '../learnsets/catalog.fixture';
import { equip } from '../library/library';
import { availableBasicCombos, type ComboContext, type ComboRequest, comboGate, createCombo } from './create';
import { comboRecipeIssues } from './recipes';
import {
  COMBO_COMPATIBILITY_TAGS,
  COMBO_MAX_POWERFUL_ATTACKS,
  COMBO_POWERFUL_TIER,
  comboCost,
  comboOrder,
  comboPairProblem,
} from './rules';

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

const mv = (id: string): MoveDef => {
  const m = fxCatalog().get(moveId(id));
  if (!m) throw new Error(`fixture ${id}`);
  return m;
};

describe('combo numbers and pairs (owner answer M1b)', () => {
  it('the cost is the sum of both moves, signature combos included', () => {
    expect(comboCost(mv('fire-attack-1'), mv('fire-attack-2'))).toBe(10 + 10);
    expect(comboCost(mv('fire-attack-6'), mv('fire-status-1'))).toBe(40 + 15);
    expect(comboCost(mv('fire-attack-3'), mv('fire-attack-6'))).toBe(25 + 40);
  });

  it('a support or status move pairs with any attack, and resolves first', () => {
    expect(comboPairProblem(mv('fire-status-3'), mv('water-attack-6'))).toBeNull();
    expect(comboPairProblem(mv('water-attack-1'), mv('fire-status-1'))).toBeNull();
    const [first, second] = comboOrder(mv('water-attack-1'), mv('fire-status-1'));
    expect([first.id, second.id]).toEqual(['fire-status-1', 'water-attack-1']);
    // Two attacks keep recipe order.
    const [x, y] = comboOrder(mv('fire-attack-2'), mv('fire-attack-1'));
    expect([x.id, y.id]).toEqual(['fire-attack-2', 'fire-attack-1']);
  });

  it('two attacks need a shared type or compatibility tag, and at most one powerful move', () => {
    expect(COMBO_POWERFUL_TIER).toBe('powerful');
    expect(COMBO_MAX_POWERFUL_ATTACKS).toBe(1);
    expect(comboPairProblem(mv('fire-attack-1'), mv('fire-attack-6'))).toBeNull();
    // Two powerful attacks, even of one type.
    expect(comboPairProblem(mv('fire-attack-5'), mv('fire-attack-6'))).toMatch(/both powerful/);
    // Different types, no shared tag.
    expect(comboPairProblem(mv('fire-attack-1'), mv('water-attack-1'))).toMatch(/share no type/);
    // A shared compatibility tag lets them pair; a rules-hook tag does not.
    const tagged = (id: string, tags: MoveDef['tags']) => ({ ...mv(id), tags });
    expect(COMBO_COMPATIBILITY_TAGS).toContain('contact');
    expect(
      comboPairProblem(tagged('fire-attack-1', ['contact']), tagged('water-attack-5', ['contact'])),
    ).toBeNull();
    expect(
      comboPairProblem(tagged('fire-attack-1', ['charge']), tagged('water-attack-5', ['charge'])),
    ).toMatch(/share no type/);
  });

  it('two support moves, or one move twice, are refused', () => {
    expect(comboPairProblem(mv('fire-status-2'), mv('fire-status-3'))).toMatch(/support/);
    expect(comboPairProblem(mv('fire-attack-1'), mv('fire-attack-1'))).toMatch(/two different/);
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

  it('tier 2 needs rank 3, an allowed pair, a facility and a name', () => {
    const req: ComboRequest = {
      tier: 2,
      components: ids('fire-attack-1', 'fire-attack-2'),
      name: 'Double Heat',
    };
    expect(gate(at(35), req)).toBe('insufficient');
    expect(gate(at(36), req)).toBeNull();
    expect(gate(at(36), req, { ...ctx, atFacility: false })).toBe('insufficient');
    expect(gate(at(36), { ...req, name: ' ' })).toBe('incompatible');
    // A support move with an attack is allowed; two support moves are not.
    expect(gate(at(36), { ...req, components: ids('fire-status-3', 'fire-attack-1') })).toBeNull();
    expect(gate(at(36), { ...req, components: ids('fire-status-2', 'fire-status-3') })).toBe('incompatible');
  });

  it('tier 3 needs rank 4, the reactive talent and a trigger', () => {
    const req: ComboRequest = {
      tier: 3,
      components: ids('fire-attack-1', 'fire-attack-2'),
      name: 'Answer',
      trigger: { on: 'foeCharge' },
      resolution: 'reactive',
    };
    const withTalent = { ...ctx, talents: [node(2, 'comboReactive')] };
    expect(gate(at(55), req, withTalent)).toBe('insufficient');
    expect(gate(at(56), req, ctx)).toBe('insufficient');
    expect(gate(at(56), { ...req, trigger: undefined }, withTalent)).toBe('incompatible');
    expect(gate(at(56), req, withTalent)).toBeNull();
    const made = createCombo(at(56), req, withTalent, db);
    expect(made.ok && made.value.combos[0]?.trigger).toEqual({ on: 'foeCharge' });
  });

  it('a reactive combo cannot hold a charge move (it has no turn to charge in)', () => {
    const charged = fxDb([final]);
    const m = charged.moves.get(moveId('fire-attack-2')) as MoveDef;
    (charged.moves as Map<MoveId, MoveDef>).set(m.id, { ...m, tags: ['charge'] });
    const req: ComboRequest = {
      tier: 3,
      components: ids('fire-attack-1', 'fire-attack-2'),
      name: 'Answer',
      trigger: { on: 'hit' },
      resolution: 'reactive',
    };
    const withTalent = { ...ctx, talents: [node(2, 'comboReactive')] };
    expect(comboGate(at(56), req, withTalent, charged)?.text).toMatch(/charge/);
    expect(
      comboGate(
        at(56),
        { ...req, trigger: { on: 'userHpBelow', pct: 50 }, resolution: 'conditional' },
        withTalent,
        charged,
      ),
    ).toBeNull();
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

  it('equipping needs the mastery rank and an allowed pair (combos made under older rules stay owned)', () => {
    const k = at(36);
    const owned = (a: string, b: string, tier: 1 | 2 = 2) => ({
      comboId: comboId(`c${tier}-${a}-${b}`),
      name: 'Old',
      components: ids(a, b),
      tier,
      masteryPts: 0,
    });
    const withCombo = (c: ReturnType<typeof owned>) => ({ ...k, combos: [c] });
    const tryEquip = (kk: Kindrel, c: ReturnType<typeof owned>) =>
      equip(kk, { moves: [], combos: [c.comboId] }, ctx, db);
    const fine = owned('fire-status-1', 'fire-attack-1');
    expect(tryEquip(withCombo(fine), fine).ok).toBe(true);
    // Unmastered: rank 3 needs 36 points.
    expect(tryEquip({ ...at(35), combos: [fine] }, fine).ok).toBe(false);
    // Two support moves: owned, never equipped.
    const twoSupport = owned('fire-status-2', 'fire-status-3');
    const r = tryEquip(withCombo(twoSupport), twoSupport);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error.text).toMatch(/support/);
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
      { ...FX_RECIPE, id: comboId('c'), name: 'C', components: ids('fire-status-2', 'fire-status-3') },
      { ...FX_RECIPE, id: comboId('d'), name: 'D', components: ids('nope', 'fire-attack-1') },
    ];
    expect(comboRecipeIssues(bad, moves).map((i) => i.comboId)).toEqual(['a', 'b', 'c', 'd']);
    // Recipes resolve at full power: no multiplier.
    expect(comboRecipeIssues([{ ...FX_RECIPE, powerMul: 0.7 }], moves).map((i) => i.message)).toEqual([
      'combo "fx-recipe": components resolve at full power (no powerMul)',
    ]);
  });
});
