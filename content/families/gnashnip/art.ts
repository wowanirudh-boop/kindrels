import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  claws,
  el,
  form,
  jointLeg,
  lw,
  motion,
  pc,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'gnashnip';
const palette = { base: '#E0622A', second: '#3B2620', accent: '#7FBF3A', extra: '#F3E3C2' };
const hair = { surface: 'fur' } as const;
type P = [number, number];
const r = Math.round;

/**
 * One pincer jaw (chelicera) from the head at (x, y): a thick terracotta base reaching `len`
 * forward at angle `a` (degrees, + is down), then a long umber upper finger hooking down, a shorter
 * lower finger hooking up, and cream teeth in the gap.
 */
const jaw = (x: number, y: number, len: number, t: number, a: number) => {
  const c = Math.cos((a * Math.PI) / 180);
  const s = Math.sin((a * Math.PI) / 180);
  const at = (u: number, v: number): P => [r(x + c * u - s * v), r(y + s * u + c * v)];
  const [ex, ey] = at(len * 0.56, 0);
  return [
    ca('base', x, y, ex, ey, t, t * 0.8),
    ...claws('second', [at(len * 0.48, -t * 0.3)], len * 0.52, a, 0.5),
    ...claws('second', [at(len * 0.5, t * 0.45)], len * 0.36, a - 6, -0.55),
    ...claws('extra', [at(len * 0.62, t * 0.1)], 9, a + 30, 0.1),
    lw(`M${at(len * 0.2, -t * 0.8).join(' ')}L${at(len * 0.2, t * 0.8).join(' ')}`, 0.6),
    lw(`M${at(len * 0.4, -t * 0.75).join(' ')}L${at(len * 0.4, t * 0.75).join(' ')}`, 0.6),
  ];
};

/** A long leg-like pedipalp ending in a green sticky pad. */
const palp = (pts: P[], t: number) => {
  const f = pts[pts.length - 1] as P;
  return [...jointLeg('base', pts, t), sub(el('accent', f[0] + 2, f[1] - 2, t * 1.1, t * 0.8), 0.45)];
};

/** A walking leg (coxa, femur, patella, tibia): knee caps and seams at every joint, a dark tarsus. */
const leg = (fill: 'base' | 'second', pts: P[], t: number) => [
  ...jointLeg(fill, pts.slice(0, -1), t, { knees: fill === 'base' }),
  sub(
    ca('second', ...(pts[pts.length - 2] as P), ...(pts[pts.length - 1] as P), Math.max(5, t * 0.8), 5),
    0.45,
  ),
];

/** Hair on a leg segment: a small bristle tuft. */
const bristle = (x: number, y: number, tx: number, ty: number, w = 14) =>
  sub(tuft('second', [x, y], [tx, ty], 3, w), 0.45);

/** The head: a cephalothorax plate with a seam, a dark eye mound on top and a hair fringe. */
const head = (x: number, y: number, rx: number, ry: number, rot: number) => [
  el('base', x, y, rx, ry, rot),
  sub(el('base', x + 2, y - ry * 0.45, rx * 0.86, ry * 0.55, rot), 0.45),
  sub(el('second', x + 10, y - ry * 0.88, 15, 10, rot), 0.45),
  sub(tuft('base', [x - rx * 0.5, y + ry * 0.8], [x - rx * 0.7, y + ry * 1.3], 3, 20), 0.45),
];

