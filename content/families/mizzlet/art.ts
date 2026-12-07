import type { FormArtModule } from '../../../src/contracts/art';
import { ca, ci, el, form, ln, lw, mk, motion, pa, provenance, px, sub } from '../../art/plans/kit';

const family = 'mizzlet';
/** Leaf green, cream belly and toe discs, blue webbing, red-orange eyes. */
const palette = { base: '#3FAE5A', second: '#F3E3A2', accent: '#3F8FDB', extra: '#F2552C' };
const wet = { surface: 'glossy' } as const;
type XY = [number, number];
const R = Math.round;

/**
 * A webbed foot or hand: `n` toes fanning from `root` between angles a0 and a1 (degrees, 0 =
 * right, 90 = down), a scalloped blue web between them and a cream disc on every toe tip.
 */
function web(root: XY, a0: number, a1: number, n: number, len: number, toe = 5.5, disc = 7) {
  const tips: XY[] = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const a = ((a0 + (a1 - a0) * t) * Math.PI) / 180;
    const l = len * (0.86 + 0.14 * Math.sin(Math.PI * t));
    tips.push([R(root[0] + Math.cos(a) * l), R(root[1] + Math.sin(a) * l)]);
  }
  const P = (p: XY) => `${R(p[0])} ${R(p[1])}`;
  let d = `M${P(root)}L${P(tips[0] as XY)}`;
  for (let i = 0; i + 1 < n; i++) {
    const a = tips[i] as XY;
    const b = tips[i + 1] as XY;
    const c: XY = [
      root[0] + ((a[0] + b[0]) / 2 - root[0]) * 0.6,
      root[1] + ((a[1] + b[1]) / 2 - root[1]) * 0.72,
    ];
    d += `Q${P(c)} ${P(b)}`;
  }
  return [
    pa('accent', `${d}Z`),
    ...tips.map((t) =>
      lw(`M${P([root[0] + (t[0] - root[0]) * 0.2, root[1] + (t[1] - root[1]) * 0.2])}L${P(t)}`, 0.9),
    ),
    sub(ci('base', root[0], root[1], toe * 1.9), 0.5),
    ...tips.map((t) => sub(ci('second', t[0], t[1], disc), 0.4)),
  ];
}

/** A folded frog hind leg: thigh, shin running back to the ankle (both sub-parts over the body). */
const hind = (hip: XY, knee: XY, ankle: XY, t: number) => [
  sub(
    el(
      'base',
      (hip[0] + knee[0]) / 2,
      (hip[1] + knee[1]) / 2,
      Math.hypot(knee[0] - hip[0], knee[1] - hip[1]) / 2 + t * 0.4,
      t,
      R((Math.atan2(knee[1] - hip[1], knee[0] - hip[0]) * 180) / Math.PI),
    ),
    0.55,
  ),
  sub(ca('base', knee[0], knee[1], ankle[0], ankle[1], t * 0.55, t * 0.4), 0.5),
];

/** A frog head: wide skull, two eye mounds, a cream lip line, a wide mouth and a nostril. */
const head = (x: number, y: number, rx: number, ry: number, eyeR: number) => [
  el('base', x, y, rx, ry, -6),
  ci('base', x - rx * 0.34, y - ry * 0.8, eyeR * 0.92),
  ci('base', x + rx * 0.24, y - ry * 0.88, eyeR),
  mk(el('second', x + rx * 0.08, y + ry * 0.72, rx * 0.8, ry * 0.36, -8)),
  ln(
    `M${R(x + rx * 0.96)} ${R(y + ry * 0.1)}Q${R(x + rx * 0.4)} ${R(y + ry * 0.5)} ${R(x - rx * 0.6)} ${R(y + ry * 0.3)}`,
  ),
];

/** A drop-shaped mark (water cue) on the back. */
const drop = (x: number, y: number, s: number) =>
  mk(
    pa('accent', `M${x} ${y - s}Q${x + s * 0.7} ${y} ${x} ${y + s * 0.6}Q${x - s * 0.7} ${y} ${x} ${y - s}Z`),
  );

const mizzlet = form({
  id: 'mizzlet',
  family,
  batch: 'P09',
  plan: 'hopper',
  surface: 'glossy',
  cls: 'xs',
  palette,
  pieces: [
    px('legsF', 'legBF', 1, wet, el('base', -8, -12, 34, 12, -4), ...web([18, -14], -24, 6, 3, 26, 5, 6)),
    px('armF', 'legFF', 2, wet, ca('base', 34, -66, 30, -12, 8, 6), el('base', 36, -7, 14, 7)),
    px(
      'tail',
      'tail1',
      2,
      wet,
      pa('base', 'M-50 -52Q-84 -40 -112 -10Q-80 -16 -44 -26Z'),
      mk(pa('second', 'M-80 -36Q-98 -24 -112 -10Q-92 -14 -74 -22Z')),
    ),
    px(
      'body',
      'body',
      3,
      { ...wet, belly: { fill: 'second', depth: 0.36 } },
      el('base', -10, -60, 62, 46, -22),
      drop(-24, -86, 11),
      lw('M-54 -64Q-20 -96 24 -98', 0.6),
    ),
    px('legs', 'legBN', 4, wet, ...hind([-30, -44], [14, -30], [-56, -42], 22)),
    px('foot', 'legBN', 5, { ...wet, role: 'hook' }, ...web([-58, -46], 196, 290, 4, 70)),
    px(
      'arm',
      'legFN',
      6,
      wet,
      ca('base', 48, -66, 58, -14, 10, 7),
      sub(ci('second', 72, -8, 6.5), 0.4),
      sub(ci('second', 62, -6, 6.5), 0.4),
      sub(el('base', 60, -10, 14, 8), 0.5),
    ),
    px('head', 'head', 7, wet, ...head(52, -96, 54, 34, 22)),
  ],
  eyes: {
    style: 'slit',
    at: [
      [34, -124],
      [66, -128],
    ],
    size: 26,
    iris: 'extra',
  },
  head: [52, -96],
  mouth: [100, -90],
  center: [-10, -60],
  dx: 8,
  motion: motion('breathe', 'pounce', 0.55, 0.035),
  anatomy: ['legs', 'jaws', 'tail'],
  hook: 'a squat froglet with one blue-webbed hind foot fanned out behind it',
});

