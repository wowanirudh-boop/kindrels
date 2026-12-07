import type { FormArtModule } from '../../../src/contracts/art';
import {
  ci,
  el,
  form,
  limb,
  lw,
  mk,
  motion,
  muzzle,
  pa,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'rungkin';
/** Dove grey-lavender fur, a cream face disc and chest, charcoal hands and nose. */
const palette = { base: '#B8B4C4', second: '#F2ECE0', accent: '#4C4658' };
const fur = { surface: 'fur' } as const;
/** Fur seams: short soft arcs across the coat. */
const coat = (pts: [number, number, number][]) =>
  pts.map(([x, y, r]) => lw(`M${x - r} ${y - r * 0.3}Q${x} ${y + r * 0.6} ${x + r} ${y - r * 0.2}`, 0.6));
type XY = [number, number];
type P3 = [number, number, number];

/** A long furred limb ending in a dark hand or foot resting on the ground. */
const arm = (hip: XY, knee: XY, ankle: XY, t: number, toes = 3) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.72,
    fill: 'base',
    foot: 'paw',
    footFill: 'accent',
    toes,
    footLen: t * 2,
  });

/** A hooked hand: a dark palm and fingers curling over into a hook (a cable grip). */
const hookHand = (x: number, y: number, s: number) => [
  sub(
    pa(
      'accent',
      tube([
        [x, y, 8 * s],
        [x + 4 * s, y - 16 * s, 7 * s],
        [x + 18 * s, y - 24 * s, 6.5 * s],
        [x + 28 * s, y - 14 * s, 6 * s],
      ]),
    ),
    0.5,
  ),
];

/** The cable tail: a furred tube with twist seams slanting across it like a braided line, and a grip pad. */
function cableTail(pts: P3[], every = 1) {
  const seams = [];
  const dense: P3[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay, ar] = pts[i] as P3;
    const [bx, by, br] = pts[i + 1] as P3;
    dense.push([ax, ay, ar], [(ax + bx) / 2, (ay + by) / 2, (ar + br) / 2]);
  }
  dense.push(pts[pts.length - 1] as P3);
  for (let i = 2; i < dense.length - 2; i += every) {
    const [ax, ay] = dense[i - 1] as P3;
    const [x, y, r] = dense[i] as P3;
    const [bx, by] = dense[i + 1] as P3;
    const l = Math.hypot(bx - ax, by - ay) || 1;
    const ux = (bx - ax) / l;
    const uy = (by - ay) / l;
    const s = r * 0.85;
    seams.push(
      lw(
        `M${Math.round(x - uy * s - ux * s)} ${Math.round(y + ux * s - uy * s)}Q${Math.round(x + ux * 2)} ${Math.round(y + uy * 2)} ${Math.round(x + uy * s + ux * s)} ${Math.round(y - ux * s + uy * s)}`,
        0.6,
      ),
    );
  }
  const [tx, ty, tr] = pts[pts.length - 1] as P3;
  // The tail tip is a bare, dark grip pad: the third hand.
  return [pa('base', tube(pts)), ...seams, sub(ci('accent', tx, ty, Math.max(6, tr * 1.25)), 0.45)];
}

/** A gibbon head: round skull, crown tuft, small ear, the pale face disc, muzzle, nose and smile. */
const apeHead = (cx: number, cy: number, r: number) => [
  ci('base', cx - r * 0.92, cy - r * 0.05, r * 0.3),
  ci('base', cx, cy, r),
  lw(`M${cx - r * 0.86} ${cy - r * 0.2}Q${cx - r * 1.04} ${cy} ${cx - r * 0.84} ${cy + r * 0.14}`, 0.6),
  sub(tuft('base', [cx - r * 0.2, cy - r * 0.8], [cx - r * 0.95, cy - r * 1.05], 3, r * 0.6), 0.5),
  sub(el('second', cx + r * 0.3, cy + r * 0.08, r * 0.68, r * 0.74), 0.55),
  ...muzzle('second', cx + r * 0.58, cy + r * 0.42, r * 0.32, r * 0.25, { rot: -8 }),
  sub(el('accent', cx + r * 0.8, cy + r * 0.28, 7, 5.5), 0.4),
];

