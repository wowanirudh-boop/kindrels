import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  lf,
  limb,
  lw,
  mk,
  motion,
  muzzle,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'urslow';
/** Indigo fur; pale star-lilac face, dots, hands and bands; gold moons; near-black eye rings. */
const palette = { base: '#3D3F7A', second: '#E4DDF2', accent: '#F0CF6A', extra: '#1E1C3A' };
const fur = { surface: 'fur' } as const;
const R = Math.round;
type XY = [number, number];

/**
 * The orbit tail: a tube along a circle (cx, cy, r) from angle a0 to a1 (degrees, 0 = right,
 * 90 = down), tapering from w0 to w1, with pale bands across it every other step.
 */
function ringTail(
  cx: number,
  cy: number,
  r: number,
  a0: number,
  a1: number,
  w0: number,
  w1: number,
  n = 14,
  lead: [number, number, number][] = [],
) {
  const pts: [number, number, number][] = [...lead];
  const bands: Prim[] = [];
  for (let i = 0; i <= n; i++) {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
    const w = w0 + ((w1 - w0) * i) / n;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    pts.push([R(x), R(y), w]);
    if (i % 2 === 1 && i < n)
      bands.push(
        sub(
          ca(
            'second',
            R(x - Math.cos(a) * (w - 4)),
            R(y - Math.sin(a) * (w - 4)),
            R(x + Math.cos(a) * (w - 4)),
            R(y + Math.sin(a) * (w - 4)),
            5.5,
          ),
          0.45,
        ),
      );
  }
  const [ex, ey, er] = pts[pts.length - 1] as [number, number, number];
  return [pa('base', tube(pts)), ci('base', ex, ey, er), ...bands];
}

/**
 * A loris head at (x, y) of radius r: small round ears with pale inner ears, a pale face with
 * near-black rings round the eyes running up to the crown (the pale gap between them is the nose
 * stripe) and a small pale muzzle. Returns the prims and the two eye centres.
 */
function lorisHead(x: number, y: number, r: number, eyeR: number): { prims: Prim[]; eyes: XY[] } {
  const e1: XY = [R(x + r * 0.14), R(y - r * 0.08)];
  const e2: XY = [R(x + r * 0.68), R(y - r * 0.1)];
  const prims: Prim[] = [
    el('base', R(x - r * 0.46), R(y - r * 0.86), R(r * 0.3), R(r * 0.28), -20),
    mk(el('second', R(x - r * 0.44), R(y - r * 0.86), Math.max(6, R(r * 0.17)), Math.max(6, R(r * 0.15)), -20)),
    ci('base', x, y, r),
    mk(el('second', R(x + r * 0.46), R(y + r * 0.08), R(r * 0.62), R(r * 0.68), -6)),
    mk(lf('extra', R(e1[0] + 2), R(e1[1] + eyeR * 1.1), R(e1[0] - r * 0.3), R(y - r * 0.96), R(eyeR * 2), -6)),
    mk(lf('extra', R(e2[0] + 2), R(e2[1] + eyeR * 1.1), R(e2[0] - r * 0.14), R(y - r * 0.98), R(eyeR * 1.9), -6)),
    ...muzzle('second', R(x + r * 0.8), R(y + r * 0.44), R(r * 0.3), R(r * 0.2), { nose: 'extra', rot: 6 }),
  ];
  return { prims, eyes: [e1, e2] };
}

/** A pale grasping hand at (x, y): a palm and three rounded fingers curling towards `deg`. */
const hand = (x: number, y: number, s: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  const fx = Math.cos(a);
  const fy = Math.sin(a);
  const out: Prim[] = [sub(el('second', x, y, s, R(s * 0.8), deg), 0.5)];
  for (const k of [-0.5, 0, 0.5]) {
    const bx = x + fx * s * 0.55 - fy * s * k;
    const by = y + fy * s * 0.55 + fx * s * k;
    out.push(sub(ca('second', R(bx), R(by), R(bx + fx * s * 0.6), R(by + fy * s * 0.6), Math.max(5.2, R(s * 0.3)), Math.max(5.2, R(s * 0.26))), 0.4));
  }
  return out;
};

/** An arm: upper arm and forearm capsules in fur, ending in a pale hand. */
const arm = (s: XY, e: XY, h: XY, t: number, hs: number, deg: number) => [
  sub(ca('base', s[0], s[1], e[0], e[1], t, R(t * 0.85)), 0.55),
  ca('base', e[0], e[1], h[0], h[1], R(t * 0.85), R(t * 0.7)),
  ...hand(h[0], h[1], hs, deg),
];

