import type { ArtPiece, FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  claws,
  el,
  form,
  lf,
  ln,
  lw,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'sparkflue';
/** Pale ash-grey hide, cream belly and claws, ember orange glow, flame yellow. */
const palette = { base: '#8E8995', second: '#EDE3D3', accent: '#F07A2A', extra: '#FFD24A' };
const r = Math.round;
type XY = [number, number];
type T = [number, number, number];
type F = 'base' | 'second' | 'accent' | 'extra';
const P = (x: number, y: number) => `${r(x)} ${r(y)}`;

/** A teardrop flame tip from a round base at b to a point at t, w wide, the tip curling `curl`. */
function flame(fill: F, b: XY, t: XY, w: number, curl = 0): Prim {
  const len = Math.hypot(t[0] - b[0], t[1] - b[1]);
  const ux = (t[0] - b[0]) / len;
  const uy = (t[1] - b[1]) / len;
  const nx = -uy;
  const ny = ux;
  const h = w / 2;
  return pa(
    fill,
    `M${P(b[0] + nx * h, b[1] + ny * h)}Q${P(b[0] + ux * len * 0.55 + nx * h * 1.05, b[1] + uy * len * 0.55 + ny * h * 1.05)} ${P(t[0] + nx * curl, t[1] + ny * curl)}Q${P(b[0] + ux * len * 0.5 - nx * h * 0.9, b[1] + uy * len * 0.5 - ny * h * 0.9)} ${P(b[0] - nx * h, b[1] - ny * h)}C${P(b[0] - nx * h - ux * h * 1.2, b[1] - ny * h - uy * h * 1.2)} ${P(b[0] + nx * h - ux * h * 1.2, b[1] + ny * h - uy * h * 1.2)} ${P(b[0] + nx * h, b[1] + ny * h)}Z`,
  );
}

/** Banked-coal back: an ember seam along the spine, charcoal flame-tip coal scales spaced over it. */
function coals(pts: T[], lean = -0.5): Prim[] {
  const a = pts[0] as T;
  const z = pts[pts.length - 1] as T;
  const out: Prim[] = [sub(ca('accent', a[0] - 6, a[1] + 2, z[0] + 6, z[1] + 2, 8, 7), 0.4)];
  for (const [x, y, s] of pts)
    out.push(sub(flame('base', [x, y + s * 0.1], [x + s * lean, y - s * 0.95], s * 0.95), 0.5));
  return out;
}

/**
 * A monitor head from the jaw hinge (x0, y0), pitched by `tilt` degrees (negative lifts the
 * snout): a long, tapered, slightly arched skull with a rounded snout tip, a jaw line, a nostril
 * near the tip and a brow ridge over the eye. `at` maps head-frame points to the world.
 */
function headFrame(x0: number, y0: number, tilt: number) {
  const a = (tilt * Math.PI) / 180;
  return (u: number, v: number): XY => [
    x0 + u * Math.cos(a) - v * Math.sin(a),
    y0 + u * Math.sin(a) + v * Math.cos(a),
  ];
}

function head(x0: number, y0: number, L: number, H: number, tilt: number): Prim[] {
  const at = headFrame(x0, y0, tilt);
  const Q = (u: number, v: number) => P(...at(u, v));
  const d =
    `M${Q(0, -H * 0.5)}C${Q(L * 0.3, -H * 0.82)} ${Q(L * 0.7, -H * 0.42)} ${Q(L, -H * 0.1)}` +
    `Q${Q(L + H * 0.22, H * 0.06)} ${Q(L - 3, H * 0.22)}` +
    `C${Q(L * 0.6, H * 0.4)} ${Q(L * 0.25, H * 0.52)} ${Q(0, H * 0.45)}` +
    `Q${Q(-H * 0.35, 0)} ${Q(0, -H * 0.5)}Z`;
  const b1 = at(L * 0.12, -H * 0.4);
  const b2 = at(L * 0.5, -H * 0.46);
  const n = at(L * 0.86, -H * 0.12);
  return [
    pa('base', d),
    sub(lf('base', r(b1[0]), r(b1[1]), r(b2[0]), r(b2[1]), 12.5, -3), 0.5),
    sub(el('base', r(n[0]), r(n[1]), 7, 6.2, r(tilt - 10)), 0.45),
    ln(`M${Q(L - 4, H * 0.08)}Q${Q(L * 0.5, H * 0.3)} ${Q(L * 0.1, H * 0.14)}`),
  ];
}

/** A flicking forked tongue from the snout tip, pointing `ang` degrees. */
const tongue = (x: number, y: number, ang = 0): Prim[] => {
  const a = (ang * Math.PI) / 180;
  const T = (u: number, v: number): [number, number] => [
    r(x + u * Math.cos(a) - v * Math.sin(a)),
    r(y + u * Math.sin(a) + v * Math.cos(a)),
  ];
  return [
    sub(ca('accent', ...T(-6, 0), ...T(10, 2), 5.8, 5.8), 0.4),
    sub(lf('accent', ...T(6, 0), ...T(22, -6), 11.5, 0), 0.4),
    sub(lf('accent', ...T(6, 3), ...T(22, 10), 11.5, 0), 0.4),
  ];
};

/**
 * A pleated dewlap hanging from the lower jaw (chin attach C) to the throat (N), `D` deep: an
 * ember sac with a yellow hot core, and ember pleats fanning from the jaw hinge with the glow
 * showing between them, like the folds of a forge bellows.
 */
function dewlap(C: XY, N: XY, D: number, n: number): Prim[] {
  const B: XY = [(C[0] + N[0]) / 2, Math.max(C[1], N[1]) + D];
  const sac = `M${P(...C)}C${P(C[0] + 4, C[1] + D * 0.7)} ${P(B[0] + (C[0] - B[0]) * 0.55, B[1])} ${P(...B)}C${P(B[0] - (B[0] - N[0]) * 0.6, B[1])} ${P(N[0] - 4, N[1] + D * 0.4)} ${P(...N)}Q${P((C[0] + N[0]) / 2, (C[1] + N[1]) / 2 - 4)} ${P(...C)}Z`;
  const apex: XY = [N[0] + (C[0] - N[0]) * 0.45, (C[1] + N[1]) / 2 - 2];
  const out: Prim[] = [pa('extra', sac)];
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const a = Math.PI * (0.15 + 0.7 * t);
    const rx = Math.abs(C[0] - N[0]) / 2;
    const tip: XY = [B[0] + Math.cos(a) * rx * 0.85, B[1] - D * 0.5 + Math.sin(a) * D * 0.42];
    out.push(sub(ca('accent', r(apex[0]), r(apex[1]), r(tip[0]), r(tip[1]), 6, r(D * 0.08 + 4)), 0.45));
  }
  return out;
}