const rungkin = form({
  id: 'rungkin',
  family,
  plan: 'climber',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    px('armF', 'armF', 1, fur, ...arm([18, -80], [26, -48], [22, -16], 12, 2)),
    px('legsF', 'legBF', 1, fur, ...arm([-50, -60], [-32, -38], [-50, -14], 12, 2)),
    px(
      'tail',
      'tail1',
      2,
      { surface: 'fur', role: 'hook' },
      ...cableTail([
        [-56, -74, 11],
        [-86, -92, 10],
        [-98, -126, 9],
        [-84, -152, 8],
        [-60, -150, 7.5],
        [-58, -128, 7],
      ]),
    ),
    px(
      'body',
      'body',
      3,
      fur,
      el('base', -8, -64, 54, 38, -12),
      mk(el('second', 36, -56, 30, 26, -30)),
      ...coat([
        [-30, -82, 10],
        [-4, -86, 10],
        [-40, -56, 9],
      ]),
    ),
    px('legs', 'legBN', 4, fur, ...arm([-40, -56], [-20, -34], [-36, -14], 14)),
    px('arm', 'armN', 5, fur, ...arm([30, -78], [46, -46], [48, -16], 14)),
    px('head', 'head', 6, fur, ...apeHead(62, -104, 38)),
  ],
  eyes: {
    style: 'round',
    at: [
      [68, -110],
      [88, -111],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [62, -104],
  mouth: [94, -88],
  center: [-8, -64],
  motion: motion('sway', 'pounce', 0.5, 0.035),
  anatomy: ['legs', 'tail', 'hands', 'jaws'],
  hook: 'a short cable-twisted tail curled up behind',
});

const rungswing = form({
  id: 'rungswing',
  family,
  plan: 'climber',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'armF',
      'armF',
      1,
      fur,
      ...limb({
        hip: [10, -150],
        knee: [66, -190],
        ankle: [74, -222],
        thigh: 13,
        shin: 10,
        fill: 'base',
        foot: 'none',
      }),
      ...hookHand(72, -224, 1),
    ),
    px('legsF', 'legBF', 1, fur, ...arm([-22, -80], [-30, -46], [-26, -16], 14, 2)),
    px(
      'tail',
      'tail1',
      2,
      { surface: 'fur', role: 'hook' },
      ...cableTail([
        [-26, -96, 13],
        [-66, -86, 12],
        [-98, -104, 11],
        [-104, -142, 10],
        [-82, -164, 9],
        [-60, -150, 8],
        [-62, -128, 7],
      ]),
    ),
    px(
      'body',
      'body',
      3,
      fur,
      el('base', 0, -122, 50, 60, -14),
      mk(el('second', 32, -114, 28, 46, -14)),
      ...coat([
        [-20, -134, 10],
        [-16, -104, 10],
        [4, -150, 9],
      ]),
    ),
    px('legs', 'legBN', 4, fur, ...arm([-4, -78], [16, -46], [4, -16], 16)),
    px('head', 'head', 5, fur, ...apeHead(30, -184, 32)),
    px('arm', 'armN', 6, fur, ...arm([18, -146], [38, -104], [32, -62], 13)),
  ],
  eyes: {
    style: 'round',
    at: [
      [36, -189],
      [53, -190],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [30, -184],
  mouth: [56, -170],
  center: [2, -122],
  motion: motion('sway', 'pounce', 0.45, 0.03),
  anatomy: ['legs', 'tail', 'hands', 'jaws'],
  hook: 'a cable-twisted tail looped wide for balance while one arm hooks high',
  k: 0.94,
  dx: 6,
});

const rungwarden = form({
  id: 'rungwarden',
  family,
  plan: 'climber',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    px('armF', 'armF', 1, fur, ...arm([18, -152], [38, -94], [40, -16], 22, 2)),
    px('legsF', 'legBF', 1, fur, ...arm([-50, -50], [-20, -40], [-30, -14], 18, 2)),
    px(
      'tail',
      'tail1',
      2,
      { surface: 'fur', role: 'hook' },
      ...cableTail([
        [-64, -70, 15],
        [-100, -100, 13],
        [-108, -150, 12],
        [-86, -192, 11],
        [-48, -204, 10],
        [-24, -192, 9],
        [-28, -170, 8.5],
      ]),
    ),
    px(
      'body',
      'body',
      3,
      fur,
      pa(
        'base',
        'M-66 -40C-92 -80 -84 -150 -42 -172C-10 -188 34 -186 54 -160C70 -136 62 -90 46 -56C30 -30 -40 -22 -66 -40Z',
      ),
      mk(el('second', 34, -100, 36, 62, -10)),
      ...coat([
        [-44, -140, 12],
        [-12, -156, 12],
        [-52, -104, 12],
        [-24, -118, 12],
        [-40, -70, 11],
      ]),
    ),
    px('legs', 'legBN', 4, fur, ...arm([-36, -46], [0, -34], [-10, -14], 22)),
    px('arm', 'armN', 5, fur, ...arm([40, -140], [70, -86], [72, -16], 25)),
    px('head', 'head', 6, fur, ...apeHead(40, -172, 34)),
  ],
  eyes: {
    style: 'round',
    at: [
      [46, -177],
      [64, -178],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [40, -172],
  mouth: [70, -158],
  center: [-14, -104],
  motion: motion('sway', 'slam', 0.35, 0.025),
  anatomy: ['legs', 'tail', 'hands', 'jaws'],
  hook: 'a thick cable-twisted tail arching over the back into a hook',
});

export default {
  provenance: provenance('content/families/rungkin/brief.ts', 'P12', 1),
  arts: [rungkin, rungswing, rungwarden],
} satisfies FormArtModule;