const gnashnip = form({
  id: 'gnashnip',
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
      ...leg(
        'second',
        [
          [-30, -62],
          [-52, -130],
          [-76, -94],
          [-92, -36],
          [-98, -6],
        ],
        6,
      ),
      ...leg(
        'second',
        [
          [-4, -64],
          [6, -142],
          [26, -98],
          [40, -36],
          [46, -6],
        ],
        6,
      ),
    ),
    px(
      'body',
      'body',
      2,
      { ...hair, marking: { kind: 'bands', fill: 'second', n: 4, size: 0.1, angle: 80 } },
      el('base', -64, -56, 50, 34, -8),
      sub(tuft('base', [-108, -60], [-120, -68], 3, 22), 0.45),
      sub(tuft('base', [-68, -86], [-74, -100], 3, 22), 0.45),
    ),
    pc(
      'legs',
      'legBN',
      3,
      ...leg(
        'base',
        [
          [-42, -56],
          [-78, -122],
          [-98, -86],
          [-110, -34],
          [-114, -6],
        ],
        7,
      ),
      bristle(-88, -104, -98, -96, 12),
      ...leg(
        'base',
        [
          [-18, -58],
          [-30, -142],
          [-40, -98],
          [-52, -36],
          [-56, -6],
        ],
        7,
      ),
      bristle(-34, -118, -46, -116, 12),
      ...leg(
        'base',
        [
          [6, -60],
          [28, -130],
          [46, -94],
          [64, -36],
          [72, -6],
        ],
        7,
      ),
      bristle(38, -112, 30, -98, 12),
    ),
    px('head', 'head', 4, hair, ...head(2, -80, 34, 30, -4)),
    px(
      'palps',
      'armN',
      5,
      {},
      ...palp(
        [
          [22, -56],
          [60, -46],
          [82, -26],
          [92, -8],
        ],
        7,
      ),
    ),
    px('jaws', 'jaw', 6, { role: 'hook' }, ...jaw(18, -80, 90, 14, -6), ...jaw(22, -60, 86, 14, 12)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [6, -110],
      [22, -111],
    ],
    size: 18,
    iris: 'accent',
  },
  head: [2, -80],
  mouth: [96, -80],
  center: [-30, -62],
  motion: motion('breathe', 'pounce', 0.6, 0.025),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'a pair of huge terracotta pincer jaws held forward, tipped in umber',
  batch: 'P05',
});

const gnashfang = form({
  id: 'gnashfang',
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
      ...leg(
        'second',
        [
          [-36, -84],
          [-70, -150],
          [-96, -50],
          [-104, -6],
        ],
        6.5,
      ),
      ...leg(
        'second',
        [
          [6, -104],
          [22, -160],
          [56, -50],
          [66, -6],
        ],
        6.5,
      ),
    ),
    px(
      'body',
      'body',
      2,
      { ...hair, marking: { kind: 'bands', fill: 'second', n: 5, size: 0.1, angle: 60 } },
      el('base', -62, -76, 52, 30, -26),
      sub(tuft('base', [-104, -52], [-120, -44], 3, 22), 0.45),
    ),
    pc(
      'legs',
      'legBN',
      3,
      ...leg(
        'base',
        [
          [-50, -70],
          [-90, -112],
          [-102, -74],
          [-108, -32],
          [-110, -6],
        ],
        8,
      ),
      ...leg(
        'base',
        [
          [-24, -82],
          [-46, -146],
          [-66, -104],
          [-82, -40],
          [-88, -6],
        ],
        8,
      ),
      ...leg(
        'base',
        [
          [-2, -98],
          [8, -152],
          [28, -112],
          [42, -40],
          [50, -6],
        ],
        8,
      ),
    ),
    px('head', 'head', 4, hair, ...head(16, -126, 36, 32, -22)),
    pc(
      'legsL',
      'armF',
      3,
      ...leg(
        'base',
        [
          [4, -112],
          [28, -174],
          [58, -190],
          [82, -186],
          [94, -174],
        ],
        8,
      ),
    ),
    px(
      'palps',
      'armN',
      6,
      {},
      ...palp(
        [
          [40, -110],
          [74, -144],
          [96, -150],
          [106, -136],
        ],
        8,
      ),
    ),
    px('jaws', 'jaw', 7, { role: 'hook' }, ...jaw(30, -128, 84, 14, 16), ...jaw(32, -98, 84, 14, -22)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [20, -158],
      [36, -162],
    ],
    size: 18,
    iris: 'accent',
  },
  head: [16, -126],
  mouth: [110, -112],
  center: [-30, -100],
  motion: motion('breathe', 'lunge', 0.7, 0.025),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'enormous crossed pincer jaws, tipped in umber, on a sun-spider rearing in threat',
  batch: 'P05',
});

export default {
  provenance: provenance('content/families/gnashnip/brief.ts', 'P05', 1),
  arts: [gnashnip, gnashfang],
} satisfies FormArtModule;
