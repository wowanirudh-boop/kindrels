import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  claws,
  el,
  form,
  lf,
  ln,
  motion,
  pa,
  pc,
  provenance,
  px,
  scaleRows,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'sparkflue';
/** Charcoal hide, ash-grey belly and claws, ember orange glow, flame yellow. */
const palette = { base: '#3A3640', second: '#B9B1AA', accent: '#F07A2A', extra: '#FFD24A' };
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
 * A monitor head from the jaw hinge (x0, y0): a long, tapered, slightly arched skull with a
 * rounded snout tip, a jaw line, a nostril near the tip and a brow ridge over the eye.
 */
function head(x0: number, y0: number, L: number, H: number, arch = 0.1): Prim[] {
  const d =
    `M${P(x0, y0 - H * 0.5)}C${P(x0 + L * 0.3, y0 - H * (0.72 + arch))} ${P(x0 + L * 0.7, y0 - H * 0.42)} ${P(x0 + L, y0 - H * 0.1)}` +
    `Q${P(x0 + L + H * 0.22, y0 + H * 0.06)} ${P(x0 + L - 3, y0 + H * 0.22)}` +
    `C${P(x0 + L * 0.6, y0 + H * 0.4)} ${P(x0 + L * 0.25, y0 + H * 0.52)} ${P(x0, y0 + H * 0.45)}` +
    `Q${P(x0 - H * 0.35, y0)} ${P(x0, y0 - H * 0.5)}Z`;
  return [
    pa('base', d),
    sub(lf('base', r(x0 + L * 0.12), r(y0 - H * 0.4), r(x0 + L * 0.5), r(y0 - H * 0.46), 12.5, -3), 0.5),
    sub(el('base', r(x0 + L * 0.86), r(y0 - H * 0.12), 6.5, 5.8, -10), 0.45),
    ln(`M${P(x0 + L - 4, y0 + H * 0.08)}Q${P(x0 + L * 0.5, y0 + H * 0.3)} ${P(x0 + L * 0.1, y0 + H * 0.14)}`),
  ];
}

/** A flicking forked tongue from the snout tip. */
const tongue = (x: number, y: number): Prim[] => [
  sub(ca('accent', x - 6, y, x + 10, y + 2, 5.8, 5.8), 0.4),
  sub(lf('accent', x + 6, y, x + 22, y - 6, 11.5, 0), 0.4),
  sub(lf('accent', x + 6, y + 3, x + 22, y + 10, 11.5, 0), 0.4),
];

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
    // rim point along the lower curve, pulled a little inside
    const a = Math.PI * (0.15 + 0.7 * t);
    const rx = Math.abs(C[0] - N[0]) / 2;
    const tip: XY = [B[0] + Math.cos(a) * rx * 0.85, B[1] - D * 0.5 + Math.sin(a) * D * 0.42];
    out.push(sub(ca('accent', r(apex[0]), r(apex[1]), r(tip[0]), r(tip[1]), 5.6, r(D * 0.08 + 4)), 0.45));
  }
  return out;
}

/** A sprawling leg: upper limb out to a raised elbow, forearm down, a palm and long clawed toes. */
function sprawl(sh: XY, elb: XY, wr: XY, t: number, toes = 3): Prim[] {
  const pts: XY[] = [];
  for (let i = 0; i < toes; i++) pts.push([wr[0] + 8 + i * 3, -7 + i * 0.5]);
  return [
    ca('base', sh[0], sh[1], elb[0], elb[1], t, t * 0.82),
    sub(ca('base', elb[0], elb[1], wr[0], wr[1], t * 0.8, t * 0.62), 0.45),
    sub(el('base', wr[0] + 3, -6, t * 0.95, 6), 0.45),
    ...claws('second', pts, t + 5, toes === 3 ? 12 : 8, 0.12),
  ];
}

interface Lizard {
  body: [number, number, number, number];
  neck: T[];
  tail: T[];
  head: [number, number, number, number];
  dewlap: [XY, XY, number, number];
  legs: {
    fn: [XY, XY, XY, number];
    bn: [XY, XY, XY, number];
    ff: [XY, XY, XY, number];
    bf: [XY, XY, XY, number];
  };
  coals: T[];
  extra?: Prim[];
  crest?: Prim[];
  vents?: Prim[];
}

function lizard(o: Lizard) {
  const [cx, cy, rx, ry] = o.body;
  const [x0, y0, L, H] = o.head;
  const pieces = [
    pc('legsF', 'legFF', 1, ...sprawl(...o.legs.ff, 2), ...sprawl(...o.legs.bf, 2)),
    px('tail', 'tail1', 2, { belly: { fill: 'second', depth: 0.25 } }, pa('base', tube(o.tail))),
    ...(o.crest ? [px('crest', 'crest', 3, { role: 'feature', surface: 'gel' }, ...o.crest)] : []),
    px(
      'body',
      'body',
      4,
      { belly: { fill: 'second', depth: 0.3 } },
      el('base', cx, cy, rx, ry, -3),
      pa('base', tube(o.neck)),
      ...scaleRows('base', cx - rx * 0.05, cy - ry * 0.12, rx * 0.72, ry * 0.42, o.crest ? 2 : 4, 9, {
        span: [0.08, 0.92],
        rim: 0,
      }),
    ),
    px('coals', 'body', 5, o.crest ? {} : { role: 'feature' }, ...coals(o.coals, o.crest ? -0.3 : -0.5)),
    pc('legs', 'legFN', 6, ...sprawl(...o.legs.fn), ...sprawl(...o.legs.bn)),
    px('pouch', 'jaw', 7, { role: 'hook', surface: 'gel' }, ...dewlap(...o.dewlap)),
    ...(o.vents ? [px('vents', 'head', 8, { role: 'feature' }, ...o.vents)] : []),
    px('head', 'head', 9, {}, ...head(x0, y0, L, H), ...(o.extra ?? [])),
  ];
  return {
    pieces,
    eyes: {
      style: 'keen' as const,
      at: [
        [r(x0 + L * 0.28), r(y0 - H * 0.16)],
        [r(x0 + L * 0.28 + 13), r(y0 - H * 0.2)],
      ] as [number, number][],
      size: 20,
      iris: 'accent' as const,
      lid: 0.2,
    },
    head: [r(x0 + L * 0.4), y0] as [number, number],
    mouth: [r(x0 + L), r(y0 + H * 0.1)] as [number, number],
    center: [cx, cy] as [number, number],
  };
}

