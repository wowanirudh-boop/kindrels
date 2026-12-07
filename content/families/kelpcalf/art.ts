import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  limb,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

type XY = [number, number];
type T = [number, number, number];
const family = 'kelpcalf';
/** Slate sea-blue fur, a cream face and chest, kelp olive fronds, a slate nose and pebble. */
const palette = { base: '#5C7891', second: '#EFE3C8', accent: '#9A8C2C', extra: '#535A68' };
const fur = { surface: 'fur' } as const;
const r1 = (v: number) => Math.round(v);

/** A flat broad otter head: tiny low ear, cream mask, a wide blunt muzzle with whisker pads. */
const head = (x: number, y: number, r: number) => [
  ci('base', x - r * 0.82, y - r * 0.38, Math.max(7, r * 0.22)),
  el('base', x, y, r * 1.25, r * 0.8),
  mk(el('second', x + r * 0.55, y + r * 0.42, r * 0.95, r * 0.46, -6)),
  sub(el('second', x + r * 1.08, y + r * 0.2, r * 0.46, r * 0.36, -6), 0.5),
  sub(el('extra', x + r * 1.3, y - r * 0.12, Math.max(8, r * 0.22), Math.max(6.5, r * 0.15)), 0.4),
  lw(`M${r1(x + r * 0.9)} ${r1(y + r * 0.12)}L${r1(x + r * 1.26)} ${r1(y + r * 0.08)}`, 0.6),
  lw(`M${r1(x + r * 0.9)} ${r1(y + r * 0.28)}L${r1(x + r * 1.26)} ${r1(y + r * 0.32)}`, 0.6),
  lw(
    `M${r1(x + r * 1.45)} ${r1(y + r * 0.42)}Q${r1(x + r * 1.1)} ${r1(y + r * 0.66)} ${r1(x + r * 0.7)} ${r1(y + r * 0.52)}`,
    0.8,
  ),
];

