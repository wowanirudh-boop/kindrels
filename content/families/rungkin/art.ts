import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  form,
  lf,
  lw,
  mk,
  motion,
  muzzle,
  pa,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'rungkin';
/** Dove grey-lavender fur, charcoal-plum gloves, feet and tail twist, a cream face ring and chest. */
const palette = { base: '#B8B4C4', second: '#4E4560', accent: '#F2ECE0' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];
type P3 = [number, number, number];
const rd = (v: number) => Math.round(v * 10) / 10;

/** Fur seams: short soft arcs across the coat. */
const coat = (pts: P3[]) =>
  pts.map(([x, y, r]) => lw(`M${x - r} ${y - r * 0.3}Q${x} ${y + r * 0.6} ${x + r} ${y - r * 0.2}`, 0.6));

/**
 * A gloved limb: a furred upper part, a long plum forearm or shin, a fur cuff at the joint and a
 * plum hand with separate fingers, planted on the ground ('ground'), hanging ('hang') or none.
 */
function limbG(sh: XY, elb: XY, wr: XY, t: number, hand: 'ground' | 'hang' | 'none', fingers = 3) {
  const len = Math.hypot(elb[0] - sh[0], elb[1] - sh[1]);
  const ang = (Math.atan2(elb[1] - sh[1], elb[0] - sh[0]) * 180) / Math.PI;
  const out = [
    ca('second', elb[0], elb[1], wr[0], wr[1], t * 0.74, t * 0.6),
    sub(
      el('base', rd((sh[0] + elb[0]) / 2), rd((sh[1] + elb[1]) / 2), rd(len / 2 + t * 0.45), t, rd(ang)),
      0.55,
    ),
    sub(tuft('base', [elb[0], elb[1] - t * 0.3], [elb[0] - t * 0.15, elb[1] + t * 0.85], 3, t * 1.4), 0.5),
  ];
  if (hand === 'ground') {
    const px0 = wr[0] + t * 0.35;
    out.push(sub(el('second', rd(px0), rd(-t * 0.5), rd(t * 0.85), rd(Math.max(6, t * 0.5))), 0.5));
    for (let i = 0; i < fingers; i++)
      out.push(
        sub(ca('second', rd(px0 + t * 0.3), rd(-t * 0.5), rd(px0 + t * (1.25 - i * 0.28)), -6, 6, 5.5), 0.45),
      );
  } else if (hand === 'hang') {
    out.push(sub(el('second', wr[0], rd(wr[1] + t * 0.5), rd(Math.max(6, t * 0.6)), rd(t * 0.8)), 0.5));
    for (let i = 0; i < fingers; i++)
      out.push(
        sub(
          ca(
            'second',
            wr[0],
            rd(wr[1] + t * 0.8),
            rd(wr[0] + (i - 1) * t * 0.4),
            rd(wr[1] + t * 1.8),
            6,
            5.5,
          ),
          0.45,
        ),
      );
  }
  return out;
}

/** A hooked hand: plum fingers curling over into a hook, a cable grip. */
const hookHand = (x: number, y: number) => [
  sub(el('second', x, y - 6, 11, 14, -10), 0.5),
  sub(
    pa(
      'second',
      tube([
        [x + 2, y - 12, 6.5],
        [x + 10, y - 26, 6],
        [x + 22, y - 28, 6],
        [x + 28, y - 16, 5.5],
      ]),
    ),
    0.45,
  ),
  sub(ca('second', x + 4, y - 14, x + 20, y - 20, 6, 5.5), 0.45),
];

/**
 * The cable tail: a furred tube whose outer half is wound with slanted plum strands like a braided
 * line, seams between the strands, and a bare plum grip pad at the tip (the third hand).
 */
