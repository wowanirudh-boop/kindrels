import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

const family = 'zodiweb';
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;
/** Near-black plum chitin, mauve leg bands and fangs, pale star dots, crescents and silk. */
const star = { base: '#3A2B4A', second: '#8C6FA6', accent: '#EDE6FF' };
/** The storm branch keeps the plum and mauve; its accent is lightning yellow. */
const storm = { base: '#3A2B4A', second: '#8C6FA6', accent: '#F2D53C', extra: '#EDE6FF' };

/** A long jointed spider leg: hip, raised knee, ankle and foot, with mauve knee bands. */
const leg = (pts: XY[], r: number) => {
  const n = pts.length - 1;
  const rad = (i: number) => r1(Math.max(5, r * (1.45 - (0.5 * i) / n)));
  const out = [];
  for (let i = 0; i < n; i++) {
    const [ax, ay] = pts[i] as XY;
    const [bx, by] = pts[i + 1] as XY;
    const seg = ca('base', ax, ay, bx, by, rad(i), i === n - 1 ? 5 : rad(i + 1));
    out.push(i === 0 ? seg : sub(seg, 0.45));
  }
  const [kx, ky] = pts[1] as XY;
  out.push(sub(ci('second', kx, ky, Math.max(6.5, r * 1.3)), 0.45));
  if (n > 2) {
    const [ax, ay] = pts[2] as XY;
    const at = (t: number) => [r1(kx + (ax - kx) * t), r1(ky + (ay - ky) * t)] as const;
    out.push(sub(ca('second', ...at(0.42), ...at(0.66), rad(1), rad(1)), 0.45));
    const [fx, fy] = pts[n] as XY;
    const [px0] = pts[n - 1] as XY;
    out.push(...claws('second', [[fx, fy]], 11, fx >= px0 ? 10 : 170, fx >= px0 ? 0.3 : -0.3));
  }
  return out;
};

/** Crescent hook marks (dark type cue) on the abdomen. */
const crescent = (fill: 'accent' | 'extra', x: number, y: number, s: number, rot: number) => {
  const c = Math.cos((rot * Math.PI) / 180);
  const sn = Math.sin((rot * Math.PI) / 180);
  const P = (u: number, v: number) => `${r1(x + u * c - v * sn)} ${r1(y + u * sn + v * c)}`;
  return mk(pa(fill, `M${P(-s, 0)}Q${P(0, s * 1.6)} ${P(s, 0)}Q${P(0, s * 0.7)} ${P(-s, 0)}Z`));
};

/** A constellation: pale dots joined by fine lines. */
const stars = (pts: [number, number, number][]) => [
  lw(`M${pts.map(([x, y]) => `${x} ${y}`).join('L')}`, 0.7),
  ...pts.map(([x, y, r]) => mk(ci('accent', x, y, r))),
];

/** Fangs: two short mauve chelicerae hooking down. */
const fangs = (x: number, y: number, s: number) =>
  claws(
    'second',
    [
      [x, y],
      [x - s * 0.6, y + 4],
    ],
    s,
    100,
    0.45,
  );

const zodiweb = form({
  id: 'zodiweb',
  family,
  plan: 'arachnid',
  cls: 'xs',
  palette: star,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg(
        [
          [36, -72],
          [70, -148],
          [86, -70],
          [106, -6],
        ],
        5,
      ),
      ...leg(
        [
          [4, -70],
          [-30, -140],
          [-62, -60],
          [-70, -6],
        ],
        5,
      ),
    ),
    px(
      'abdomen',
      'body',
      2,
      { role: 'hook', surface: 'glossy' },
      el('base', -44, -108, 64, 56, -18),
      ...stars([
        [-82, -112, 6],
        [-62, -130, 7.5],
        [-36, -126, 6],
        [-24, -146, 6.5],
      ]),
      crescent('accent', -54, -88, 13, -10),
      crescent('accent', -86, -78, 10, 10),
    ),
    px('cephalothorax', 'head', 6, {}, el('base', 28, -76, 40, 34, -6), ...fangs(62, -52, 16)),
    pc(
      'legs',
      'legBN',
      4,
      ...leg(
        [
          [50, -70],
          [86, -134],
          [100, -66],
          [110, -6],
        ],
        5.5,
      ),
      ...leg(
        [
          [40, -64],
          [56, -142],
          [70, -62],
          [88, -6],
        ],
        5.5,
      ),
      ...leg(
        [
          [20, -62],
          [-10, -128],
          [-30, -60],
          [-40, -6],
        ],
        5.5,
      ),
      ...leg(
        [
          [10, -62],
          [-52, -96],
          [-90, -50],
          [-98, -6],
        ],
        5.5,
      ),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [38, -84],
      [60, -84],
      [42, -104],
      [58, -104],
    ],
    size: 18,
  },
  head: [36, -80],
  mouth: [62, -50],
  center: [-20, -90],
  motion: motion('breathe', 'pounce', 0.55, 0.03),
  anatomy: ['legs', 'jaws'],
  hook: 'a big raised night-plum abdomen with a pale constellation and crescent hooks',
});

/** An orb web frame: an octagon of silk struts with spokes, held between the front legs. */
const orb = (x: number, y: number, r: number) => {
  const p: XY[] = [];
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 + Math.PI / 10;
    p.push([r1(x + Math.cos(a) * r), r1(y + Math.sin(a) * r)]);
  }
  return [
    ...p.map(([ax, ay], i) => {
      const [bx, by] = p[(i + 1) % 10] as XY;
      return ca('accent', ax, ay, bx, by, 5, 5);
    }),
    lw(`M${p[0]?.join(' ')}L${p[5]?.join(' ')}`, 0.6),
    lw(`M${p[2]?.join(' ')}L${p[7]?.join(' ')}`, 0.6),
    lw(`M${p[4]?.join(' ')}L${p[9]?.join(' ')}`, 0.6),
    lw(
      `M${r1(x - r * 0.5)} ${y}Q${x} ${r1(y - r * 0.5)} ${r1(x + r * 0.5)} ${y}Q${x} ${r1(y + r * 0.5)} ${r1(x - r * 0.45)} ${r1(y - 2)}`,
      0.6,
    ),
  ];
};

