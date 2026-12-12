import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ca, ci, form, lf, ln, lw, motion, pa, pc, po, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'narwee';
/** The calf: slate grey, paler belly, dark mottles, a pale ice tusk bud. */
const calf = { base: '#77828E', second: '#CDD4DA', accent: '#8FE3F2', extra: '#3B4652' };
/** The adult: mottled grey-white, cream-white belly, dark mottles, a pale cyan ice spire. */
const adult = { base: '#B9C1C9', second: '#F1F2EE', accent: '#8FE3F2', extra: '#3B4652' };
const ice = { surface: 'glossy' } as const;

/** A two-lobed fluke from its stock (x, y), turned by `ang` degrees, `s` long. */
function fluke(x: number, y: number, s: number, ang: number) {
  const a = (ang * Math.PI) / 180;
  const T = (u: number, v: number) => [
    Math.round(x + u * Math.cos(a) - v * Math.sin(a)),
    Math.round(y + u * Math.sin(a) + v * Math.cos(a)),
  ];
  const p = [
    T(0, -6),
    T(-s * 0.55, -s * 0.9),
    T(-s, -s * 0.62),
    T(-s * 0.62, 0),
    T(-s, s * 0.62),
    T(-s * 0.55, s * 0.9),
    T(0, 6),
  ];
  const [m0, m1] = [T(-4, 0), T(-s * 0.5, 0)];
  return [
    pa(
      'base',
      `M${p[0]}C${p[1]} ${p[2]} ${p[2]}Q${p[3]} ${p[4]}C${p[4]} ${p[5]} ${p[6]}Z`.replace(/,/g, ' '),
    ),
    lw(`M${m0}L${m1}`.replace(/,/g, ' '), 0.6),
  ];
}

/** A spiral tusk from (x1, y1) to (x2, y2): a tapered capsule with `n` slanted spiral grooves. */
function tusk(x1: number, y1: number, x2: number, y2: number, r1: number, r2: number, n: number) {
  const out = [ca('accent', x1, y1, x2, y2, r1, r2)];
  const len = Math.hypot(x2 - x1, y2 - y1);
  const ux = (x2 - x1) / len;
  const uy = (y2 - y1) / len;
  for (let i = 1; i <= n; i++) {
    const t = i / (n + 1);
    const cx = x1 + (x2 - x1) * t;
    const cy = y1 + (y2 - y1) * t;
    const w = (r1 + (r2 - r1) * t) * 0.9;
    const ax = Math.round(cx - uy * w - ux * 4);
    const ay = Math.round(cy + ux * w - uy * 4);
    const bx = Math.round(cx + uy * w + ux * 4);
    const by = Math.round(cy - ux * w + uy * 4);
    out.push(lw(`M${ax} ${ay}L${bx} ${by}`, 0.6));
  }
  return out;
}

