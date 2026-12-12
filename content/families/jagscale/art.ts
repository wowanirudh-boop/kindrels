import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  el,
  form,
  lf,
  limb,
  ln,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'jagscale';
type XY = [number, number];
type T = [number, number, number];
/** Steel blue-grey hide, pale belly, sand-ochre rock spikes, dark iron rings and claws. */
const palette = { base: '#6F7F8F', second: '#D3D8DE', accent: '#C99858', extra: '#3E4654' };
const r1 = (v: number) => Math.round(v * 10) / 10;

/** A sprawling clawed leg: upper arm out to the elbow, forearm down to a splayed paw. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number, fill: 'base' | 'second' = 'base') =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.75,
    fill,
    foot: 'paw',
    footLen: t * 2.4,
    toes: 3,
    claws: 'extra',
  });

/** A rock spike as a sub-part: base from a to b, tip at c. */
const spike = (a: XY, b: XY, c: XY, fill: 'accent' | 'extra' = 'accent') =>
  sub(po(fill, a[0], a[1], b[0], b[1], c[0], c[1]), 0.45);

/**
 * A girdle tail: a tapering tube overlaid, at each index in `rings`, with a scale ring (a sub-part
 * segment with an iron rim seam) carrying a rear-pointing rock spike on side `side` of the normal.
 */
function ringTail(pts: T[], rings: number[], side: 1 | -1, sp: number) {
  const [ex, ey] = pts[pts.length - 1] as T;
  const [px0, py0] = pts[pts.length - 2] as T;
  const out = [
    pa('base', tube(pts)),
    sub(
      lf(
        'accent',
        ex - (ex - px0) * 0.3,
        ey - (ey - py0) * 0.3,
        ex + (ex - px0) * 0.7,
        ey + (ey - py0) * 0.7,
        15,
        0,
      ),
      0.45,
    ),
  ];
  for (const i of rings) {
    const [x, y, r] = pts[i] as T;
    const a = pts[Math.max(0, i - 1)] as T;
    const b = pts[Math.min(pts.length - 1, i + 1)] as T;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const tx = (b[0] - a[0]) / l;
    const ty = (b[1] - a[1]) / l;
    const nx = -ty * side;
    const ny = tx * side;
    const ang = (Math.atan2(ty, tx) * 180) / Math.PI;
    out.push(sub(el('base', x, y, r1(r * 0.75), r1(r + 3), r1(ang)), 0.5));
    out.push(
      spike(
        [r1(x + nx * r * 0.8 - tx * 8), r1(y + ny * r * 0.8 - ty * 8)],
        [r1(x + nx * r * 0.8 + tx * 8), r1(y + ny * r * 0.8 + ty * 8)],
        [r1(x + nx * (r + sp) + tx * sp * 0.7), r1(y + ny * (r + sp) + ty * sp * 0.7)],
      ),
    );
  }
  return out;
}

/** A blunt wedge lizard head: skull, a pale chin, a long jaw seam and a nostril. */
const head = (x: number, y: number, s: number) => [
  pa(
    'base',
    `M${x - 36 * s} ${y - 4 * s}C${x - 34 * s} ${y - 32 * s} ${x + 4 * s} ${y - 36 * s} ${x + 20 * s} ${y - 20 * s}C${x + 32 * s} ${y - 12 * s} ${x + 46 * s} ${y - 6 * s} ${x + 44 * s} ${y + 6 * s}C${x + 42 * s} ${y + 14 * s} ${x + 32 * s} ${y + 16 * s} ${x + 22 * s} ${y + 16 * s}C${x} ${y + 24 * s} ${x - 30 * s} ${y + 20 * s} ${x - 36 * s} ${y - 4 * s}Z`,
  ),
  sub(
    pa(
      'second',
      `M${x - 26 * s} ${y + 12 * s}Q${x + 6 * s} ${y + 8 * s} ${x + 30 * s} ${y + 10 * s}Q${x + 14 * s} ${y + 22 * s} ${x - 10 * s} ${y + 20 * s}Z`,
    ),
    0.45,
  ),
  ln(`M${x - 6 * s} ${y + 6 * s}Q${x + 18 * s} ${y + 9 * s} ${x + 40 * s} ${y + 3 * s}`),
];

