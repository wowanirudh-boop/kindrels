import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  claws,
  el,
  form,
  limb,
  ln,
  lw,
  mk,
  motion,
  muzzle,
  pa,
  po,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'jamkit';
/** Frost blue-grey fur, dark river mud (tail, paws, nose), clear ice incisors and frost, willow-stick tan. */
const palette = { base: '#6F8FA0', second: '#3B2F2B', accent: '#DDF6FF', extra: '#B9895C' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];
const R = (v: number) => Math.round(v);

/** The flat, scaly paddle tail: a broad oval of dark mud-skin with a crosshatch of scale seams. */
function paddle(root: XY, tip: XY, w: number): Prim[] {
  const cx = (root[0] + tip[0]) / 2;
  const cy = (root[1] + tip[1]) / 2;
  const len = Math.hypot(tip[0] - root[0], tip[1] - root[1]);
  const ang = (Math.atan2(tip[1] - root[1], tip[0] - root[0]) * 180) / Math.PI;
  const a = (ang * Math.PI) / 180;
  const at = (u: number, v: number) =>
    `${R(cx + Math.cos(a) * u - Math.sin(a) * v)} ${R(cy + Math.sin(a) * u + Math.cos(a) * v)}`;
  const seams = [-0.25, 0.05, 0.3].map((t) =>
    lw(`M${at(len * t, -w * 0.4)}L${at(len * t + w * 0.25, w * 0.4)}`, 0.55),
  );
  return [
    ca(
      'second',
      root[0],
      root[1],
      R(cx + Math.cos(a) * -len * 0.3),
      R(cy + Math.sin(a) * -len * 0.3),
      R(w * 0.28),
      R(w * 0.4),
    ),
    el('second', R(cx), R(cy), R(len / 2), R(w / 2), R(ang)),
    ...seams,
    lw(`M${at(-len * 0.38, 0)}L${at(len * 0.42, 0)}`, 0.5),
  ];
}

/** Two broad clear-ice incisors under the muzzle, with a facet seam each. */
const incisors = (x: number, y: number, h: number, w: number): Prim[] => [
  sub(po('accent', x - w, y, x, y, x - 1, y + h, x - w + 2, y + h - 3), 0.5),
  sub(po('accent', x + 1, y, x + w + 1, y - 1, x + w - 1, y + h - 3, x + 2, y + h), 0.5),
  ln(`M${x - w / 2} ${y + 3}L${x - w / 2} ${y + h - 4}`),
];

/** A rounded beaver head: blunt muzzle, mud-dark nose, small round ear, ice incisors (`tooth` long). */
const head = (x: number, y: number, r: number, tooth: number): Prim[] => [
  el('base', x, y, r * 1.12, r * 0.92, -6),
  sub(el('base', x + r * 0.78, y + r * 0.22, r * 0.52, r * 0.42, -8), 0.5),
  ...muzzle('base', x + r * 0.92, y + r * 0.18, r * 0.36, Math.max(21, r * 0.28), {
    nose: 'second',
    rot: -6,
  }),
  ...incisors(R(x + r * 0.98), R(y + r * 0.52), tooth, R(Math.max(7, r * 0.17))),
  sub(tuft('base', [x - r * 0.55, y + r * 0.5], [x - r * 0.95, y + r * 0.85], 3, r * 0.7), 0.45),
];

const ear = (x: number, y: number, r: number): Prim[] => [
  el('base', x, y, r, r * 0.9),
  mk(el('second', x + 1, y + 1, r * 0.58, r * 0.52)),
];

/** A short leg on a broad dark webbed paw (hind feet are long soles). */
const leg = (hip: XY, knee: XY, ankle: XY, t: number, foot: number, sole = false): Prim[] =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t * 0.85,
    shin: t * 0.62,
    fill: 'base',
    foot: sole ? 'sole' : 'paw',
    footFill: 'second',
    toes: sole ? 0 : 3,
    footLen: foot,
    claws: 'accent',
  });

/** Frost-tipped guard hairs along the back. */
const frost = (pts: XY[], len: number): Prim[] =>
  pts.map(([x, y]) => sub(tuft('accent', [x, y + 6], [x - len * 0.5, y - len], 3, len * 0.9), 0.45));

