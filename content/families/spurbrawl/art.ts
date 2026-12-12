import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ca, ci, el, form, lf, limb, lw, motion, pa, pc, provenance, px, rr, sub } from '../../art/plans/kit';

const family = 'spurbrawl';
/** Deep cocoa fur, cream belly, glowing violet venom spurs, slate-grey leathery bill and webbing. */
const palette = { base: '#5B3A26', second: '#E9D8B4', accent: '#A15CE8', extra: '#6E7B86' };
const fur = { surface: 'fur' } as const;
const r = (v: number) => Math.round(v);
type XY = [number, number];

/**
 * A wrapped forepaw: a rounded fist with the slate webbing folded back over the knuckles in two
 * bands, like knuckle tape, and a short claw row at the front.
 */
function fist(c: XY, s: number, rot: number) {
  const a = (rot * Math.PI) / 180;
  const P = (u: number, v: number): XY => [
    r(c[0] + Math.cos(a) * u - Math.sin(a) * v),
    r(c[1] + Math.sin(a) * u + Math.cos(a) * v),
  ];
  return [
    sub(rr('base', c[0], c[1], s * 1.35, s * 1.2, s * 0.45, rot), 0.55),
    sub(rr('second', ...P(s * 0.22, 0), Math.max(11, s * 0.36), s * 1.24, 4, rot), 0.4),
    sub(rr('second', ...P(-s * 0.3, 0), 11, s * 1.16, 4, rot), 0.4),
    lw(`M${P(s * 0.62, -s * 0.3).join(' ')}L${P(s * 0.66, -s * 0.05).join(' ')}`, 0.7),
    lw(`M${P(s * 0.62, s * 0.1).join(' ')}L${P(s * 0.66, s * 0.35).join(' ')}`, 0.7),
  ];
}

/** An arm: upper arm to the elbow, forearm to the wrist, and the wrapped fist beyond. */
function arm(sh: XY, elb: XY, wr: XY, t: number, s: number) {
  const rot = (Math.atan2(wr[1] - elb[1], wr[0] - elb[0]) * 180) / Math.PI;
  const len = Math.hypot(wr[0] - elb[0], wr[1] - elb[1]);
  const c: XY = [
    r(wr[0] + ((wr[0] - elb[0]) / len) * s * 0.45),
    r(wr[1] + ((wr[1] - elb[1]) / len) * s * 0.45),
  ];
  return [
    ca('base', sh[0], sh[1], elb[0], elb[1], t, t * 0.9),
    sub(ca('base', elb[0], elb[1], wr[0], wr[1], t * 0.95, t * 0.85), 0.55),
    ...fist(c, s, rot),
  ];
}

/** A short hind leg with a webbed slate foot. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number, ground?: number) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.6,
    fill: 'base',
    foot: 'sole',
    footFill: 'base',
    toes: 4,
    footLen: t * 2.6,
    ...(ground === undefined ? {} : { ground }),
  });

/** A venom spur on the hind ankle: a curved violet spike pointing back. */
const spur = (x: number, y: number, tx: number, ty: number, w: number) => [
  sub(lf('accent', x, y, tx, ty, w, 3), 0.5),
];

/** The upper bill's cutting edge, notched like a row of teeth from x0 back to x1 (y −182). */
const notches = (x0: number, x1: number) => {
  let d = '';
  for (let x = x0; x > x1; x -= 12) d += `L${x} -182L${x - 6} -175`;
  return d;
};

const spurbrawl = form({
  id: 'spurbrawl',
  family,
  batch: 'P02',
  plan: 'biped',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    // The flat paddle tail, planted behind as a third foot.
    px(
      'tail',
      'tail1',
      1,
      fur,
      pa('base', 'M-34 -98Q-86 -92 -110 -40Q-118 -10 -96 -4Q-70 -4 -54 -44Q-44 -66 -26 -76Z'),
      lw('M-96 -44L-70 -30', 0.6),
      lw('M-90 -62L-62 -48', 0.6),
      lw('M-74 -80L-54 -64', 0.6),
    ),
    pc('armF', 'armF', 2, ...arm([-14, -150], [8, -122], [30, -158], 14, 28)),
    // Far leg planted, its spur behind the ankle.
    pc('legF', 'legBN', 3, ...spur(-28, -24, -64, -42, 16), ...leg([-22, -64], [-34, -40], [-24, -14], 22)),
    px(
      'body',
      'body',
      4,
      { ...fur, belly: { fill: 'second', depth: 0.5 } },
      el('base', -6, -108, 58, 68, -8),
      lw('M-40 -150Q-30 -160 -14 -166', 0.6),
    ),
    // Near leg cocked forward in a kick, the glowing spur leading at the ankle.
    pc('legN', 'legFN', 5, ...leg([16, -70], [54, -88], [84, -66], 24, -52)),
    px('spurN', 'legFN', 6, { surface: 'gel', role: 'feature' }, ...spur(80, -64, 44, -24, 24)),
    px('head', 'head', 7, fur, ci('base', 8, -178, 38), lw('M-24 -192Q-10 -206 10 -208', 0.6)),
    px(
      'bill',
      'head',
      8,
      { surface: 'matte', role: 'hook' },
      // Biting jaws: a dark gape between a notched upper bill edge and a dropped lower bill.
      pa('base', 'M38 -186L106 -186L106 -164L38 -164Z'),
      pa('extra', 'M36 -173Q76 -169 106 -169Q118 -163 108 -155Q76 -147 40 -155Q30 -163 36 -173Z'),
      pa('extra', `M34 -198Q72 -210 106 -198Q122 -190 114 -182${notches(110, 40)}L36 -182Q26 -188 34 -198Z`),
      lw('M98 -194L102 -192', 0.7),
      lw('M88 -196L92 -194', 0.7),
    ),
    px('armN', 'armN', 9, {}, ...arm([22, -138], [44, -106], [78, -122], 16, 32)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [16, -192],
      [32, -194],
    ],
    size: 20,
    iris: 'second',
  },
  head: [8, -178],
  mouth: [108, -182],
  center: [-6, -108],
  motion: motion('sway', 'strike', 0.45, 0.03),
  anatomy: ['hands', 'legs', 'tail', 'jaws'],
  hook: 'a broad slate-grey bill on a stocky cocoa brawler, glowing violet venom spurs on its hind ankles',
  k: 0.92,
  dx: 4,
});

export default {
  provenance: provenance('content/families/spurbrawl/brief.ts', 'P02', 2),
  arts: growingStages([spurbrawl], ['scuffclaw', 2, 0.982, -14, 0, 'm'], ['spurkit', 14, 1, -14, 0, 'xs']),
} satisfies FormArtModule;
