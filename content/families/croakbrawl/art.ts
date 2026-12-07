import type { FormArtModule } from '../../../src/contracts/art';
import { ca, el, form, limb, lw, mk, motion, pa, pc, po, provenance, px, rr, sub } from '../../art/plans/kit';

const family = 'croakbrawl';
/** Moss-olive warty hide, cream belly and chin, violet venom glands, dark olive warts. */
const palette = { base: '#6E7F3A', second: '#E6DCA6', accent: '#8A4FC2', extra: '#46521F' };
const r = (v: number) => Math.round(v);
type XY = [number, number];

/**
 * An arm: an upper arm from the shoulder to the elbow, a wedge (trapezoid) forearm widening to
 * the wrist, and a big fist: a rounded block with three knuckle seams and a thumb.
 */
function arm(sh: XY, elb: XY, wr: XY, t: number, f: number) {
  const dx = wr[0] - elb[0];
  const dy = wr[1] - elb[1];
  const len = Math.hypot(dx, dy);
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;
  const P = (u: number, v: number): [number, number] => [
    r(elb[0] + ux * u + nx * v),
    r(elb[1] + uy * u + ny * v),
  ];
  const rot = (Math.atan2(uy, ux) * 180) / Math.PI;
  const fc = P(len + f * 0.5, 0);
  // Curled fingers: seams across the front of the fist, each from the knuckle row down the face.
  const knuckle = (v: number) => {
    const a = P(len + f * 0.62, v);
    const c = P(len + f * 1.1, v + f * 0.06);
    const b = P(len + f * 1.0, v + f * 0.2);
    return lw(`M${a[0]} ${a[1]}Q${c[0]} ${c[1]} ${b[0]} ${b[1]}`, 0.8);
  };
  return [
    ca('base', sh[0], sh[1], elb[0], elb[1], t, t * 0.9),
    sub(
      po(
        'base',
        ...P(-t * 0.4, -t * 0.8),
        ...P(len, -t * 1.25),
        ...P(len, t * 1.25),
        ...P(-t * 0.4, t * 0.8),
      ),
      0.55,
    ),
    lw(`M${P(len * 0.35, -t * 0.4).join(' ')}L${P(len * 0.7, -t * 0.5).join(' ')}`, 0.6),
    sub(rr('base', fc[0], fc[1], f * 1.25, f * 1.45, f * 0.5, rot), 0.55),
    knuckle(-f * 0.42),
    knuckle(-f * 0.08),
    knuckle(f * 0.26),
    sub(el('base', ...P(len + f * 0.45, -f * 0.62), f * 0.42, f * 0.2, rot + 8), 0.45),
  ];
}

/** A venom gland: a swollen violet bulb with a hanging drip below it. */
const gland = (x: number, y: number, rx: number, ry: number, rot: number, drip: XY | null) => {
  const out = [sub(el('accent', x, y, rx, ry, rot), 0.6)];
  if (drip)
    out.push(
      sub(
        pa(
          'accent',
          `M${drip[0] - 6} ${drip[1] - 12}Q${drip[0] - 7} ${drip[1] + 4} ${drip[0]} ${drip[1] + 8}Q${drip[0] + 7} ${drip[1] + 4} ${drip[0] + 6} ${drip[1] - 12}Z`,
        ),
        0.45,
      ),
    );
  return out;
};

/** A bent toad leg: a big haunch, the shin, and a long webbed foot with toe seams. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number, dir: 1 | -1) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.62,
    fill: 'base',
    foot: 'sole',
    footFill: 'base',
    toes: 4,
    footLen: t * 3,
    dir,
  });

const croakbrawl = form({
  id: 'croakbrawl',
  family,
  batch: 'P02',
  plan: 'biped',
  cls: 'm',
  palette,
  surface: 'glossy',
  pieces: [
    px('armF', 'armF', 1, { role: 'feature' }, ...arm([-6, -154], [36, -140], [58, -176], 15, 30)),
    pc('legF', 'legBN', 2, ...leg([-32, -66], [-70, -44], [-56, -16], 24, -1)),
    px(
      'body',
      'body',
      3,
      {
        belly: { fill: 'second', depth: 0.5 },
        marking: { kind: 'spots', fill: 'extra', n: 9, size: 0.07, seed: 5, area: [0, 0, 0.6, 0.6] },
      },
      el('base', -8, -110, 66, 72, -4),
    ),
    pc('legN', 'legFN', 4, ...leg([22, -66], [60, -48], [46, -16], 26, 1)),
    px(
      'head',
      'head',
      5,
      {},
      el('base', 30, -178, 60, 36, -4),
      mk(el('second', 40, -148, 60, 22, -2)),
      lw('M-22 -172Q20 -160 88 -170', 1.1),
      lw('M80 -192L84 -190', 0.7),
    ),
    px(
      'glands',
      'body',
      6,
      { surface: 'gel', role: 'hook' },
      ...gland(-8, -188, 26, 16, -26, [-20, -170]),
      ...gland(-60, -150, 32, 19, -58, [-72, -116]),
    ),
    px('armN', 'armN', 7, { role: 'feature' }, ...arm([20, -132], [50, -90], [86, -104], 17, 36)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [34, -196],
      [58, -198],
    ],
    size: 24,
    iris: 'second',
  },
  head: [30, -178],
  mouth: [84, -172],
  center: [-8, -110],
  motion: motion('sway', 'strike', 0.45, 0.03),
  anatomy: ['hands', 'legs', 'jaws'],
  hook: 'a squat warty toad wrestler with violet venom glands on the head and shoulder, fists up',
  k: 0.92,
  dx: 2,
});

export default {
  provenance: provenance('content/families/croakbrawl/brief.ts', 'P02', 1),
  arts: [croakbrawl],
} satisfies FormArtModule;
