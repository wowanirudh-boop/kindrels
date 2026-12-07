import type { FormArtModule } from '../../../src/contracts/art';
import { el, form, lf, limb, ln, lw, motion, pa, pc, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'gillsprig';
/** River-mud brown skin with moss spots, fern-green gill fronds, aqua fin membranes, a cream belly. */
const palette = { base: '#8C6A4C', second: '#5DAA4C', accent: '#5CCAD4', extra: '#EFE2BE' };
type XY = [number, number];
type P = [number, number, number][];
const R = (v: number) => Math.round(v);

/**
 * A pinnate fern frond: a curved rachis sweeping back and up, rounded oblong leaflets alternating
 * along both sides, and either a terminal leaflet or a fiddlehead curl at the tip.
 */
function frond(root: XY, ang: number, len: number, w: number, k: number, curl: boolean) {
  const a = (ang * Math.PI) / 180;
  const u: XY = [Math.cos(a), Math.sin(a)];
  const n: XY = [-u[1], u[0]];
  const c: XY = [
    root[0] + u[0] * len * 0.55 + n[0] * len * 0.12,
    root[1] + u[1] * len * 0.55 + n[1] * len * 0.12,
  ];
  const tip: XY = [root[0] + u[0] * len + n[0] * len * 0.06, root[1] + u[1] * len + n[1] * len * 0.06];
  const B = (t: number): XY => [
    (1 - t) ** 2 * root[0] + 2 * (1 - t) * t * c[0] + t * t * tip[0],
    (1 - t) ** 2 * root[1] + 2 * (1 - t) * t * c[1] + t * t * tip[1],
  ];
  const at = (t: number, o: number, f = 0) => {
    const p = B(t);
    const q = B(Math.min(1, t + 0.01));
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    const tx = (q[0] - p[0]) / l;
    const ty = (q[1] - p[1]) / l;
    return `${R(p[0] - ty * o + tx * f)} ${R(p[1] + tx * o + ty * f)}`;
  };
  const end = curl ? 0.8 : 0.9;
  const m = Math.max(3, Math.floor((len * k) / 13));
  const dt = (end - 0.08) / m;
  const hw = (t: number) => w * (1 - 0.5 * t);
  const lobe = (t0: number, t1: number, sg: number, rev: boolean) => {
    const o = sg * hw(t0);
    const f = dt * len * 0.35;
    return rev
      ? `L${at(t1, sg * 4)}C${at(t1, o * 1.2, f)} ${at(t0, o * 1.2, f)} ${at(t0, sg * 4)}`
      : `L${at(t0, sg * 4)}C${at(t0, o * 1.2, f)} ${at(t1, o * 1.2, f)} ${at(t1, sg * 4)}`;
  };
  let d = `M${at(0, 5)}`;
  for (let i = 0; i < m; i++) d += lobe(0.08 + i * dt, 0.08 + (i + 1) * dt, 1, false);
  const tw = hw(end) * 0.7;
  d += `L${at(end, 5)}C${at(end, tw, dt * len)} ${at(1, tw * 0.6, 4)} ${at(1, 0, 4)}`;
  d += `C${at(1, -tw * 0.6, 4)} ${at(end, -tw, dt * len)} ${at(end, -5)}`;
  for (let i = m - 1; i >= 0; i--) {
    const t0 = 0.08 + dt * 0.5 + i * dt;
    d += lobe(t0, Math.min(end, t0 + dt), -1, true);
  }
  d += `L${at(0, -5)}Z`;
  const out = [pa('second', d), lw(`M${at(0.02, 0)}Q${R(c[0])} ${R(c[1])} ${at(end, 0)}`, 0.8)];
  if (curl) {
    const r = Math.max(7 / k, w * 0.55);
    const [x, y] = B(1);
    out.push(
      sub(el('second', R(x), R(y), R(r), R(r)), 0.5),
      lw(
        `M${R(x + r * 0.55)} ${R(y)}Q${R(x)} ${R(y - r * 0.7)} ${R(x - r * 0.4)} ${R(y)}Q${R(x)} ${R(y + r * 0.35)} ${R(x + 1)} ${R(y)}`,
        0.6,
      ),
    );
  }
  return out;
}

/** A splayed salamander leg: haunch, shin, and three long toes fanned on the ground. */
const leg = (
  hip: XY,
  knee: XY,
  ankle: XY,
  t: number,
  dir: 1 | -1 = 1,
  fy = ankle[1] > -24 ? -R(Math.max(12, t * 1.2) / 2) - 3 : ankle[1] + 4,
) => [
  ...limb({
    hip,
    knee,
    ankle,
    thigh: R(Math.max(7, t * 0.62)),
    shin: R(Math.max(9, t * 0.7)),
    fill: 'base',
    foot: 'none',
  }),
  ...[-1, 0, 1].map((i) =>
    sub(
      lf(
        'base',
        ankle[0],
        fy,
        R(ankle[0] + dir * (18 + 5 * (1 - Math.abs(i))) * (t / 10)),
        fy + i * (fy < -20 ? 5 : 2),
        R(Math.max(12, t * 1.2)),
        i * 2,
      ),
      0.45,
    ),
  ),
];

/**
 * The river newt's dorsal crest: a scalloped aqua fin membrane standing along the back from the
 * nape towards the tail, raised off the body tube on its upper side, with fin rays.
 */
function crest(body: P, from: number, to: number, h: number) {
  const pt = (i: number) => body[Math.max(0, Math.min(body.length - 1, i))] ?? [0, 0, 0];
  const top: XY[] = [];
  const raised: XY[] = [];
  for (let i = from; i <= to; i++) {
    const [x, y, r] = pt(i);
    const q = pt(i + 1);
    const o = pt(i - 1);
    const tx = q[0] - o[0];
    const ty = q[1] - o[1];
    const l = Math.hypot(tx, ty) || 1;
    const nx = ty / l;
    const ny = -tx / l;
    top.push([x + nx * r * 0.55, y + ny * r * 0.55]);
    const hh = h * Math.sin((Math.PI * (i - from + 0.5)) / (to - from + 1)) + h * 0.25;
    raised.push([x + nx * (r + hh), y + ny * (r + hh)]);
  }
  const T = (i: number): XY => top[Math.min(top.length - 1, i)] ?? [0, 0];
  let d = `M${R(T(0)[0])} ${R(T(0)[1])}`;
  raised.forEach((p, i) => {
    const m = T(i + 1);
    const mid: XY = [(p[0] + m[0]) / 2, (p[1] + m[1]) / 2];
    d += `Q${R(p[0] - 6)} ${R(p[1] - 2)} ${R(p[0])} ${R(p[1])}`;
    if (i + 1 < raised.length)
      d += `Q${R(mid[0] + 4)} ${R(mid[1])} ${R(m[0] * 0.6 + p[0] * 0.4)} ${R(m[1] * 0.6 + p[1] * 0.4)}`;
  });
  d += `L${R(T(top.length - 1)[0])} ${R(T(top.length - 1)[1])}Z`;
  const rays = raised.map((p, i) =>
    lw(`M${R(T(i)[0])} ${R(T(i)[1])}L${R(p[0] * 0.8 + T(i)[0] * 0.2)} ${R(p[1] * 0.8 + T(i)[1] * 0.2)}`, 0.5),
  );
  return [pa('accent', d), ...rays];
}

/** Moss-green spots along the flank, the river-bed camouflage of the line. */
const spots = (body: P, idx: number[]) =>
  idx.map((i) => {
    const [x, y, r] = body[i] ?? [0, 0, 0];
    return sub(
      el('second', R(x + 4), R(y - r * 0.3), R(Math.max(7.5, r * 0.28)), R(Math.max(7, r * 0.22))),
      0.4,
    );
  });

interface Newt {
  id: string;
  cls: 's' | 'm' | 'l';
  body: P;
  head: [number, number, number, number, number];
  fronds: [number, number, number, number, number][];
  legs: [XY, XY, XY, number][];
  fin: string;
  veins: string[];
  leafy: boolean;
  eyes: XY[];
  eye: number;
  k: number;
  hook: string;
  /** Dorsal crest: first and last body point and height. */
  crest: [number, number, number];
  spots: number[];
  /** Belly depth on the body (default 0.18) and horizontal shift. */
  belly?: number;
  dx?: number;
}

function newt(c: Newt) {
  const [hx, hy, hrx, hry, hrot] = c.head;
  const near = c.legs.slice(2);
  const far = c.legs.slice(0, 2);
  return form({
    id: c.id,
    family,
    plan: 'saurian',
    cls: c.cls,
    palette,
    batch: 'P05',
    surface: 'glossy',
    pieces: [
      px(
        'gills',
        'crest',
        5,
        { surface: 'matte', role: 'hook' },
        ...c.fronds.flatMap(([x, y, a, l, w], i) => frond([x, y], a, l, w, c.k, i === c.fronds.length - 1)),
      ),
      px('crest', 'body', 2, { surface: 'gel', role: 'feature' }, ...crest(c.body, ...c.crest)),
      pc('legsF', 'legFF', 1, ...far.flatMap(([h, k, a, t]) => leg(h, k, a, t))),
      px(
        'fin',
        'tail2',
        2,
        c.leafy ? { surface: 'matte', role: 'feature' } : { surface: 'gel' },
        pa(c.leafy ? 'second' : 'accent', c.fin),
        ...c.veins.map((v) => lw(v, 0.6)),
      ),
      px(
        'body',
        'body',
        3,
        { surface: 'glossy', belly: { fill: 'extra', depth: c.belly ?? 0.18 } },
        pa('base', tube(c.body)),
        ...spots(c.body, c.spots),
      ),
      pc('legs', 'legFN', 4, ...near.flatMap(([h, k, a, t]) => leg(h, k, a, t))),
      px(
        'head',
        'head',
        6,
        { surface: 'glossy', belly: { fill: 'extra', depth: 0.2 } },
        el('base', hx, hy, hrx, hry, hrot),
        ln(
          `M${R(hx + hrx * 0.92)} ${R(hy + hry * 0.25)}Q${R(hx + hrx * 0.3)} ${R(hy + hry * 0.5)} ${R(hx - hrx * 0.2)} ${R(hy + hry * 0.4)}`,
        ),
        lw(
          `M${R(hx - hrx * 0.6)} ${R(hy + hry * 0.1)}Q${R(hx - hrx * 0.7)} ${R(hy + hry * 0.6)} ${R(hx - hrx * 0.5)} ${R(hy + hry * 0.85)}`,
          0.6,
        ),
      ),
    ],
    eyes: { style: 'round', at: c.eyes, size: c.eye, iris: 'accent', lid: 0.25 },
    head: [hx, hy],
    mouth: [R(hx + hrx * 0.9), R(hy + hry * 0.3)],
    center: [c.body[3]?.[0] ?? 0, c.body[3]?.[1] ?? -40],
    motion: motion('breathe', 'lunge', 0.35, 0.025),
    anatomy: ['legs', 'tail', 'jaws', 'fins'],
    hook: c.hook,
    k: c.k,
    ...(c.dx ? { dx: c.dx } : {}),
  });
}

const gillsprig = newt({
  id: 'gillsprig',
  cls: 's',
  body: [
    [-118, -50, 6],
    [-90, -46, 12],
    [-56, -44, 20],
    [-20, -46, 28],
    [16, -50, 29],
    [44, -58, 24],
  ],
  head: [72, -66, 40, 23, -6],
  fronds: [
    [40, -50, -184, 56, 9],
    [42, -68, -170, 64, 9],
    [50, -84, -150, 54, 9],
  ],
  legs: [
    [[-48, -48], [-72, -38], [-70, -12], 10],
    [[24, -52], [46, -42], [48, -12], 10],
    [[-36, -42], [-62, -28], [-58, -10], 11],
    [[34, -48], [60, -34], [62, -10], 11],
  ],
  fin: 'M-14 -64C-60 -88 -108 -74 -134 -50C-110 -30 -70 -22 -34 -30Z',
  veins: ['M-60 -58L-72 -74', 'M-90 -54L-102 -66'],
  leafy: false,
  eyes: [
    [74, -80],
    [94, -82],
  ],
  eye: 19.6,
  k: 0.92,
  crest: [1, 4, 20],
  spots: [2, 3, 4],
  hook: 'three pinnate fern-frond gills lying back from a wide head, one curled as a fiddlehead',
});

const gillfern = newt({
  id: 'gillfern',
  cls: 'm',
  body: [
    [-156, -196, 7],
    [-160, -156, 11],
    [-140, -118, 17],
    [-100, -100, 24],
    [-54, -100, 32],
    [-10, -106, 33],
    [28, -122, 28],
  ],
  head: [62, -160, 44, 25, -32],
  fronds: [
    [28, -128, -196, 66, 11],
    [26, -146, -180, 76, 12],
    [32, -162, -162, 74, 12],
    [44, -176, -142, 60, 11],
  ],
  legs: [
    [[-64, -100], [-74, -58], [-80, -14], 12],
    [[6, -108], [20, -64], [16, -14], 12],
    [[-50, -94], [-42, -54], [-56, -12], 13],
    [[18, -102], [42, -62], [46, -12], 13],
  ],
  fin: 'M-90 -118C-150 -128 -196 -160 -192 -222C-170 -210 -150 -186 -136 -150C-124 -128 -108 -120 -90 -118Z',
  veins: ['M-136 -140L-164 -148', 'M-152 -170L-178 -184'],
  leafy: false,
  eyes: [
    [58, -178],
    [78, -186],
  ],
  eye: 23,
  k: 0.8,
  crest: [2, 5, 22],
  spots: [3, 4, 5],
  dx: 34,
  belly: 0.08,
  hook: 'four longer fern-frond gills streaming back; walks high off the ground with the head raised and the finned tail curled up',
});

const gillgrove = newt({
  id: 'gillgrove',
  cls: 'l',
  body: [
    [-176, -14, 8],
    [-136, -16, 16],
    [-92, -26, 26],
    [-48, -50, 44],
    [-24, -98, 48],
    [-6, -146, 40],
    [10, -184, 32],
  ],
  head: [40, -210, 50, 29, -24],
  fronds: [
    [6, -188, -200, 84, 14],
    [4, -204, -176, 96, 15],
    [8, -218, -152, 100, 15],
    [16, -230, -128, 92, 14],
    [28, -238, -104, 76, 13],
  ],
  legs: [
    [[-8, -150], [26, -136], [50, -156], 15],
    [[-60, -46], [-90, -34], [-96, -14], 15],
    [[-2, -136], [34, -118], [64, -132], 14],
    [[-44, -40], [-14, -28], [0, -12], 16],
  ],
  fin: 'M-70 -40C-120 -86 -190 -70 -214 -18C-180 -2 -120 -2 -84 -14Z',
  veins: ['M-80 -26Q-140 -34 -206 -20', 'M-112 -36L-130 -66', 'M-150 -30L-170 -56', 'M-140 -26L-156 -10'],
  leafy: true,
  eyes: [
    [30, -230],
    [54, -238],
  ],
  eye: 27,
  k: 0.72,
  crest: [2, 5, 26],
  spots: [3, 4, 5],
  belly: 0.04,
  dx: 36,
  hook: 'rears up on its hind legs and leafy tail in a threat display, five long fern-frond gills flared round the head like a crown',
});

export default {
  provenance: provenance('content/families/gillsprig/brief.ts', 'P05', 1),
  arts: [gillsprig, gillfern, gillgrove],
} satisfies FormArtModule;
