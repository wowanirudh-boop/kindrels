import type { FormArtModule, PaletteSlot, Prim } from '../../../src/contracts/art';
import { aLeg, type XY } from '../../art/plans/arachnid';
import { growingStages } from '../../art/plans/growth';
import { ca, claws, el, form, lw, mk, motion, pa, pc, provenance, px, sub } from '../../art/plans/kit';

const family = 'tenebrit';
/** Soot-black body, pale sulphur leg bands, sulphur warning chevrons and thorn, coal-black far legs. */
const palette = { base: '#2E2A2D', second: '#F3E07A', accent: '#E8B81A', extra: '#141113' };
const r1 = (v: number) => Math.round(v);

/**
 * A harvestman's body: one fused round oval (no waist) that is the creature's visual mass, a
 * raised eye turret on top, and short palps at the front. `P` maps body-local (u, v) to art units.
 */
function frame(x: number, y: number, tilt: number) {
  const t = (tilt * Math.PI) / 180;
  return (u: number, v: number): XY => [
    r1(x + u * Math.cos(t) - v * Math.sin(t)),
    r1(y + u * Math.sin(t) + v * Math.cos(t)),
  ];
}

function pill(x: number, y: number, rx: number, ry: number, tilt: number, turret: number): Prim[] {
  const P = frame(x, y, tilt);
  const [tx, ty] = P(rx * 0.3, -ry * 0.92);
  return [
    el('base', x, y, rx, ry, tilt),
    sub(el('base', tx, ty, turret, turret * 0.8, tilt), 0.5),
    lw(
      `M${P(-rx * 0.78, ry * 0.1).join(' ')}Q${P(-rx * 0.1, ry * 0.62).join(' ')} ${P(rx * 0.7, ry * 0.25).join(' ')}`,
      0.5,
    ),
  ];
}

/** Small palps tipped with pale fangs (Tenebrit). */
function palps(x: number, y: number): Prim[] {
  return [
    sub(ca('base', x, y, x + 12, y + 14, 7, 6), 0.5),
    ...claws('second', [[x + 12, y + 18]], 11, 120, 0.4),
  ];
}

/**
 * A defensive thorn off the rear of the body: a sulphur spine `len` long jutting back along `deg`
 * and curling up at the tip, with a short barb on its upper edge.
 */
function spine(x: number, y: number, len: number, deg: number): Prim[] {
  const a = (deg * Math.PI) / 180;
  const m: XY = [r1(x + Math.cos(a) * len * 0.45), r1(y + Math.sin(a) * len * 0.45 - 4)];
  return [
    ...claws('accent', [[x, y]], len, deg, 0.35),
    ...claws('accent', [m], r1(len * 0.4), deg + 40, 0.3),
  ];
}

/** Sulphur warning chevrons across the back. */
const CHEV = { kind: 'stripes', fill: 'accent', n: 3, size: 0.14, angle: 70 } as const;

/**
 * Harvestman legs on a ground ellipse: each leg leaves the underside of the body at angle `deg`
 * (0 = forward, 90 = towards the viewer), climbs to a knee just above the body's rim and drops to
 * a foot on the ellipse (cx, cy, rx, ry), so near feet sit low and far feet high and the legs
 * splay in depth instead of standing as parallel columns.
 */
function fan(
  body: XY,
  foot: [number, number, number, number],
  degs: number[],
  lift: number,
  r: number,
  band?: PaletteSlot,
): Prim[] {
  const [cx, cy, rx, ry] = foot;
  return degs.flatMap((deg) => {
    const a = (deg * Math.PI) / 180;
    const f: XY = [r1(cx + rx * Math.cos(a)), r1(cy + ry * Math.sin(a))];
    const h: XY = [r1(body[0] + 22 * Math.cos(a)), r1(body[1] + 14 + 6 * Math.sin(a))];
    const k: XY = [r1(h[0] + (f[0] - h[0]) * 0.5), r1(Math.min(h[1], f[1]) - lift)];
    const n: XY = [r1(h[0] + (f[0] - h[0]) * 0.86), r1(k[1] + (f[1] - k[1]) * 0.5)];
    return aLeg('base', [h, k, n, f], r, band ? { band } : {});
  });
}