const jagscale = form({
  id: 'jagscale',
  family,
  plan: 'saurian',
  cls: 's',
  palette,
  surface: 'matte',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([26, -50], [48, -42], [50, -12], 12),
      ...leg([-50, -50], [-72, -40], [-68, -12], 12),
    ),
    px(
      'tail',
      'tail1',
      2,
      { role: 'hook', surface: 'metal' },
      ...ringTail(
        [
          [-50, -50, 20],
          [-82, -46, 17],
          [-106, -62, 14],
          [-114, -92, 11],
          [-102, -116, 8],
          [-82, -122, 5],
        ],
        [1, 2, 3],
        -1,
        14,
      ),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.32 } },
      el('base', -12, -52, 56, 26, -4),
      spike([-52, -68], [-36, -74], [-56, -90]),
      spike([-28, -74], [-10, -77], [-28, -96]),
      spike([-4, -76], [14, -76], [-2, -98]),
      lw('M-30 -60Q-28 -46 -32 -34', 0.6),
      lw('M2 -62Q4 -48 0 -34', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([22, -44], [46, -34], [52, -10], 12),
      ...leg([-42, -44], [-66, -32], [-56, -10], 13),
    ),
    px(
      'head',
      'head',
      5,
      { surface: 'matte' },
      ca('base', 20, -56, 46, -80, 22, 20),
      spike([34, -98], [44, -106], [16, -118]),
      spike([44, -106], [56, -110], [34, -130]),
      spike([56, -110], [68, -110], [56, -134]),
      ...head(76, -86, 1.2),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [82, -98],
      [100, -100],
    ],
    size: 23,
    iris: 'accent',
  },
  head: [84, -88],
  mouth: [118, -84],
  center: [-12, -52],
  motion: motion('breathe', 'lunge', 0.35, 0.025),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a spiked, iron-ringed girdle tail curled up over the back',
  k: 0.89,
  dx: 4,
  dy: -2,
});

/** A bevelled iron shield plate on the back: a dark iron rim, a raised steel face and a rock stud. */
const plate = (x: number, y: number, w: number, h: number, stud = true) => [
  sub(
    po(
      'extra',
      x - w / 2,
      y + 8,
      x - w / 2 + 4,
      y - h * 0.6,
      x - 4,
      y - h,
      x + w / 2 - 6,
      y - h * 0.7,
      x + w / 2,
      y + 8,
    ),
    0.5,
  ),
  sub(
    po(
      'base',
      x - w / 2 + 8,
      y + 4,
      x - w / 2 + 10,
      y - h * 0.5,
      x - 3,
      y - h + 9,
      x + w / 2 - 11,
      y - h * 0.6,
      x + w / 2 - 8,
      y + 4,
    ),
    0.45,
  ),
  ...(stud ? [spike([x - 12, y - h + 4], [x + 6, y - h * 0.86 + 2], [x - 12, y - h - 14])] : []),
];

const jagbastion = form({
  id: 'jagbastion',
  family,
  plan: 'saurian',
  cls: 'm',
  palette,
  surface: 'matte',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([36, -80], [56, -52], [58, -14], 21),
      ...leg([-56, -82], [-82, -54], [-78, -14], 22),
    ),
    px(
      'tail',
      'tail1',
      2,
      { role: 'hook', surface: 'metal' },
      ...ringTail(
        [
          [-62, -84, 30],
          [-100, -66, 25],
          [-128, -60, 20],
          [-146, -78, 15],
          [-146, -104, 11],
          [-132, -118, 7],
        ],
        [1, 2, 3],
        -1,
        22,
      ),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.3 } },
      el('base', -10, -88, 72, 44, -3),
      lw('M-14 -96Q-12 -72 -16 -48', 0.6),
    ),
    px(
      'plates',
      'crest',
      4,
      { role: 'feature', surface: 'metal' },
      ...plate(-56, -116, 50, 40),
      ...plate(-12, -126, 54, 46),
      ...plate(32, -120, 46, 38, false),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([28, -72], [52, -44], [56, -12], 24),
      ...leg([-46, -74], [-74, -46], [-62, -12], 26),
    ),
    px(
      'head',
      'head',
      6,
      { surface: 'matte' },
      ca('base', 30, -96, 58, -116, 30, 26),
      spike([46, -138], [60, -146], [24, -162]),
      spike([60, -146], [76, -148], [50, -176]),
      ...head(88, -116, 1.4),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [94, -132],
      [116, -134],
    ],
    size: 27,
    iris: 'accent',
  },
  head: [94, -120],
  mouth: [138, -114],
  center: [-10, -88],
  motion: motion('breathe', 'slam', 0.3, 0.025),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'heavy spiked iron collars round a curled girdle tail, under a fortress row of bevelled shield plates',
  k: 0.71,
  dx: 12,
  dy: -2,
});

/** Spray blue, sea-foam belly and salt crust, spark yellow, deep sea slate. */
const surgePal = { base: '#5E8FB0', second: '#D6ECEF', accent: '#F5D33A', extra: '#2E3E52' };

