import type { ArtPiece, FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  form,
  jointLeg,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'wynmote';
const palette = { base: '#F0E6C8', second: '#262C4A', accent: '#E0B040', extra: '#B8C0E4' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];
const r = Math.round;

/** A comb (feathery) antenna from b to t: a shaft fringed with barbs on both sides. */
function antenna(b: XY, t: XY, w: number, n = 5) {
  const l = Math.hypot(t[0] - b[0], t[1] - b[1]);
  const ux = (t[0] - b[0]) / l;
  const uy = (t[1] - b[1]) / l;
  const at = (s: number, o: number) => `${r(b[0] + ux * s - uy * o)} ${r(b[1] + uy * s + ux * o)}`;
  let d = `M${at(0, -5)}`;
  for (let i = 1; i <= n; i++)
    d += `L${at((l * (i - 0.6)) / n, -w * (0.6 + 0.4 * Math.sin((Math.PI * i) / n)))}L${at((l * i) / n, -5)}`;
  for (let i = n; i >= 1; i--)
    d += `L${at((l * (i - 0.4)) / n, w * (0.6 + 0.4 * Math.sin((Math.PI * i) / n)))}L${at((l * (i - 1)) / n, 5)}`;
  return [pa('accent', `${d}Z`), lw(`M${at(4, 0)}L${at(l - 6, 0)}`, 0.6)];
}

/** A crescent moon opening to the right (one closed path of two curves). */
const crescent = (x: number, y: number, rr: number) =>
  pa('extra', `M${x} ${y - rr}Q${x - rr * 1.6} ${y} ${x} ${y + rr}Q${x - rr * 0.5} ${y} ${x} ${y - rr}Z`);

interface Moth {
  /** Far forewing, hindwing and forewing outlines. */
  far: string;
  hind: string;
  fore: string;
  /** Vein lines on the forewing and the hindwing. */
  veins: string[];
  sun: [number, number, number];
  moon: [number, number, number];
  eclipse?: boolean;
  /** Abdomen tip to thorax (x, y, x, y) and its radius at the thorax. */
  body: [number, number, number, number, number];
  head: [number, number, number];
  legs: XY[][];
  leg: number;
}

/** A furry moth: far wing, dark hindwing with a moon, body, legs, pale forewing with a sun, head. */
function moth(m: Moth): ArtPiece[] {
  const [sx, sy, sr] = m.sun;
  const [mx, my, mr] = m.moon;
  const [bx, by, tx, ty, br] = m.body;
  const [hx, hy, hr] = m.head;
  return [
    pc('wingF', 'wingF', 1, pa('base', m.far)),
    px(
      'hind',
      'wingN',
      2,
      { surface: 'matte' },
      pa('second', m.hind),
      mk(crescent(mx, my, mr)),
      ...m.veins.slice(2).map((v) => lw(v, 0.6)),
    ),
    px(
      'body',
      'body',
      3,
      fur,
      ca('base', bx, by, tx, ty, br * 0.7, br),
      ...[0.3, 0.55].map((t) => {
        const x = bx + (tx - bx) * t;
        const y = by + (ty - by) * t;
        return lw(
          `M${Math.round(x - br * 0.3)} ${Math.round(y - br * 0.85)}Q${Math.round(x - br * 0.55)} ${Math.round(y)} ${Math.round(x - br * 0.2)} ${Math.round(y + br * 0.85)}`,
          0.6,
        );
      }),
    ),
    pc('legs', 'legFN', 4, ...m.legs.flatMap((p) => jointLeg('second', p, m.leg, { hook: 'second' }))),
    px(
      'wing',
      'wingN',
      5,
      { surface: 'matte', role: 'hook' },
      pa('base', m.fore),
      mk(ci('accent', sx, sy, sr)),
      ...(m.eclipse ? [mk(ci('second', sx + sr * 0.06, sy - sr * 0.04, sr * 0.7))] : []),
      ...m.veins.slice(0, 2).map((v) => lw(v, 0.6)),
    ),
    px(
      'head',
      'head',
      6,
      fur,
      sub(tuft('base', [tx - br * 0.6, ty + 4], [tx - br * 0.2, ty + br * 1.7], 4, br * 1.8), 0.45),
      ci('base', hx, hy, hr),
      sub(tuft('base', [hx + hr * 0.3, hy + hr * 0.8], [hx + hr * 0.7, hy + hr * 1.6], 3, hr * 0.9), 0.45),
    ),
  ];
}

const wynmote = form({
  id: 'wynmote',
  family,
  plan: 'moth',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    ...moth({
      far: 'M14 -112Q24 -168 56 -180Q72 -146 26 -102Z',
      hind: 'M4 -100Q-44 -112 -86 -90Q-102 -46 -62 -28Q-24 -28 -6 -72Z',
      fore: 'M8 -112Q-8 -178 -62 -186Q-98 -172 -90 -128Q-52 -94 4 -98Z',
      veins: [
        'M2 -110Q-24 -160 -58 -176',
        'M0 -104Q-44 -122 -82 -128',
        'M0 -96Q-40 -92 -68 -70',
        'M-4 -88Q-30 -70 -50 -52',
      ],
      sun: [-48, -148, 19],
      moon: [-50, -58, 21],
      body: [-34, -82, 14, -106, 27],
      head: [42, -124, 31],
      leg: 6,
      legs: [
        [
          [24, -92],
          [42, -72],
          [42, -50],
        ],
        [
          [8, -84],
          [18, -64],
          [10, -46],
        ],
      ],
    }),
    px(
      'antennae',
      'crest',
      7,
      { role: 'feature' },
      ...antenna([48, -150], [82, -192], 11, 4),
      ...antenna([36, -154], [32, -204], 10, 4),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [46, -126],
      [62, -122],
    ],
    size: 28,
    iris: 'second',
  },
  head: [42, -124],
  mouth: [64, -112],
  center: [0, -100],
  k: 1.22,
  dx: 4,
  dy: 10,
  motion: motion('hover', 'swoop', 0.7, 0.04),
  anatomy: ['wings', 'floating', 'legs'],
  hook: 'a furry moon-white moth whose wings are half day and half night: a pale forewing with a gold sun spot over a dark hindwing with a pale crescent moon',
});

