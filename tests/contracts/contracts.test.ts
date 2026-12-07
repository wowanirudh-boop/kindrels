import { describe, expect, it } from 'vitest';
import { BATTLE_KINDS } from '../../src/contracts/battle';
import { CONTENT_KINDS } from '../../src/contracts/content';
import { INPUT_ACTIONS } from '../../src/contracts/input';
import { captureRegion } from '../../src/contracts/kindrel';
import { comboResolutionsFor } from '../../src/contracts/move';
import { isSliceKey, SLICE_KEYS, sliceVersionConsistent } from '../../src/contracts/save';
import { MAJOR_STATUS_IDS, STATUS_LOOKS, VOLATILE_STATUS_IDS } from '../../src/contracts/statuses';
import { TALENT_ALLOWANCE } from '../../src/contracts/talent';
import { CHAMPIONSHIP_STAGES } from '../../src/contracts/trainer';
import { matchup, mutualSuperEffectivePairs } from '../../src/contracts/typechart';
import { CLIMATES, missingClimates } from '../../src/contracts/world';

describe('closed sets frozen at I1', () => {
  it('battle kinds (C10) and championship stages (C26)', () => {
    expect(BATTLE_KINDS).toEqual([
      'wild',
      'trainer',
      'hall',
      'championship',
      'rival',
      'story',
      'boss',
      'facility',
    ]);
    expect(CHAMPIONSHIP_STAGES).toEqual(['bracket', 'council', 'finalStage']);
  });

  it('save slices include presets, catalog, inventory and flags (C15)', () => {
    for (const k of ['party', 'storage', 'world', 'championship', 'rivals', 'story', 'settings', 'trainer'])
      expect(isSliceKey(k)).toBe(true);
    for (const k of ['presets', 'catalog', 'inventory', 'flags', 'wallet', 'endgame'])
      expect(SLICE_KEYS).toContain(k);
    expect(SLICE_KEYS).toHaveLength(14);
    expect(sliceVersionConsistent({ version: 3, migrations: [(x) => x, (x) => x] })).toBe(true);
    expect(sliceVersionConsistent({ version: 1, migrations: [(x) => x] })).toBe(false);
  });

  it('statuses (C22) map to art looks', () => {
    expect(MAJOR_STATUS_IDS).toEqual(['burn', 'frostbite', 'poison', 'venom', 'paralysis', 'sleep']);
    expect(STATUS_LOOKS.frostbite).toBe('frostbitten');
    expect(new Set([...MAJOR_STATUS_IDS, ...VOLATILE_STATUS_IDS]).size).toBe(15);
  });

  it('six climates; missingClimates reports gaps', () => {
    expect(CLIMATES).toEqual(['hot', 'cold', 'plains', 'arid', 'coast', 'forest']);
    const map = { hot: [], cold: ['a'], plains: ['a'], arid: ['a'], coast: ['a'], forest: [] };
    expect(missingClimates({ climateMap: map as never })).toEqual(['hot', 'forest']);
  });

  it('input actions (C23), talent allowance (C25), combo tiers, content kinds', () => {
    expect(INPUT_ACTIONS).toContain('run');
    expect(TALENT_ALLOWANCE).toEqual({ capstones: 1, tier4: 2 });
    expect(comboResolutionsFor(2)).toEqual(['sequential']);
    expect(comboResolutionsFor(3)).toEqual(['conditional', 'reactive']);
    expect(comboResolutionsFor(4)).toEqual(['signature']);
    expect(CONTENT_KINDS).toHaveLength(16);
  });
});

describe('helpers', () => {
  it('type chart lookups default to 1×', () => {
    const chart = { fire: { grass: 2 as const }, grass: { fire: 0.5 as const } };
    expect(matchup(chart, 'fire', 'grass')).toBe(2);
    expect(matchup(chart, 'water', 'grass')).toBe(1);
    expect(mutualSuperEffectivePairs(chart)).toEqual([]);
    expect(mutualSuperEffectivePairs({ dark: { light: 2 }, light: { dark: 2 } })).toEqual([
      ['dark', 'light'],
    ]);
    expect(mutualSuperEffectivePairs({ dragon: { dragon: 2 } })).toEqual([]);
  });

  it('captureRegion reads the permanent capture region', () => {
    expect(captureRegion({ capture: { regionId: 'fjord' } as never })).toBe('fjord');
  });
});