/* Tenebrit: a round soot body held low on short, bent legs splayed all round. */
const tenebrit = form({
  id: 'tenebrit',
  family,
  plan: 'arachnid',
  cls: 's',
  surface: 'chitin',
  palette,
  pieces: [
    pc('legsF', 'legBF', 1, ...fan([0, -84], [0, -40, 100, 32], [-26, -68, -112, -154], 30, 5.6)),
    px(
      'body',
      'body',
      3,
      { role: 'hook', marking: CHEV },
      ...pill(0, -84, 54, 42, -4, 16),
      ...palps(46, -72),
    ),
    pc('legsN', 'legBN', 4, ...fan([0, -84], [0, -40, 104, 34], [162, 122, 58, 18], 26, 6.4, 'second')),
    pc('spine', 'body', 5, ...spine(-50, -88, 34, -172)),
  ],
  eyes: {
    style: 'round',
    iris: 'second',
    at: [
      [12, -128],
      [28, -126],
    ],
    size: 22,
  },
  head: [20, -120],
  mouth: [52, -60],
  center: [0, -84],
  dy: 6,
  motion: motion('breathe', 'pounce', 0.55, 0.035),
  anatomy: ['legs', 'jaws', 'stinger'],
  hook: 'a round soot-black body with sulphur chevrons, held low on short bent legs splayed all round',
});

/** Tenebrach's bared fangs: two sulphur chelicerae spread apart, each with a long pale curved fang. */
function bared(x: number, y: number): Prim[] {
  return [
    ca('accent', x - 4, y, x - 2, y + 24, 8, 7),
    ...claws('second', [[x - 2, y + 26]], 18, 150, 0.45),
    sub(ca('accent', x + 10, y - 2, x + 16, y + 20, 8, 7), 0.5),
    ...claws('second', [[x + 16, y + 22]], 18, 130, 0.45),
  ];
}

/** Tenebrach's saddle: a broad sulphur blaze across the back, edged in teeth. */
function saddle(x: number, y: number, rx: number, ry: number, tilt: number): Prim {
  const P = frame(x, y, tilt);
  const pts: XY[] = [
    P(-rx * 0.8, -ry * 0.45),
    P(-rx * 0.45, -ry * 0.9),
    P(-rx * 0.1, -ry * 0.62),
    P(rx * 0.22, -ry * 0.94),
    P(rx * 0.55, -ry * 0.62),
    P(rx * 0.42, -ry * 0.1),
    P(rx * 0.12, ry * 0.3),
    P(-rx * 0.15, -ry * 0.02),
    P(-rx * 0.45, ry * 0.32),
    P(-rx * 0.82, ry * 0.05),
  ];
  return mk(pa('second', `M${pts.map((p) => p.join(' ')).join('L')}Z`));
}

/* Tenebrach: rears up in defence, front legs raised, bared fangs, a sulphur saddle on its back. */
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
      ...fan([0, -96], [-6, -40, 104, 32], [-60, -110, -156], 30, 6),
      ...aLeg(
        'base',
        [
          [30, -112],
          [66, -172],
          [98, -190],
          [112, -170],
        ],
        6,
      ),
    ),
    px('body', 'body', 3, { role: 'hook' }, ...pill(-6, -96, 66, 50, -16, 18), saddle(-6, -96, 66, 50, -16)),
    pc(
      'legsN',
      'legBN',
      4,
      ...fan([0, -96], [-6, -40, 108, 34], [164, 120, 70], 26, 7, 'second'),
      ...aLeg(
        'base',
        [
          [38, -104],
          [66, -152],
          [102, -154],
          [114, -130],
        ],
        7,
        { band: 'second' },
      ),
    ),
    pc('spine', 'body', 5, ...spine(-64, -88, 38, -160)),
    pc('fangs', 'body', 6, ...bared(56, -82)),
  ],
  eyes: {
    style: 'round',
    iris: 'second',
    at: [
      [12, -150],
      [30, -152],
    ],
    size: 24,
  },
  head: [20, -144],
  mouth: [62, -60],
  center: [0, -96],
  dy: 3,
  motion: motion('breathe', 'pounce', 0.45, 0.04),
  anatomy: ['legs', 'jaws', 'stinger'],
  hook: 'a reared soot-black body with a broad sulphur saddle, bared fangs and two front legs raised in defence',
});

export default {
  provenance: provenance('content/families/tenebrit/brief.ts', 'T23c', 3),
  arts: growingStages([tenebrit, tenebrach], ['tenebloom', 0, 1, 0, -1, 'm']),
} satisfies FormArtModule;
