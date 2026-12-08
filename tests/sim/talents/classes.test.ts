/** Class passives and class Call changes that track T13 deferred (registered by T14). */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../content/index';
import type { BattleKindrel } from '../../../src/contracts/battle';
import { classId, type KindrelUid, moveId } from '../../../src/contracts/ids';
import type { MoveDef } from '../../../src/contracts/move';
import { DEFAULT_EFFECTS, staminaCostOf } from '../../../src/engine/battle/effects';
import { CLASS_EFFECT_KINDS } from '../../../src/engine/battle/features/classKinds';
import { CLASS_PASSIVE_SOURCE, halfStrength, validateClass } from '../../../src/engine/trainers';

const classes = [...CONTENT.classes.values()];
const modules = import.meta.glob<Record<string, unknown>>('../../../content/classes/*.ts', { eager: true });

describe('class passives and Call changes', () => {
  it('every kind the brief names is registered', () => {
    for (const kind of [
      'withdrawFollowUp',
      'cpCostSet',
      'comboStaminaMul',
      'powerMul',
      'fieldTurnsAdd',
      'itemUsesAdd',
      'cureVolatiles',
      'staminaCostAdd',
      'damageTakenMul',
      'restoreStamina',
      // Owner decision v0.68: the Warden's field perk.
      'hazardGuard',
    ])
      expect(DEFAULT_EFFECTS.has(kind), kind).toBe(true);
    expect(CLASS_EFFECT_KINDS).toHaveLength(8);
  });

  it('every class has a live passive and its Call changes in place; nothing is pending', () => {
    for (const mod of Object.values(modules)) expect(mod.PENDING_EFFECTS).toBeUndefined();
    for (const c of classes) {
      expect(validateClass(c, CONTENT.calls, DEFAULT_EFFECTS), c.id).toEqual([]);
      const p = c.passive[0];
      expect(p?.kind === 'extraTier4' || (p?.kind === 'effect' && p.effects.length > 0), c.id).toBe(true);
    }
    const mods = (id: string) =>
      (CONTENT.classes.get(classId(id))?.callMods ?? {}) as Record<string, unknown>;
    expect(mods('tactician').analyse).toEqual([{ kind: 'cpCostSet', cp: 0, usesPerBattle: 1 }]);
    expect(mods('beastmaster').rally).toEqual([{ kind: 'restoreStamina', amount: 15 }]);
    expect(mods('combat-specialist').focus).toEqual([{ kind: 'powerMul', mul: 1.1 }]);
    expect(mods('artificer').recover).toEqual([{ kind: 'cureVolatiles' }]);
    expect(mods('artificer').disrupt).toEqual([{ kind: 'cpCostSet', cp: 1 }]);
    expect(mods('warden').brace).toEqual([{ kind: 'damageTakenMul', mul: 0.6, bothActives: true }]);
  });

  it('half-strength passives (secondary class) still validate', () => {
    for (const c of classes)
      for (const p of c.passive.map(halfStrength))
        if (p.kind === 'effect')
          expect(DEFAULT_EFFECTS.validateAll(p.effects, CLASS_PASSIVE_SOURCE as never, c.id), c.id).toEqual(
            [],
          );
  });

  it('bad parameters are rejected', () => {
    const bad = (spec: Record<string, unknown>, src: 'talent' | 'call') =>
      DEFAULT_EFFECTS.problems(spec as never, src).length > 0;
    expect(bad({ kind: 'withdrawFollowUp', maxStamina: 0 }, 'talent')).toBe(true);
    expect(bad({ kind: 'cpCostSet', cp: -1 }, 'call')).toBe(true);
    expect(bad({ kind: 'powerMul', mul: 2 }, 'call')).toBe(true);
    expect(bad({ kind: 'comboStaminaMul', mul: 1.2 }, 'talent')).toBe(true);
    expect(bad({ kind: 'staminaCostAdd', staminaTier: 'huge', add: -5 }, 'talent')).toBe(true);
    expect(bad({ kind: 'staminaCostAdd', add: -5 }, 'call')).toBe(true);
    expect(bad({ kind: 'staminaCostAdd', add: 20 }, 'call')).toBe(false);
  });
});

describe('the Warden passive as a talent hook', () => {
  const move = (tier: MoveDef['staminaTier']): MoveDef => ({
    id: moveId(`fx-${tier}`),
    name: tier,
    type: 'normal',
    category: 'status',
    power: 0,
    accuracy: null,
    priority: 0,
    target: 'self',
    staminaTier: tier,
    tags: [],
    effects: [],
    learnTier: 1,
    requires: [],
    comboRole: 'defence',
    masteryTrack: 'effect',
    variants: [],
  });
  const holder = (effects: BattleKindrel['talents'][number]['effects']) => ({
    k: { uid: 'w' as KindrelUid, talents: [{ id: 'warden' as never, effects }] } as unknown as BattleKindrel,
    side: 0 as const,
    guardChain: 0,
    healUses: 0,
  });

  it('defensive moves cost 5 less; other tiers are unchanged', () => {
    const passive = CONTENT.classes.get(classId('warden'))?.passive[0];
    const effects = passive?.kind === 'effect' ? passive.effects : [];
    for (const tier of ['basic', 'defensive', 'advanced'] as const) {
      const m = move(tier);
      const base = staminaCostOf(DEFAULT_EFFECTS, holder([]), m, { moveId: m.id });
      const warden = staminaCostOf(DEFAULT_EFFECTS, holder(effects), m, { moveId: m.id });
      expect(warden, tier).toBe(tier === 'defensive' ? Math.max(0, base - 5) : base);
    }
  });
});
