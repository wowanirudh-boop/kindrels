import { describe, expect, it } from 'vitest';
import { contrast, inkOn } from './color';
import { STATUS_LOOK } from './display';
import { COLOR, motionMs, REDUCED_MAX_MS, TYPE_SCALE, tokenVars } from './tokens';

describe('tokens', () => {
  it('body text pairs reach 4.5:1 (WCAG 2.2 AA)', () => {
    const pairs: Array<[string, string]> = [
      [COLOR.ink, COLOR.paper],
      [COLOR.ink, COLOR.card],
      [COLOR.ink, COLOR.paperDeep],
      [COLOR.inkSoft, COLOR.paper],
      [COLOR.inkSoft, COLOR.card],
      [COLOR.inkSoft, COLOR.paperDeep],
      [COLOR.accentInk, COLOR.accent],
      [COLOR.light, COLOR.danger],
      [COLOR.paper, COLOR.ink],
      [COLOR.accent, COLOR.paper],
    ];
    for (const [fg, bg] of pairs) expect(contrast(fg, bg), `${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
  });

  it('the focus ring (gold between dark edges) stands out on every surface', () => {
    for (const bg of [COLOR.paper, COLOR.card, COLOR.ink, COLOR.accent, '#000000', '#FFFFFF'])
      expect(Math.max(contrast(COLOR.focus, bg), contrast(COLOR.focusEdge, bg))).toBeGreaterThanOrEqual(3);
    expect(contrast(COLOR.focus, COLOR.focusEdge)).toBeGreaterThanOrEqual(3);
  });

  it('status chips reach 4.5:1', () => {
    for (const [s, look] of Object.entries(STATUS_LOOK))
      expect(contrast(inkOn(look.color, COLOR.dark, COLOR.light), look.color), s).toBeGreaterThanOrEqual(4.5);
  });

  it('scales motion by the setting', () => {
    expect(motionMs(320, 'full')).toBe(320);
    expect(motionMs(320, 'reduced')).toBe(REDUCED_MAX_MS);
    expect(motionMs(320, 'minimal')).toBe(0);
  });

  it('exposes the scale, text size and contrast as CSS variables', () => {
    const v = tokenVars(0.72, { textScale: 1.5, highContrast: true, motion: 'minimal' });
    expect(v['--kr-dp']).toBe('0.72px');
    expect(v['--kr-text']).toBe('1.5');
    expect(v['--kr-border']).toBe('3');
    expect(v['--kr-dur-slow']).toBe('0ms');
    expect(v['--kr-ink']).toBe(COLOR.ink);
    expect(Object.values(TYPE_SCALE)).toEqual([12, 14, 16, 20, 26, 34]);
  });
});
