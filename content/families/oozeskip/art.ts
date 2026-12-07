import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ca, el, form, lf, limb, lw, mk, motion, pa, pc, po, provenance, px, sub } from '../../art/plans/kit';

const family = 'oozeskip';
type XY = [number, number];
type T = (x: number, y: number) => XY;
/** Algae-olive coarse fur, pale wallow mud, blue water, dark nose leather and hooves. */
const palette = { base: '#8FA05A', second: '#E6D6A8', accent: '#3B8FE0', extra: '#5E4A34' };
/** Sulphur branch: the same algae-olive fur, pale mineral crust, sulphur crystals, poison violet steam. */
const crustPal = { base: '#8FA05A', second: '#D8D0B4', accent: '#E6D33A', extra: '#8C5AA8' };
const R = Math.round;
const fur = { surface: 'fur' } as const;

/** Local frame at (ox, oy), rotated `deg` (clockwise on screen) and scaled `s`. */
const frame =
  (ox: number, oy: number, deg: number, s: number): T =>
  (x, y) => {
    const a = (deg * Math.PI) / 180;
    return [R(ox + s * (x * Math.cos(a) - y * Math.sin(a))), R(oy + s * (x * Math.sin(a) + y * Math.cos(a)))];
  };
const P = (t: T, x: number, y: number) => t(x, y).join(' ');

/**
 * The capybara head in a local frame (facing right, about 100 units long): a blunt, deep, boxy
 * muzzle; a nose pad high at the front; the eye and small round ear set high on the top line, so
 * they stay above water. `morrillo` adds the bull's dark scent gland on top of the snout.
 */
function head(t: T, morrillo = false): { skull: Prim[]; ear: Prim[]; eyes: XY[]; mouth: XY } {
  const k = scaleOf(t);
  const g = angOf(t);
  const skull: Prim[] = [
    pa(
      'base',
      `M${P(t, -40, -28)}C${P(t, -20, -42)} ${P(t, 40, -40)} ${P(t, 64, -32)}C${P(t, 78, -27)} ${P(t, 82, -14)} ${P(t, 80, 2)}C${P(t, 78, 18)} ${P(t, 66, 26)} ${P(t, 48, 26)}C${P(t, 18, 28)} ${P(t, -20, 26)} ${P(t, -36, 14)}C${P(t, -50, 2)} ${P(t, -50, -18)} ${P(t, -40, -28)}Z`,
    ),
    // Deep cheek and the long jaw line.
    lw(`M${P(t, -16, -16)}Q${P(t, -26, 8)} ${P(t, -8, 22)}`, 0.6),
    lw(`M${P(t, 78, 8)}Q${P(t, 64, 16)} ${P(t, 44, 14)}`, 0.8),
    // Nose pad high on the blunt front, with a nostril slit.
    sub(el('extra', ...t(72, -24), R(11 * k), R(7.5 * k), g + 20), 0.45),
    lw(`M${P(t, 66, -24)}L${P(t, 72, -20)}`, 0.7),
  ];
  if (morrillo) skull.push(sub(el('extra', ...t(36, -38), R(18 * k), R(8 * k), g), 0.5));
  const ear: Prim[] = [
    sub(el('base', ...t(-30, -38), R(12 * k), R(14 * k), g), 0.5),
    mk(el('extra', ...t(-29, -40), R(8 * k), R(9.5 * k), g)),
  ];
  return { skull, ear, eyes: [t(2, -28), t(16, -31)], mouth: t(70, 12) };
}
const scaleOf = (t: T) => {
  const [a, b] = t(0, 0);
  const [c, d] = t(100, 0);
  return Math.hypot(c - a, d - b) / 100;
};
const angOf = (t: T) => {
  const [a, b] = t(0, 0);
  const [c, d] = t(100, 0);
  return R((Math.atan2(d - b, c - a) * 180) / Math.PI);
};

/** Coarse fur seams: short hooked strokes. */
const seams = (pts: [number, number, number][]) =>
  pts.map(([x, y, r]) => lw(`M${x - r} ${y - r * 0.4}Q${x} ${y + r * 0.5} ${x + r} ${y}`, 0.6));