/**
 * A sprawling leg: the upper limb out to a raised elbow (or knee), the lower limb down to a palm
 * flat on the ground and long clawed toes pointing `dir` (1 forward, -1 back).
 */
function sprawl(sh: XY, elb: XY, wr: XY, t: number, dir: 1 | -1 = 1, toes = 3): Prim[] {
  const pts: XY[] = [];
  for (let i = 0; i < toes; i++) pts.push([wr[0] + dir * (8 + i * 3), -7 + i * 0.5]);
  return [
    ca('base', sh[0], sh[1], elb[0], elb[1], t, t * 0.82),
    sub(ca('base', elb[0], elb[1], wr[0], wr[1], t * 0.8, t * 0.62), 0.45),
    sub(el('base', wr[0] + dir * 3, -6, t * 0.95, 6), 0.45),
    ...claws('second', pts, t + 5, dir === 1 ? (toes === 3 ? 12 : 8) : 168, dir === 1 ? 0.12 : -0.12),
  ];
}

/** A raised foreleg (rearing): upper arm to the elbow, forearm up to a hand with claws hooked forward. */
function arm(sh: XY, elb: XY, wr: XY, t: number): Prim[] {
  return [
    ca('base', sh[0], sh[1], elb[0], elb[1], t, t * 0.82),
    sub(ca('base', elb[0], elb[1], wr[0], wr[1], t * 0.8, t * 0.7), 0.45),
    ...claws(
      'second',
      [
        [wr[0] + 4, wr[1] - 4],
        [wr[0] + 6, wr[1] + 2],
        [wr[0] + 4, wr[1] + 7],
      ],
      t + 5,
      40,
      0.3,
    ),
  ];
}

type Leg = Prim[];

