/**
 * The type chart (combat draft §3.5; design document §16 v0.51–v0.53). The expected table is
 * written out here independently of content/types, one line per attacking type.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT, CONTENT_ISSUES } from '../../../content/index';
import { TYPE_IDS, type TypeId } from '../../../src/contracts/ids';
import {
  type Matchup,
  matchup,
  mutualSuperEffectivePairs,
  type TypeChart,
} from '../../../src/contracts/typechart';
import { chartCounts, effectiveness, immunities } from '../../../src/engine/battle/types';

const chart = CONTENT.typeChart;

/** attacker: 2× targets | ½× targets | 0× targets. */
const SPEC: Record<TypeId, string> = {
  normal: ' | rock metal | ghost',
  fire: 'grass ice bug metal | fire water dragon rock astra | ',
  water: 'fire terra rock | water grass dragon | ',
  grass: 'water terra rock | fire grass poison bug dragon air metal | ',
  electric: 'water air | grass electric dragon astra | terra',
  ice: 'grass dragon terra air | fire water ice metal astra | ',
  poison: 'grass light | poison ghost terra rock | metal',
  bug: 'grass psychic dark | fire poison fighting ghost air metal light | ',
  fighting: 'normal ice dark rock metal astra | poison bug psychic air light | ghost',
  psychic: 'poison fighting | psychic metal astra | dark',
  dark: 'psychic ghost astra | fighting dark light | ',
  ghost: 'psychic ghost | dark | normal',
  dragon: 'dragon | metal | light',
  terra: 'fire electric poison rock metal | grass bug | air',
  rock: 'fire ice bug air | fighting terra metal | ',
  air: 'grass bug fighting | electric rock metal astra | ',
  metal: 'ice rock light astra | fire water electric metal | ',
  light: 'fighting dark dragon | fire poison metal astra | ',
  astra: 'light dragon ghost | metal air dark astra | ',
};

function specChart(): TypeChart {
  const out: Partial<Record<TypeId, Partial<Record<TypeId, Matchup>>>> = {};
  for (const a of TYPE_IDS) {
    const [two, half, zero] = SPEC[a].split('|').map((s) => s.trim().split(/\s+/).filter(Boolean)) as [
      TypeId[],
      TypeId[],
      TypeId[],
    ];
    const row: Partial<Record<TypeId, Matchup>> = {};
    for (const d of two) row[d] = 2;
    for (const d of half) row[d] = 0.5;
    for (const d of zero) row[d] = 0;
    out[a] = row;
  }
  return out;
}

const attackersAt = (d: TypeId, m: number) => TYPE_IDS.filter((a) => matchup(chart, a, d) === m);
const targetsAt = (a: TypeId, m: number) => TYPE_IDS.filter((d) => matchup(chart, a, d) === m);

describe('the nineteen-type chart', () => {
  it('registers through the content registry without issues', () => {
    expect(CONTENT_ISSUES).toEqual([]);
    expect(Object.keys(chart).sort()).toEqual([...TYPE_IDS].sort());
  });

  it('equals the specified table, entry for entry', () => {
    const spec = specChart();
    for (const a of TYPE_IDS)
      for (const d of TYPE_IDS) expect([a, d, matchup(chart, a, d)]).toEqual([a, d, matchup(spec, a, d)]);
    expect(chart).toEqual(spec);
  });

  it('has 136 non-neutral entries and 8 immunities', () => {
    expect(chartCounts(chart)).toEqual({ nonNeutral: 136, immunities: 8, superEffective: 57, resisted: 71 });
    expect(immunities(chart)).toEqual([
      ['normal', 'ghost'],
      ['electric', 'terra'],
      ['poison', 'metal'],
      ['fighting', 'ghost'],
      ['psychic', 'dark'],
      ['ghost', 'normal'],
      ['dragon', 'light'],
      ['terra', 'air'],
    ]);
  });

  it('has no pair of types that is 2× in both directions', () => {
    expect(mutualSuperEffectivePairs(chart)).toEqual([]);
  });

  it('gives Astra the §16 v0.53 matchups and no immunities', () => {
    expect(targetsAt('astra', 2)).toEqual(['ghost', 'dragon', 'light']);
    expect(targetsAt('astra', 0.5)).toEqual(['dark', 'air', 'metal', 'astra']);
    expect(attackersAt('astra', 2)).toEqual(['fighting', 'dark', 'metal']);
    expect(attackersAt('astra', 0.5)).toEqual([
      'fire',
      'electric',
      'ice',
      'psychic',
      'air',
      'light',
      'astra',
    ]);
    expect(targetsAt('astra', 0)).toEqual([]);
    expect(attackersAt('astra', 0)).toEqual([]);
  });

  it('gives Light the genre fairy-like matchups (plus Astra)', () => {
    expect(targetsAt('light', 2)).toEqual(['fighting', 'dark', 'dragon']);
    expect(targetsAt('light', 0.5)).toEqual(['fire', 'poison', 'metal', 'astra']);
    expect(attackersAt('light', 2)).toEqual(['poison', 'metal', 'astra']);
    expect(attackersAt('light', 0.5)).toEqual(['bug', 'fighting', 'dark']);
    expect(attackersAt('light', 0)).toEqual(['dragon']);
  });

  it('has the side effects §16 v0.53 lists', () => {
    expect(attackersAt('dragon', 2)).toEqual(['ice', 'dragon', 'light', 'astra']);
    expect(attackersAt('ghost', 2)).toEqual(['dark', 'ghost', 'astra']);
    expect(attackersAt('air', 2)).toEqual(['electric', 'ice', 'rock']);
  });

  it('multiplies dual types', () => {
    expect(effectiveness(chart, 'electric', ['water', 'air'])).toBe(4);
    expect(effectiveness(chart, 'fighting', ['normal', 'astra'])).toBe(4);
    expect(effectiveness(chart, 'grass', ['fire', 'air'])).toBe(0.25);
    expect(effectiveness(chart, 'fire', ['water', 'grass'])).toBe(1);
    expect(effectiveness(chart, 'astra', ['dragon', 'metal'])).toBe(1);
    expect(effectiveness(chart, 'electric', ['water', 'terra'])).toBe(0);
    expect(effectiveness(chart, 'terra', ['metal', 'air'])).toBe(0);
    expect(effectiveness(chart, 'ice', ['dragon', 'air'])).toBe(4);
    expect(effectiveness(chart, null, ['ghost'])).toBe(1);
  });
});
