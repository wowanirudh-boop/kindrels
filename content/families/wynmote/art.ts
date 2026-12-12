import type { ArtPiece, FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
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
const batch = 'art2-d';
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
  /** A dark tip marking on the forewing. */
  dusk?: string;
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
      // Night creeping in at the forewing tip: the start of what covers the grown wings.
      ...(m.dusk ? [mk(pa('second', m.dusk))] : []),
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
      dusk: 'M-92 -164Q-146 -140 -142 -84L-112 -86Q-114 -124 -84 -148Z',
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
  batch,
  k: 0.965,
  dx: 19.6,
  dy: 19.3,
});

/** Mirrors a path string's x coordinates (absolute commands only) when `s` is -1. */
const mx = (d: string, s: 1 | -1) => {
  if (s === 1) return d;
  let i = 0;
  return d.replace(/-?\d+\.?\d*/g, (m) => (i++ % 2 === 0 ? String(-Number(m)) : m));
};

/**
 * One side of the grown moth, seen from the front with its wings spread flat (s 1 right, -1
 * left): a night-dark forewing whose pale day band survives only along the leading edge and round
 * the eclipse (a dark disc in a gold corona), over a dark hindwing drawn out into a long tail with
 * a pale crescent moon.
 */
function spread(s: 1 | -1): ArtPiece[] {
  const X = (x: number) => s * x;
  const fore = 'M14 -150Q70 -206 160 -196Q172 -160 146 -122Q86 -104 18 -118Z';
  const hind = 'M14 -122Q86 -126 116 -96Q112 -70 82 -58Q98 -30 96 -2Q70 -24 58 -46Q30 -56 12 -90Z';
  return [
    px(
      `hind${s === 1 ? 'N' : 'F'}`,
      s === 1 ? 'wingN' : 'wingF',
      1,
      { surface: 'matte' },
      pa('second', mx(hind, s)),
      mk(pa('extra', mx('M92 -96Q66 -86 70 -66Q82 -78 98 -76Q84 -86 92 -96Z', s))),
      lw(mx('M18 -108Q60 -100 92 -66', s), 0.6),
    ),
    px(
      `fore${s === 1 ? 'N' : 'F'}`,
      s === 1 ? 'wingN' : 'wingF',
      2,
      { surface: 'matte', ...(s === 1 ? { role: 'hook' as const } : {}) },
      pa('second', mx(fore, s)),
      // The last of the day: a pale band along the leading edge and round the wing root.
      mk(pa('base', mx('M10 -156Q70 -214 166 -204L162 -186Q74 -192 40 -136Q30 -122 10 -120Z', s))),
      // The eclipse: a dark moon disc over the sun, ringed by a gold corona with rays.
      sun([X(96), -156], 22, [5, 1.15, 1.75, s === 1 ? -150 : -30, s === 1 ? 30 : 210]),
      sub(ci('second', X(96), -156, 15), 0.4),
      lw(mx('M24 -132Q80 -150 150 -132', s), 0.6),
    ),
  ];
}

/**
 * Stage 2: the great moth seen from the front, wings spread flat and wide as night falls over
 * them: dark forewings carrying a gold-ringed eclipse, dark hindwings drawn out into long tails
 * with pale crescent moons, a moon-white furry body under a gold ruff and feathery antennae.
 */
const wynclipse = form({
  id: 'wynclipse',
  family,
  plan: 'moth',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    ...spread(-1),
    ...spread(1),
    px(
      'body',
      'body',
      3,
      fur,
      ca('base', 0, -64, 0, -132, 16, 24),
      lw('M-18 -100Q0 -92 18 -100', 0.6),
      lw('M-14 -82Q0 -76 14 -82', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...jointLeg(
        'second',
        [
          [-14, -126],
          [-36, -110],
          [-40, -88],
        ],
        9.5,
      ),
      ...jointLeg(
        'second',
        [
          [14, -126],
          [36, -110],
          [40, -88],
        ],
        9.5,
      ),
    ),
    px(
      'head',
      'head',
      6,
      fur,
      rayFrill('accent', [0, -150], 30, 56, 180, 360, 7),
      sub(tuft('base', [-22, -132], [0, -118], 4, 40), 0.45),
      ci('base', 0, -152, 30),
    ),
    px(
      'antennae',
      'crest',
      7,
      { role: 'feature' },
      ...antenna([-10, -176], [-56, -234], 13, 5),
      ...antenna([10, -176], [56, -234], 13, 5),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [-14, -154],
      [14, -154],
    ],
    size: 30,
    iris: 'second',
  },
  head: [0, -152],
  mouth: [0, -134],
  center: [0, -120],
  motion: motion('hover', 'swoop', 0.5, 0.035),
  anatomy: ['wings', 'floating', 'legs'],
  hook: 'a great moth spread flat as night falls over its wings: dark forewings with a gold-ringed eclipse, long dark tails with pale crescent moons',
  batch,
  k: 0.68,
  dy: 0,
});

export default {
  provenance: provenance('content/families/wynmote/brief.ts', batch, 2),
  arts: growingStages([wynmote, wynclipse], ['wynspark', 3, 1, 0, 0, 'm']),
} satisfies FormArtModule;
