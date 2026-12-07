import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  claws,
  el,
  form,
  jointLeg,
  lf,
  lw,
  motion,
  pc,
  po,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

const family = 'sunpray';
/** Pale gold chitin, olive wing cases and bands, white-gold glow, fighting red. */
const palette = { base: '#F2E6A0', second: '#7C8A3A', accent: '#FFFBE6', extra: '#C8402F' };
const r = Math.round;
type XY = [number, number];

/** A radial star: n points between radii ro and ri around (cx, cy), the first point at `rot` degrees. */
function star(
  fill: 'base' | 'accent' | 'extra',
  cx: number,
  cy: number,
  ro: number,
  ri: number,
  n: number,
  rot = -90,
) {
  const pts: number[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = ((rot + (i * 180) / n) * Math.PI) / 180;
    const rr = i % 2 ? ri : ro;
    pts.push(r(cx + Math.cos(a) * rr), r(cy + Math.sin(a) * rr));
  }
  return po(fill, ...pts);
}

/** A lamp-filament tip: a glowing white-gold bulb with a zigzag filament inside. */
const lamp = (x: number, y: number, s: number): Prim[] => [
  el('accent', x, y, 10 * s, 13 * s),
  lw(
    `M${r(x - 4 * s)} ${r(y + 9 * s)}L${r(x - 4 * s)} ${r(y)}Q${r(x)} ${r(y - 8 * s)} ${r(x + 4 * s)} ${r(y)}L${r(x + 4 * s)} ${r(y + 9 * s)}`,
    0.55,
  ),
];

/** A raptorial foreleg: femur from the shoulder up to the elbow, a spined tibia hanging down. */
function raptor(sh: XY, elb: XY, tip: XY, t: number, fill: 'base' | 'second'): Prim[] {
  return [
    ca(fill, sh[0], sh[1], elb[0], elb[1], t, t * 0.85),
    sub(ca(fill, elb[0], elb[1], tip[0], tip[1], t * 0.8, t * 0.6), 0.45),
    ...claws(
      'second',
      [
        [r(elb[0] + (tip[0] - elb[0]) * 0.35 - t * 0.6), r(elb[1] + (tip[1] - elb[1]) * 0.35)],
        [r(elb[0] + (tip[0] - elb[0]) * 0.65 - t * 0.5), r(elb[1] + (tip[1] - elb[1]) * 0.65)],
      ],
      11,
      180,
      -0.3,
    ),
  ];
}

const sunpray = form({
  id: 'sunpray',
  family,
  plan: 'mantid',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...jointLeg(
        'second',
        [
          [-22, -82],
          [-50, -58],
          [-70, -6],
        ],
        6.5,
      ),
      ...jointLeg(
        'second',
        [
          [0, -86],
          [20, -58],
          [32, -6],
        ],
        6.5,
      ),
    ),
    pc(
      'armF',
      'armF',
      2,
      ca('second', 14, -156, 46, -190, 10, 8),
      sub(ca('second', 46, -190, 54, -148, 8, 6), 0.45),
    ),
    px(
      'tail',
      'tail1',
      2,
      { marking: { kind: 'bands', fill: 'second', n: 3, size: 0.14, angle: 70 } },
      el('base', -52, -88, 60, 28, 20),
      sub(el('base', -92, -74, 26, 17, 20), 0.45),
    ),
    pc(
      'wing',
      'wingF',
      3,
      lf('second', -6, -126, -106, -110, 32, 6),
      lw('M-12 -124L-96 -112', 0.6),
      lw('M-44 -130L-82 -102', 0.6),
    ),
    px(
      'crest',
      'crest',
      3,
      { role: 'hook', surface: 'glossy' },
      star('base', 34, -202, 50, 24, 7, -100),
      sub(star('accent', 34, -202, 30, 15, 7, -100), 0.4),
    ),
    pc(
      'body',
      'body',
      4,
      ca('base', -10, -90, 22, -164, 20, 13),
      sub(ca('base', 8, -136, 22, -164, 14, 12), 0.45),
      lw('M-6 -120Q4 -116 12 -122', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...jointLeg(
        'base',
        [
          [-8, -86],
          [-26, -52],
          [-44, -6],
        ],
        7,
      ),
      ...jointLeg(
        'base',
        [
          [8, -90],
          [36, -54],
          [54, -6],
        ],
        7,
      ),
    ),
    px(
      'head',
      'head',
      6,
      {},
      po('base', 10, -212, 76, -214, 50, -170),
      sub(po('second', 40, -186, 56, -186, 50, -170), 0.45),
    ),
    px('arm', 'armN', 7, { role: 'feature' }, ...raptor([24, -156], [66, -188], [76, -138], 13, 'base')),
    px('lamp', 'armN', 8, { surface: 'gel' }, ...lamp(78, -122, 1.4)),
  ],
  eyes: {
    style: 'compound',
    at: [
      [26, -204],
      [58, -206],
    ],
    size: 20,
    iris: 'extra',
  },
  head: [42, -196],
  mouth: [50, -174],
  center: [-10, -110],
  k: 0.94,
  motion: motion('sway', 'strike', 0.45, 0.025),
  anatomy: ['legs', 'claws', 'jaws', 'wings'],
  hook: 'a radial star-point crest behind the head; raised forearms hang glowing lamp-filament tips',
  batch: 'P13',
});

