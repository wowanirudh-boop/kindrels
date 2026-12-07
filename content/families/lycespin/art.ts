import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { aLeg, carapace, fangs, type XY } from '../../art/plans/arachnid';
import { ci, el, form, lf, lw, mk, motion, pa, pc, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'lycespin';
/** Heather pink body, deep plum leg bands and lace core, cream lace, dew cyan. */
const palette = { base: '#DC86B6', second: '#5C2452', accent: '#F8ECDD', extra: '#8FD8EA' };
const r0 = (v: number) => Math.round(v);

/** A long crab arm (leg pair I or II): pink with a plum band below the knee and a plum tip. */
const arm = (pts: XY[], r: number) => aLeg('base', pts, r, { band: 'second', claw: 'second' });
/** A short rear leg. */
const stub = (pts: XY[], r: number, near: boolean) => aLeg('base', pts, r, near ? { band: 'second' } : {});

/** A silk thread through points, as a thin ribbon. */
const silk = (pts: XY[], r = 5.2) =>
  pa('accent', tube(pts.map(([x, y]) => [x, y, r] as [number, number, number])));

/** Dew beads along a thread. */
const dew = (pts: [number, number, number][]) => pts.map(([x, y, r]) => sub(ci('extra', x, y, r), 0.4));

/**
 * The lace folium on the wide flat abdomen: a cream leaf with a plum core and scalloped lace
 * edges along both flanks.
 */
function lace(x0: number, y0: number, x1: number, y1: number, w: number): Prim[] {
  const out: Prim[] = [
    mk(lf('accent', x0, y0, x1, y1, w, 0)),
    mk(
      lf(
        'second',
        x0 + (x1 - x0) * 0.16,
        y0 + (y1 - y0) * 0.16,
        x1 - (x1 - x0) * 0.14,
        y1 - (y1 - y0) * 0.14,
        w * 0.36,
        0,
      ),
    ),
  ];
  const dx = (x1 - x0) / 5;
  const dy = (y1 - y0) / 5;
  const len = Math.hypot(dx, dy);
  const nx = (-dy / len) * w * 0.5;
  const ny = (dx / len) * w * 0.5;
  let d = '';
  for (const s of [1, -1])
    for (let i = 1; i < 5; i++) {
      const t = 1 - Math.abs(i - 2.5) / 2.5;
      const cx = x0 + dx * i + s * nx * (0.55 + 0.45 * t);
      const cy = y0 + dy * i + s * ny * (0.55 + 0.45 * t);
      d += `M${r0(cx - dx * 0.4)} ${r0(cy - dy * 0.4)}Q${r0(cx + s * nx * 0.4)} ${r0(cy + s * ny * 0.4)} ${r0(cx + dx * 0.4)} ${r0(cy + dy * 0.4)}`;
    }
  out.push(lw(d, 0.55));
  return out;
}

const lycespin = form({
  id: 'lycespin',
  family,
  plan: 'arachnid',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...arm(
        [
          [36, -62],
          [44, -124],
          [74, -152],
          [98, -150],
        ],
        6,
      ),
      ...arm(
        [
          [32, -54],
          [76, -76],
          [108, -64],
          [118, -40],
        ],
        6,
      ),
      ...stub(
        [
          [4, -48],
          [-20, -78],
          [-30, -46],
          [-30, -18],
        ],
        5.6,
        false,
      ),
      ...stub(
        [
          [-2, -50],
          [-50, -86],
          [-80, -54],
          [-88, -18],
        ],
        5.6,
        false,
      ),
    ),
    px(
      'abdomen',
      'tail1',
      2,
      { surface: 'glossy' },
      el('base', -38, -60, 54, 38, -6),
      ...lace(-84, -56, 4, -66, 40),
    ),
    pc(
      'body',
      'body',
      3,
      ...carapace('base', 30, -50, 28, 22, -6),
      ...fangs('base', 'second', 50, -40, 0.8, 16),
    ),
    pc(
      'legsN',
      'legBN',
      4,
      ...stub(
        [
          [2, -40],
          [-36, -86],
          [-66, -48],
          [-82, -5],
        ],
        6.4,
        true,
      ),
      ...stub(
        [
          [12, -38],
          [-2, -80],
          [-18, -42],
          [-28, -5],
        ],
        6.4,
        true,
      ),
    ),
    px(
      'arms',
      'legFN',
      5,
      { role: 'hook' },
      ...arm(
        [
          [40, -54],
          [58, -112],
          [94, -134],
          [116, -124],
        ],
        7,
      ),
      ...arm(
        [
          [36, -42],
          [78, -62],
          [108, -40],
          [116, -14],
        ],
        7,
      ),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [34, -60],
      [50, -58],
    ],
    size: 20,
    iris: 'second',
  },
  head: [36, -56],
  mouth: [54, -24],
  center: [-6, -70],
  dx: -12,
  motion: motion('breathe', 'pounce', 0.55, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'two pairs of long pink crab arms held wide open in ambush over a wide lace-backed abdomen',
});

