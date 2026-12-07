import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  el,
  form,
  lf,
  limb,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  spadeClaws,
  strata,
  sub,
} from '../../art/plans/kit';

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

/** A webbed foot: three toes fanning from `at` towards `deg`, the web scalloped between them. */
function webFoot(at: XY, deg: number, len: number): Prim[] {
  const tip = (d: number, l: number): XY => {
    const a = ((deg + d) * Math.PI) / 180;
    return [R(at[0] + Math.cos(a) * l), R(at[1] + Math.sin(a) * l)];
  };
  const [a, b, c] = [tip(-28, len), tip(0, len * 1.08), tip(28, len)];
  const [m1, m2] = [tip(-14, len * 0.72), tip(14, len * 0.72)];
  return [
    sub(
      pa(
        'base',
        `M${at.join(' ')}L${a.join(' ')}Q${m1.join(' ')} ${b.join(' ')}Q${m2.join(' ')} ${c.join(' ')}Z`,
      ),
      0.5,
    ),
    ...[a, b, c].map((p) => lw(`M${at.join(' ')}L${p.join(' ')}`, 0.55)),
  ];
}

/** A water drop (leaf pointing up-out from `a` to `b`). */
const drop = (a: XY, b: XY, w: number) => sub(lf('accent', a[0], a[1], b[0], b[1], w, 0), 0.4);

/**
 * The capybara barrel in a local frame (facing right, about 200 units long, origin at its centre):
 * a high rounded rump with no tail, a long level back (raised by `hump` over the shoulders on the
 * bull) and a deep chest running into the thick neck.
 */
const barrel = (t: T, hump = 0) =>
  pa(
    'base',
    `M${P(t, -100, 6)}C${P(t, -110, -46)} ${P(t, -86, -80)} ${P(t, -46, -80)}C${P(t, -6, -80 - hump)} ${P(t, 40, -70 - hump)} ${P(t, 80, -46)}C${P(t, 104, -30)} ${P(t, 106, 8)} ${P(t, 90, 30)}C${P(t, 62, 48)} ${P(t, -60, 50)} ${P(t, -86, 38)}C${P(t, -98, 30)} ${P(t, -100, 20)} ${P(t, -100, 6)}Z`,
  );

/* ---------------------------------------------------------------------------------------------
 * Oozeskip: a round capybara pup skipping through a puddle, nose up, one forefoot lifted mid-step.
 * ------------------------------------------------------------------------------------------- */
const bS = frame(-26, -72, -4, 0.66);
const tS = frame(54, -112, -22, 0.8);
const hS = head(tS);
const oozeskip = form({
  id: 'oozeskip',
  family,
  plan: 'quadruped',
  batch: 'ART2-C',
  cls: 'xs',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([-76, -60], [-74, -36], [-80, -12], 18),
      ...arm([18, -62], [36, -46], [50, -40], 11, -20),
    ),
    pc('ear', 'earN', 2, ...hS.ear),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.3 } },
      barrel(bS),
      ...seams([
        [-70, -96, 8],
        [-36, -112, 8],
        [-4, -110, 8],
        [-44, -80, 8],
      ]),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([-54, -58], [-50, -34], [-56, -12], 20),
      ...leg([28, -58], [34, -34], [30, -12], 16),
    ),
    px('head', 'head', 5, fur, ...hS.skull),
    px(
      'splash',
      'root',
      6,
      { surface: 'glossy', role: 'hook' },
      pa('accent', 'M-100 0C-96 -10 -60 -12 -10 -11C30 -10 52 -6 56 0Z'),
      drop([-86, -12], [-100, -44], 13),
      drop([-94, -8], [-112, -26], 12),
      drop([48, -8], [62, -34], 12),
      lw('M-80 -5Q-40 -9 20 -5', 0.6),
    ),
  ],
  eyes: { style: 'round', at: hS.eyes, size: 20 },
  head: tS(0, 0),
  mouth: hS.mouth,
  center: [-26, -72],
  motion: motion('bob', 'pounce', 0.5, 0.035),
  anatomy: ['legs', 'jaws'],
  hook: 'a round algae-olive capybara pup skipping nose-up through a puddle, a big blunt boxy muzzle',
  k: 0.98,
  dx: 8,
  dy: -2,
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
  batch: 'ART2-C',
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
    // A webbed hind foot kicking up through the surface behind it.
    pc('legsF', 'legFF', 1, ca('base', -76, -4, -92, -26, 14, 11), ...webFoot([-92, -26], -120, 36)),
    pc('ear', 'earN', 2, ...hW.ear),
    px(
      'body',
      'body',
      3,
      fur,
      pa('base', 'M-92 0C-100 -40 -76 -66 -40 -66C0 -66 50 -60 72 -30L74 0Z'),
      ca('base', 34, -40, 52, -84, 30, 28),
      // A mantle of wallow ooze over the back, dripping down the flanks (new at this stage).
      mk(
        pa(
          'extra',
          'M-100 -34C-96 -64 -60 -74 -20 -72C20 -70 52 -62 70 -44L64 -40Q58 -30 52 -42L34 -52Q28 -36 20 -52L-6 -56Q-12 -40 -20 -56L-48 -54Q-54 -38 -62 -50L-100 -28Z',
        ),
      ),
      ...seams([
        [-30, -20, 10],
        [10, -24, 10],
      ]),
    ),
    // A webbed front paw breaking the surface in a paddle stroke.
    pc('legs', 'legFN', 4, ca('base', 70, -2, 86, -12, 13, 11), ...webFoot([86, -12], -10, 26)),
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
  hook: 'swims half-submerged in a ripple ring, nose held high, a mantle of wallow ooze on its back and webbed feet paddling',
  k: 0.94,
  dx: -4,
  dy: -20,
});