const zodispinner = form({
  id: 'zodispinner',
  family,
  plan: 'arachnid',
  cls: 'm',
  palette: star,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg(
        [
          [30, -100],
          [60, -168],
          [80, -90],
          [86, -6],
        ],
        5,
      ),
      ...leg(
        [
          [2, -94],
          [-34, -162],
          [-60, -70],
          [-66, -6],
        ],
        5,
      ),
    ),
    px('web', 'armF', 2, { role: 'feature' }, ...orb(88, -200, 32)),
    px(
      'abdomen',
      'body',
      3,
      { role: 'hook', surface: 'glossy' },
      el('base', -48, -150, 56, 72, -28),
      ...stars([
        [-82, -150, 6],
        [-66, -176, 7.5],
        [-38, -178, 6],
        [-30, -204, 6.5],
        [-50, -122, 6],
      ]),
      crescent('accent', -40, -112, 14, -30),
    ),
    px('cephalothorax', 'head', 6, {}, el('base', 24, -98, 40, 32, -14), ...fangs(58, -76, 18)),
    pc(
      'legs',
      'legBN',
      5,
      ...leg(
        [
          [44, -104],
          [70, -160],
          [80, -190],
        ],
        5.5,
      ),
      ...leg(
        [
          [38, -92],
          [84, -150],
          [100, -80],
          [108, -6],
        ],
        5.5,
      ),
      ...leg(
        [
          [20, -86],
          [0, -160],
          [-20, -80],
          [-30, -6],
        ],
        5.5,
      ),
      ...leg(
        [
          [8, -86],
          [-56, -124],
          [-94, -60],
          [-100, -6],
        ],
        5.5,
      ),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [32, -106],
      [52, -108],
      [34, -124],
      [48, -126],
    ],
    size: 18,
  },
  head: [30, -104],
  mouth: [58, -72],
  center: [-30, -130],
  motion: motion('breathe', 'pounce', 0.45, 0.03),
  anatomy: ['legs', 'jaws'],
  hook: 'the raised constellation abdomen with a crescent hook, now holding an orb of silk',
});

/** A lightning zigzag stripe across the abdomen, as a mark. */
const zig = (pts: XY[], w: number) => {
  const top = pts.map(([x, y], i) => `${x} ${y - (i % 2 ? w * 0.75 : w / 2)}`);
  const bot = pts.map(([x, y], i) => `${x} ${y + (i % 2 ? w / 2 : w * 0.75)}`).reverse();
  return mk(pa('accent', `M${top.join('L')}L${bot.join('L')}Z`));
};

const zodivolt = form({
  id: 'zodivolt',
  family,
  plan: 'arachnid',
  cls: 'm',
  palette: storm,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg(
        [
          [40, -70],
          [74, -158],
          [92, -66],
          [98, -6],
        ],
        5,
      ),
      ...leg(
        [
          [8, -68],
          [-28, -132],
          [-54, -56],
          [-60, -6],
        ],
        5,
      ),
    ),
    px(
      'abdomen',
      'body',
      2,
      { role: 'hook', surface: 'glossy' },
      el('base', -42, -96, 68, 46, -10),
      zig(
        [
          [-100, -114],
          [-92, -132],
          [-80, -110],
          [-62, -134],
          [-48, -112],
          [-28, -136],
          [-14, -116],
        ],
        12,
      ),
      zig(
        [
          [-100, -86],
          [-90, -100],
          [-76, -80],
          [-56, -100],
          [-40, -80],
          [-18, -98],
        ],
        12,
      ),
      crescent('extra', -60, -66, 14, -6),
      crescent('extra', -96, -62, 10, 12),
    ),
    px(
      'spinnerets',
      'tail1',
      1,
      { role: 'feature' },
      po('accent', -102, -98, -120, -120, -108, -102, -122, -80, -100, -88),
    ),
    px('cephalothorax', 'head', 6, {}, el('base', 30, -70, 42, 32, -4), ...fangs(66, -48, 18)),
    pc(
      'legs',
      'legBN',
      4,
      ...leg(
        [
          [52, -66],
          [88, -134],
          [94, -64],
          [104, -6],
        ],
        5.5,
      ),
      ...leg(
        [
          [40, -60],
          [62, -152],
          [84, -56],
          [88, -6],
        ],
        5.5,
      ),
      ...leg(
        [
          [22, -58],
          [-4, -124],
          [-18, -56],
          [-24, -6],
        ],
        5.5,
      ),
      ...leg(
        [
          [10, -60],
          [-56, -90],
          [-80, -48],
          [-90, -6],
        ],
        5.5,
      ),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [40, -78],
      [62, -78],
      [44, -96],
      [60, -96],
    ],
    size: 18,
    iris: 'accent',
  },
  head: [38, -74],
  mouth: [66, -44],
  center: [-30, -90],
  motion: motion('breathe', 'pounce', 0.6, 0.03),
  anatomy: ['legs', 'jaws'],
  hook: 'the long plum abdomen with crescent hooks, now striped with lit zigzag bolts',
});

export default {
  provenance: provenance('content/families/zodiweb/brief.ts', 'p16', 1),
  arts: [zodiweb, zodispinner, zodivolt],
} satisfies FormArtModule;