/** A stocky leg with a webbed, blunt-nailed foot. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number, foot: 'paw' | 'sole' = 'paw', len = 2.4) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.55,
    fill: 'base',
    foot,
    footLen: t * 0.55 * len,
    toes: 3,
    claws: 'extra',
  });

/** A folded or paddling foreleg: upper arm, forearm and a round webbed paw at `paw`. */
const arm = (sh: XY, elb: XY, paw: XY, t: number, ang = 0) => [
  ca('base', sh[0], sh[1], elb[0], elb[1], t, t * 0.8),
  sub(ca('base', elb[0], elb[1], paw[0], paw[1], t * 0.8, t * 0.65), 0.5),
  sub(el('base', paw[0], paw[1], t * 1.05, t * 0.72, ang), 0.5),
  lw(`M${R(paw[0] + t * 0.3)} ${R(paw[1] - t * 0.5)}L${R(paw[0] + t * 0.7)} ${R(paw[1])}`, 0.6),
];

/** A water drop (leaf pointing up-out from `a` to `b`). */
const drop = (a: XY, b: XY, w: number) => sub(lf('accent', a[0], a[1], b[0], b[1], w, 0), 0.4);

/* ---------------------------------------------------------------------------------------------
 * Oozeskip: a pup skipping through the shallows, nose up, front feet tucked mid-hop.
 * ------------------------------------------------------------------------------------------- */
const tS = frame(60, -122, -14, 0.86);
const hS = head(tS);
const oozeskip = form({
  id: 'oozeskip',
  family,
  plan: 'quadruped',
  batch: 'P10',
  cls: 'xs',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([-72, -66], [-62, -38], [-84, -12], 22),
      ...arm([14, -86], [34, -60], [50, -70], 12, -30),
    ),
    pc('ear', 'earN', 2, ...hS.ear),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.3 } },
      el('base', -16, -80, 70, 48, -22),
      ...seams([
        [-58, -78, 9],
        [-28, -104, 10],
        [4, -112, 9],
        [-30, -70, 10],
      ]),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([-50, -62], [-34, -38], [-54, -12], 25),
      ...arm([28, -82], [52, -60], [70, -72], 13, -30),
    ),
    px('head', 'head', 5, fur, ...hS.skull),
    px(
      'splash',
      'root',
      6,
      { surface: 'glossy', role: 'hook' },
      pa('accent', 'M-116 0C-110 -12 -70 -14 -30 -12C4 -10 20 -6 24 0Z'),
      drop([-96, -14], [-118, -42], 14),
      drop([-82, -16], [-92, -50], 13),
      drop([-104, -10], [-128, -22], 13),
      lw('M-90 -5Q-60 -9 -26 -5', 0.6),
    ),
  ],
  eyes: { style: 'round', at: hS.eyes, size: 20 },
  head: [58, -124],
  mouth: hS.mouth,
  center: [-16, -80],
  motion: motion('bob', 'pounce', 0.5, 0.035),
  anatomy: ['legs', 'jaws'],
  hook: 'a round algae-olive water pup skipping nose-up through a splash, a big blunt boxy muzzle',
  k: 0.92,
  dx: 2,
});

/* ---------------------------------------------------------------------------------------------
 * Oozewade: swimming half-submerged, long and level; only the top line of head, eyes, ears and
 * nose rides above a ripple ring, the legs paddle below.
 * ------------------------------------------------------------------------------------------- */