/** A forepaw raised to the chest, gripping with small dark fingers. */
const hand = (sh: XY, paw: XY, t: number): Prim[] => [
  ca('base', sh[0], sh[1], paw[0], paw[1], t, R(t * 0.8)),
  sub(el('second', paw[0], paw[1], R(t * 1.05), R(t * 0.85), 0), 0.5),
  ...claws(
    'accent',
    [
      [paw[0] + t * 0.7, paw[1] - 3],
      [paw[0] + t * 0.6, paw[1] + 5],
    ],
    11,
    20,
    0.3,
  ),
];

/** An ice block gnawed at one corner, with facet seams. */
const block = (x: number, y: number, s: number): Prim[] => [
  sub(po('accent', x - s, y - s * 0.7, x + s * 0.6, y - s, x + s, y + s * 0.6, x - s * 0.4, y + s), 0.5),
  ln(`M${R(x - s * 0.4)} ${R(y - s * 0.75)}L${R(x)} ${R(y + s * 0.5)}`),
  ln(`M${R(x + s * 0.2)} ${R(y - s * 0.3)}L${R(x + s * 0.75)} ${R(y + s * 0.2)}`),
];

/** The lodge on the giant's back: a mound of frozen mud with willow sticks and ice shards poking out. */
function lodge(pts: [number, number, number, number][], mound: string): Prim[] {
  return [
    pa('second', mound),
    ...pts.map(([x, y, len, a]) => {
      const A = (a * Math.PI) / 180;
      return sub(ca('extra', x, y, R(x + Math.cos(A) * len), R(y + Math.sin(A) * len), 9, 8), 0.45);
    }),
  ];
}
const shard = (x: number, y: number, h: number, w: number, lean: number): Prim =>
  sub(
    po(
      'accent',
      x - w,
      y,
      x - w * 0.7 + lean * 0.6,
      y - h * 0.7,
      x + lean,
      y - h,
      x + w * 0.8 + lean * 0.6,
      y - h * 0.6,
      x + w,
      y,
    ),
    0.5,
  );

const jamkit = form({
  id: 'jamkit',
  family,
  plan: 'quadruped',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    px('tail', 'tail1', 1, { surface: 'matte', role: 'feature' }, ...paddle([-56, -36], [-96, -52], 38)),
    px('legsB', 'legBF', 2, fur, ...leg([-52, -40], [-40, -24], [-34, -12], 18, 34, true)),
    px('legsF', 'legFF', 3, fur, ...leg([24, -48], [26, -28], [28, -12], 14, 26)),
    px(
      'body',
      'body',
      4,
      { ...fur, belly: { fill: 'second', depth: 0.16 } },
      pa(
        'base',
        'M-70 -30C-80 -76 -42 -112 4 -112C40 -112 62 -90 62 -62C62 -32 44 -14 10 -12C-30 -10 -64 -10 -70 -30Z',
      ),
      ...frost(
        [
          [-30, -108],
          [-6, -112],
        ],
        18,
      ),
    ),
    px(
      'legs',
      'legFN',
      5,
      fur,
      ...leg([-36, -42], [-22, -26], [-16, -12], 20, 38, true),
      ...leg([38, -48], [42, -28], [44, -12], 15, 28),
    ),
    px('ear', 'earN', 6, fur, ...ear(36, -124, 12)),
    px('head', 'head', 7, { ...fur, role: 'hook' }, ...head(66, -98, 36, 18)),
  ],
  eyes: {
    style: 'round',
    at: [
      [66, -108],
      [86, -110],
    ],
    size: 22,
    iris: 'second',
  },
  head: [66, -98],
  mouth: [100, -80],
  center: [-6, -60],
  motion: motion('breathe', 'pounce', 0.5, 0.035),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'two clear-ice incisors on a round frosty kit with a flat mud-dark paddle tail',
  k: 1,
  dx: 2,
  dy: -2,
});