interface Lizard {
  /** Body tube from the pelvis to the shoulders; neck tube from the shoulders to the head. */
  body: T[];
  neck: T[];
  tail: T[];
  /** Jaw hinge x, y, head length, depth and pitch (degrees; negative lifts the snout). */
  head: [number, number, number, number, number];
  dewlap: [XY, XY, number, number];
  far: Leg[];
  near: Leg[];
  coals: T[];
  /** Belly scute seams across the body: pairs of points. */
  seams: [XY, XY][];
  extra?: Prim[];
  crest?: Prim[];
  vents?: Prim[];
  center: XY;
}

function lizard(o: Lizard) {
  const [x0, y0, L, H, tilt] = o.head;
  const at = headFrame(x0, y0, tilt);
  const pieces: ArtPiece[] = [
    pc('legsF', 'legFF', 1, ...o.far.flat()),
    px('tail', 'tail1', 2, { belly: { fill: 'second', depth: 0.25 } }, pa('base', tube(o.tail))),
    ...(o.crest ? [px('crest', 'crest', 3, { role: 'feature', surface: 'gel' }, ...o.crest)] : []),
    px(
      'body',
      'body',
      4,
      { belly: { fill: 'second', depth: 0.3 } },
      pa('base', tube(o.body)),
      pa('base', tube(o.neck)),
      ...o.seams.map(([a, b]) => lw(`M${P(...a)}L${P(...b)}`, 0.6)),
    ),
    px('coals', 'body', 5, o.crest ? {} : { role: 'feature' }, ...coals(o.coals, o.crest ? -0.3 : -0.5)),
    pc('legs', 'legFN', 6, ...o.near.flat()),
    px('pouch', 'jaw', 7, { role: 'hook', surface: 'gel' }, ...dewlap(...o.dewlap)),
    ...(o.vents ? [px('vents', 'head', 8, { role: 'feature' }, ...o.vents)] : []),
    px('head', 'head', 9, {}, ...head(x0, y0, L, H, tilt), ...(o.extra ?? [])),
  ];
  const e1 = at(L * 0.28, -H * 0.16);
  const e2 = at(L * 0.28 + 13, -H * 0.2);
  const hd = at(L * 0.4, 0);
  const m = at(L, H * 0.1);
  return {
    pieces,
    eyes: {
      style: 'keen' as const,
      at: [
        [r(e1[0]), r(e1[1])],
        [r(e2[0]), r(e2[1])],
      ] as [number, number][],
      size: 20,
      iris: 'accent' as const,
      lid: 0.2,
    },
    head: [r(hd[0]), r(hd[1])] as [number, number],
    mouth: [r(m[0]), r(m[1])] as [number, number],
    center: o.center,
  };
}

/* Sparkflue: a juvenile basking flat on the warm flue floor, belly down, elbows and knees cocked up,
 * head lifted, tail curled on the ground. */
const s1 = lizard({
  body: [
    [-52, -26, 15],
    [-24, -30, 21],
    [6, -32, 22],
    [30, -36, 17],
  ],
  neck: [
    [28, -38, 16],
    [46, -56, 14],
    [58, -72, 13],
  ],
  tail: [
    [-50, -24, 15],
    [-78, -14, 11],
    [-102, -12, 8],
    [-116, -24, 6],
    [-112, -44, 6],
  ],
  head: [56, -82, 56, 36, -12],
  dewlap: [[90, -78], [54, -58], 16, 3],
  far: [sprawl([30, -36], [46, -50], [58, -10], 9), sprawl([-40, -32], [-30, -54], [-54, -10], 10, -1)],
  near: [sprawl([18, -30], [34, -48], [44, -8], 10), sprawl([-34, -26], [-20, -50], [-44, -8], 11, -1)],
  coals: [
    [-40, -42, 11],
    [-20, -49, 12],
    [0, -51, 12],
    [20, -49, 10],
  ],
  seams: [],
  center: [-6, -32],
});