function cableTail(pts: P3[], from = 0.45) {
  const dense: P3[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay, ar] = pts[i] as P3;
    const [bx, by, br] = pts[i + 1] as P3;
    dense.push([ax, ay, ar], [(ax + bx) / 2, (ay + by) / 2, (ar + br) / 2]);
  }
  dense.push(pts[pts.length - 1] as P3);
  const out = [pa('base', tube(pts))];
  const start = Math.max(1, Math.round(dense.length * from));
  let bands = 0;
  for (let i = start; i < dense.length - 1; i++) {
    const [ax, ay] = dense[i - 1] as P3;
    const [x, y, r] = dense[i] as P3;
    const [bx, by] = dense[i + 1] as P3;
    const l = Math.hypot(bx - ax, by - ay) || 1;
    const ux = (bx - ax) / l;
    const uy = (by - ay) / l;
    const s = r * 1.4;
    // A strand crossing the tube on a slant (across + along), as a parallelogram.
    const P = (a: number, b: number) => `${rd(x - uy * a + ux * b)} ${rd(y + ux * a + uy * b)}`;
    if (bands < 5 && r >= 8 && (i - start) % 2 === 0) {
      bands++;
      const w = Math.max(r * 1.6, 18);
      out.push(
        mk(pa('second', `M${P(-s, -r * 1.6)}L${P(-s, -r * 1.6 + w)}L${P(s, r * 1.0 + w)}L${P(s, r * 1.0)}Z`)),
      );
    } else out.push(lw(`M${P(-r * 0.9, -r * 0.7)}L${P(r * 0.9, r * 0.5)}`, 0.6));
  }
  const [tx, ty, tr] = pts[pts.length - 1] as P3;
  out.push(sub(ci('second', tx, ty, Math.max(6, tr * 1.3)), 0.45));
  return out;
}

/** A gibbon head: round skull, ear, cheek tufts, the cream face ring, muzzle and plum nose. */
const apeHead = (cx: number, cy: number, r: number, brow = false) => [
  ci('base', cx - r * 0.92, cy - r * 0.05, r * 0.3),
  ci('base', cx, cy, r),
  sub(tuft('base', [cx - r * 0.45, cy + r * 0.2], [cx - r * 1.15, cy + r * 0.5], 3, r * 0.7), 0.5),
  sub(tuft('base', [cx - r * 0.2, cy - r * 0.8], [cx - r * 0.95, cy - r * 1.05], 3, r * 0.6), 0.5),
  sub(el('accent', cx + r * 0.3, cy + r * 0.08, r * 0.68, r * 0.74), 0.55),
  ...(brow
    ? [sub(lf('base', cx - r * 0.2, cy - r * 0.42, cx + r * 0.95, cy - r * 0.36, r * 0.34, -4), 0.5)]
    : []),
  ...muzzle('accent', cx + r * 0.58, cy + r * 0.42, r * 0.32, r * 0.25, { rot: -8 }),
  sub(el('second', cx + r * 0.8, cy + r * 0.28, 7, 5.5), 0.4),
];

const rungkin = form({
  id: 'rungkin',
  family,
  plan: 'climber',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    px('armF', 'armF', 1, fur, ...limbG([18, -80], [26, -48], [22, -16], 12, 'ground', 2)),
    px('legsF', 'legBF', 1, fur, ...limbG([-50, -60], [-32, -38], [-50, -14], 12, 'ground', 2)),
    px(
      'tail',
      'tail1',
      2,
      { surface: 'fur', role: 'hook' },
      ...cableTail([
        [-56, -74, 12],
        [-86, -92, 11],
        [-98, -126, 10],
        [-84, -152, 9],
        [-60, -150, 8],
        [-58, -128, 7.5],
      ]),
    ),
    px(
      'body',
      'body',
      3,
      fur,
      el('base', -8, -64, 54, 38, -12),
      mk(el('accent', 36, -56, 24, 22, -30)),
      sub(tuft('base', [10, -92], [-16, -70], 3, 26), 0.5),
      ...coat([
        [-30, -82, 10],
        [-40, -56, 9],
      ]),
    ),
    px('legs', 'legBN', 4, fur, ...limbG([-40, -56], [-20, -34], [-36, -14], 14, 'ground')),
    px('arm', 'armN', 5, fur, ...limbG([30, -78], [46, -46], [48, -16], 14, 'ground')),
    px('head', 'head', 6, fur, ...apeHead(62, -104, 38)),
  ],
  eyes: {
    style: 'round',
    at: [
      [68, -110],
      [88, -111],
    ],
    size: 22,
    iris: 'second',
  },
  head: [62, -104],
  mouth: [94, -88],
  center: [-8, -64],
  motion: motion('sway', 'pounce', 0.5, 0.035),
  anatomy: ['legs', 'tail', 'hands', 'jaws'],
  hook: 'a short cable-twisted tail curled up behind, ending in a grip pad',
});