const jamgnaw = form({
  id: 'jamgnaw',
  family,
  plan: 'quadruped',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    px('tail', 'tail1', 1, { surface: 'matte', role: 'feature' }, ...paddle([-40, -34], [-128, -30], 52)),
    px('armF', 'legFF', 2, fur, ...hand([24, -132], [58, -112], 14)),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.18 } },
      pa(
        'base',
        'M-64 -16C-84 -70 -64 -150 -18 -184C10 -202 44 -186 50 -150C58 -110 48 -50 30 -18C10 -4 -40 -2 -64 -16Z',
      ),
      ...frost(
        [
          [-44, -150],
          [-28, -170],
          [-10, -186],
        ],
        22,
      ),
    ),
    px('legs', 'legBN', 4, fur, ...leg([-30, -60], [4, -44], [-6, -14], 30, 64, true)),
    px('block', 'crest', 5, { surface: 'glossy', role: 'hook' }, ...block(86, -146, 26)),
    px('arm', 'legFN', 6, fur, ...hand([30, -120], [70, -132], 16)),
    px('ear', 'earN', 7, fur, ...ear(6, -226, 15)),
    px('head', 'head', 8, fur, ...head(40, -200, 38, 26)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [40, -211],
      [62, -213],
    ],
    size: 23,
    iris: 'second',
    lidFill: 'base',
  },
  head: [40, -200],
  mouth: [76, -178],
  center: [-10, -100],
  motion: motion('breathe', 'strike', 0.42, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'sits up on its haunches and paddle tail, gnawing an ice block held in its forepaws',
  k: 0.9,
  dx: 4,
});

const jamlodge = form({
  id: 'jamlodge',
  family,
  plan: 'quadruped',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    px('tail', 'tail1', 1, { surface: 'matte' }, ...paddle([-100, -66], [-128, -156], 56)),
    px('legsB', 'legBF', 2, fur, ...leg([-90, -66], [-70, -40], [-66, -14], 30, 56, true)),
    px('legsF', 'legFF', 3, fur, ...leg([42, -80], [50, -44], [52, -14], 24, 40)),
    px(
      'body',
      'body',
      4,
      { ...fur, belly: { fill: 'second', depth: 0.2 } },
      pa(
        'base',
        'M-122 -40C-132 -110 -90 -170 -26 -176C34 -180 80 -150 92 -110C100 -74 80 -40 52 -28C6 -14 -60 -14 -94 -20C-110 -24 -120 -30 -122 -40Z',
      ),
      ...frost(
        [
          [50, -150],
          [70, -132],
        ],
        22,
      ),
    ),
    px(
      'lodge',
      'crest',
      5,
      { surface: 'stone', role: 'hook' },
      ...lodge(
        [
          [-92, -168, 58, -128],
          [-60, -196, 64, -104],
          [-20, -206, 60, -80],
          [16, -196, 54, -58],
          [-40, -210, 46, -94],
        ],
        'M-112 -140C-108 -186 -70 -214 -24 -214C16 -214 42 -196 50 -168C30 -160 -10 -152 -50 -150C-80 -148 -100 -144 -112 -140Z',
      ),
      shard(-74, -180, 44, 12, -10),
      shard(-4, -198, 52, 13, 6),
      lw('M-96 -160Q-60 -170 -24 -176Q10 -178 36 -170', 0.6),
    ),
    px(
      'legs',
      'legFN',
      6,
      fur,
      ...leg([-70, -64], [-46, -40], [-46, -14], 34, 64, true),
      ...leg([60, -78], [70, -44], [72, -14], 26, 44),
    ),
    px('ear', 'earN', 7, fur, ...ear(76, -142, 15)),
    px('head', 'head', 8, fur, ...head(104, -108, 50, 40)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [108, -120],
      [133, -122],
    ],
    size: 26,
    iris: 'second',
    lidFill: 'base',
  },
  head: [106, -108],
  mouth: [150, -82],
  center: [-20, -100],
  motion: motion('breathe', 'slam', 0.3, 0.025),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a lodge of frozen mud, willow sticks and ice shards built on its back; long chisel ice incisors',
  k: 0.76,
  dx: -8,
  dy: -2,
});

export default {
  provenance: provenance('content/families/jamkit/brief.ts', 'P06', 2),
  arts: [jamkit, jamgnaw, jamlodge],
} satisfies FormArtModule;