const mizzlehop = form({
  id: 'mizzlehop',
  family,
  batch: 'P09',
  plan: 'hopper',
  surface: 'glossy',
  cls: 's',
  palette,
  pieces: [
    px('legsF', 'legBF', 1, wet, el('base', 4, -9, 34, 9, 0), sub(ci('second', 36, -8, 6.5), 0.4)),
    px(
      'armF',
      'legFF',
      2,
      wet,
      ca('base', 36, -104, 54, -16, 9, 7),
      el('base', 60, -8, 16, 8),
      sub(ci('second', 74, -8, 6.5), 0.4),
    ),
    px(
      'body',
      'body',
      3,
      { ...wet, belly: { fill: 'second', depth: 0.34 } },
      el('base', -14, -94, 54, 76, -28),
      drop(-40, -116, 16),
      drop(-22, -146, 12),
      lw('M-58 -76Q-44 -132 -8 -160', 0.6),
    ),
    px('legs', 'legBN', 4, wet, ...hind([-44, -60], [16, -44], [-36, -24], 26)),
    px('foot', 'legBN', 5, { ...wet, role: 'hook' }, ...web([-38, -22], 172, 250, 4, 74)),
    px(
      'arm',
      'legFN',
      6,
      wet,
      ca('base', 34, -116, 74, -104, 11, 9),
      sub(ca('base', 74, -104, 92, -134, 9, 7), 0.5),
      ...web([92, -136], -124, -40, 4, 50),
    ),
    px('head', 'head', 7, wet, ...head(26, -170, 52, 34, 22)),
  ],
  eyes: {
    style: 'slit',
    at: [
      [8, -198],
      [40, -202],
    ],
    size: 26,
    iris: 'extra',
  },
  head: [26, -170],
  mouth: [74, -166],
  center: [-14, -94],
  k: 0.96,
  dx: -6,
  motion: motion('breathe', 'pounce', 0.5, 0.035),
  anatomy: ['legs', 'jaws', 'hands'],
  hook: 'a tall tree frog with a blue-webbed hind foot fanned behind it and a webbed hand raised',
});

const mizzlesail = form({
  id: 'mizzlesail',
  family,
  batch: 'P09',
  plan: 'hopper',
  surface: 'glossy',
  cls: 'm',
  palette,
  pieces: [
    px(
      'legsF',
      'legBF',
      1,
      wet,
      ca('base', -50, -144, -84, -170, 11, 8),
      ...web([-86, -172], 196, 284, 4, 54, 6.5, 8.5),
    ),
    px(
      'armF',
      'legFF',
      1,
      wet,
      ca('base', 44, -150, 98, -196, 11, 9),
      ...web([100, -198], -120, -28, 4, 48, 6.5, 8.5),
    ),
    px(
      'body',
      'body',
      3,
      { ...wet, belly: { fill: 'second', depth: 0.34 } },
      el('base', -8, -130, 74, 42, -22),
      drop(-30, -150, 15),
      drop(-60, -130, 12),
      lw('M-70 -118Q-30 -160 24 -170', 0.6),
    ),
    px('legs', 'legBN', 4, wet, ...hind([-50, -114], [-36, -84], [-80, -78], 19)),
    px('foot', 'legBN', 5, { ...wet, role: 'hook' }, ...web([-82, -76], 96, 196, 5, 74, 6.5, 8.5)),
    px(
      'arm',
      'legFN',
      6,
      wet,
      pa('base', 'M28 -126L86 -100Q80 -76 64 -82Q54 -64 42 -78Q28 -70 20 -100Z'),
      mk(pa('accent', 'M86 -100Q80 -76 64 -82Q54 -64 42 -78Q28 -70 20 -100L30 -96Q42 -90 60 -96Z')),
      sub(ca('base', 42, -136, 82, -100, 9, 7), 0.5),
      ...web([84, -98], 6, 98, 4, 50, 6.5, 8.5),
    ),
    px('head', 'head', 7, wet, ...head(66, -170, 50, 32, 21)),
  ],
  eyes: {
    style: 'slit',
    at: [
      [50, -196],
      [80, -199],
    ],
    size: 25,
    iris: 'extra',
  },
  head: [66, -170],
  mouth: [112, -166],
  center: [-8, -130],
  k: 0.78,
  dx: 10,
  motion: motion('hover', 'swoop', 0.45, 0.04),
  anatomy: ['legs', 'jaws', 'hands'],
  hook: 'a gliding frog spread like a star on four huge blue webs, with skin flaps along its forearms',
});

export default {
  provenance: provenance('content/families/mizzlet/brief.ts', 'P09', 1),
  arts: [mizzlet, mizzlehop, mizzlesail],
} satisfies FormArtModule;
