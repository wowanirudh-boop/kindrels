import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { el, form, lf, limb, lw, motion, pa, pc, provenance, px, sub, tube, tuft } from '../../art/plans/kit';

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
 * A soft ostrich plume: a long drooping feather from `root` towards `ang` degrees whose tip curls
 * down by `droop`, with a shaft, barb seams and one wavy pale-gold shimmer band across it.
 * `first` plumes keep the full outline; later ones overlap as sub-parts in a soft cascade.
 */
const plume = (root: XY, ang: number, len: number, w: number, droop: number, first = false) => {
  const a = (ang * Math.PI) / 180;
  const at = (t: number): XY => [
    Math.round(root[0] + Math.cos(a) * len * t),
    Math.round(root[1] + Math.sin(a) * len * t + droop * t * t),
  ];
  const prof = [0.3, 0.75, 0.95, 1, 0.95, 0.75, 0.4];
  const pts: [number, number, number][] = prof.map((f, i) => {
    const [x, y] = at(i / 6);
    return [x, y, Math.round(Math.max(5, w * f))];
  });
  const P = (t: number) => at(t).join(' ');
  const nrm = (t: number, o: number): string => {
    const [x0, y0] = at(t - 0.02);
    const [x1, y1] = at(t + 0.02);
    const L = Math.hypot(x1 - x0, y1 - y0) || 1;
    const [x, y] = at(t);
    return `${Math.round(x - ((y1 - y0) / L) * o)} ${Math.round(y + ((x1 - x0) / L) * o)}`;
  };
  const body = pa('accent', tube(pts));
  const band: [number, number, number][] = [-0.8, -0.3, 0.3, 0.8].map((o, i) => {
    const [x, y] = nrm(0.58 + (i % 2 ? 0.04 : -0.03), o * w)
      .split(' ')
      .map(Number) as XY;
    return [x, y, 6.5];
  });
  return [
    first ? body : sub(body, 0.55),
    lw(`M${P(0.08)}Q${P(0.5)} ${P(0.9)}`, 0.6),
    lw(`M${P(0.3)}L${nrm(0.4, w * 0.7)}`, 0.5),
    lw(`M${P(0.72)}L${nrm(0.82, -w * 0.6)}`, 0.5),
    sub(pa('extra', tube(band)), 0.4),
  ];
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
      ...plume([-56, -134], 186, 80, 15, 54, true),
      ...plume([-56, -124], 166, 86, 15, 50),
      ...plume([-48, -114], 146, 76, 14, 38),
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
      [60, -208],
      [76, -209],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [62, -210],
  mouth: [108, -208],
  center: [-12, -124],
  motion: motion('breathe', 'lunge', 0.45, 0.03),
  anatomy: ['legs', 'tail', 'claws', 'beak'],
  hook: 'soft drooping violet mirage plumes, each crossed by a wavy pale-gold shimmer band, cascading from wing and tail',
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
      ...plume([-74, -154], 184, 78, 12, 58, true),
      ...plume([-72, -142], 164, 80, 12, 50),
      ...plume([-62, -130], 144, 70, 12, 38),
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
      ...plume([-54, -206], 192, 80, 12, 56, true),
      ...plume([-50, -198], 170, 84, 12, 50),
      ...wing([24, -160], [-56, -208], 42, 10),
    ),
  ],
  eyes: {
    style: 'wide',
    at: [
      [74, -246],
      [90, -247],
    ],
    size: 23,
    iris: 'accent',
  },
  head: [76, -248],
  mouth: [122, -246],
  center: [-14, -152],
  motion: motion('breathe', 'lunge', 0.35, 0.03),
  anatomy: ['legs', 'tail', 'claws', 'beak'],
  hook: 'soft drooping violet mirage plumes, each crossed by a wavy pale-gold shimmer band, cascading from half-raised display wings and tail',
  batch: 'P05',
  k: 0.81,
  dx: 12,
});

export default {
  provenance: provenance('content/families/glaredown/brief.ts', 'P05', 1),
  arts: growingStages([glaredown, glarestride], ['glaretuft', 0, 1, 1, 0, 'm']),
} satisfies FormArtModule;
