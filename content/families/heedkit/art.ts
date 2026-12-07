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
  muzzle,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'heedkit';
/** Warm tan fur, a cream bib, indigo star dots and tail rings (the astra cue), umber eye patches. */
const palette = { base: '#C8A777', second: '#F2E4C6', accent: '#3F4487', extra: '#4E3A2E' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];
type T = [number, number, number];

/** The ringed tail: a fur tube with indigo ring bands (clipped marks) at the given centre-line points. */
const tail = (pts: T[], rings: number[]) => [
  pa('base', tube(pts)),
  ci('base', ...(pts[pts.length - 1] as T)),
  ...rings.map((i) => {
    const [x, y, r] = pts[i] as T;
    const [ax, ay] = pts[i - 1] as T;
    const a = (Math.atan2(y - ay, x - ax) * 180) / Math.PI;
    return mk(el('accent', x, y, 7, r + 6, a));
  }),
];

/** A cream bib with indigo star dots; `lines` joins them into a constellation. */
const bib = (cx: number, cy: number, rx: number, ry: number, stars: XY[], lines?: string) => [
  el('second', cx, cy, rx, ry, -4),
  ...stars.map(([x, y], i) => sub(ci('accent', x, y, i % 2 === 0 ? 7 : 5.5), 0.4)),
  ...(lines ? [lw(lines, 0.8)] : []),
];

/** A hind leg: big haunch, shin and a long sole with umber claws. */
const hind = (hip: XY, knee: XY, ankle: XY, thigh: number, shin: number, footLen: number) =>
  limb({
    hip,
    knee,
    ankle,
    thigh,
    shin,
    fill: 'base',
    foot: 'sole',
    footLen,
    toes: 0,
    claws: 'extra',
    ground: -1.5,
  });

/** A forearm held at the chest: upper arm, forearm and a small paw with umber claws. */
const arm = (s: XY, e: XY, p: XY, r: number) => [
  ca('base', s[0], s[1], e[0], e[1], r, r * 0.85),
  ca('base', e[0], e[1], p[0], p[1], r * 0.85, r * 0.75),
  sub(el('base', p[0] + 3, p[1] + 2, r * 0.9, r * 0.75), 0.5),
  ...claws(
    'extra',
    [
      [p[0] + r * 0.6, p[1] + r * 0.4],
      [p[0] + r * 0.2, p[1] + r * 0.7],
    ],
    11,
    100,
    0.2,
  ),
];

/** The head: a round skull, a tapering pale snout with an umber nose, eye patches, a crescent ear. */
const head = (x: number, y: number, r: number, rot: number) => [
  ci('base', x, y, r),
  el('base', x + r * 0.9, y + r * 0.18, r * 0.8, r * 0.5, rot),
  mk(el('extra', x + r * 0.55, y - r * 0.08, r * 0.62, r * 0.34, -6)),
  mk(el('second', x + r * 0.2, y + r * 0.55, r * 0.7, r * 0.3, -4)),
  ...muzzle('second', x + r * 1.28, y + r * 0.3, r * 0.5, r * 0.32, { nose: 'extra', rot }),
  sub(el('base', x - r * 0.52, y - r * 0.42, r * 0.24, r * 0.3, -20), 0.5),
  lw(`M${x - r * 0.6} ${y - r * 0.55}Q${x - r * 0.45} ${y - r * 0.4} ${x - r * 0.52} ${y - r * 0.22}`, 0.7),
  lw(`M${x - r * 0.4} ${y - r * 0.85}Q${x} ${y - r * 0.6} ${x + r * 0.3} ${y - r * 0.9}`, 0.6),
];

const heedkit = form({
  id: 'heedkit',
  family,
  plan: 'biped',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'tail',
      'body',
      1,
      { ...fur, role: 'hook' },
      ...tail(
        [
          [-30, -52, 15],
          [-64, -24, 13],
          [-100, -14, 11],
          [-128, -26, 10],
          [-136, -50, 10],
        ],
        [1, 2, 3, 4],
      ),
    ),
    pc('armF', 'armF', 2, ...arm([-2, -132], [6, -112], [24, -116], 11)),
    pc('legF', 'legBN', 2, ...hind([-26, -62], [-10, -40], [-24, -16], 22, 12, 42)),
    px('body', 'body', 3, fur, el('base', -4, -88, 50, 64, -6), sub(el('base', -22, -40, 34, 30, -12), 0.5)),
    px(
      'bib',
      'body',
      4,
      { ...fur, role: 'feature' },
      ...bib(14, -98, 24, 42, [
        [18, -112],
        [8, -96],
        [22, -86],
      ]),
    ),
    pc('legN', 'legFN', 5, ...hind([6, -50], [22, -34], [12, -16], 24, 13, 46)),
    pc('armN', 'armN', 6, ...arm([18, -134], [34, -110], [48, -116], 12)),
    px('head', 'head', 7, fur, ...head(18, -170, 42, 14)),
  ],
  eyes: {
    style: 'round',
    at: [
      [32, -178],
      [54, -176],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [18, -170],
  mouth: [72, -152],
  center: [-4, -88],
  motion: motion('sway', 'strike', 0.5, 0.03),
  anatomy: ['legs', 'hands', 'tail', 'jaws', 'claws'],
  hook: 'a short indigo-ringed tail propped on the ground behind a sitting-up kit',
  k: 0.96,
  dx: 18,
});