/* ---------------------------------------------------------------------------------------------
 * Oozebarrow: the wallow bull, standing heavy in its mud mound and digging in with spade-clawed
 * forefeet: a raised coarse-haired shoulder hump caked in a soil crust with earth strata, and the
 * dark scent gland on its snout.
 * ------------------------------------------------------------------------------------------- */
const bB = frame(-30, -98, 0, 1);
const tB = frame(82, -100, 16, 0.95);
const hB = head(tB, true);
/**
 * The caked crust over the back and hump (clipped to the body): a band along the top line with a
 * lumpy, dripping lower edge, so the fur still shows on the flanks. `hump` matches the barrel's.
 */
const crust = (fill: 'second' | 'extra', hump: number) => {
  const y = (v: number) => R(v + 14 - hump * 0.4);
  return mk(
    pa(
      fill,
      `M-150 -100L-150 ${y(-200)}L100 ${y(-200)}L100 -128L80 -122Q72 -106 62 -${R(128 + hump * 0.3)}L30 ${y(-140)}Q20 ${y(-118)} 8 ${y(-142)}L-28 ${y(-144)}Q-38 ${y(-122)} -50 ${y(-142)}L-84 ${y(-136)}Q-96 ${y(-114)} -106 ${y(-130)}L-150 -112Z`,
    ),
  );
};
const oozebarrow = form({
  id: 'oozebarrow',
  family,
  plan: 'quadruped',
  batch: 'ART2-C',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'mound',
      'root',
      0,
      { surface: 'stone', role: 'hook' },
      pa(
        'second',
        'M-136 0C-134 -26 -110 -40 -80 -36C-50 -32 -20 -30 10 -30C50 -30 96 -34 116 -18C124 -12 126 -4 126 0Z',
      ),
      sub(el('second', -112, -36, 18, 11, -12), 0.5),
      sub(el('accent', 10, -10, 34, 7, 0), 0.45),
      lw('M-120 -16Q-80 -22 -40 -16', 0.6),
    ),
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([-100, -78], [-104, -44], [-112, -14], 26),
      ...leg([30, -78], [40, -46], [34, -14], 22),
    ),
    pc('ear', 'earN', 2, ...hB.ear),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.2 } },
      barrel(bB, 26),
      // The soil crust caked over the hump, banded with earth strata (Terra).
      crust('extra', 26),
      ...strata('second', -130, 80, [-168], 14, 4),
      lw('M-70 -150L-62 -136M-20 -190L-24 -174M30 -150L36 -136', 0.7),
      ...seams([
        [-60, -96, 11],
        [-20, -92, 11],
        [20, -96, 11],
      ]),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([-72, -76], [-76, -42], [-82, -14], 30),
      ...arm([52, -80], [72, -50], [88, -30], 18, 20),
      ...spadeClaws('second', [98, -30], 34, { angle: 30 }),
    ),
    px('head', 'head', 5, fur, ...hB.skull),
  ],
  eyes: { style: 'stern', at: hB.eyes, size: 25 },
  head: tB(0, 0),
  mouth: hB.mouth,
  center: [-30, -98],
  motion: motion('breathe', 'slam', 0.35, 0.03),
  anatomy: ['legs', 'jaws'],
  hook: 'a heavy bull digging into its mud mound with spade-clawed forefeet, a soil crust with earth strata over its high hump, a dark scent gland on its snout',
  k: 0.72,
  dx: 2,
});