/** A zigzag crest along a back line: `pts` are [x, y] on the spine, teeth alternate tall and short, leaning back. */
function zigCrest(pts: XY[], tall: number, short: number) {
  const d: number[] = [];
  const [x0, y0] = pts[0] as XY;
  d.push(x0, y0 + 6);
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i] as XY;
    const [bx, by] = pts[i + 1] as XY;
    const h = i % 2 ? short : tall;
    d.push(r1((ax + bx) / 2 - h * 0.35), r1((ay + by) / 2 - h), bx, by);
  }
  const [xn, yn] = pts[pts.length - 1] as XY;
  d.push(xn, yn + 6);
  return po('second', ...d);
}

/** Tip of tooth `i` of a zigzag crest (for its spark). */
const zigTip = (pts: XY[], i: number, h: number): XY => {
  const [ax, ay] = pts[i] as XY;
  const [bx, by] = pts[i + 1] as XY;
  return [r1((ax + bx) / 2 - h * 0.35), r1((ay + by) / 2 - h)];
};

/** A yellow spark: a small four-point star. */
const spark = (x: number, y: number, r: number) =>
  sub(
    po(
      'accent',
      x,
      y - r,
      x + r * 0.3,
      y - r * 0.3,
      x + r,
      y,
      x + r * 0.3,
      y + r * 0.3,
      x,
      y + r,
      x - r * 0.3,
      y + r * 0.3,
      x - r,
      y,
      x - r * 0.3,
      y - r * 0.3,
    ),
    0.4,
  );

const swimLeg = (hip: XY, knee: XY, ankle: XY, t: number) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.85,
    fill: 'base',
    foot: 'sole',
    footLen: t * 2.6,
    toes: 0,
    claws: 'extra',
  });

const surgeSpine: XY[] = [
  [-130, -58],
  [-104, -62],
  [-78, -70],
  [-50, -76],
  [-22, -80],
  [6, -80],
  [32, -82],
  [54, -92],
];

const jagsurge = form({
  id: 'jagsurge',
  family,
  plan: 'saurian',
  cls: 'm',
  palette: surgePal,
  surface: 'glossy',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...swimLeg([30, -52], [60, -46], [70, -24], 15),
      ...swimLeg([-54, -50], [-84, -40], [-84, -12], 15),
    ),
    px(
      'crest',
      'crest',
      2,
      { role: 'hook' },
      zigCrest(surgeSpine, 38, 16),
      spark(...zigTip(surgeSpine, 2, 34), 11),
      spark(...zigTip(surgeSpine, 4, 34), 11),
    ),
    px(
      'tail',
      'tail1',
      3,
      { marking: { kind: 'bands', fill: 'extra', n: 3, size: 0.16, angle: 30 } },
      pa(
        'base',
        tube([
          [-56, -52, 22],
          [-90, -48, 18],
          [-118, -40, 14],
          [-136, -26, 10],
          [-142, -12, 6],
        ]),
      ),
    ),
    px(
      'body',
      'body',
      4,
      { belly: { fill: 'second', depth: 0.3 } },
      el('base', -10, -54, 64, 26, -2),
      lw('M-32 -62Q-30 -48 -34 -32', 0.6),
      lw('M0 -64Q2 -48 -2 -32', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...swimLeg([22, -46], [52, -60], [80, -54], 15),
      ...swimLeg([-46, -44], [-76, -30], [-66, -10], 16),
    ),
    px(
      'head',
      'head',
      6,
      { surface: 'glossy' },
      ca('base', 26, -56, 60, -80, 24, 20),
      pa('base', 'M54 -76C54 -104 96 -112 116 -96C130 -84 126 -60 104 -58C82 -56 56 -60 54 -76Z'),
      mk(
        pa(
          'second',
          'M58 -88C66 -108 100 -112 116 -98C106 -98 100 -94 92 -98C86 -92 78 -96 72 -90C66 -94 62 -88 58 -88Z',
        ),
      ),
      mk(el('second', 122, -80, 7, 10, 0)),
      sub(pa('second', 'M68 -64Q96 -68 120 -68Q110 -56 92 -54Q76 -54 68 -64Z'), 0.45),
      ln('M84 -66Q104 -66 122 -70'),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [92, -84],
      [108, -84],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [92, -80],
  mouth: [122, -70],
  center: [-10, -54],
  motion: motion('swim', 'strike', 0.4, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a tall zigzag crest from head to tail tip, sparking yellow in the salt spray',
  k: 0.86,
  dx: 10,
  dy: -2,
});

export default {
  provenance: provenance('content/families/jagscale/brief.ts', 'P06', 1),
  arts: growingStages([jagscale, jagbastion, jagsurge], ['jagcrest', 0, 1, 0, 1, 'm']),
} satisfies FormArtModule;