const heedmeer = form({
  id: 'heedmeer',
  family,
  plan: 'biped',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'tail',
      'body',
      1,
      { ...fur, role: 'hook' },
      ...tail(
        [
          [-20, -70, 15],
          [-52, -40, 13],
          [-86, -26, 12],
          [-116, -40, 11],
          [-128, -74, 10],
          [-112, -100, 10],
        ],
        [2, 3, 4, 5],
      ),
    ),
    pc('armF', 'armF', 2, ...arm([-2, -170], [8, -146], [26, -150], 12)),
    pc('legF', 'legBN', 2, ...hind([-20, -88], [-6, -46], [-14, -18], 17, 13, 44)),
    px('body', 'body', 3, fur, el('base', 0, -118, 40, 76, -4)),
    px(
      'bib',
      'body',
      4,
      { ...fur, role: 'feature' },
      ...bib(14, -126, 25, 54, [
        [4, -150],
        [18, -140],
        [8, -124],
        [26, -116],
        [14, -100],
      ]),
    ),
    pc('legN', 'legFN', 5, ...hind([14, -84], [28, -44], [20, -18], 18, 14, 48)),
    pc('armN', 'armN', 6, ...arm([22, -172], [38, -146], [52, -152], 13)),
    px('head', 'head', 7, fur, ...head(20, -204, 36, 10)),
  ],
  eyes: {
    style: 'round',
    at: [
      [32, -211],
      [50, -209],
    ],
    size: 19,
    iris: 'accent',
  },
  head: [20, -204],
  mouth: [68, -190],
  center: [0, -118],
  motion: motion('sway', 'strike', 0.45, 0.03),
  anatomy: ['legs', 'hands', 'tail', 'jaws', 'claws'],
  hook: 'a longer indigo-ringed tail rising behind it and curling at the tip',
  k: 0.98,
  dx: 20,
});

const heedwatch = form({
  id: 'heedwatch',
  family,
  plan: 'biped',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'tail',
      'body',
      1,
      { ...fur, role: 'hook' },
      ...tail(
        [
          [-16, -80, 16],
          [-56, -70, 14],
          [-92, -96, 13],
          [-100, -148, 12],
          [-74, -186, 11],
          [-36, -186, 10],
          [-24, -160, 10],
        ],
        [2, 3, 5, 6],
      ),
    ),
    pc('armF', 'armF', 2, ...arm([-4, -176], [8, -150], [26, -154], 12)),
    pc('legF', 'legBN', 2, ...hind([-18, -92], [-4, -48], [-14, -18], 18, 14, 48)),
    px('body', 'body', 3, fur, el('base', 2, -124, 42, 80, -4)),
    px(
      'bib',
      'body',
      4,
      { ...fur, role: 'feature' },
      ...bib(
        16,
        -130,
        27,
        58,
        [
          [4, -160],
          [20, -150],
          [8, -132],
          [28, -124],
          [14, -106],
        ],
        'M4 -160L20 -150L8 -132L28 -124L14 -106',
      ),
    ),
    pc('legN', 'legFN', 5, ...hind([16, -88], [30, -46], [22, -18], 19, 15, 50)),
    px('head', 'head', 6, fur, ...head(22, -214, 36, 6)),
    pc(
      'armN',
      'armN',
      7,
      ca('base', 26, -176, 64, -184, 13, 11),
      ca('base', 64, -184, 84, -222, 11, 10),
      sub(el('base', 88, -228, 12, 10, -40), 0.5),
      ...claws(
        'extra',
        [
          [94, -236],
          [98, -228],
        ],
        11,
        -10,
        0.3,
      ),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [34, -220],
      [52, -218],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [22, -214],
  mouth: [70, -200],
  center: [2, -124],
  motion: motion('sway', 'strike', 0.4, 0.03),
  anatomy: ['legs', 'hands', 'tail', 'jaws', 'claws'],
  hook: 'an indigo-ringed tail held up in a full orbit loop behind a tall sentinel',
  k: 0.94,
  dx: 24,
});

export default {
  provenance: provenance('content/families/heedkit/brief.ts', 'P06', 1),
  arts: [heedkit, heedmeer, heedwatch],
} satisfies FormArtModule;
