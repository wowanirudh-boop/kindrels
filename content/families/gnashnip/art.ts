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

/** A walking leg: coxa, a high knee, shin and a dark tarsus (far legs are all umber). */
const leg = (fill: 'base' | 'second', pts: P[], t: number) => [
  ...jointLeg(fill, pts.slice(0, 3), t, { knees: fill === 'base' }),
  sub(ca('second', ...(pts[2] as P), ...(pts[3] as P), Math.max(5, t * 0.8), 5), 0.45),
];

/** Hair on a leg segment: a small bristle tuft. */
const bristle = (x: number, y: number, tx: number, ty: number) =>
  sub(tuft('second', [x, y], [tx, ty], 3, 14), 0.45);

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
          [-36, -64],
          [-64, -138],
          [-92, -44],
          [-100, -5],
        ],
        5.5,
      ),
      ...leg(
        'second',
        [
          [-4, -66],
          [8, -140],
          [34, -46],
          [44, -5],
        ],
        5.5,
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
          [-42, -58],
          [-80, -126],
          [-104, -40],
          [-112, -5],
        ],
        6.5,
      ),
      ...leg(
        'base',
        [
          [-18, -60],
          [-34, -142],
          [-50, -42],
          [-54, -5],
        ],
        6.5,
      ),
      ...leg(
        'base',
        [
          [4, -62],
          [28, -132],
          [58, -44],
          [68, -5],
        ],
        6.5,
      ),
    ),
    px(
      'head',
      'head',
      4,
      hair,
      el('base', 0, -74, 32, 30, -4),
      sub(el('second', 12, -98, 18, 11, -6), 0.45),
      sub(tuft('base', [-14, -48], [-22, -32], 3, 20), 0.45),
    ),
    px(
      'palps',
      'armN',
      5,
      {},
      ...palp(
        [
          [24, -58],
          [66, -46],
          [90, -6],
        ],
        7.5,
      ),
    ),
    px('jaws', 'jaw', 6, { role: 'hook' }, ...jaw(16, -88, 90, 15, -8), ...jaw(20, -66, 86, 15, 12)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [6, -102],
      [22, -104],
    ],
    size: 18,
    iris: 'accent',
  },
  head: [0, -74],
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
          [-36, -82],
          [-76, -146],
          [-104, -50],
          [-110, -5],
        ],
        6,
      ),
      ...leg(
        'second',
        [
          [2, -94],
          [26, -154],
          [50, -56],
          [60, -5],
        ],
        6,
      ),
    ),
    px(
      'body',
      'body',
      2,
      { ...hair, marking: { kind: 'bands', fill: 'second', n: 5, size: 0.1, angle: 70 } },
      el('base', -60, -80, 50, 30, -22),
      sub(tuft('base', [-100, -60], [-114, -52], 3, 22), 0.45),
      sub(tuft('base', [-76, -110], [-86, -124], 3, 22), 0.45),
    ),
    pc(
      'legs',
      'legBN',
      3,
      ...leg(
        'base',
        [
          [-42, -72],
          [-90, -112],
          [-90, -38],
          [-100, -5],
        ],
        7.5,
      ),
      bristle(-70, -96, -80, -82),
      ...leg(
        'base',
        [
          [-14, -80],
          [-34, -150],
          [-44, -52],
          [-50, -5],
        ],
        7.5,
      ),
      bristle(-28, -116, -44, -108),
      ...leg(
        'base',
        [
          [10, -86],
          [44, -136],
          [64, -52],
          [80, -5],
        ],
        7.5,
      ),
      bristle(30, -114, 20, -98),
      bristle(56, -90, 44, -84),
    ),
    px(
      'head',
      'head',
      4,
      hair,
      el('base', 12, -108, 34, 34, -10),
      sub(el('second', 20, -138, 18, 11, -10), 0.45),
      sub(tuft('base', [-8, -80], [-16, -64], 3, 22), 0.45),
    ),
    px(
      'palps',
      'armN',
      5,
      {},
      ...palp(
        [
          [34, -82],
          [74, -70],
          [98, -6],
        ],
        8.5,
      ),
    ),
    px('jaws', 'jaw', 6, { role: 'hook' }, ...jaw(24, -120, 90, 14, 20), ...jaw(26, -80, 88, 14, -20)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [12, -142],
      [28, -145],
    ],
    size: 18,
    iris: 'accent',
  },
  head: [12, -108],
  mouth: [110, -104],
  center: [-30, -90],
  motion: motion('breathe', 'lunge', 0.7, 0.025),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'enormous crossed pincer jaws, tipped in umber, on a striding sun-spider',
  batch: 'P05',
});

export default {
  provenance: provenance('content/families/gnashnip/brief.ts', 'P05', 1),
  arts: [gnashnip, gnashfang],
} satisfies FormArtModule;