const narwee = form({
  id: 'narwee',
  family,
  plan: 'swimmer',
  cls: 's',
  palette: calf,
  surface: 'glossy',
  pieces: [
    pc('flipperF', 'wingF', 1, lf('extra', 50, -66, 34, -30, 18, -4)),
    pc('fluke', 'tail2', 1, ...fluke(-84, -136, 54, -52)),
    px(
      'body',
      'body',
      2,
      {
        surface: 'glossy',
        belly: { fill: 'second', depth: 0.3 },
        marking: {
          kind: 'dapples',
          fill: 'extra',
          n: 8,
          size: 0.075,
          seed: 3,
          area: [0.1, 0.05, 0.85, 0.45],
        },
      },
      pa(
        'base',
        tube([
          [-84, -136, 8],
          [-62, -116, 16],
          [-30, -94, 26],
          [14, -82, 32],
          [56, -76, 30],
          [86, -72, 24],
        ]),
      ),
      ci('base', 88, -72, 25),
      ln('M96 -54Q106 -50 114 -56'),
      lw('M-30 -116Q0 -118 26 -110', 0.6),
    ),
    px('tusk', 'head', 3, { ...ice, role: 'hook' }, ...tusk(106, -70, 136, -70, 9, 6.5, 1)),
    px(
      'flipper',
      'wingN',
      4,
      { surface: 'glossy' },
      lf('base', 56, -56, 24, -4, 24, -6),
      sub(lf('extra', 40, -30, 24, -4, 13, -2), 0.4),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [76, -82],
      [94, -82],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [86, -76],
  mouth: [110, -58],
  center: [0, -80],
  motion: motion('swim', 'lunge', 0.5, 0.04),
  anatomy: ['fins', 'tail', 'noLegs', 'horns'],
  hook: 'a short spiral ice tusk bud on a lean slate-grey whale calf',
  batch: 'T23c',
  k: 0.82,
  dx: -4,
  dy: 0,
});

const spirewhal = form({
  id: 'spirewhal',
  family,
  plan: 'swimmer',
  cls: 'xl',
  palette: adult,
  surface: 'glossy',
  pieces: [
    pc('fluke', 'tail2', 1, ...fluke(-72, -40, 64, 32)),
    px(
      'body',
      'body',
      2,
      {
        surface: 'glossy',
        belly: { fill: 'second', depth: 0.24 },
        marking: { kind: 'dapples', fill: 'extra', n: 14, size: 0.045, seed: 7, area: [0.0, 0.0, 0.75, 0.6] },
      },
      pa(
        'base',
        tube([
          [-72, -40, 11],
          [-42, -30, 24],
          [-6, -44, 38],
          [24, -80, 42],
          [46, -118, 38],
          [62, -150, 31],
        ]),
      ),
      ci('base', 64, -154, 31),
      ln('M80 -136Q86 -128 84 -118'),
      lw('M6 -54Q24 -78 32 -104', 0.6),
    ),
    pc(
      'floe',
      'tail1',
      3,
      po(
        'second',
        -116,
        0,
        -110,
        -24,
        -84,
        -46,
        -60,
        -30,
        -36,
        -52,
        -10,
        -22,
        20,
        -34,
        40,
        -14,
        70,
        -40,
        100,
        -20,
        108,
        0,
      ),
      sub(po('accent', -84, -46, -60, -30, -70, -14, -100, -16), 0.4),
      sub(po('accent', 70, -40, 100, -20, 80, -8, 52, -14), 0.4),
      sub(po('accent', -36, -52, -10, -22, -30, -12, -50, -26), 0.4),
    ),
    px(
      'spire',
      'crest',
      3,
      { ...ice, role: 'hook' },
      ...tusk(72, -172, 86, -200, 10, 9, 1),
      po('accent', 74, -192, 98, -198, 116, -244, 106, -272, 86, -250, 68, -204),
      sub(po('second', 98, -198, 116, -244, 106, -272, 100, -240), 0.4),
      sub(po('accent', 80, -220, 58, -236, 62, -254, 86, -236), 0.45),
      lw('M82 -224L104 -222', 0.7),
    ),
    px(
      'flipper',
      'wingN',
      4,
      { surface: 'glossy' },
      lf('base', 34, -90, 74, -62, 26, 6),
      sub(lf('extra', 54, -76, 74, -62, 14, 2), 0.4),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [52, -152],
      [70, -156],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [60, -150],
  mouth: [80, -130],
  center: [0, -80],
  motion: motion('swim', 'slam', 0.3, 0.03),
  anatomy: ['fins', 'tail', 'noLegs', 'horns'],
  hook: 'a long spiral tusk frozen into a tall faceted ice spire',
  batch: 'T23c',
  k: 0.84,
  dx: -2,
  dy: 0,
});

export default {
  provenance: provenance('content/families/narwee/brief.ts', 'T23c', 4),
  arts: growingStages([narwee, spirewhal], ['narcrest', 0, 1, 5, 3, 'm']),
} satisfies FormArtModule;
