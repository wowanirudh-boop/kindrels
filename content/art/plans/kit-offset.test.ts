/**
 * Known kit bug (reported by T23b-c, not fixed in this batch): `form()` with a `dx`/`dy` offset
 * adds the offset to every number of a path string by position, so relative segments (`l`, `c`,
 * `q` …) drift by the offset once per segment, and `H`/`V`/`A` commands shift the x/y alternation.
 * The `.fails` tests state the correct behaviour; when the kit is fixed they start passing and
 * must lose `.fails`.
 */
import { describe, expect, it } from 'vitest';
import { form, motion, pa, pc } from './kit';

const art = (d: string, dx: number, dy = 0) =>
  form({
    id: 'probe',
    family: 'probe',
    plan: 'round',
    cls: 's',
    palette: { base: '#556677', second: '#DDCCBB', accent: '#AA3322' },
    pieces: [pc('body', 'body', 1, pa('base', d))],
    eyes: { style: 'round', at: [[0, -60]], size: 10 },
    head: [0, -60],
    mouth: [10, -50],
    center: [0, -50],
    motion: motion('breathe', 'slam', 0.3, 0.02),
    anatomy: [],
    hook: 'probe',
    dx,
    dy,
  }).pieces[0]?.prims[0]?.d;

describe('form() offset on path strings', () => {
  it('moves absolute commands by the offset', () => {
    expect(art('M0 0L10 -20Z', 5, -3)).toBe('M5 -3L15 -23Z');
  });

  it.fails('leaves relative segments unchanged (today they gain the offset)', () => {
    expect(art('M0 0l10 -20l10 0z', 5)).toBe('M5 0l10 -20l10 0z');
  });

  it.fails('moves only the x of H and the y of V (today the alternation shifts)', () => {
    expect(art('M0 0H10L10 -20Z', 5, -3)).toBe('M5 -3H15L15 -23Z');
  });
});