const rungswing = form({
  id: 'rungswing',
  family,
  plan: 'climber',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'armF',
      'armF',
      1,
      fur,
      ...limbG([10, -150], [62, -186], [72, -214], 13, 'none'),
      ...hookHand(72, -214),
    ),
    px('legsF', 'legBF', 1, fur, ...limbG([-22, -80], [-30, -46], [-26, -16], 14, 'ground', 2)),
    px(
      'tail',
      'tail1',
      2,
      { surface: 'fur', role: 'hook' },
      ...cableTail([
        [-26, -96, 13],
        [-66, -86, 12],
        [-98, -104, 11],
        [-104, -142, 10],
        [-82, -164, 9],
        [-60, -150, 8],
        [-62, -128, 7.5],
      ]),
    ),
    px(
      'body',
      'body',
      3,
      fur,
      el('base', 0, -122, 50, 60, -14),
      mk(el('accent', 32, -114, 22, 40, -14)),
      ...coat([
        [-20, -134, 10],
        [-16, -104, 10],
      ]),
    ),
    px('legs', 'legBN', 4, fur, ...limbG([-4, -78], [16, -46], [4, -16], 16, 'ground')),
    px('head', 'head', 5, fur, ...apeHead(30, -184, 32)),
    px(
      'arm',
      'armN',
      6,
      fur,
      ...limbG([18, -146], [38, -108], [30, -74], 13, 'hang'),
      sub(tuft('base', [16, -160], [-6, -136], 3, 24), 0.5),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [36, -189],
      [53, -190],
    ],
    size: 20,
    iris: 'second',
  },
  head: [30, -184],
  mouth: [56, -170],
  center: [2, -122],
  motion: motion('sway', 'pounce', 0.45, 0.03),
  anatomy: ['legs', 'tail', 'hands', 'jaws'],
  hook: 'a cable-twisted tail looped wide for balance while one arm hooks high',
  k: 0.94,
  dx: 6,
});

const rungwarden = form({
  id: 'rungwarden',
  family,
  plan: 'climber',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    px('armF', 'armF', 1, fur, ...limbG([14, -160], [34, -100], [38, -22], 22, 'ground', 2)),
    px('legsF', 'legBF', 1, fur, ...limbG([-66, -84], [-46, -48], [-62, -16], 20, 'ground', 2)),
    px(
      'tail',
      'tail1',
      2,
      { surface: 'fur', role: 'hook' },
      ...cableTail([
        [-80, -104, 16],
        [-108, -132, 14],
        [-108, -176, 13],
        [-82, -206, 12],
        [-46, -212, 11],
        [-26, -196, 10],
        [-32, -176, 9],
      ]),
    ),
    px(
      'body',
      'body',
      3,
      fur,
      pa(
        'base',
        'M-86 -96C-92 -132 -62 -170 -12 -186C30 -198 68 -180 72 -150C74 -118 52 -96 22 -86C-10 -76 -54 -62 -86 -96Z',
      ),
      mk(pa('accent', 'M-44 -84C-20 -96 10 -104 40 -100C30 -86 8 -80 -16 -76C-30 -74 -40 -76 -44 -84Z')),
      ...coat([
        [-56, -130, 12],
        [-24, -154, 12],
        [-30, -112, 12],
        [-60, -96, 11],
      ]),
    ),
    px('legs', 'legBN', 4, fur, ...limbG([-48, -80], [-26, -46], [-40, -16], 22, 'ground')),
    px(
      'arm',
      'armN',
      5,
      fur,
      ...limbG([40, -150], [62, -96], [66, -22], 26, 'ground'),
      sub(tuft('base', [44, -164], [20, -138], 3, 30), 0.5),
    ),
    px('head', 'head', 6, fur, ...apeHead(82, -168, 37, true)),
  ],
  eyes: {
    style: 'round',
    at: [
      [88, -172],
      [107, -174],
    ],
    size: 21,
    iris: 'second',
  },
  head: [82, -168],
  mouth: [114, -152],
  center: [-10, -120],
  motion: motion('sway', 'slam', 0.35, 0.025),
  anatomy: ['legs', 'tail', 'hands', 'jaws'],
  hook: 'a thick cable-twisted tail arching over the back into a grip-padded hook',
  k: 0.96,
  dx: 4,
});

export default {
  provenance: provenance('content/families/rungkin/brief.ts', 'P12', 1),
  arts: [rungkin, rungswing, rungwarden],
} satisfies FormArtModule;