const lyceweaver = form({
  id: 'lyceweaver',
  family,
  plan: 'arachnid',
  cls: 'm',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...arm(
        [
          [24, -96],
          [22, -158],
          [48, -200],
          [76, -206],
        ],
        6.4,
      ),
      ...arm(
        [
          [30, -86],
          [70, -108],
          [102, -108],
          [116, -90],
        ],
        6.4,
      ),
      ...stub(
        [
          [-2, -66],
          [-30, -84],
          [-44, -46],
          [-44, -18],
        ],
        5.8,
        false,
      ),
      ...stub(
        [
          [-8, -64],
          [-60, -92],
          [-88, -56],
          [-94, -18],
        ],
        5.8,
        false,
      ),
    ),
    px(
      'abdomen',
      'tail1',
      2,
      { surface: 'glossy' },
      el('base', -40, -76, 52, 38, 16),
      ...lace(-84, -62, -2, -88, 40),
    ),
    pc(
      'body',
      'body',
      3,
      ...carapace('base', 18, -96, 28, 24, -40),
      ...fangs('base', 'second', 40, -96, 0.8, 16),
    ),
    pc(
      'legsN',
      'legBN',
      4,
      ...stub(
        [
          [-4, -56],
          [-42, -96],
          [-72, -56],
          [-84, -5],
        ],
        6.8,
        true,
      ),
      ...stub(
        [
          [6, -58],
          [-6, -96],
          [-18, -48],
          [-18, -5],
        ],
        6.8,
        true,
      ),
    ),
    px(
      'thread',
      'crest',
      5,
      { surface: 'gel', role: 'feature' },
      silk([
        [92, -214],
        [112, -176],
        [118, -136],
        [124, -100],
      ]),
      ...dew([
        [108, -186, 9],
        [116, -150, 10],
        [122, -116, 8.5],
      ]),
    ),
    px(
      'arms',
      'legFN',
      6,
      { role: 'hook' },
      ...arm(
        [
          [30, -106],
          [34, -168],
          [64, -210],
          [92, -214],
        ],
        7.2,
      ),
      ...arm(
        [
          [36, -94],
          [78, -118],
          [110, -116],
          [124, -100],
        ],
        7.2,
      ),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [26, -112],
      [38, -102],
    ],
    size: 20,
    iris: 'second',
  },
  head: [24, -104],
  mouth: [44, -78],
  center: [-10, -100],
  dx: -9,
  motion: motion('sway', 'pounce', 0.45, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'reared up with both long crab-arm pairs spread wide open, a dew-beaded silk thread strung between them',
});

export default {
  provenance: provenance('content/families/lycespin/brief.ts', 'T23c', 2),
  arts: [lycespin, lyceweaver],
} satisfies FormArtModule;