const sparkflue = form({
  id: 'sparkflue',
  family,
  plan: 'saurian',
  cls: 's',
  palette,
  surface: 'matte',
  ...s1,
  k: 1,
  dx: 4,
  motion: motion('breathe', 'lunge', 0.45, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a pleated ember dewlap hanging from the jaw, glowing between its folds like a forge bellows',
  batch: 'P13',
});

/* Scorchflue: rears up in the monitor's tripod stance on its hind legs and tail, forelegs raised
 * and clawed, neck high, the pouch blown up and the forked tongue flicking. */
const s2 = lizard({
  body: [
    [-36, -40, 24],
    [-26, -66, 27],
    [-14, -92, 25],
    [-4, -112, 19],
  ],
  neck: [
    [-6, -114, 15],
    [6, -134, 13],
    [16, -148, 12],
  ],
  tail: [
    [-38, -36, 21],
    [-64, -18, 16],
    [-90, -12, 12],
    [-110, -24, 9],
    [-114, -48, 7],
  ],
  head: [12, -156, 70, 32, -12],
  dewlap: [[52, -156], [6, -124], 32, 3],
  far: [sprawl([-24, -44], [2, -30], [8, -8], 13), arm([4, -96], [28, -74], [50, -84], 11)],
  near: [sprawl([-32, -40], [-6, -26], [-12, -8], 14), arm([-6, -86], [16, -62], [40, -70], 12)],
  coals: [
    [-52, -56, 11],
    [-42, -80, 12],
    [-30, -104, 12],
    [-18, -126, 10],
  ],
  seams: [
    [
      [-12, -52],
      [-30, -46],
    ],
    [
      [0, -78],
      [-16, -72],
    ],
  ],
  extra: tongue(84, -176, -12),
  vents: [sub(flame('base', [64, -176], [68, -194], 12, 2), 0.5), sub(el('extra', 65, -182, 5.6, 5.6), 0.4)],
  center: [-20, -80],
});

const scorchflue = form({
  id: 'scorchflue',
  family,
  plan: 'saurian',
  cls: 'm',
  palette,
  surface: 'matte',
  ...s2,
  eyes: { ...s2.eyes, size: 21 },
  k: 0.98,
  dx: 12,
  dy: -2,
  motion: motion('breathe', 'lunge', 0.4, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a blown-up pleated ember dewlap on a reared neck; a flue vent glows on the snout and the forked tongue flicks',
  batch: 'P13',
});

/* Smeltflue: chest reared up on straight forelegs, the long neck raised and the head held high,
 * the throat pouch blown up into a huge glowing bellows; the coals flared into flame scutes. */
const s3 = lizard({
  body: [
    [-64, -44, 20],
    [-34, -56, 25],
    [-4, -68, 26],
    [20, -84, 22],
  ],
  neck: [
    [18, -86, 18],
    [34, -120, 15],
    [44, -150, 14],
  ],
  tail: [
    [-64, -44, 20],
    [-92, -28, 15],
    [-118, -18, 11],
    [-140, -20, 8],
    [-152, -36, 7],
  ],
  head: [42, -160, 72, 32, -6],
  dewlap: [[94, -152], [28, -112], 50, 3],
  far: [sprawl([30, -86], [42, -50], [50, -10], 13), sprawl([-56, -50], [-44, -78], [-68, -10], 14, -1)],
  near: [sprawl([14, -76], [24, -44], [30, -8], 15), sprawl([-44, -44], [-28, -74], [-52, -8], 16, -1)],
  coals: [
    [-56, -62, 13],
    [-32, -72, 15],
    [-8, -82, 15],
    [12, -98, 13],
  ],
  seams: [],
  crest: [
    flame('accent', [-44, -66], [-58, -104], 20, -4),
    flame('accent', [-18, -76], [-30, -124], 24, -5),
    flame('accent', [6, -90], [-2, -128], 20, -4),
    sub(flame('extra', [-20, -86], [-28, -114], 14, -3), 0.4),
    sub(flame('extra', [-44, -74], [-54, -98], 12.5, -3), 0.4),
  ],
  center: [-14, -64],
});

const smeltflue = form({
  id: 'smeltflue',
  family,
  plan: 'saurian',
  cls: 'l',
  palette,
  surface: 'matte',
  ...s3,
  eyes: { ...s3.eyes, style: 'stern', size: 23 },
  k: 0.85,
  dx: 12,
  dy: -3,
  motion: motion('breathe', 'slam', 0.3, 0.025),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a huge blown-up pleated throat pouch glowing between its folds under a head held high; a crest of flame scutes along the back',
  batch: 'P13',
});

export default {
  provenance: provenance('content/families/sparkflue/brief.ts', 'T23d', 3),
  arts: [sparkflue, scorchflue, smeltflue],
} satisfies FormArtModule;
