import type { FormArtModule, PaletteSlot, Prim } from '../../../src/contracts/art';
import { aLeg, type XY } from '../../art/plans/arachnid';
import { ca, claws, el, form, lw, motion, pc, provenance, px, sub } from '../../art/plans/kit';

const family = 'tenebrit';
/** Plum-black soot body, pale rose leg bands, magenta chevrons, soot-black far legs. */
const palette = { base: '#5A2850', second: '#E9C8DC', accent: '#E0407A', extra: '#1E1420' };

/**
 * A harvestman's body: one fused oval (no waist), an eye turret on top, short palps and fangs at
 * the front, magenta chevrons along the back.
 */
function pill(x: number, y: number, rx: number, ry: number, tilt: number): Prim[] {
  const t = (tilt * Math.PI) / 180;
  const P = (u: number, v: number): XY => [
    Math.round(x + u * Math.cos(t) - v * Math.sin(t)),
    Math.round(y + u * Math.sin(t) + v * Math.cos(t)),
  ];
  const [tx, ty] = P(rx * 0.35, -ry * 0.95);
  const [fx, fy] = P(rx * 0.92, ry * 0.3);
  return [
    el('base', x, y, rx, ry, tilt),
    sub(el('base', tx, ty, 11, 9, tilt), 0.5),
    lw(
      `M${P(-rx * 0.8, 0).join(' ')}Q${P(-rx * 0.2, ry * 0.5).join(' ')} ${P(rx * 0.6, ry * 0.2).join(' ')}`,
      0.5,
    ),
    sub(ca('base', fx, fy, fx + 14, fy + 14, 7, 6), 0.5),
    ...claws('second', [[fx + 14, fy + 18]], 11, 120, 0.4),
  ];
}

/**
 * A defensive spine off the rear of the body: a magenta thorn `len` long jutting back along `deg`
 * and curling up at the tip, with a short barb on its upper edge.
 */
function spine(x: number, y: number, len: number, deg: number): Prim[] {
  const a = (deg * Math.PI) / 180;
  const m: XY = [Math.round(x + Math.cos(a) * len * 0.45), Math.round(y + Math.sin(a) * len * 0.45 - 4)];
  return [
    ...claws('accent', [[x, y]], len, deg, 0.35),
    ...claws('accent', [m], Math.round(len * 0.4), deg + 40, 0.3),
  ];
}

/** Chevrons: one marking on the back, magenta. */
const CHEV = { kind: 'stripes', fill: 'accent', n: 3, size: 0.24, angle: 70 } as const;

/**
 * Harvestman legs on a ground ellipse: each leg leaves the body at angle `deg` (0 = forward, 90 =
 * towards the viewer), climbs to a high knee and drops to a foot on the ellipse (cx, cy, rx, ry),
 * so near feet sit low and far feet high and the eight legs never stand as parallel columns.
 * Legs stay at the 10-unit minimum thickness: the small body is the mass.
 */
function fan(
  body: XY,
  foot: [number, number, number, number],
  degs: number[],
  lift: number,
  band?: PaletteSlot,
): Prim[] {
  const [cx, cy, rx, ry] = foot;
  return degs.flatMap((deg) => {
    const a = (deg * Math.PI) / 180;
    const f: XY = [Math.round(cx + rx * Math.cos(a)), Math.round(cy + ry * Math.sin(a))];
    const h: XY = [Math.round(body[0] + 12 * Math.cos(a)), Math.round(body[1] + 8 + 5 * Math.sin(a))];
    const k: XY = [Math.round(h[0] + (f[0] - h[0]) * 0.4), Math.round(Math.min(h[1], f[1]) - lift)];
    const n: XY = [Math.round(h[0] + (f[0] - h[0]) * 0.82), Math.round(k[1] + (f[1] - k[1]) * 0.45)];
    return aLeg('base', [h, k, n, f], 5.2, band ? { band } : {});
  });
}

const tenebrit = form({
  id: 'tenebrit',
  family,
  plan: 'arachnid',
  cls: 's',
  surface: 'chitin',
  palette,
  pieces: [
    pc('legsF', 'legBF', 1, ...fan([0, -112], [0, -46, 114, 40], [-22, -64, -116, -158], 84)),
    px('body', 'body', 3, { role: 'hook', marking: CHEV }, ...pill(0, -112, 40, 29, -4)),
    pc('legsN', 'legBN', 4, ...fan([0, -112], [0, -46, 116, 41], [166, 126, 54, 14], 76, 'second')),
    pc('spine', 'body', 5, ...spine(-34, -114, 42, -172)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [8, -142],
      [20, -141],
    ],
    size: 19,
  },
  head: [14, -132],
  mouth: [44, -96],
  center: [0, -112],
  dy: 8,
  motion: motion('breathe', 'pounce', 0.55, 0.035),
  anatomy: ['legs', 'jaws', 'stinger'],
  hook: 'a plum pill body with magenta chevrons, slung high between eight very long, thin bent legs',
});

/* Tenebrach: a much bigger body bobbed down almost to the ground, knees towering above it, the long second legs raised as feelers. */
const tenebrach = form({
  id: 'tenebrach',
  family,
  plan: 'arachnid',
  cls: 'l',
  surface: 'chitin',
  palette,
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...fan([0, -62], [0, -40, 112, 34], [-20, -118, -160], 132),
      ...aLeg(
        'base',
        [
          [10, -70],
          [40, -150],
          [84, -196],
          [112, -186],
        ],
        5.2,
      ),
    ),
    px('body', 'body', 3, { role: 'hook', marking: CHEV }, ...pill(0, -62, 56, 38, -6)),
    pc(
      'legsN',
      'legBN',
      4,
      ...fan([0, -62], [0, -40, 114, 36], [164, 124, 16], 138, 'second'),
      ...aLeg(
        'base',
        [
          [20, -70],
          [34, -156],
          [66, -204],
          [100, -212],
        ],
        5.2,
        { band: 'second' },
      ),
    ),
    pc('spine', 'body', 5, ...spine(-48, -76, 44, -166)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [14, -102],
      [28, -100],
    ],
    size: 21,
  },
  head: [22, -92],
  mouth: [62, -48],
  center: [0, -70],
  dy: 3,
  motion: motion('breathe', 'pounce', 0.45, 0.04),
  anatomy: ['legs', 'jaws', 'stinger'],
  hook: 'a big chevroned pill body bobbed low between towering knees, the long second legs raised as feelers',
});

export default {
  provenance: provenance('content/families/tenebrit/brief.ts', 'T23c', 2),
  arts: [tenebrit, tenebrach],
} satisfies FormArtModule;
