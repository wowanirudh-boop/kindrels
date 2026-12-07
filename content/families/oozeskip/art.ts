import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  claws,
  dustKick,
  el,
  form,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  spadeClaws,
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

/**
 * A tapered capybara leg through hip → knee (or elbow) → hock (or wrist) to a toed foot on the
 * ground. `up` is the thigh or upper arm, drawn inside the body piece so the haunch blends into the
 * body's outline; `low` is the shin, the long hock segment and the foot with toe seams and nails.
 * With `lift`, the foot is a raised paw at `hock` instead of a planted sole.
 */
function limbT(hip: XY, knee: XY, hock: XY, t: number, o: { lift?: boolean; nails?: boolean } = {}) {
  const up = ca('base', hip[0], hip[1], knee[0], knee[1], t, R(t * 0.62));
  const low: Prim[] = [ca('base', knee[0], knee[1], hock[0], hock[1], R(t * 0.58), R(t * 0.42))];
  const r = Math.max(6, R(t * 0.4));
  if (o.lift) {
    low.push(sub(el('base', hock[0] + r * 0.5, hock[1] + 2, R(r * 1.6), R(r * 1.05), 30), 0.5));
    return { up, low };
  }
  const ank: XY = [hock[0] + 3, -r];
  const fl = R(t * 1.5);
  const h = Math.max(14, R(t * 0.5));
  const cx = ank[0] + fl * 0.32;
  low.push(
    sub(ca('base', hock[0], hock[1], ank[0], ank[1], R(t * 0.42), r), 0.5),
    sub(el('base', R(cx), R(-h / 2), R(fl / 2), R(h / 2)), 0.5),
    lw(
      `M${R(cx + fl * 0.12)} ${R(-h * 0.9)}Q${R(cx + fl * 0.16)} ${R(-h * 0.5)} ${R(cx + fl * 0.12)} -1`,
      0.6,
    ),
    lw(
      `M${R(cx - fl * 0.08)} ${R(-h * 0.9)}Q${R(cx - fl * 0.04)} ${R(-h * 0.5)} ${R(cx - fl * 0.08)} -1`,
      0.6,
    ),
  );
  if (o.nails !== false)
    low.push(
      ...claws(
        'extra',
        [
          [R(cx + fl * 0.42), R(-h * 0.45)],
          [R(cx + fl * 0.24), R(-h * 0.35)],
        ],
        11,
        8,
        0.15,
      ),
    );
  return { up, low };
}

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
const sHF = limbT([-82, -64], [-70, -36], [-88, -20], 15);
const sFF = limbT([16, -62], [36, -46], [48, -40], 14, { lift: true });
const sHN = limbT([-60, -66], [-46, -36], [-64, -20], 17);
const sFN = limbT([28, -62], [34, -36], [30, -18], 14);
const oozeskip = form({
  id: 'oozeskip',
  family,
  plan: 'quadruped',
  batch: 'ART2-C',
  cls: 'xs',
  palette,
  surface: 'fur',
  pieces: [
    pc('legsF', 'legFF', 1, sHF.up, ...sHF.low, sFF.up, ...sFF.low),
    pc('ear', 'earN', 2, ...hS.ear),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.3 } },
      barrel(bS),
      sHN.up,
      sFN.up,
      ...seams([
        [-70, -96, 8],
        [-36, -112, 8],
        [-4, -110, 8],
      ]),
    ),
    pc('legs', 'legFN', 4, ...sHN.low, ...sFN.low),
    px('head', 'head', 5, fur, ...hS.skull),
    px(
      'splash',
      'root',
      6,
      { surface: 'glossy', role: 'hook' },
      pa('accent', 'M-104 0C-100 -10 -60 -12 -10 -11C30 -10 56 -6 60 0Z'),
      drop([-92, -12], [-104, -44], 13),
      drop([-100, -8], [-116, -26], 12),
      drop([52, -8], [64, -34], 12),
      lw('M-84 -5Q-40 -9 20 -5', 0.6),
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
  dx: 10,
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
    pc('legsF', 'legFF', 1, ca('base', -76, -4, -92, -26, 14, 11), ...webFoot([-92, -26], -78, 32)),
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
 * Oozebarrow: the wallow bull digging into its mud mound: head down, one spade-clawed forefoot
 * raised to dig, a dust kick behind; a cracked cake of soil over its back and low shoulder hump,
 * and the dark scent gland on its snout.
 * ------------------------------------------------------------------------------------------- */
/**
 * A crust caked along the back in the body frame `t`: an irregular cake that rides the top line
 * (lumps standing a little proud of the fur) with a broken lower edge, plus crack lines. `hump`
 * matches the barrel's. Drawn as a sub-part over the body, so it reads as a layer on the fur.
 */
function cake(t: T, fill: 'second' | 'extra', hump: number, depth = 1, sink = 0): Prim[] {
  const d = (v: number) => R(v * depth);
  const top: [number, number][] = [
    [-102, -40],
    [-100, -62],
    [-88, -82],
    [-66, -88],
    [-44, -84],
    [-22, -90 - hump * 0.5],
    [2, -87 - hump],
    [26, -85 - hump * 0.8],
    [48, -76],
    [66, -62],
  ];
  const bottom: [number, number][] = [
    [60, -56],
    [46, -66 + d(4)],
    [38, -50 + d(8)],
    [26, -70 - hump * 0.5],
    [4, -72 - hump * 0.6 + d(4)],
    [-12, -56 + d(8)],
    [-26, -72 + d(4)],
    [-48, -72 + d(4)],
    [-60, -54 + d(8)],
    [-74, -72 + d(4)],
    [-92, -64],
    [-100, -40 + d(6)],
  ];
  const pts = [...top.map(([x, y]): [number, number] => [x, y + sink]), ...bottom].map(([x, y]) =>
    P(t, x, y),
  );
  return [
    sub(pa(fill, `M${pts.join('L')}Z`), 0.5),
    lw(`M${P(t, -70, -78 + sink)}L${P(t, -62, -70)}L${P(t, -68, -62)}`, 0.6),
    lw(`M${P(t, -8, -80 - hump + sink)}L${P(t, -2, -70 - hump * 0.6)}`, 0.6),
    lw(`M${P(t, 36, -74 - hump * 0.6 + sink)}L${P(t, 30, -64)}`, 0.6),
  ];
}

const bB = frame(-24, -90, 4, 0.9);
const tB = frame(76, -72, 30, 0.92);
const hB = head(tB, true);
const bHF = limbT([-96, -70], [-84, -40], [-104, -22], 24);
const bFF = limbT([30, -68], [36, -40], [32, -20], 21);
const bHN = limbT([-72, -68], [-56, -40], [-76, -22], 27);
const bFN = limbT([46, -72], [70, -64], [86, -48], 19, { lift: true });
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
      pa('second', 'M-112 0C-112 -28 -100 -44 -80 -40C-50 -34 -10 -32 30 -32C70 -32 106 -30 106 0Z'),
      sub(el('accent', 6, -10, 32, 7, 0), 0.45),
      lw('M-98 -16Q-70 -22 -40 -16', 0.6),
    ),
    px('dust', 'root', 1, { surface: 'matte' }, ...dustKick('second', [-86, -2], 13, -1, 2)),
    pc('legsF', 'legFF', 1, bHF.up, ...bHF.low, bFF.up, ...bFF.low),
    pc('ear', 'earN', 2, ...hB.ear),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.2 } },
      barrel(bB, 10),
      bHN.up,
      bFN.up,
      // A cracked cake of soil over the back (Terra).
      ...cake(bB, 'extra', 10, 0.8, 3),
      ...seams([
        [-50, -66, 11],
        [-10, -62, 11],
      ]),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...bHN.low,
      ...bFN.low,
      ...spadeClaws('second', [96, -44], 36, { angle: 70, spread: 30 }),
    ),
    px('head', 'head', 5, fur, ...hB.skull),
  ],
  eyes: { style: 'stern', at: hB.eyes, size: 25 },
  head: tB(0, 0),
  mouth: hB.mouth,
  center: [-28, -94],
  motion: motion('breathe', 'slam', 0.35, 0.03),
  anatomy: ['legs', 'jaws'],
  hook: 'a heavy bull digging into its mud mound, head down and a spade-clawed forefoot raised, a cracked cake of soil over its back, a dark scent gland on its snout',
  k: 0.76,
  dx: 2,
});