const sunsabre = form({
  id: 'sunsabre',
  family,
  plan: 'mantid',
  cls: 'm',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...jointLeg(
        'second',
        [
          [-30, -92],
          [-66, -70],
          [-96, -6],
        ],
        8,
      ),
      ...jointLeg(
        'second',
        [
          [-4, -96],
          [30, -66],
          [40, -6],
        ],
        8,
      ),
    ),
    px(
      'armF',
      'armF',
      2,
      {},
      ca('second', 4, -170, -26, -206, 11, 9),
      sub(ca('second', -26, -206, -56, -236, 9, 7), 0.45),
      sub(star('accent', -60, -240, 18, 7, 4, -90), 0.4),
    ),
    px(
      'tail',
      'tail1',
      2,
      { marking: { kind: 'bands', fill: 'second', n: 4, size: 0.13, angle: 70 } },
      el('base', -60, -104, 62, 26, 28),
      sub(el('base', -100, -84, 26, 16, 28), 0.45),
    ),
    pc(
      'wing',
      'wingF',
      3,
      lf('second', -14, -142, -118, -118, 32, 6),
      lw('M-20 -140L-108 -122', 0.6),
      lw('M-54 -146L-90 -112', 0.6),
    ),
    px(
      'crest',
      'crest',
      3,
      { role: 'hook', surface: 'glossy' },
      star('base', 34, -214, 52, 24, 8, -100),
      sub(star('accent', 34, -214, 32, 15, 8, -100), 0.4),
    ),
    pc(
      'body',
      'body',
      4,
      ca('base', -18, -104, 18, -180, 22, 14),
      sub(ca('base', 4, -150, 18, -180, 15, 13), 0.45),
      lw('M-14 -134Q-2 -130 8 -136', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...jointLeg(
        'base',
        [
          [-14, -100],
          [-48, -66],
          [-76, -6],
        ],
        8,
      ),
      ...jointLeg(
        'base',
        [
          [6, -104],
          [48, -76],
          [74, -6],
        ],
        8,
      ),
    ),
    px(
      'head',
      'head',
      6,
      {},
      po('base', 10, -226, 78, -228, 52, -184),
      sub(po('second', 42, -200, 58, -200, 52, -184), 0.45),
    ),
    px(
      'arm',
      'armN',
      7,
      { role: 'feature' },
      ca('base', 18, -172, 54, -150, 14, 12),
      sub(po('extra', 46, -168, 66, -164, 68, -136, 48, -134), 0.45),
      sub(ca('base', 60, -152, 132, -166, 9, 6.5), 0.45),
      ...claws(
        'second',
        [
          [84, -152],
          [104, -156],
        ],
        11,
        100,
        0.3,
      ),
      sub(star('accent', 138, -167, 22, 8, 4, -90), 0.4),
      lw('M68 -152L124 -163', 0.55),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [26, -218],
      [60, -220],
    ],
    size: 22,
    iris: 'extra',
  },
  head: [44, -210],
  mouth: [52, -188],
  center: [-18, -130],
  k: 0.84,
  dx: -10,
  motion: motion('sway', 'strike', 0.5, 0.02),
  anatomy: ['legs', 'claws', 'jaws', 'wings'],
  hook: 'a radial star crest; long sabre forearms in a fencer’s guard, star flares at the blade tips',
  batch: 'P13',
});

export default {
  provenance: provenance('content/families/sunpray/brief.ts', 'P13', 1),
  arts: [sunpray, sunsabre],
} satisfies FormArtModule;
