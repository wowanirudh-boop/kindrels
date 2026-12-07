/**
 * A synthetic move catalog and fixture forms for the library, learnset and combo tests:
 * two moves per type per learn tier (an attack and a status move), the attack of tier III
 * needing claws. Used by tests only; the real catalog is checked in tools/learnset-gen.
 */
import type { AnatomyTag } from '../../../contracts/art';
import type { ContentDb } from '../../../contracts/content';
import type { FormDef } from '../../../contracts/form';
import {
  archetypeId,
  type ComboId,
  comboId,
  familyId,
  formId,
  type KindrelUid,
  type MoveId,
  moveId,
  TYPE_IDS,
  type TypeId,
  trainerId,
  variantId,
} from '../../../contracts/ids';
import type { Kindrel } from '../../../contracts/kindrel';
import type { ComboDef, ComboRole, LearnTier, MoveDef } from '../../../contracts/move';

const POWER = [40, 60, 75, 90, 100, 120];
const TIER_STAMINA = ['basic', 'basic', 'advanced', 'advanced', 'powerful', 'powerful'] as const;

export function fxMove(
  type: TypeId,
  tier: LearnTier,
  kind: 'attack' | 'status',
  o: { requires?: AnatomyTag[]; role?: ComboRole; special?: boolean } = {},
): MoveDef {
  const attack = kind === 'attack';
  return {
    id: moveId(`${type}-${kind}-${tier}`),
    name: `${type} ${kind} ${tier}`,
    type,
    category: attack ? (o.special ? 'special' : 'physical') : 'status',
    power: attack ? (POWER[tier - 1] as number) : 0,
    accuracy: attack ? 100 : null,
    priority: 0,
    target: attack ? 'foe' : 'self',
    staminaTier: attack ? (TIER_STAMINA[tier - 1] ?? 'basic') : 'defensive',
    tags: [],
    effects: [],
    learnTier: tier,
    requires: o.requires ?? [],
    comboRole: o.role ?? (attack ? 'attack' : 'prep'),
    masteryTrack: attack ? 'power' : 'effect',
    variants: attack
      ? [
          { id: variantId(`${type}-${kind}-${tier}-fierce`), name: 'Fierce', powerMul: 1.1 },
          { id: variantId(`${type}-${kind}-${tier}-thrifty`), name: 'Thrifty', staminaCostMul: 0.85 },
        ]
      : [],
  };
}

export function fxCatalog(): Map<MoveId, MoveDef> {
  const out = new Map<MoveId, MoveDef>();
  for (const t of TYPE_IDS)
    for (const tier of [1, 2, 3, 4, 5, 6] as LearnTier[]) {
      const a = fxMove(t, tier, 'attack', { requires: tier === 3 ? ['claws'] : [], special: tier % 2 === 0 });
      const s = fxMove(t, tier, 'status', { role: tier === 1 ? 'prep' : tier === 2 ? 'defence' : 'heal' });
      out.set(a.id, a);
      out.set(s.id, s);
    }
  return out;
}

export function fxForm(
  id: string,
  types: readonly TypeId[],
  anatomy: AnatomyTag[] = [],
  final = true,
): FormDef {
  return {
    id: formId(id),
    index: 1,
    familyId: familyId(id),
    stage: 1,
    final,
    name: id,
    types: types as FormDef['types'],
    base: { hp: 70, atk: 90, def: 70, spa: 60, spd: 70, spe: 70 },
    anatomy,
    captureResistance: 30,
    xpYield: 1,
    talentPaths: [archetypeId('a'), archetypeId('b'), archetypeId('c')],
    talentExtras: [],
    learnset: [],
    teachable: [],
    evolutions: [],
    obtain: ['wild'],
  };
}

export const FX_RECIPE: ComboDef = {
  id: comboId('fx-recipe'),
  name: 'Fx Recipe',
  components: [moveId('fire-status-1'), moveId('fire-attack-1')],
  resolution: 'sequential',
};

export function fxDb(
  forms: FormDef[] = [fxForm('fx-blaze', ['fire'], ['claws'])],
): Pick<ContentDb, 'forms' | 'moves' | 'combos'> {
  return {
    forms: new Map(forms.map((f) => [f.id, f])),
    moves: fxCatalog(),
    combos: new Map<ComboId, ComboDef>([[FX_RECIPE.id, FX_RECIPE]]),
  };
}

/** A Kindrel of `form` knowing `known` moves at the given mastery points. */
export function fxKindrel(form: FormDef, known: Record<string, number>): Kindrel {
  return {
    uid: 'kfx' as KindrelUid,
    formId: form.id,
    level: 50,
    xpInLevel: 0,
    ep: 0,
    hp: 100,
    status: null,
    expertise: {},
    talents: [],
    library: Object.entries(known).map(([id, pts]) => ({ moveId: moveId(id), masteryPts: pts })),
    ready: [],
    combos: [],
    loadout: { moves: [null, null, null, null, null, null], combos: [null, null] },
    capture: {
      method: 'beam',
      regionId: 'tidewater',
      gameDay: 1,
      realTime: 0,
      level: 5,
      formId: form.id,
      originalTrainer: trainerId('player'),
    },
    history: {
      battles: {},
      kosDealt: 0,
      kosTaken: 0,
      regionsVisited: [],
      championships: [],
      evolutions: [],
      formsMet: '',
      combosCreated: [],
      notable: [],
    },
  };
}