/** Pale constellation dots joined by fine lines. */
const constellation = (pts: XY[], r = 5.5) => [
  lw(`M${pts.map((p) => p.join(' ')).join('L')}`, 0.6),
  ...pts.map(([x, y]) => sub(ci('second', x, y, r), 0.4)),
];

const leg = (hip: XY, knee: XY, ankle: XY, thigh: number, shin: number, dir: 1 | -1 = 1) =>
  limb({ hip, knee, ankle, thigh, shin, fill: 'base', foot: 'paw', footFill: 'base', toes: 3, dir });

const h1 = lorisHead(20, -150, 54, 16);
const urslow = form({
  id: 'urslow',
  family,
  plan: 'biped',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    px('tail', 'tail1', 1, { ...fur, role: 'hook' }, ...ringTail(-60, -120, 46, 62, -262, 13, 8)),
    pc(
      'armF',
      'armF',
      1,
      ...arm(
        [-10, -104],
        [6, -70],
        [46, -76],
        12,
        13,
        -10,
      ),
    ),
    pc('legB', 'legBN', 2, ...leg([-30, -44], [-2, -30], [2, -12], 18, 12)),
    px(
      'body',
      'body',
      3,
      fur,
      el('base', -6, -76, 54, 60),
      mk(el('second', 18, -66, 28, 40, -6)),
      ...constellation([
        [-40, -96],
        [-22, -110],
        [-28, -78],
        [-10, -92],
      ]),
    ),
    pc('legF', 'legFN', 4, ...leg([-8, -40], [32, -28], [36, -12], 20, 13)),
    px('head', 'head', 5, fur, ...h1.prims),
    pc(
      'armN',
      'armN',
      6,
      ...arm(
        [6, -104],
        [20, -66],
        [56, -66],
        13,
        14,
        -20,
      ),
    ),
  ],
  eyes: { style: 'round', at: h1.eyes, size: 30 },
  head: [20, -150],
  mouth: [62, -126],
  center: [-6, -80],
  motion: motion('sway', 'strike', 0.25, 0.03),
  anatomy: ['legs', 'hands', 'tail'],
  hook: 'a banded tail held curled in a ring behind it, like an orbit',
});

/** A pebble moon riding the tail ring: a gold sphere with a crater. */
const moon = (x: number, y: number, r: number) => [
  sub(ci('accent', x, y, r), 0.5),
  sub(ci('second', R(x - r * 0.3), R(y + r * 0.2), Math.max(5.5, R(r * 0.36))), 0.4),
];

const h2 = lorisHead(16, -186, 40, 12);
const ursorbit = form({
  id: 'ursorbit',
  family,
  plan: 'biped',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'tail',
      'tail1',
      1,
      { ...fur, role: 'hook' },
      ...ringTail(-62, -164, 46, 90, 425, 11, 8, 16, [
        [-22, -92, 11],
        [-44, -110, 11],
      ]),
      ...moon(-102, -141, 14),
      ...moon(-92, -199, 12),
      ...moon(-39, -204, 11),
    ),
    pc(
      'armF',
      'armF',
      1,
      ...arm(
        [-12, -142],
        [-34, -108],
        [-26, -76],
        10,
        11,
        80,
      ),
    ),
    pc('legB', 'legBN', 2, ...leg([-18, -80], [-36, -48], [-28, -14], 17, 11)),
    px(
      'body',
      'body',
      3,
      fur,
      el('base', -2, -118, 36, 56, 6),
      mk(el('second', 16, -112, 16, 40, 6)),
      ...constellation([
        [-22, -140],
        [-8, -122],
        [-24, -100],
        [-10, -86],
      ]),
    ),
    pc('legF', 'legFN', 4, ...leg([4, -80], [24, -48], [14, -14], 18, 12)),
    px(
      'head',
      'head',
      5,
      fur,
      ...h2.prims,
      sub(tuft('second', [36, -162], [30, -134], 3, 24), 0.45),
    ),
    pc(
      'armN',
      'armN',
      6,
      ...arm(
        [12, -144],
        [52, -150],
        [72, -196],
        11,
        12,
        -80,
      ),
    ),
  ],
  eyes: { style: 'round', at: h2.eyes, size: 23 },
  head: [16, -186],
  mouth: [48, -166],
  center: [-2, -118],
  motion: motion('sway', 'strike', 0.25, 0.03),
  anatomy: ['legs', 'hands', 'tail'],
  hook: 'its banded tail ring lifted behind its shoulders like an orbit, three pebble moons riding on it',
});