const tW = frame(54, -98, -24, 0.95);
const hW = head(tW);
const oozewade = form({
  id: 'oozewade',
  family,
  plan: 'quadruped',
  batch: 'P10',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'ringB',
      'root',
      0,
      { surface: 'glossy' },
      pa('accent', 'M-104 -4C-90 -30 100 -32 120 -6C100 -8 -84 -8 -104 -4Z'),
    ),
    // A hind foot kicking up through the surface behind it.
    pc('legsF', 'legFF', 1, ...arm([-76, -4], [-90, -24], [-98, -42], 13, -60)),
    pc('ear', 'earN', 2, ...hW.ear),
    px(
      'body',
      'body',
      3,
      fur,
      pa('base', 'M-92 0C-96 -36 -62 -62 -16 -64C30 -66 62 -54 72 -30L74 0Z'),
      ca('base', 34, -40, 52, -84, 30, 28),
      ...seams([
        [-64, -34, 10],
        [-32, -48, 10],
        [2, -50, 10],
        [-30, -20, 10],
        [10, -24, 10],
      ]),
    ),
    // A front paw breaking the surface in a paddle stroke.
    pc('legs', 'legFN', 4, ...arm([70, -2], [84, -12], [98, -10], 12, 10)),
    px('head', 'head', 5, fur, ...hW.skull),
    px(
      'ring',
      'root',
      6,
      { surface: 'glossy', role: 'hook' },
      pa('accent', 'M-106 -4C-90 30 100 30 122 -4C100 8 -84 8 -106 -4Z'),
      sub(lf('accent', 110, -6, 128, -26, 14, 3), 0.4),
      sub(lf('accent', -94, -6, -112, -24, 13, -3), 0.4),
    ),
  ],
  eyes: { style: 'round', at: hW.eyes, size: 22 },
  head: tW(0, 0),
  mouth: hW.mouth,
  center: [-14, -44],
  motion: motion('swim', 'pounce', 0.4, 0.03),
  anatomy: ['legs', 'jaws'],
  hook: 'swims half-submerged in a ripple ring, nose held high: only the top line of back, eyes, ears and nose above the water',
  k: 0.94,
  dx: -4,
  dy: -20,
});

/* ---------------------------------------------------------------------------------------------
 * Oozebarrow: the wallow bull, lying in its mud mound, a high fur hump where wading birds perch.
 * ------------------------------------------------------------------------------------------- */
const tB = frame(92, -84, 12, 1.0);
const hB = head(tB, true);
const oozebarrow = form({
  id: 'oozebarrow',
  family,
  plan: 'quadruped',
  batch: 'P10',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc('legsF', 'legFF', 1, ...arm([24, -60], [52, -48], [76, -46], 15, 0)),
    pc('ear', 'earN', 2, ...hB.ear),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.2 } },
      pa(
        'base',
        'M-118 -40C-128 -100 -100 -140 -64 -156C-40 -204 14 -216 44 -184C70 -156 86 -122 84 -86C84 -60 64 -40 36 -34C-20 -26 -86 -26 -118 -40Z',
      ),
      lw('M-36 -170L-41 -178M-18 -180L-20 -189M2 -183L5 -192M22 -174L28 -182', 0.7),
      sub(el('base', -84, -70, 40, 32, -20), 0.55),
      ...seams([
        [-100, -100, 11],
        [-64, -122, 12],
        [-20, -164, 12],
        [20, -156, 11],
        [-60, -140, 11],
        [50, -112, 11],
        [-30, -96, 12],
        [10, -92, 11],
      ]),
    ),
    px('head', 'head', 4, fur, ...hB.skull),
    pc('legs', 'legFN', 5, ...arm([44, -64], [78, -40], [110, -30], 17, 0)),
    px(
      'mound',
      'root',
      6,
      { surface: 'stone', role: 'hook' },
      pa(
        'second',
        'M-130 0C-126 -34 -100 -48 -60 -46C-20 -44 10 -36 40 -30C80 -24 112 -26 124 -14C130 -8 132 -2 132 0Z',
      ),
      sub(el('second', -104, -32, 20, 12, -10), 0.5),
      sub(el('second', 96, -16, 18, 10, 6), 0.5),
      sub(el('accent', 30, -8, 34, 7, 0), 0.45),
      lw('M-110 -18Q-60 -28 -10 -20', 0.6),
      lw('M60 -12Q100 -18 130 -8', 0.6),
    ),
  ],
  eyes: { style: 'stern', at: hB.eyes, size: 25 },
  head: tB(0, 0),
  mouth: hB.mouth,
  center: [-20, -96],
  motion: motion('breathe', 'slam', 0.35, 0.03),
  anatomy: ['legs', 'jaws'],
  hook: 'a huge bull lying low in its mud mound, a high coarse-haired hump, a dark scent gland on its snout',
  k: 0.72,
  dx: -2,
});

/* ---------------------------------------------------------------------------------------------
 * Oozecrust: braced low and wide in a sulphur spring, heavier than the bull and armoured: a pale
 * mineral crust over the back and a row of big yellow crystals along the spine venting violet steam.
 * ------------------------------------------------------------------------------------------- */