/** A kelp frond: a float bladder on the fur, then a long wavy ribbon blade with more bladders. */
function frond(a: XY, ang: number, len: number, w: number, wave = 1, bladders = 0) {
  const t = (ang * Math.PI) / 180;
  const pts: T[] = [];
  for (let i = 0; i <= 5; i++) {
    const u = (i / 5) * len;
    const v = Math.sin((i / 5) * Math.PI * 1.6) * w * 0.7 * wave;
    pts.push([
      a[0] + Math.cos(t) * u - Math.sin(t) * v,
      a[1] + Math.sin(t) * u + Math.cos(t) * v,
      Math.max(5.5, w * Math.sin(0.25 + (i / 5) * 2.6)),
    ]);
  }
  const mid = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${r1(x)} ${r1(y)}`).join('');
  const out = [
    pa('accent', tube(pts)),
    lw(mid.slice(0, mid.lastIndexOf('L')), 0.55),
    sub(ci('accent', a[0], a[1], Math.max(7, w * 0.6)), 0.45),
  ];
  for (let i = 0; i < bladders; i++) {
    const p = pts[2 + i * 2] as T;
    out.push(sub(ci('accent', r1(p[0]), r1(p[1]), Math.max(7, w * 0.5)), 0.45));
  }
  return out;
}

/** A webbed hind leg: haunch, shin and a long flat sole with four toe seams. */
const hind = (hip: XY, knee: XY, ankle: XY, t: number, len: number) =>
  limb({ hip, knee, ankle, thigh: t, shin: t * 0.6, fill: 'base', foot: 'sole', footLen: len, toes: 4 });

/** A chain of tapered capsules through [x, y, r] points: one smooth limb, body or tail. */
const chain = (fill: 'base' | 'second', pts: T[]) =>
  pts.slice(1).map((p, i) => {
    const q = pts[i] as T;
    return ca(fill, q[0], q[1], p[0], p[1], q[2], p[2]);
  });

/** A thick tapering tail, flattened into a rudder, with seams across it. */
function tail(pts: T[]) {
  const out = chain('base', pts);
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y, r] = pts[i] as T;
    out.push(
      lw(
        `M${r1(x - r * 0.2)} ${r1(y - r * 0.8)}Q${r1(x + r * 0.2)} ${r1(y)} ${r1(x - r * 0.2)} ${r1(y + r * 0.8)}`,
        0.6,
      ),
    );
  }
  return out;
}

/** A forearm ending in a paw, with short claws on the guardian. */
const arm = (s: XY, e: XY, r: number, clawLen = 0) => [
  ca('base', s[0], s[1], e[0], e[1], r, r * 0.85),
  sub(el('base', e[0] + r * 0.3, e[1], r, r * 0.8), 0.5),
  ...(clawLen
    ? claws(
        'second',
        [
          [e[0] + r * 1.1, e[1] - r * 0.4],
          [e[0] + r * 1.2, e[1] + r * 0.2],
          [e[0] + r * 0.9, e[1] + r * 0.7],
        ],
        clawLen,
        30,
        0.4,
      )
    : []),
];

/** A long sinuous body tube with a cream throat and chest down its front. */
const body = (pts: T[], chest: T[]) => [...chain('base', pts), ...chain('second', chest).map(mk)];

const pebble = (x: number, y: number, rx: number, ry: number) => [
  el('extra', x, y, rx, ry, -10),
  lw(`M${x - rx * 0.5} ${y - ry * 0.2}Q${x} ${y - ry * 0.6} ${x + rx * 0.4} ${y - ry * 0.3}`, 0.6),
];

const kelpcalf = form({
  id: 'kelpcalf',
  family,
  plan: 'biped',
  cls: 'xs',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'tail',
      'tail1',
      1,
      ...tail([
        [-50, -34, 22],
        [-84, -26, 17],
        [-114, -18, 11],
        [-136, -14, 6],
      ]),
    ),
    pc('footF', 'legBN', 1, sub(el('base', 58, -14, 24, 11, -8), 0.5)),
    px(
      'body',
      'body',
      2,
      fur,
      ...body(
        [
          [-56, -36, 32],
          [-26, -48, 38],
          [0, -70, 34],
          [16, -98, 26],
        ],
        [
          [-6, -40, 18],
          [14, -62, 18],
          [26, -92, 14],
        ],
      ),
    ),
    pc('leg', 'legFN', 3, ...hind([-24, -40], [12, -30], [30, -16], 22, 48)),
    px(
      'kelp',
      'crest',
      4,
      { role: 'hook' },
      ...frond([4, -118], 200, 52, 12),
      ...frond([-2, -108], 165, 56, 12, -1),
      ...frond([6, -100], 130, 46, 11),
    ),
    pc('head', 'head', 5, ...head(42, -124, 30)),
    pc('arms', 'armN', 6, ca('base', 0, -82, 30, -86, 11, 9), ca('base', 12, -70, 44, -58, 11, 9)),
    px('pebble', 'armF', 7, { surface: 'stone', role: 'feature' }, ...pebble(52, -76, 22, 18)),
    pc('paws', 'armN', 8, sub(el('base', 36, -90, 11, 9), 0.5), sub(el('base', 52, -58, 12, 9), 0.5)),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [50, -134],
      [70, -135],
    ],
    size: 20,
  },
  head: [42, -124],
  mouth: [82, -112],
  center: [-20, -56],
  motion: motion('bob', 'lunge', 0.5, 0.035),
  anatomy: ['legs', 'hands', 'tail', 'jaws'],
  hook: 'a ruff of living kelp blades with float bladders growing from its nape',
  dx: 20,
});

const kelpaddle = form({
  id: 'kelpaddle',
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
      { role: 'feature' },
      ...tail([
        [-76, -62, 24],
        [-100, -44, 19],
        [-116, -24, 13],
        [-126, -10, 8],
      ]),
    ),
    pc(
      'legF',
      'legBN',
      1,
      ...hind([-46, -60], [-62, -34], [-48, -14], 22, 42),
      ...arm([22, -84], [34, -14], 11),
    ),
    px(
      'body',
      'body',
      2,
      fur,
      ...body(
        [
          [-74, -66, 30],
          [-40, -76, 34],
          [-4, -80, 32],
          [24, -96, 26],
          [40, -122, 20],
        ],
        [
          [0, -60, 16],
          [28, -82, 16],
          [44, -112, 12],
        ],
      ),
    ),
    pc(
      'leg',
      'legFN',
      3,
      ...hind([-62, -54], [-36, -30], [-24, -14], 26, 50),
      ...arm([30, -82], [52, -16], 12),
    ),
    px(
      'kelp',
      'crest',
      4,
      { role: 'hook' },
      ...frond([36, -156], 200, 66, 12, 1, 1),
      ...frond([30, -146], 182, 76, 12, -1, 1),
      ...frond([26, -134], 162, 60, 11),
    ),
    pc('head', 'head', 5, ...head(64, -146, 30)),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [72, -156],
      [92, -157],
    ],
    size: 24,
  },
  head: [64, -146],
  mouth: [104, -134],
  center: [-20, -76],
  motion: motion('bob', 'lunge', 0.45, 0.03),
  anatomy: ['legs', 'hands', 'tail', 'jaws'],
  hook: 'a loping otter with a long kelp ruff along its neck and a thick rudder tail',
  k: 0.86,
  dx: 14,
});

const kelpwarden = form({
  id: 'kelpwarden',
  family,
  plan: 'biped',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'tail',
      'tail1',
      1,
      ...tail([
        [-24, -40, 30],
        [-64, -28, 24],
        [-100, -18, 16],
        [-124, -12, 8],
      ]),
    ),
    px(
      'mane',
      'crest',
      1.5,
      { role: 'hook' },
      ...frond([4, -214], 200, 74, 11, 1, 1),
      ...frond([-4, -206], 160, 110, 11, -1, 1),
      ...frond([-8, -198], 138, 160, 11, 1, 2),
      ...frond([-6, -186], 120, 172, 10, -1, 2),
    ),
    pc('legF', 'legBN', 2, ...hind([-18, -60], [-30, -34], [-20, -14], 24, 46)),
    pc('armF', 'armF', 2, ...arm([-14, -170], [-36, -110], 18, 12)),
    px(
      'body',
      'body',
      3,
      fur,
      ...body(
        [
          [-6, -50, 40],
          [-2, -100, 50],
          [6, -150, 46],
          [16, -190, 30],
        ],
        [
          [24, -70, 22],
          [30, -116, 26],
          [30, -160, 22],
          [32, -192, 14],
        ],
      ),
    ),
    pc('leg', 'legFN', 4, ...hind([14, -62], [26, -34], [34, -14], 26, 52)),
    pc('head', 'head', 6, ...head(40, -214, 30)),
    pc('arm', 'armN', 7, ca('base', 32, -162, 66, -128, 22, 19), ...arm([66, -128], [86, -166], 19, 15)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [48, -224],
      [68, -225],
    ],
    size: 20,
  },
  head: [40, -214],
  mouth: [82, -202],
  center: [0, -110],
  motion: motion('sway', 'slam', 0.35, 0.025),
  anatomy: ['legs', 'hands', 'tail', 'jaws', 'claws'],
  hook: 'a tall otter guardian with a mane of living kelp cascading down its back to the ground',
  k: 0.94,
  dx: 10,
});

export default {
  provenance: provenance('content/families/kelpcalf/brief.ts', 'P07', 1),
  arts: [kelpcalf, kelpaddle, kelpwarden],
} satisfies FormArtModule;