/**
 * A huge fist (local angle `deg`): a curled indigo paw with three pale finger pads across its
 * front, a pale knuckle ridge and a thumb seam.
 */
const fist = (x: number, y: number, r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  const L = (u: number, v: number): XY => [R(x + c * u - s * v), R(y + s * u + c * v)];
  const out: Prim[] = [sub(el('base', x, y, r, R(r * 0.86), deg), 0.55)];
  for (const v of [-0.52, 0, 0.52]) {
    const [px0, py0] = L(r * 0.45, v * r);
    out.push(sub(el('second', px0, py0, R(r * 0.34), R(r * 0.26), deg + v * 30), 0.4));
  }
  const [k1x, k1y] = L(r * 0.05, -r * 0.7);
  const [k2x, k2y] = L(r * 0.05, r * 0.7);
  out.push(lw(`M${k1x} ${k1y}Q${L(-r * 0.15, 0).join(' ')} ${k2x} ${k2y}`, 0.7));
  return out;
};

/** A heavy forearm with pale fur bands (like the tail rings), from elbow e to wrist w. */
const bandedForearm = (e: XY, w: XY, t: number) => {
  const out: Prim[] = [ca('base', e[0], e[1], w[0], w[1], t, R(t * 0.9))];
  const dx = w[0] - e[0];
  const dy = w[1] - e[1];
  const l = Math.hypot(dx, dy);
  for (const f of [0.45, 0.75]) {
    const cx = e[0] + dx * f;
    const cy = e[1] + dy * f;
    const nx = (-dy / l) * (t - 3);
    const ny = (dx / l) * (t - 3);
    out.push(sub(ca('second', R(cx - nx), R(cy - ny), R(cx + nx), R(cy + ny), 5.5), 0.45));
  }
  return out;
};

const h3 = lorisHead(48, -142, 36, 12);
const ursabrawl = form({
  id: 'ursabrawl',
  family,
  plan: 'biped',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    px('tail', 'tail1', 1, { ...fur, role: 'feature' }, ...ringTail(-86, -84, 28, 40, -280, 11, 7, 12)),
    pc(
      'armF',
      'armF',
      1,
      sub(ca('base', -20, -166, 30, -150, 20, 17), 0.55),
      ...bandedForearm([30, -150], [90, -158], 17),
      ...fist(106, -164, 24, -20),
    ),
    pc('legB', 'legBN', 2, ...leg([-44, -62], [-70, -40], [-64, -14], 22, 15)),
    px(
      'body',
      'body',
      3,
      fur,
      pa(
        'base',
        'M-92 -140C-100 -176 -70 -198 -30 -192C6 -198 34 -186 38 -156C40 -124 22 -86 10 -58C-4 -40 -36 -40 -50 -56C-64 -76 -80 -108 -92 -140Z',
      ),
      mk(el('second', 14, -112, 22, 48, -12)),
      ...constellation([
        [-60, -132],
        [-40, -156],
        [-38, -114],
        [-18, -140],
      ]),
      lw('M-74 -168Q-50 -156 -36 -176', 0.7),
    ),
    pc('legF', 'legFN', 4, ...leg([0, -58], [26, -38], [24, -14], 22, 15)),
    px('head', 'head', 5, fur, ...h3.prims),
    px(
      'armN',
      'armN',
      6,
      { ...fur, role: 'hook' },
      sub(ca('base', -6, -150, 30, -102, 21, 18), 0.55),
      ...bandedForearm([30, -102], [82, -112], 18),
      ...fist(98, -114, 30, -8),
    ),
  ],
  eyes: { style: 'round', at: h3.eyes, size: 22 },
  head: [48, -142],
  mouth: [76, -126],
  center: [-20, -110],
  k: 0.94,
  dx: 2,
  motion: motion('sway', 'slam', 0.35, 0.03),
  anatomy: ['legs', 'hands', 'tail'],
  hook: 'two huge banded fists raised in a guard on broad trapezoid shoulders',
});

export default {
  provenance: provenance('content/families/urslow/brief.ts', 'P12', 1),
  arts: [urslow, ursorbit, ursabrawl],
} satisfies FormArtModule;
