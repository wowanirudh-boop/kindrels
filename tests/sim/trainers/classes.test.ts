import { describe, expect, it } from 'vitest';
import type { PendingEffects } from '../../../content/calls/pending';
import { CONTENT } from '../../../content/index';
import { classId } from '../../../src/contracts/ids';
import type { TrainerClassDef } from '../../../src/contracts/trainer';
import { DEFAULT_EFFECTS } from '../../../src/engine/battle/effects';
import {
  CLASS_MASTERY_RULES,
  ClassRuleError,
  classSwitchAllowed,
  halfStrength,
  halfStrengthEffect,
  SECONDARY_CLASS_MIN_RANK,
  secondaryGrant,
  validateClass,
} from '../../../src/engine/trainers';

/** Gate M5a (recommended: all six). The only test that changes when the roster does. */
const CLASS_ROSTER_SIZE = 6;

const modules = import.meta.glob<Record<string, unknown>>('../../../content/classes/*.ts', { eager: true });
const pendingByClass = new Map<string, PendingEffects>();
for (const mod of Object.values(modules)) {
  const pack = mod.CLASS as { entries?: TrainerClassDef[] } | undefined;
  for (const c of pack?.entries ?? [])
    pendingByClass.set(c.id, (mod.PENDING_EFFECTS ?? {}) as PendingEffects);
}

const classes = [...CONTENT.classes.values()];

describe('trainer classes (TC2)', () => {
  it(`the roster has ${CLASS_ROSTER_SIZE} classes (gate M5a)`, () => {
    expect(CONTENT.classes.size).toBe(CLASS_ROSTER_SIZE);
  });

  it('each validate: exactly one passive and two known enhanced Calls', () => {
    expect(classes.length).toBeGreaterThan(0);
    for (const c of classes) {
      expect(validateClass(c, CONTENT.calls, DEFAULT_EFFECTS), c.id).toEqual([]);
      expect(c.passive).toHaveLength(1);
      expect(c.enhancedCalls).toHaveLength(2);
    }
  });

  it('each live in their own file with their pending effects', () => {
    for (const c of classes) expect(pendingByClass.has(c.id), c.id).toBe(true);
  });

  it('each passive does something now or once its kind is registered', () => {
    for (const c of classes) {
      const p = c.passive[0];
      const live = p?.kind === 'extraTier4' || (p?.kind === 'effect' && p.effects.length > 0);
      expect(live || (pendingByClass.get(c.id)?.effects?.length ?? 0) > 0, c.id).toBe(true);
    }
  });

  it('pending Call changes only touch enhanced Calls', () => {
    for (const c of classes)
      for (const id of Object.keys(pendingByClass.get(c.id)?.callMods ?? {}))
        expect(c.enhancedCalls, `${c.id} ${id}`).toContain(id);
  });

  it.skipIf(!CONTENT.classes.has(classId('beastmaster')))(
    'the Beastmaster passive is extraTier4 (C25)',
    () => {
      expect(CONTENT.classes.get(classId('beastmaster'))?.passive).toEqual([
        { kind: 'extraTier4', count: 1 },
      ]);
    },
  );

  it('each have class-mastery rules', () => {
    for (const c of classes) expect(CLASS_MASTERY_RULES[c.id]?.length ?? 0, c.id).toBeGreaterThan(0);
  });
});

describe('class switching follows the talent rule', () => {
  it('is allowed outside battle and refused inside one', () => {
    expect(classSwitchAllowed({ kind: 'field' })).toBe(true);
    expect(classSwitchAllowed({ kind: 'battle' })).toBe(false);
  });

  it('is allowed between knockout rounds and after the High Council, locked inside endurance stages', () => {
    const at = (stage: 'registration' | 'bracket' | 'council' | 'finalStage' | 'complete', n: number) =>
      classSwitchAllowed({ kind: 'championship', stage, battlesInStage: n });
    expect(at('registration', 0)).toBe(true);
    expect(at('bracket', 0)).toBe(true);
    expect(at('bracket', 3)).toBe(true);
    expect(at('council', 0)).toBe(true);
    expect(at('council', 1)).toBe(false);
    expect(at('council', 3)).toBe(false);
    expect(at('finalStage', 0)).toBe(true);
    expect(at('finalStage', 2)).toBe(false);
    expect(at('complete', 0)).toBe(true);
    expect(() => at('bracket', -1)).toThrow(RangeError);
  });
});

describe('secondary class', () => {
  const [a, b] = classes as [TrainerClassDef, TrainerClassDef];

  it(`unlocks at trainer rank ${SECONDARY_CLASS_MIN_RANK} with one enhanced Call`, () => {
    const call = b.enhancedCalls[0] as NonNullable<(typeof b.enhancedCalls)[0]>;
    expect(() => secondaryGrant(a.id, b, call, SECONDARY_CLASS_MIN_RANK - 1)).toThrow(ClassRuleError);
    const g = secondaryGrant(a.id, b, call, SECONDARY_CLASS_MIN_RANK);
    expect(g.classId).toBe(b.id);
    expect(g.enhancedCall).toBe(call);
    expect(g.passive).toEqual(b.passive.map(halfStrength));
  });

  it('must differ from the primary and use one of its enhanced Calls', () => {
    const other = [...CONTENT.calls.keys()].find((id) => !b.enhancedCalls.includes(id));
    expect(() => secondaryGrant(b.id, b, b.enhancedCalls[0] as never, 5)).toThrow(ClassRuleError);
    if (other) expect(() => secondaryGrant(a.id, b, other, 5)).toThrow(ClassRuleError);
  });

  it('halves numeric passives', () => {
    expect(halfStrengthEffect({ kind: 'comboStaminaMul', mul: 0.8 })).toEqual({
      kind: 'comboStaminaMul',
      mul: 0.9,
    });
    expect(halfStrengthEffect({ kind: 'staminaCostAdd', staminaTier: 'defensive', add: -5 })).toEqual({
      kind: 'staminaCostAdd',
      staminaTier: 'defensive',
      add: -3,
    });
    expect(halfStrengthEffect({ kind: 'fieldTurnsAdd', turns: 1 })).toEqual({
      kind: 'fieldTurnsAdd',
      turns: 1,
    });
    expect(halfStrengthEffect({ kind: 'typeBoost', type: 'fire', mul: 1.1 })).toEqual({
      kind: 'typeBoost',
      type: 'fire',
      mul: 1.05,
    });
    expect(halfStrength({ kind: 'extraTier4', count: 1 })).toEqual({ kind: 'extraTier4', count: 1 });
    expect(halfStrength({ kind: 'extraTier4', count: 2 })).toEqual({ kind: 'extraTier4', count: 1 });
  });

  it('halves every pending passive to a valid half', () => {
    for (const c of classes)
      for (const e of pendingByClass.get(c.id)?.effects ?? []) {
        const h = halfStrengthEffect(e);
        expect(Object.keys(h)).toEqual(Object.keys(e));
      }
  });
});