const wynclipse = form({
  id: 'wynclipse',
  family,
  plan: 'moth',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    ...moth({
      far: 'M16 -120Q52 -230 120 -250Q132 -188 34 -108ZM30 -102Q92 -98 116 -62Q120 -30 106 -6Q88 -36 66 -48Q38 -58 24 -92Z',
      hind: 'M6 -108Q-70 -130 -124 -100Q-136 -64 -102 -50Q-104 -30 -124 -4Q-92 -18 -78 -42Q-40 -40 -4 -80Z',
      fore: 'M10 -120Q-4 -236 -72 -264Q-124 -236 -116 -150Q-60 -104 4 -102Z',
      veins: [
        'M2 -118Q-24 -210 -70 -250',
        'M0 -108Q-60 -130 -108 -160',
        'M0 -98Q-60 -98 -110 -80',
        'M-6 -86Q-60 -64 -112 -10',
      ],
      sun: [-62, -186, 30],
      moon: [-60, -78, 29],
      eclipse: true,
      body: [-36, -78, 16, -114, 26],
      head: [42, -142, 28],
      leg: 7.6,
      legs: [
        [
          [26, -100],
          [54, -82],
          [56, -50],
        ],
        [
          [14, -90],
          [30, -62],
          [22, -32],
        ],
      ],
    }),
    px(
      'antennae',
      'crest',
      7,
      { role: 'feature' },
      ...antenna([48, -164], [98, -222], 13, 6),
      ...antenna([34, -166], [26, -240], 12, 6),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [46, -142],
      [62, -138],
    ],
    size: 26,
    iris: 'second',
  },
  head: [42, -142],
  mouth: [64, -128],
  center: [0, -110],
  k: 0.86,
  dx: 2,
  motion: motion('hover', 'swoop', 0.5, 0.035),
  anatomy: ['wings', 'floating', 'legs'],
  hook: 'a great moth with half-day, half-night wings; the sun spot has become an eclipse, a dark disc ringed by a gold corona',
});

export default {
  provenance: provenance('content/families/wynmote/brief.ts', 'p15', 1),
  arts: [wynmote, wynclipse],
} satisfies FormArtModule;
