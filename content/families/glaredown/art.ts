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

/** The feather skirt over the hips. */
const skirt = (x: number, y: number, w: number) =>
  pc('skirt', 'body', 5, tuft('base', [x, y], [x - 8, y + w * 0.55], 4, w));

/**
 * The mirage plume fan: long arching violet plumes rising from the rump, each with a pale-gold
 * shimmer streak along its middle and a wavy heat-haze seam.
 */
const plume = (root: XY, a0: number, a1: number, n: number, len: number, w: number) => {
  const out = feathers('accent', root, a0, a1, n, len, w, { bend: 12, line: 0.5, shrink: 0.15 });
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0 : i / (n - 1);
    const a = ((a0 + (a1 - a0) * t) * Math.PI) / 180;
    const l = len * (1 - 0.15 * t);
    const x = (f: number) => Math.round(root[0] + Math.cos(a) * l * f);
    const y = (f: number) => Math.round(root[1] + Math.sin(a) * l * f);
    out.push(
      sub(lf('extra', x(0.45), y(0.45), x(0.88), y(0.88), Math.max(12, Math.round(w * 0.42)), 6), 0.4),
    );
  }
  return out;
};

/** The head: a round feathered skull, a flat pale-gold beak and a small crest tuft. */
const head = (x: number, y: number, r: number) => [
  el('base', x, y, r, r * 0.86),
  sub(
    po(
      'extra',
      x + r * 0.6,
      y - r * 0.3,
      x + r * 1.9,
      y + r * 0.05,
      x + r * 1.8,
      y + r * 0.3,
      x + r * 0.6,
      y + r * 0.38,
    ),
    0.5,
  ),
  lw(
    `M${Math.round(x + r * 0.7)} ${Math.round(y + r * 0.1)}L${Math.round(x + r * 1.8)} ${Math.round(y + r * 0.16)}`,
    0.7,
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
    pc('legsF', 'legBF', 1, ...leg([-12, -88], [-24, -54], [-12, -16], 21)),
    px('plume', 'tail1', 2, { surface: 'glossy', role: 'hook' }, ...plume([-44, -126], 208, 272, 4, 86, 26)),
    px(
      'body',
      'body',
      3,
      down,
      el('base', -12, -114, 60, 54, -4),
      sub(lf('base', 24, -132, -40, -84, 44, -10), 0.5),
      sub(tuft('base', [-22, -98], [-58, -72], 4, 34), 0.45),
      lw('M10 -120Q-10 -112 -26 -96', 0.6),
      sub(tuft('base', [-48, -96], [-70, -86], 3, 30), 0.45),
    ),
    pc('legs', 'legBN', 4, ...leg([12, -86], [0, -52], [14, -16], 20)),
    skirt(0, -100, 64),
    px(
      'neck',
      'head',
      6,
      down,
      pa(
        'base',
        tube([
          [26, -134, 22],
          [42, -162, 17],
          [48, -186, 15],
        ]),
      ),
      lw('M38 -150Q46 -156 54 -154', 0.6),
      ...head(54, -202, 31),
      sub(tuft('base', [44, -222], [36, -244], 3, 20), 0.45),
    ),
  ],
  eyes: {
    style: 'wide',
    at: [
      [52, -204],
      [74, -206],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [54, -200],
  mouth: [104, -194],
  center: [-8, -112],
  motion: motion('breathe', 'lunge', 0.45, 0.03),
  anatomy: ['legs', 'tail', 'claws', 'beak'],
  hook: 'a small spray of violet mirage plumes with pale-gold shimmer streaks',
  batch: 'P05',
  k: 0.96,
});

const glarestride = form({
  id: 'glarestride',
  family,
  plan: 'theropod',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    pc('legsF', 'legBF', 1, ...leg([-12, -132], [-30, -78], [-52, -18], 22)),
    px('plume', 'tail1', 2, { surface: 'glossy', role: 'hook' }, ...plume([-48, -162], 192, 288, 6, 102, 24)),
    px(
      'body',
      'body',
      3,
      down,
      el('base', -14, -156, 60, 42, -6),
      sub(lf('base', 26, -172, -44, -120, 46, -10), 0.5),
      sub(tuft('base', [-24, -134], [-64, -104], 4, 38), 0.45),
      lw('M12 -160Q-10 -152 -28 -134', 0.6),
    ),
    pc('legs', 'legBN', 4, ...leg([14, -130], [32, -78], [52, -18], 24)),
    skirt(2, -144, 70),
    px(
      'neck',
      'head',
      6,
      down,
      pa(
        'base',
        tube([
          [30, -172, 18],
          [52, -198, 13],
          [60, -226, 12],
        ]),
      ),
      lw('M46 -190Q54 -196 60 -194', 0.6),
      lw('M54 -212Q62 -216 68 -214', 0.6),
      ...head(66, -238, 22),
    ),
  ],
  eyes: {
    style: 'wide',
    at: [
      [66, -242],
      [84, -244],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [66, -238],
  mouth: [106, -234],
  center: [-10, -156],
  motion: motion('breathe', 'lunge', 0.35, 0.03),
  anatomy: ['legs', 'tail', 'claws', 'beak'],
  hook: 'a tall arching fan of iridescent violet mirage plumes with pale-gold shimmer streaks',
  batch: 'P05',
  k: 0.88,
  dx: 4,
});

export default {
  provenance: provenance('content/families/glaredown/brief.ts', 'P05', 1),
  arts: [glaredown, glarestride],
} satisfies FormArtModule;
