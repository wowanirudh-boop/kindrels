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
  rayFrill,
  rayMarks,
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
  /** Light cue: the gold fur ruff fanned behind the head (centre, inner and outer radius, angles). */
  ruff: [number, number, number, number, number, number, number];
  /** Sun rays on the forewing: count, inner and outer radius (in sun radii), angle range. */
  rays: [number, number, number, number, number];
  /** Abdomen tip to thorax (x, y, x, y) and its radius at the thorax. */
  body: [number, number, number, number, number];
  head: [number, number, number];
  legs: XY[][];
  leg: number;
}

/**
 * The gold sun spot on the forewing with its rays (the Light cue): one marking, a disc with
 * tapering rays round it.
 */
function sun(c: XY, sr: number, [n, r0, r1, a0, a1]: [number, number, number, number, number]) {
  const rays = rayMarks('accent', c, sr * r0, sr * r1, a0, a1, n, sr * 0.7).map((q) => {
    const v = q.d as number[];
    return `M${v[0]} ${v[1]}L${v[2]} ${v[3]}L${v[4]} ${v[5]}Z`;
  });
  const disc = `M${Array.from({ length: 16 }, (_, i) => {
    const a = (i * Math.PI) / 8;
    return `${r(c[0] + sr * Math.cos(a))} ${r(c[1] + sr * Math.sin(a))}`;
  }).join('L')}Z`;
  return mk(pa('accent', disc + rays.join('')));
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
      sun([sx, sy], sr, m.rays),
      ...(m.eclipse ? [mk(ci('second', sx + sr * 0.06, sy - sr * 0.04, sr * 0.7))] : []),
      ...m.veins.slice(0, 2).map((v) => lw(v, 0.6)),
    ),
    px(
      'head',
      'head',
      6,
      fur,
      rayFrill('accent', [m.ruff[0], m.ruff[1]], m.ruff[2], m.ruff[3], m.ruff[4], m.ruff[5], m.ruff[6]),
      sub(tuft('base', [tx - br * 0.6, ty + 4], [tx - br * 0.2, ty + br * 1.7], 4, br * 1.8), 0.45),
      ci('base', hx, hy, hr),
      sub(tuft('base', [hx + hr * 0.3, hy + hr * 0.8], [hx + hr * 0.7, hy + hr * 1.6], 3, hr * 0.9), 0.45),
    ),
  ];
}

/** Stage 1: a fluffy young moth at rest, wings folded back over its body like a tent. */
const wynmote = form({
  id: 'wynmote',
  family,
  plan: 'moth',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    ...moth({
      far: 'M-4 -118Q-34 -170 -92 -160Q-62 -132 -10 -106Z',
      hind: 'M0 -100Q-70 -100 -138 -78Q-148 -36 -118 -20Q-60 -34 -8 -72Z',
      fore: 'M8 -114Q-30 -168 -84 -150Q-124 -132 -130 -96Q-74 -74 -4 -86Z',
      veins: [
        'M2 -110Q-40 -146 -82 -144',
        'M0 -100Q-60 -110 -118 -100',
        'M-2 -92Q-60 -80 -128 -62',
        'M-6 -84Q-50 -60 -96 -30',
      ],
      sun: [-56, -124, 17],
      rays: [5, 1.2, 1.9, 180, 360],
      moon: [-118, -50, 18],
      body: [-72, -70, 8, -94, 30],
      head: [46, -104, 38],
      ruff: [24, -104, 30, 54, 160, 300, 6],
      leg: 6.5,
      legs: [
        [
          [26, -80],
          [42, -58],
          [56, -50],
        ],
        [
          [10, -74],
          [20, -52],
          [12, -36],
        ],
      ],
    }),
    px(
      'antennae',
      'crest',
      7,
      { role: 'feature' },
      ...antenna([60, -134], [100, -170], 11, 4),
      ...antenna([46, -140], [52, -190], 10, 4),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [52, -106],
      [70, -102],
    ],
    size: 30,
    iris: 'second',
  },
  head: [46, -104],
  mouth: [72, -88],
  center: [-30, -84],
  motion: motion('hover', 'swoop', 0.7, 0.04),
  anatomy: ['wings', 'floating', 'legs'],
  hook: 'a furry moon-white moth whose wings are half day and half night: a pale forewing with a gold sun spot over a dark hindwing with a pale crescent moon',
  k: 0.965,
  dx: 19.6,
  dy: 19.3,
});

/** Stage 2: the great moth reared upright, both wing pairs flung open, hindwing tails trailing low. */
const wynclipse = form({
  id: 'wynclipse',
  family,
  plan: 'moth',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    ...moth({
      far: 'M22 -150Q60 -262 122 -296Q150 -230 34 -128ZM30 -118Q100 -118 132 -84Q136 -40 148 2Q116 -30 92 -50Q58 -60 26 -96Z',
      hind: 'M0 -120Q-80 -138 -132 -104Q-140 -66 -110 -54Q-118 -26 -146 4Q-104 -14 -86 -40Q-44 -44 -4 -92Z',
      fore: 'M8 -150Q-20 -270 -96 -310Q-150 -282 -150 -196Q-80 -134 0 -124Z',
      veins: [
        'M2 -148Q-30 -250 -94 -296',
        'M0 -138Q-70 -160 -140 -200',
        'M-2 -112Q-60 -110 -120 -92',
        'M-6 -98Q-70 -70 -132 -6',
      ],
      sun: [-78, -214, 30],
      rays: [5, 1.1, 1.75, -90, 198],
      moon: [-74, -88, 26],
      eclipse: true,
      body: [-20, -46, 12, -138, 26],
      head: [36, -170, 28],
      ruff: [20, -160, 30, 58, 170, 330, 7],
      leg: 9,
      legs: [
        [
          [24, -128],
          [52, -108],
          [62, -80],
        ],
        [
          [16, -116],
          [36, -90],
          [30, -62],
        ],
      ],
    }),
    px(
      'antennae',
      'crest',
      7,
      { role: 'feature' },
      ...antenna([44, -192], [96, -250], 13, 6),
      ...antenna([30, -194], [24, -270], 12, 6),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [40, -172],
      [56, -168],
    ],
    size: 25,
    iris: 'second',
  },
  head: [36, -170],
  mouth: [58, -156],
  center: [0, -120],
  motion: motion('hover', 'swoop', 0.5, 0.035),
  anatomy: ['wings', 'floating', 'legs'],
  hook: 'a great moth with half-day, half-night wings; the sun spot has become an eclipse, a dark disc ringed by a gold corona',
  k: 0.739,
  dx: 0.7,
  dy: -3,
});

export default {
  provenance: provenance('content/families/wynmote/brief.ts', 'p15', 1),
  arts: [wynmote, wynclipse],
} satisfies FormArtModule;