/** Sulphur crystals along the back, each a sharp prism (`accent`) with a facet line. */
function crystals(spots: [number, number, number, number][]): Prim[] {
  const out: Prim[] = [];
  for (const [x, y, len, deg] of spots) {
    const a = (deg * Math.PI) / 180;
    const ux = Math.cos(a);
    const uy = Math.sin(a);
    const w = len * 0.32;
    out.push(
      sub(
        po(
          'accent',
          R(x - uy * w),
          R(y + ux * w),
          R(x + ux * len * 0.7 - uy * w * 0.8),
          R(y + uy * len * 0.7 + ux * w * 0.8),
          R(x + ux * len),
          R(y + uy * len),
          R(x + ux * len * 0.7 + uy * w * 0.8),
          R(y + uy * len * 0.7 - ux * w * 0.8),
          R(x + uy * w),
          R(y - ux * w),
        ),
        0.5,
      ),
    );
    out.push(lw(`M${R(x)} ${R(y)}L${R(x + ux * len * 0.85)} ${R(y + uy * len * 0.85)}`, 0.5));
  }
  return out;
}
/** A rising curl of toxic steam: a tapering S-shaped wisp from (x, y) upward. */
const wisp = (x: number, y: number, h: number, sw: number) =>
  sub(
    pa(
      'extra',
      `M${x - 7} ${y}C${x - 7 - sw} ${R(y - h * 0.3)} ${x - 6 + sw} ${R(y - h * 0.6)} ${x + 2} ${y - h}C${x + 8 + sw * 0.4} ${R(y - h * 0.62)} ${x + 8 - sw} ${R(y - h * 0.32)} ${x + 7} ${y}Z`,
    ),
    0.45,
  );
const tC = frame(96, -96, 10, 0.9);
const hC = head(tC);
const oozecrust = form({
  id: 'oozecrust',
  family,
  plan: 'quadruped',
  batch: 'P10',
  cls: 'm',
  palette: crustPal,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([-78, -70], [-108, -42], [-120, -12], 26, 'sole', 2.4),
      ...leg([30, -72], [46, -44], [40, -12], 20, 'paw', 2.2),
    ),
    pc('steam', 'tail1', 2, wisp(-62, -172, 56, 16), wisp(-24, -186, 50, -14)),
    pc('ear', 'earN', 3, ...hC.ear),
    px(
      'crust',
      'body',
      3,
      { surface: 'stone', role: 'hook' },
      ...crystals([
        [-80, -106, 40, -150],
        [-56, -124, 50, -120],
        [-24, -132, 56, -95],
        [8, -128, 44, -70],
      ]),
    ),
    px(
      'body',
      'body',
      4,
      { ...fur, belly: { fill: 'second', depth: 0.22 } },
      el('base', -18, -84, 100, 52, -4),
      mk(pa('second', 'M-120 -96C-100 -150 40 -160 84 -112L84 -104C40 -130 -80 -132 -120 -84Z')),
      lw('M-70 -122L-62 -108M-30 -132L-26 -116M10 -128L8 -112', 0.7),
      ...seams([
        [-60, -80, 10],
        [-20, -92, 10],
        [20, -84, 10],
      ]),
    ),
    pc(
      'legs',
      'legFN',
      6,
      ...leg([-56, -66], [-84, -40], [-92, -12], 34, 'sole', 2.6),
      ...leg([50, -70], [72, -42], [70, -12], 24, 'paw', 2.2),
    ),
    px('head', 'head', 7, fur, ...hC.skull),
  ],
  eyes: { style: 'stern', at: hC.eyes, size: 24, iris: 'accent' },
  head: tC(0, 0),
  mouth: hC.mouth,
  center: [-18, -84],
  motion: motion('breathe', 'slam', 0.35, 0.03),
  anatomy: ['legs', 'jaws'],
  hook: 'braced low and wide, a pale mineral crust and a row of big yellow sulphur crystals along its back venting violet steam',
  k: 0.78,
  dx: -12,
  dy: -2,
});

export default {
  provenance: provenance('content/families/oozeskip/brief.ts', 'P10', 2),
  arts: [oozeskip, oozewade, oozebarrow, oozecrust],
} satisfies FormArtModule;
