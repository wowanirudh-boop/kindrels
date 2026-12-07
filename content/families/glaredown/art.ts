import type { FormArtModule } from '../../../src/contracts/art';
import {
  el,
  feathers,
  form,
  lf,
  limb,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'glaredown';
/** Rose-mauve plumage, dark plum legs and skin, violet-magenta mirage plumes, pale-gold shimmer. */
const palette = { base: '#D58FAE', second: '#4E2346', accent: '#B03CC8', extra: '#F3DE9C' };
type XY = [number, number];
const down = { surface: 'fur' } as const;

/** A ratite leg: a pink feather puff at the hip, a bare plum shank bending back at the heel, two clawed toes. */
const leg = (hip: XY, heel: XY, ankle: XY, t: number) =>
  limb({
    hip,
    knee: heel,
    ankle,
    thigh: Math.max(6, t * 0.4),
    shin: t * 0.56,
    fill: 'second',
    foot: 'sole',
    footLen: t * 2.4,
    toes: 2,
    claws: 'extra',
    haunch: false,
  });

/**
 * A wavy mirage plume: a tapering violet plume streaming from `root` towards angle `ang` (degrees)
 * in S-curved heat-shimmer waves, crossed by pale-gold shimmer bands.
 */
const plume = (root: XY, ang: number, len: number, w: number, amp = 10, waves = 1.5) => {
  const a = (ang * Math.PI) / 180;
  const ux = Math.cos(a);
  const uy = Math.sin(a);
  const pts: [number, number, number][] = [];
  const at = (t: number): XY => {
    const o = Math.sin(t * waves * 2 * Math.PI) * amp * t;
    return [Math.round(root[0] + ux * len * t - uy * o), Math.round(root[1] + uy * len * t + ux * o)];
  };
  const prof = [0.35, 0.8, 1, 1, 0.85, 0.6, 0.35];
  const inner: [number, number, number][] = [];
  for (let i = 0; i <= 6; i++) {
    const t = i / 6;
    const [x, y] = at(t);
    pts.push([x, y, Math.round(Math.max(5, w * (prof[i] as number)))]);
    if (i >= 2 && i <= 4) inner.push([x, y, Math.round(Math.max(6.5, w * 0.3 * (prof[i] as number)))]);
  }
  return [pa('accent', tube(pts)), sub(pa('extra', tube(inner)), 0.4)];
};

/** A feathered thigh over the top of the bare shank. */
const thigh = (x: number, y: number, rx: number, ry: number) => sub(el('base', x, y, rx, ry, 70), 0.5);

/** Head: a small flat skull, a broad flat pale-gold beak with a gape line. */
const head = (x: number, y: number, s: number) => [
  el('base', x, y, 22 * s, 16 * s, -6),
  sub(
    pa(
      'extra',
      `M${x + 12 * s} ${y - 6 * s}C${x + 30 * s} ${y - 10 * s} ${x + 46 * s} ${y - 6 * s} ${x + 48 * s} ${y + 2 * s}C${x + 44 * s} ${y + 10 * s} ${x + 26 * s} ${y + 12 * s} ${x + 12 * s} ${y + 8 * s}Z`,
    ),
    0.5,
  ),
  lw(`M${x + 14 * s} ${y + 2 * s}L${x + 46 * s} ${y + 2 * s}`, 0.7),
];

/** A folded or half-raised wing: a leaf of rose coverts with a feather seam. */
const wing = (a: XY, b: XY, w: number, bend: number) => [
  sub(lf('base', a[0], a[1], b[0], b[1], w, bend), 0.5),
  lw(
    `M${Math.round(a[0] + (b[0] - a[0]) * 0.2)} ${Math.round(a[1] + (b[1] - a[1]) * 0.2)}Q${Math.round((a[0] + b[0]) / 2)} ${Math.round((a[1] + b[1]) / 2 + 6)} ${Math.round(a[0] + (b[0] - a[0]) * 0.8)} ${Math.round(a[1] + (b[1] - a[1]) * 0.8)}`,
    0.6,
  ),
];

const glaredown = form({
  id: 'glaredown',
  family,
  plan: 'theropod',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc('legsF', 'legBF', 1, ...leg([-22, -100], [-34, -60], [-20, -16], 21)),
    px(
      'plumes',
      'tail1',
      2,
      { surface: 'glossy', role: 'hook' },
      ...plume([-54, -132], 170, 92, 15, 12),
      ...plume([-54, -122], 152, 100, 16, 12),
      ...plume([-46, -112], 134, 92, 15, 11),
    ),
    pc('legs', 'legBN', 3, ...leg([8, -98], [-4, -58], [12, -16], 22)),
    px(
      'body',
      'body',
      4,
      down,
      el('base', -10, -124, 70, 48, -4),
      thigh(4, -100, 30, 17),
      sub(tuft('base', [-58, -112], [-80, -96], 3, 26), 0.45),
    ),
    px(
      'neck',
      'head',
      5,
      down,
      pa(
        'base',
        tube([
          [34, -138, 14],
          [52, -160, 10],
          [48, -184, 9],
          [56, -204, 9],
        ]),
      ),
      lw('M44 -150Q50 -156 56 -154', 0.6),
      ...head(62, -210, 1),
    ),
    px('wing', 'wingN', 6, down, ...wing([28, -134], [-44, -114], 42, -6)),
  ],
  eyes: {
    style: 'wide',
    at: [
      [60, -214],
      [76, -215],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [62, -210],
  mouth: [108, -208],
  center: [-12, -124],
  motion: motion('breathe', 'lunge', 0.45, 0.03),
  anatomy: ['legs', 'tail', 'claws', 'beak'],
  hook: 'wavy violet mirage plumes with pale-gold shimmer streaks streaming back from wing and tail',
  batch: 'P05',
  k: 0.9,
  dx: 14,
});

const glarestride = form({
  id: 'glarestride',
  family,
  plan: 'theropod',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    pc('legsF', 'legBF', 1, ...leg([-26, -126], [-44, -76], [-62, -18], 24)),
    px(
      'tailPlume',
      'tail1',
      2,
      { surface: 'glossy' },
      ...plume([-74, -150], 154, 100, 12, 12),
      ...plume([-64, -136], 134, 96, 12, 12),
    ),
    px('wingF', 'wingF', 2, down, ...wing([0, -168], [-50, -214], 34, 8)),
    pc('legs', 'legBN', 3, ...leg([12, -124], [36, -74], [54, -18], 26)),
    px(
      'body',
      'body',
      4,
      down,
      el('base', -12, -152, 74, 48, -6),
      thigh(14, -126, 32, 19),
      sub(tuft('base', [-66, -140], [-92, -126], 3, 28), 0.45),
    ),
    px(
      'neck',
      'head',
      5,
      down,
      pa(
        'base',
        tube([
          [40, -170, 15],
          [62, -194, 10],
          [58, -220, 9],
          [68, -242, 9],
        ]),
      ),
      lw('M54 -184Q60 -190 66 -188', 0.6),
      lw('M58 -214Q64 -218 70 -216', 0.6),
      ...head(76, -248, 1),
    ),
    px(
      'plumes',
      'wingN',
      6,
      { surface: 'glossy', role: 'hook' },
      ...plume([-52, -206], 176, 100, 12, 12),
      ...plume([-48, -198], 158, 104, 12, 12),
      ...wing([24, -160], [-56, -208], 42, 10),
    ),
  ],
  eyes: {
    style: 'wide',
    at: [
      [74, -252],
      [90, -253],
    ],
    size: 23,
    iris: 'accent',
  },
  head: [76, -248],
  mouth: [122, -246],
  center: [-14, -152],
  motion: motion('breathe', 'lunge', 0.35, 0.03),
  anatomy: ['legs', 'tail', 'claws', 'beak'],
  hook: 'half-raised display wings streaming long wavy violet mirage plumes with pale-gold shimmer bands',
  batch: 'P05',
  k: 0.81,
  dx: 10,
});

export default {
  provenance: provenance('content/families/glaredown/brief.ts', 'P05', 1),
  arts: [glaredown, glarestride],
} satisfies FormArtModule;
