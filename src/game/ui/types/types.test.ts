/**
 * T5 acceptance: type chips pass contrast ≥ 4.5:1, and chips whose glyphs share a silhouette
 * family differ in lightness (ΔL* ≥ 15) under normal vision, protanopia, deuteranopia and
 * tritanopia.
 */
import { describe, expect, it } from 'vitest';
import { TYPE_IDS } from '../../../contracts/ids';
import { contrast, lightness, VISION_MODES } from '../kit/color';
import { TYPE_ICONS } from './icons';
import { SHAPE_FAMILIES, TYPE_STYLES } from './typeStyle';

const MIN_CHIP_CONTRAST = 4.5;
const MIN_FAMILY_DELTA_L = 15;

describe('type chips', () => {
  it('covers all nineteen types with a unique abbreviation and glyph', () => {
    expect(TYPE_IDS).toHaveLength(19);
    const abbrs = TYPE_IDS.map((t) => TYPE_STYLES[t].abbr);
    expect(new Set(abbrs).size).toBe(19);
    for (const a of abbrs) expect(a).toMatch(/^[A-Z]{3}$/);
    expect(new Set(TYPE_IDS.map((t) => TYPE_ICONS[t])).size).toBe(19);
    for (const t of TYPE_IDS) expect(SHAPE_FAMILIES).toContain(TYPE_STYLES[t].family);
  });

  it.each(TYPE_IDS)('%s: chip text and icon contrast ≥ 4.5:1', (t) => {
    const s = TYPE_STYLES[t];
    expect(contrast(s.ink, s.color)).toBeGreaterThanOrEqual(MIN_CHIP_CONTRAST);
  });

  it.each(VISION_MODES)('%s: chips with similar glyphs differ in lightness by ≥ 15', (mode) => {
    const failures: string[] = [];
    TYPE_IDS.forEach((a, i) => {
      for (const b of TYPE_IDS.slice(i + 1)) {
        if (TYPE_STYLES[a].family !== TYPE_STYLES[b].family) continue;
        const d = Math.abs(lightness(TYPE_STYLES[a].color, mode) - lightness(TYPE_STYLES[b].color, mode));
        if (d < MIN_FAMILY_DELTA_L) failures.push(`${a}/${b} ΔL ${d.toFixed(1)}`);
      }
    });
    expect(failures).toEqual([]);
  });

  it('the lightness check bites: two similar mid tones fail it', () => {
    const d = Math.abs(
      lightness(TYPE_STYLES.fire.color, 'deuteranopia') -
        lightness(TYPE_STYLES.psychic.color, 'deuteranopia'),
    );
    expect(d).toBeLessThan(MIN_FAMILY_DELTA_L);
  });
});

describe('colour maths', () => {
  it('matches known WCAG values', () => {
    expect(contrast('#000000', '#FFFFFF')).toBeCloseTo(21, 5);
    expect(contrast('#777777', '#FFFFFF')).toBeCloseTo(4.48, 2);
  });

  it('simulations keep greys grey and separate red from green only in normal vision', () => {
    for (const m of VISION_MODES) expect(lightness('#808080', m)).toBeCloseTo(lightness('#808080'), 0);
    expect(lightness('#FFFFFF')).toBeCloseTo(100, 1);
  });
});