/* ---------------------------------------------------------------------------------------------
 * Oozecrust: the same bull braced low and wide in a sulphur spring: its mud crust has turned to a
 * pale mineral crust, and clusters of short yellow sulphur crystals with toxic violet tips break
 * through it, venting curls of violet steam.
 * ------------------------------------------------------------------------------------------- */
/** A short sulphur crystal prism (`accent`) from (x, y) along `deg`, with a toxic violet tip. */
function crystal(x: number, y: number, len: number, deg: number): Prim[] {
  const a = (deg * Math.PI) / 180;
  const ux = Math.cos(a);
  const uy = Math.sin(a);
  const w = len * 0.34;
  const at = (u: number, v: number) => [R(x + ux * u - uy * v), R(y + uy * u + ux * v)];
  return [
    sub(
      po(
        'accent',
        ...at(0, -w),
        ...at(len * 0.72, -w * 0.85),
        ...at(len, 0),
        ...at(len * 0.72, w * 0.85),
        ...at(0, w),
      ),
      0.5,
    ),
    sub(po('extra', ...at(len * 0.8, -w * 0.62), ...at(len * 1.04, 0), ...at(len * 0.8, w * 0.62)), 0.45),
  ];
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
const bC = frame(-26, -92, 0, 1);
const tC = frame(86, -116, 0, 0.92);
const hC = head(tC);
const oozecrust = form({
  id: 'oozecrust',
  family,
  plan: 'quadruped',
  batch: 'ART2-C',
  cls: 'm',
  palette: crustPal,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([-96, -74], [-118, -42], [-130, -14], 26, 'sole', 2.4),
      ...leg([30, -74], [48, -44], [52, -14], 22),
    ),
    pc('steam', 'tail1', 2, wisp(-74, -170, 50, 14), wisp(10, -180, 46, -12)),
    pc('ear', 'earN', 3, ...hC.ear),
    px(
      'crystals',
      'body',
      3,
      { surface: 'stone', role: 'hook' },
      ...crystal(-96, -140, 40, -135),
      ...crystal(-84, -150, 50, -105),
      ...crystal(-40, -158, 46, -112),
      ...crystal(-28, -160, 54, -82),
      ...crystal(18, -150, 42, -66),
    ),
    px(
      'body',
      'body',
      4,
      { ...fur, belly: { fill: 'second', depth: 0.2 } },
      barrel(bC, 14),
      // The pale mineral crust that has replaced the mud.
      crust('second', 14),
      lw('M-70 -150L-62 -138M-30 -156L-26 -142M10 -152L8 -138', 0.7),
      ...seams([
        [-60, -86, 10],
        [-20, -84, 10],
        [20, -88, 10],
      ]),
    ),
    pc(
      'legs',
      'legFN',
      6,
      ...leg([-66, -72], [-90, -42], [-98, -14], 32, 'sole', 2.6),
      ...leg([52, -74], [74, -44], [80, -14], 24),
    ),
    px('head', 'head', 7, fur, ...hC.skull),
  ],
  eyes: { style: 'stern', at: hC.eyes, size: 24, iris: 'accent' },
  head: tC(0, 0),
  mouth: hC.mouth,
  center: [-26, -92],
  motion: motion('breathe', 'slam', 0.35, 0.03),
  anatomy: ['legs', 'jaws'],
  hook: 'braced low and wide, a pale mineral crust broken by clusters of short yellow sulphur crystals with violet tips, venting violet steam',
  k: 0.78,
  dx: -6,
});

export default {
  provenance: provenance('content/families/oozeskip/brief.ts', 'ART2-C', 2),
  arts: [oozeskip, oozewade, oozebarrow, oozecrust],
} satisfies FormArtModule;
