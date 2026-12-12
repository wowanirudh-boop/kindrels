import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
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
  pa,
  pc,
  po,
  provenance,
  px,
  scarBrow,
  sub,
  wraps,
} from '../../art/plans/kit';

const family = 'thumpot';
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
function fore(
  sh: XY,
  e: XY,
  f: XY,
  wU: number,
  w0: number,
  w1: number,
  nail: number,
  delt = true,
  bound = 2,
): Prim[] {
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
    // Fighting cue: the forearm taped in broad ivory wraps above the fist.
    ...wraps('extra', e, f, (w0 + w1) / 2, { n: bound, from: 0.3, to: 0.62, band: 14 }),
    ...(delt ? [sub(el('base', sh[0], sh[1], r(wU * 1.05), r(wU * 0.85), r(ang - 90)), 0.55)] : []),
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

const thumpot = form({
  id: 'thumpot',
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
      ...leg([-78, -70], [-76, -40], [-76, -18], 26, 20, 48),
      ...fore([24, -110], [30, -70], [34, -20], 26, 18, 26, 10, true, 1),
    ),
    pc('tail', 'tail1', 2, lf('base', -96, -98, -112, -80, 16, -4)),
    px(
      'body',
      'body',
      3,
      { surface: 'glossy', belly: { fill: 'second', depth: 0.24 } },
      el('base', -26, -86, 76, 52, -2),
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
      el('base', 86, -132, 40, 32, -14),
      sub(el('second', 120, -92, 36, 17, -4), 0.5),
      sub(el('base', 126, -114, 38, 28, -6), 0.55),
      sub(ci('base', 146, -138, 10), 0.5),
      sub(ci('base', 84, -158, 15), 0.5),
      lf('base', 66, -152, 52, -178, 24, 4),
      sub(lf('extra', 146, -96, 150, -120, 13, 0), 0.4),
      lw('M162 -104Q132 -100 98 -108', 0.9),
      lw('M140 -142Q146 -146 152 -142', 0.6),
      // Fighting cue: a heavy scarred brow over the near eye.
      ...scarBrow('base', [96, -142], 17),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [80, -156],
      [98, -160],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [96, -128],
  mouth: [150, -102],
  center: [-18, -88],
  motion: motion('breathe', 'slam', 0.3, 0.025),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'massive trapezoid shoulders and forelimbs planted like a wrestler at the line',
  batch: 'pilot-b',
  k: 0.84,
  dx: -18,
});

const thumpjaw = form({
  id: 'thumpjaw',
  family,
  plan: 'heavy',
  cls: 'l',
  palette,
  surface: 'glossy',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...limb({
        hip: [-92, -84],
        knee: [-82, -48],
        ankle: [-86, -24],
        thigh: 26,
        shin: 22,
        fill: 'base',
        foot: 'paw',
        footLen: 50,
        toes: 4,
        claws: 'extra',
        haunch: false,
      }),
      ...fore([22, -134], [36, -80], [42, -24], 26, 18, 28, 10, false, 1),
    ),
    pc('tail', 'tail1', 2, lf('base', -100, -94, -122, -72, 18, -4)),
    px(
      'body',
      'body',
      3,
      { surface: 'glossy', belly: { fill: 'second', depth: 0.3 } },
      el('base', -24, -122, 86, 54, -28),
      drop(-74, -124, 9),
      drop(-46, -148, 10),
      drop(-16, -170, 9),
      lw('M-26 -136L-4 -118', 0.8),
      lw('M-16 -150L6 -134', 0.8),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...limb({
        hip: [-66, -82],
        knee: [-52, -46],
        ankle: [-58, -24],
        thigh: 30,
        shin: 25,
        fill: 'base',
        foot: 'paw',
        footLen: 56,
        toes: 4,
        claws: 'extra',
        haunch: false,
      }),
    ),
    px(
      'jaw',
      'jaw',
      5,
      { role: 'feature' },
      pa('second', 'M60 -188Q108 -182 152 -160Q162 -148 146 -142Q102 -140 62 -162Z'),
      sub(lf('extra', 140, -160, 150, -204, 16, -6), 0.45),
      sub(lf('extra', 102, -168, 106, -198, 14, -4), 0.45),
      lw('M76 -166Q108 -158 140 -152', 0.6),
    ),
    px(
      'head',
      'head',
      6,
      { surface: 'glossy' },
      el('base', 60, -206, 48, 38, -18),
      sub(pa('base', 'M72 -230Q116 -268 164 -250Q176 -236 162 -224Q124 -216 86 -186Z'), 0.55),
      sub(ci('base', 156, -252, 12), 0.5),
      sub(ci('base', 52, -238, 17), 0.5),
      lf('base', 32, -230, 14, -256, 20, 4),
      sub(el('second', 112, -204, 36, 11, -16), 0.4),
      lw('M24 -184L40 -174', 0.7),
      ...scarBrow('base', [64, -228], 17),
    ),
    px(
      'arm',
      'armN',
      7,
      { role: 'hook' },
      ...fore([40, -140], [78, -92], [134, -100], 28, 20, 34, -6, false),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [48, -244],
      [66, -248],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [66, -210],
  mouth: [136, -196],
  center: [-22, -116],
  motion: motion('breathe', 'strike', 0.32, 0.025),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'one massive trapezoid forearm raised in guard and one planted, under a gaping tusked hippo jaw',
  batch: 'pilot-b',
  k: 0.8,
  dx: -10,
});

export default {
  provenance: provenance('content/families/thumpot/brief.ts', 'pilot-b', 1),
  arts: growingStages([thumpot, thumpjaw], ['thumpjar', 0, 1, -4, -1, 'm']),
} satisfies FormArtModule;
