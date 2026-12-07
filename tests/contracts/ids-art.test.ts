import { describe, expect, it } from 'vitest';
import { ANATOMY_TAGS, BODY_PLAN_IDS, BONE_IDS, SIZE_CLASSES } from '../../src/contracts/art';
import {
  ADVANCED_REGION_IDS,
  formId,
  isRegionId,
  isTypeId,
  moveId,
  REGION_IDS,
  STANDARD_REGION_IDS,
  TYPE_IDS,
} from '../../src/contracts/ids';

const unique = (xs: readonly string[]) => new Set(xs).size === xs.length;

describe('ids', () => {
  it('has the nineteen final types and the eight regions', () => {
    expect(TYPE_IDS).toHaveLength(19);
    expect(STANDARD_REGION_IDS).toHaveLength(5);
    expect(ADVANCED_REGION_IDS).toEqual(['sky-shelf', 'iron-capital', 'first-wilds']);
    expect(REGION_IDS).toHaveLength(8);
    expect(unique(TYPE_IDS) && unique(REGION_IDS)).toBe(true);
  });

  it('accepts kebab-case content ids and rejects others', () => {
    expect(formId('ember-kit')).toBe('ember-kit');
    expect(moveId('tide-lash2')).toBe('tide-lash2');
    for (const bad of ['', 'Ember', 'ember_kit', '2kit', 'ember-', 'ember--kit', 'ember kit']) {
      expect(() => formId(bad)).toThrow();
    }
  });

  it('guards closed sets', () => {
    expect(isTypeId('astra')).toBe(true);
    expect(isTypeId('ground')).toBe(false);
    expect(isRegionId('first-wilds')).toBe(true);
    expect(isRegionId('firstwilds')).toBe(false);
  });
});

describe('art contract', () => {
  it('has the agreed closed sets', () => {
    expect(SIZE_CLASSES).toEqual(['xs', 's', 'm', 'l', 'xl', 'colossal']);
    expect(BODY_PLAN_IDS).toHaveLength(32);
    expect(unique(BODY_PLAN_IDS) && unique(BONE_IDS) && unique(ANATOMY_TAGS)).toBe(true);
  });
});
