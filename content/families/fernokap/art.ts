import type { FormArtModule, MarkingSpec, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  el,
  form,
  lf,
  limb,
  lw,
  motion,
  muzzle,
  pa,
  pc,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'fernokap';
/** Forest-green hide, cream okapi stripes and face, fresh fern-green fronds, chestnut hooves. */
const palette = { base: '#2F6B4F', second: '#EDE3C8', accent: '#9BCB5A', extra: '#4A2E24' };
type XY = [number, number];
const r = (v: number) => Math.round(v);
const striped: MarkingSpec = {
  kind: 'stripes',
  fill: 'second',
  n: 5,
  size: 0.14,
  angle: 90,
  area: [0, 0.05, 1, 0.62],
};

/** A slim leg on a chestnut hoof, with a cream okapi sock above the hoof and a knee crease. */
const leg = (hip: XY, knee: XY, ankle: XY, thigh: number, shin: number): Prim[] => [
  ...limb({ hip, knee, ankle, thigh, shin, fill: 'base', foot: 'hoof', footFill: 'extra' }),
  sub(el('second', ankle[0], ankle[1] - 8, shin + 1, 9), 0.45),
  lw(
    `M${knee[0] - shin + 2} ${knee[1] - 2}Q${knee[0]} ${knee[1] + 4} ${knee[0] + shin - 2} ${knee[1] - 2}`,
    0.6,
  ),
];

/** A short chestnut brush mane along the nape, from a to b, its tips standing out from the neck. */
function mane(a: XY, b: XY, n: number): Prim {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ux = (b[0] - a[0]) / L;
  const uy = (b[1] - a[1]) / L;
  const P = (t: number, o: number) => `${r(a[0] + ux * L * t + uy * o)} ${r(a[1] + uy * L * t - ux * o)}`;
  let d = `M${P(0, -8)}L${P(1, -8)}`;
  for (let i = n; i > 0; i--) d += `L${P((i - 0.5) / n, 12)}L${P((i - 1) / n, 4)}`;
  return sub(pa('extra', `${d}Z`), 0.45);
}

/** A leaf-shaped ear with a midrib. */
const ear = (b: XY, t: XY, w: number, bend: number): Prim[] => [
  lf('base', b[0], b[1], t[0], t[1], w, bend),
  lw(
    `M${r(b[0] + (t[0] - b[0]) * 0.15)} ${r(b[1] + (t[1] - b[1]) * 0.15)}L${r(b[0] + (t[0] - b[0]) * 0.8)} ${r(b[1] + (t[1] - b[1]) * 0.8)}`,
    0.6,
  ),
];

/** An ossicone budding into a curled fern fiddlehead. */
const bud = (b: XY, t: XY, rad: number): Prim[] => [
  ca('base', b[0], b[1], t[0], t[1], 10, 9),
  sub(ci('accent', t[0] + 2, r(t[1] - rad * 0.6), rad), 0.5),
  lw(
    `M${t[0] + 2} ${r(t[1] - rad * 0.6)}Q${r(t[0] + 2 + rad * 0.6)} ${r(t[1] - rad * 1.2)} ${r(t[0] + 2 + rad * 0.7)} ${r(t[1] - rad * 0.3)}Q${r(t[0] + 2 - rad * 0.2)} ${r(t[1] + rad * 0.5)} ${r(t[0] + 2 - rad * 0.75)} ${r(t[1] - rad * 0.5)}`,
    0.7,
  ),
];

/** An unfurled fern frond: a serrated pinnate blade from `b` to `t` with n leaflet pairs, and a midrib. */
function frond(b: XY, t: XY, n: number, w: number): Prim[] {
  const L = Math.hypot(t[0] - b[0], t[1] - b[1]);
  const ux = (t[0] - b[0]) / L;
  const uy = (t[1] - b[1]) / L;
  const at = (f: number, o: number) => `${r(b[0] + ux * L * f - uy * o)} ${r(b[1] + uy * L * f + ux * o)}`;
  let d = `M${at(0, 5)}`;
  for (let i = 0; i < n; i++) {
    const f = 0.15 + (0.8 * i) / n;
    const ww = w * (1 - (0.6 * i) / n);
    d += `L${at(f + 0.1, ww)}L${at(f + 0.06, ww * 0.35)}`;
  }
  d += `L${at(1, 0)}`;
  for (let i = n - 1; i >= 0; i--) {
    const f = 0.15 + (0.8 * i) / n;
    const ww = w * (1 - (0.6 * i) / n);
    d += `L${at(f + 0.06, -ww * 0.35)}L${at(f + 0.1, -ww)}`;
  }
  d += `L${at(0, -5)}Z`;
  return [pa('accent', d), lw(`M${at(0.05, 0)}L${at(0.9, 0)}`, 0.6)];
}

const head = (x: number, y: number, s: number): Prim[] => [
  el('base', x, y, r(34 * s), r(22 * s), 26),
  ...muzzle('second', r(x + 24 * s), r(y + 18 * s), r(18 * s), r(15 * s), { rot: 40 }),
  sub(el('extra', r(x + 34 * s), r(y + 22 * s), r(10 * s), r(9 * s), 40), 0.4),
  sub(el('second', r(x - 8 * s), r(y + 8 * s), r(13 * s), r(11 * s), 20), 0.4),
];

const fernokap = form({
  id: 'fernokap',
  family,
  plan: 'longneck',
  cls: 'm',
  palette,
  pieces: [
    px(
      'legsF',
      'legFF',
      1,
      { marking: striped },
      ...leg([34, -120], [38, -70], [36, -18], 16, 11),
      ...leg([-58, -118], [-48, -72], [-62, -18], 22, 11),
    ),
    pc(
      'tail',
      'tail1',
      2,
      ca('base', -76, -140, -88, -96, 8, 7),
      sub(tuft('extra', [-88, -98], [-92, -76], 3, 16), 0.45),
    ),
    px(
      'body',
      'body',
      3,
      {
        surface: 'fur',
        marking: { kind: 'stripes', fill: 'second', n: 4, size: 0.1, angle: -10, area: [0, 0, 0.36, 1] },
      },
      el('base', -6, -134, 74, 40, -6),
      lw('M44 -160Q30 -132 42 -104', 0.6),
      lw('M-36 -108Q-16 -100 6 -104', 0.6),
    ),
    px(
      'legs',
      'legFN',
      4,
      { marking: striped },
      ...leg([50, -120], [54, -70], [52, -18], 17, 12),
      ...leg([-42, -118], [-30, -72], [-44, -18], 24, 12),
    ),
    px(
      'neck',
      'head',
      5,
      { surface: 'fur' },
      ca('base', 40, -146, 80, -206, 26, 16),
      ...head(98, -214, 1.15),
      mane([16, -158], [70, -224], 6),
    ),
    px('earF', 'earF', 4, {}, ...ear([96, -230], [114, -258], 22, -4)),
    px(
      'crown',
      'crest',
      6,
      { role: 'hook' },
      ...bud([100, -232], [108, -256], 13),
      ...bud([90, -232], [84, -262], 15),
      ...ear([84, -224], [50, -244], 28, 6),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [94, -222],
      [112, -220],
    ],
    size: 23,
    iris: 'extra',
  },
  head: [98, -214],
  mouth: [124, -192],
  center: [-6, -134],
  motion: motion('sway', 'strike', 0.3, 0.025),
  anatomy: ['legs', 'tail', 'jaws', 'horns'],
  hook: 'two ossicones budding into curled fern fiddleheads between big leaf-shaped ears',
  batch: 'pilot-b',
  k: 0.83,
});

const fernspire = form({
  id: 'fernspire',
  family,
  plan: 'longneck',
  cls: 'l',
  palette,
  pieces: [
    px(
      'legsF',
      'legFF',
      1,
      { marking: striped },
      ...leg([34, -160], [40, -96], [36, -20], 18, 13),
      ...leg([-62, -130], [-50, -80], [-66, -20], 24, 13),
    ),
    pc(
      'tail',
      'tail1',
      2,
      ca('base', -78, -140, -92, -92, 10, 9),
      sub(tuft('extra', [-92, -98], [-96, -72], 3, 18), 0.45),
    ),
    px(
      'body',
      'body',
      3,
      {
        surface: 'fur',
        marking: { kind: 'stripes', fill: 'second', n: 4, size: 0.13, angle: -20, area: [0, 0, 0.36, 1] },
      },
      el('base', -8, -150, 84, 52, -16),
      lw('M50 -190Q34 -156 48 -126', 0.6),
      lw('M-40 -112Q-18 -106 6 -114', 0.6),
    ),
    px(
      'legs',
      'legFN',
      4,
      { marking: striped },
      ...leg([52, -162], [58, -96], [54, -20], 19, 14),
      ...leg([-44, -126], [-30, -78], [-48, -20], 26, 14),
    ),
    px(
      'neck',
      'head',
      5,
      { surface: 'fur' },
      ca('base', 46, -176, 92, -300, 34, 20),
      ...head(112, -312, 1.3),
      mane([16, -186], [76, -326], 9),
    ),
    px('earF', 'earF', 4, {}, ...ear([110, -332], [134, -356], 26, -4)),
    px(
      'crown',
      'crest',
      6,
      { role: 'hook' },
      ...frond([102, -334], [6, -366], 5, 36),
      ...frond([110, -336], [196, -370], 5, 34),
      ...bud([106, -334], [106, -358], 15),
      ...ear([94, -326], [58, -342], 30, 6),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [106, -322],
      [126, -320],
    ],
    size: 32,
    iris: 'extra',
  },
  head: [112, -312],
  mouth: [144, -286],
  center: [-8, -160],
  motion: motion('sway', 'strike', 0.28, 0.02),
  anatomy: ['legs', 'tail', 'jaws', 'horns'],
  hook: 'a crown of unfurled fern fronds rising from the ossicones atop a very tall neck',
  batch: 'pilot-b',
  k: 0.6,
});

export default {
  provenance: provenance('content/families/fernokap/brief.ts', 'pilot-b', 1),
  arts: growingStages([fernokap, fernspire], ['fernstride', 16, 1, -12, 0, 'm']),
} satisfies FormArtModule;