const s1 = lizard({
  body: [-8, -46, 50, 25],
  neck: [
    [24, -54, 19],
    [36, -66, 17],
    [44, -78, 16],
  ],
  tail: [
    [-48, -44, 18],
    [-74, -34, 12],
    [-94, -22, 8],
    [-106, -14, 6],
  ],
  head: [40, -88, 56, 38],
  dewlap: [[70, -76], [32, -56], 16, 3],
  legs: {
    fn: [[20, -40], [40, -58], [52, -12], 10],
    bn: [[-36, -40], [-56, -60], [-64, -12], 11],
    ff: [[30, -44], [50, -60], [62, -14], 9],
    bf: [[-48, -44], [-68, -62], [-78, -14], 10],
  },
  coals: [
    [-36, -64, 12],
    [-16, -68, 13],
    [4, -69, 13],
    [22, -65, 11],
  ],
});

const sparkflue = form({
  id: 'sparkflue',
  family,
  plan: 'saurian',
  cls: 's',
  palette,
  surface: 'matte',
  ...s1,
  dx: 2,
  dy: -1.5,
  motion: motion('breathe', 'lunge', 0.45, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a pleated ember dewlap hanging from the jaw, glowing between its folds like a forge bellows',
  batch: 'P13',
});

const s2 = lizard({
  body: [-12, -52, 60, 22],
  neck: [
    [32, -60, 19],
    [46, -84, 15],
    [52, -108, 13],
  ],
  tail: [
    [-60, -50, 19],
    [-90, -42, 14],
    [-108, -38, 10],
    [-118, -48, 7],
  ],
  head: [46, -120, 76, 32],
  dewlap: [[84, -110], [40, -84], 20, 4],
  legs: {
    fn: [[24, -44], [46, -64], [58, -12], 11],
    bn: [[-46, -44], [-68, -66], [-78, -12], 12],
    ff: [[36, -48], [58, -66], [70, -14], 10],
    bf: [[-58, -48], [-80, -68], [-92, -14], 11],
  },
  coals: [
    [-52, -70, 13],
    [-32, -73, 14],
    [-12, -74, 14],
    [8, -73, 13],
    [26, -69, 11],
  ],
  extra: tongue(124, -116),
  vents: [
    sub(flame('base', [100, -128], [106, -144], 12, 2), 0.5),
    sub(el('extra', 102, -134, 5.6, 5.6), 0.4),
  ],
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
  k: 0.89,
  dx: -6,
  motion: motion('breathe', 'lunge', 0.4, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a deeper pleated ember dewlap on a long raised neck; a flue vent glows on the snout and the forked tongue flicks',
  batch: 'P13',
});

const s3 = lizard({
  body: [-22, -64, 70, 34],
  neck: [
    [22, -72, 28],
    [38, -84, 22],
    [48, -94, 19],
  ],
  tail: [
    [-76, -62, 28],
    [-100, -44, 20],
    [-116, -26, 13],
    [-122, -12, 8],
  ],
  head: [44, -100, 82, 44],
  dewlap: [[84, -86], [26, -62], 30, 4],
  legs: {
    fn: [[16, -52], [42, -74], [56, -14], 16],
    bn: [[-58, -52], [-82, -76], [-92, -14], 17],
    ff: [[30, -56], [56, -76], [70, -16], 15],
    bf: [[-70, -56], [-94, -78], [-106, -16], 16],
  },
  coals: [
    [-62, -86, 17],
    [-36, -95, 19],
    [-8, -97, 19],
    [18, -92, 17],
  ],
  crest: [
    flame('accent', [-76, -84], [-94, -116], 20, -4),
    flame('accent', [-50, -96], [-62, -140], 26, -5),
    flame('accent', [-22, -100], [-28, -152], 28, -5),
    flame('accent', [6, -96], [6, -140], 24, -4),
    sub(flame('extra', [-28, -108], [-28, -140], 16, -3), 0.4),
    sub(flame('extra', [6, -102], [6, -130], 13, -3), 0.4),
  ],
  vents: [sub(flame('base', [96, -112], [102, -130], 14, 2), 0.5), sub(el('extra', 98, -118, 6, 6), 0.4)],
});

const smeltflue = form({
  id: 'smeltflue',
  family,
  plan: 'saurian',
  cls: 'l',
  palette,
  surface: 'matte',
  ...s3,
  eyes: { ...s3.eyes, style: 'stern', size: 21 },
  k: 0.92,
  dx: 2,
  dy: -1.5,
  motion: motion('breathe', 'slam', 0.3, 0.025),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a huge pleated dewlap glowing between its folds under a heavy head; a crest of flame scutes along the back',
  batch: 'P13',
});

export default {
  provenance: provenance('content/families/sparkflue/brief.ts', 'P13', 1),
  arts: [sparkflue, scorchflue, smeltflue],
} satisfies FormArtModule;