/* ---------------------------------------------------------------------------------------------
 * Oozecrust: the same bull braced low and wide in a sulphur spring: its mud crust has turned to a
 * pale mineral crust, and druse patches of short yellow sulphur crystals with toxic violet tips
 * break through it on the shoulder and hip, venting curls of violet steam.
 * ------------------------------------------------------------------------------------------- */
/** A short sulphur crystal prism (`accent`) from (x, y) along `deg`, with a toxic violet tip. */
function crystal(x: number, y: number, len: number, deg: number): Prim[] {
  const a = (deg * Math.PI) / 180;
  const ux = Math.cos(a);
  const uy = Math.sin(a);
  const w = len * 0.24;
  const at = (u: number, v: number) => [R(x + ux * u - uy * v), R(y + uy * u + ux * v)];
  return [
    sub(
      po('accent', ...at(0, -w), ...at(len * 0.66, -w), ...at(len, 0), ...at(len * 0.66, w), ...at(0, w)),
      0.5,
    ),
    sub(po('extra', ...at(len * 0.74, -w * 0.78), ...at(len * 1.03, 0), ...at(len * 0.74, w * 0.78)), 0.45),
  ];
}
/** A druse: a pale crust boss on the flank with crystals fanning out of it around `deg`. */
function druse(x: number, y: number, r: number, deg: number, lens: number[]): Prim[] {
  const out: Prim[] = [sub(el('second', x, y, r, R(r * 0.8), 0), 0.5)];
  const n = lens.length;
  lens.forEach((l, i) => {
    const a = deg + (n === 1 ? 0 : -40 + (80 * i) / (n - 1));
    const rad = (a * Math.PI) / 180;
    out.push(...crystal(R(x + Math.cos(rad) * r * 0.3), R(y + Math.sin(rad) * r * 0.3), l, a));
  });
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
const bC = frame(-26, -90, 0, 1);
const tC = frame(86, -112, 0, 0.92);
const hC = head(tC);
const cHF = limbT([-104, -70], [-122, -40], [-136, -22], 25);
const cFF = limbT([30, -70], [48, -42], [52, -22], 22);
const cHN = limbT([-74, -68], [-90, -38], [-104, -22], 29);
const cFN = limbT([52, -70], [74, -42], [82, -22], 24);
const oozecrust = form({
  id: 'oozecrust',
  family,
  plan: 'quadruped',
  batch: 'ART2-C',
  cls: 'm',
  palette: crustPal,
  surface: 'fur',
  pieces: [
    pc('legsF', 'legFF', 1, cHF.up, ...cHF.low, cFF.up, ...cFF.low),
    pc('steam', 'tail1', 2, wisp(-84, -150, 46, 14), wisp(26, -128, 40, -12)),
    pc('ear', 'earN', 3, ...hC.ear),
    px(
      'body',
      'body',
      4,
      { ...fur, belly: { fill: 'second', depth: 0.2 } },
      barrel(bC, 6),
      cHN.up,
      cFN.up,
      // The pale mineral crust that has replaced the mud.
      ...cake(bC, 'second', 6, 1),
      ...seams([[-20, -78, 10]]),
    ),
    pc('legs', 'legFN', 5, ...cHN.low, ...cFN.low),
    px(
      'druses',
      'body',
      6,
      { surface: 'stone', role: 'hook' },
      // Hip and shoulder druses break through the crust on the flanks; one small cluster on top.
      ...druse(-106, -122, 22, -140, [42, 54, 42]),
      ...druse(36, -132, 20, -60, [40, 52, 40]),
      ...druse(-30, -166, 12, -90, [30]),
    ),
    px('head', 'head', 7, fur, ...hC.skull),
  ],
  eyes: { style: 'stern', at: hC.eyes, size: 26, iris: 'accent' },
  head: tC(0, 0),
  mouth: hC.mouth,
  center: [-26, -90],
  motion: motion('breathe', 'slam', 0.35, 0.03),
  anatomy: ['legs', 'jaws'],
  hook: 'braced low and wide, a pale mineral crust broken on shoulder and hip by druses of yellow sulphur crystals with violet tips, venting violet steam',
  k: 0.72,
  dx: 0,
});

export default {
  provenance: provenance('content/families/oozeskip/brief.ts', 'ART2-C', 2),
  arts: [oozeskip, oozewade, oozebarrow, oozecrust],
} satisfies FormArtModule;
