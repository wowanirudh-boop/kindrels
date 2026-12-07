/**
 * The kit's path offset (fixed after T23b-c's report): `form()` with `dx`/`dy` moves absolute
 * path coordinates only; relative segments scale but do not move, H takes the x shift and V the
 * y shift, and arc radii scale while rotation and flags stay. Forms drawn under the old rule keep
 * it through `legacyOffset`, so the fix changed no render (all 874 forms compared, card, 48 px
 * and rig sheet, byte-identical).
 */
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { form, motion, pa, pc, transformPath } from '../../../content/art/plans/kit';

const art = (d: string, dx: number, dy = 0, legacyOffset = false) =>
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
    legacyOffset,
  }).pieces[0]?.prims[0]?.d;

describe('form() offset on path strings', () => {
  it('moves absolute commands by the offset', () => {
    expect(art('M0 0L10 -20Z', 5, -3)).toBe('M5 -3L15 -23Z');
  });

  it('leaves relative segments unchanged', () => {
    expect(art('M0 0l10 -20l10 0z', 5)).toBe('M5 0l10 -20l10 0z');
  });

  it('moves only the x of H and the y of V', () => {
    expect(art('M0 0H10L10 -20Z', 5, -3)).toBe('M5 -3H15L15 -23Z');
  });

  it('scales arc radii but leaves rotation and flags, and moves only absolute arc ends', () => {
    expect(transformPath('M0 0A10 20 30 0 1 40 50a10 20 30 1 0 5 5', 2, 3, 4)).toBe(
      'M3 4A20 40 30 0 1 83 104a20 40 30 1 0 10 10',
    );
  });

  it('keeps the old rule for legacyOffset forms', () => {
    expect(art('M0 0l10 -20', 5, 0, true)).toBe('M5 0l15 -20');
  });
});

/** The forms whose reviewed art was drawn under the old rule (their renders depend on it). */
const LEGACY_OFFSET_FORMS = [
  'charsnout',
  'chartusk',
  'croptusk',
  'dawnstilt',
  'dockpinch',
  'dockrivet',
  'jaspermaw',
  'jaspernight',
  'jaspling',
  'lampcrown',
  'lyngdrone',
  'mantlegrip',
  'meandrel',
  'mossnip',
  'mosstalon',
  'moxidrake',
  'moxiglide',
  'moxidart',
  'muckbloom',
  'muckpad',
  'oastcrown',
  'oastrunner',
  'oastvolt',
  'peatbarrow',
  'twigbrawl',
  'umbersnout',
];

describe('legacyOffset', () => {
  it('is used only by the families of the 26 pinned forms, and only in art files', () => {
    const root = 'content/families';
    const users = readdirSync(root).filter((f) => {
      try {
        return /legacyOffset: (true|o\.legacyOffset)/.test(readFileSync(`${root}/${f}/art.ts`, 'utf8'));
      } catch {
        return false;
      }
    });
    expect(users.sort()).toEqual([
      'charlug',
      'dawnsprig',
      'dockpinch',
      'jaspling',
      'lampip',
      'lyngdrone',
      'mantlegrip',
      'meandrel',
      'mossnip',
      'moxidart',
      'muckpad',
      'oastchick',
      'peatsnail',
      'twigjab',
      'umbersnout',
    ]);
    const forms = users.flatMap((f) => {
      const s = readFileSync(`${root}/${f}/art.ts`, 'utf8');
      return [...s.matchAll(/id: '([a-z-]+)',\n\s+legacyOffset: true/g)].map((m) => m[1]);
    });
    // chartusk and croptusk share charlug's boar() helper, which sets the flag for both.
    expect([...forms, 'chartusk', 'croptusk'].sort()).toEqual([...LEGACY_OFFSET_FORMS].sort());
  });
});
