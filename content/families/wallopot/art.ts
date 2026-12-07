import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  lf,
  limb,
  lw,
  mk,
  motion,
  pc,
  po,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

const family = 'wallopot';
/** Hippo mauve hide, pale pink jaw and belly, river-teal droplets and eyes, ivory tusks and nails. */
const palette = { base: '#A86F78', second: '#EBC4BC', accent: '#2F94AE', extra: '#F4EBD6' };
type XY = [number, number];
const r = (v: number) => Math.round(v);

/** A stumpy hippo leg: thick shin on a round four-toed foot with ivory nails. */
const leg = (hip: XY, knee: XY, ankle: XY, thigh: number, shin: number, len: number) =>
  limb({ hip, knee, ankle, thigh, shin, fill: 'base', foot: 'paw', footLen: len, toes: 4, claws: 'extra' });

/**
 * A fighting forelimb: a shoulder mass, then a trapezoid forearm widening from the elbow (w0) to a
 * huge round fist-foot (w1) with ivory nails pointing `nail` degrees and two toe seams.
 */
function fore(sh: XY, e: XY, f: XY, wU: number, w0: number, w1: number, nail: number): Prim[] {
  const L = Math.hypot(f[0] - e[0], f[1] - e[1]);
  const nx = -(f[1] - e[1]) / L;
  const ny = (f[0] - e[0]) / L;
  const q = (p: XY, w: number, sgn: number) => [r(p[0] + nx * w * sgn), r(p[1] + ny * w * sgn)];
  const ang = (Math.atan2(f[1] - e[1], f[0] - e[0]) * 180) / Math.PI;
  const a = (nail * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  const tip = (o: number): XY => [r(f[0] + c * w1 * 0.62 - s * o), r(f[1] + s * w1 * 0.62 + c * o)];
  return [
    ca('base', sh[0], sh[1], e[0], e[1], wU, w0),
    po('base', ...q(e, w0, 1), ...q(f, w1, 1), ...q(f, w1, -1), ...q(e, w0, -1)),
    sub(el('base', sh[0], sh[1], r(wU * 1.05), r(wU * 0.85), r(ang - 90)), 0.55),
    sub(el('base', f[0], f[1], r(w1 * 0.8), r(w1 * 0.62), r(ang - 90)), 0.55),
    ...claws('extra', [tip(-w1 * 0.36), tip(0), tip(w1 * 0.36)], 12, nail, 0.1),
    lw(
      `M${tip(-w1 * 0.18).join(' ')}L${r(f[0] + c * w1 * 0.2 - s * -w1 * 0.18)} ${r(f[1] + s * w1 * 0.2 + c * -w1 * 0.18)}`,
      0.6,
    ),
    lw(
      `M${tip(w1 * 0.18).join(' ')}L${r(f[0] + c * w1 * 0.2 - s * w1 * 0.18)} ${r(f[1] + s * w1 * 0.2 + c * w1 * 0.18)}`,
      0.6,
    ),
  ];
}

/** A water droplet patch: a teardrop with its point up. */
const drop = (x: number, y: number, s: number) => mk(lf('accent', x, y - s * 1.3, x, y + s, s * 1.5, 0));

const wallopot = form({
  id: 'wallopot',
  family,
  plan: 'heavy',
  cls: 'm',
  palette,
  surface: 'glossy',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([-72, -72], [-68, -40], [-68, -18], 26, 20, 48),
      ...fore([24, -110], [30, -70], [34, -20], 26, 18, 26, 10),
    ),
    pc('tail', 'tail1', 2, lf('base', -86, -100, -100, -82, 16, -4)),
    px(
      'body',
      'body',
      3,
      { surface: 'glossy', belly: { fill: 'second', depth: 0.24 } },
      el('base', -22, -90, 70, 56, -4),
      drop(-50, -118, 9),
      drop(-20, -126, 10),
      drop(-76, -100, 8),
      lw('M-44 -64Q-30 -54 -12 -58', 0.6),
    ),
    pc('legs', 'legBN', 4, ...leg([-50, -70], [-48, -40], [-48, -18], 30, 22, 52)),
    px('arm', 'legFN', 5, { role: 'hook' }, ...fore([40, -112], [48, -70], [54, -20], 30, 20, 30, 10)),
    px(
      'head',
      'head',
      6,
      { surface: 'glossy' },
      el('base', 86, -120, 40, 32, -14),
      sub(el('second', 120, -80, 36, 17, -4), 0.5),
      sub(el('base', 126, -102, 38, 28, -6), 0.55),
      sub(ci('base', 146, -126, 10), 0.5),
      sub(ci('base', 84, -146, 15), 0.5),
      lf('base', 66, -140, 52, -166, 24, 4),
      sub(lf('extra', 146, -84, 150, -108, 13, 0), 0.4),
      lw('M162 -92Q132 -88 98 -96', 0.9),
      lw('M140 -130Q146 -134 152 -130', 0.6),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [80, -144],
      [98, -148],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [96, -116],
  mouth: [150, -90],
  center: [-18, -88],
  motion: motion('breathe', 'slam', 0.3, 0.025),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'massive trapezoid shoulders and forelimbs planted like a wrestler at the line',
  batch: 'pilot-b',
  k: 0.84,
  dx: -18,
});

const wallomaw = form({
  id: 'wallomaw',
  family,
  plan: 'heavy',
  cls: 'l',
  palette,
  surface: 'glossy',
  pieces: [
    pc('armF', 'armF', 1, ...fore([26, -158], [64, -118], [128, -146], 24, 18, 32, -10)),
    pc('legsF', 'legBF', 1, ...leg([-58, -84], [-48, -46], [-54, -20], 30, 22, 54)),
    pc('tail', 'tail1', 2, lf('base', -74, -56, -104, -36, 18, -4)),
    px(
      'body',
      'body',
      3,
      { surface: 'glossy', belly: { fill: 'second', depth: 0.34 } },
      el('base', -14, -116, 64, 92, 14),
      drop(-56, -168, 10),
      drop(-66, -136, 9),
      drop(-62, -104, 8),
      lw('M-30 -186L-8 -168', 0.8),
      lw('M-36 -166L-16 -152', 0.8),
    ),
    pc('legs', 'legBN', 4, ...leg([-26, -74], [-10, -44], [-18, -22], 36, 26, 62)),
    px(
      'head',
      'head',
      5,
      { surface: 'glossy' },
      el('base', 30, -210, 42, 34, -8),
      sub(el('second', 74, -178, 38, 17, -4), 0.5),
      sub(el('base', 80, -200, 42, 30, -6), 0.55),
      sub(ci('base', 104, -226, 11), 0.5),
      sub(ci('base', 28, -238, 16), 0.5),
      lf('base', 8, -232, -8, -256, 18, 4),
      lw('M118 -190Q86 -184 50 -192', 0.9),
      lw('M10 -186L28 -176', 0.7),
    ),
    px(
      'tusks',
      'jaw',
      6,
      { role: 'feature' },
      sub(lf('extra', 104, -178, 112, -208, 14, -6), 0.45),
      sub(lf('extra', 76, -176, 80, -200, 12, -4), 0.45),
    ),
    px('arm', 'armN', 7, { role: 'hook' }, ...fore([4, -136], [30, -80], [104, -94], 30, 20, 36, 0)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [24, -236],
      [42, -240],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [40, -206],
  mouth: [112, -186],
  center: [-14, -116],
  motion: motion('breathe', 'strike', 0.32, 0.025),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'reared up in a boxer guard behind two massive trapezoid forearms with fist-like feet; ivory tusks',
  batch: 'pilot-b',
  k: 0.84,
  dx: -22,
});

export default {
  provenance: provenance('content/families/wallopot/brief.ts', 'pilot-b', 1),
  arts: [wallopot, wallomaw],
} satisfies FormArtModule;
