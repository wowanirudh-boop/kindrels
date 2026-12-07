import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  claws,
  el,
  form,
  lf,
  limb,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'glacinip';
/** Deep indigo hide, pale frost belly and membrane edge, glacier-cyan ice facets, frost-white horn. */
const palette = { base: '#3D4FA0', second: '#C4E2F2', accent: '#74D3EC', extra: '#EEF6FB' };
const scales = { surface: 'glossy' } as const;
const ice = { surface: 'gel' } as const;
type XY = [number, number];
const r = Math.round;

/** A hexagonal ice facet with a pointed top (a cut face of rime). */
function hex(x: number, y: number, s: number) {
  const d: number[] = [];
  for (let i = 0; i < 6; i++)
    d.push(r(x + s * Math.sin((i * Math.PI) / 3)), r(y - s * Math.cos((i * Math.PI) / 3)));
  return sub(po('accent', ...d), 0.5);
}

/** A clawed drake leg: haunch, shin and a three-toed paw with frost-white claws. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.66,
    fill: 'base',
    foot: 'paw',
    toes: 3,
    claws: 'extra',
    footLen: t * 2.3,
  });

/** A swept horn: a curved leaf from the skull back to its tip. */
const horn = (x: number, y: number, tx: number, ty: number, w: number, bend = 6) =>
  lf('extra', x, y, tx, ty, w, bend);

/**
 * A monitor-lizard head facing right from the skull centre (x, y): a low flat skull, a long tapering
 * snout `snout` units long with a nostril near the tip, a pale jaw stripe along the lip line, a
 * heavy brow ridge over the eye and the cheek spike swept back.
 */
const head = (x: number, y: number, s: number, snout = 56) => {
  const tx = x + snout * s;
  return [
    el('base', x, y, 32 * s, 25 * s, -4),
    sub(ca('base', r(x + 8 * s), r(y + 4 * s), r(tx), r(y + 10 * s), r(21 * s), r(13 * s)), 0.5),
    sub(ca('second', r(x + 4 * s), r(y + 18 * s), r(tx - 6 * s), r(y + 18 * s), r(11 * s), r(8 * s)), 0.45),
    lw(
      `M${r(x - 4 * s)} ${r(y + 12 * s)}Q${r(x + snout * 0.5 * s)} ${r(y + 16 * s)} ${r(tx + 8 * s)} ${r(y + 12 * s)}`,
      0.8,
    ),
    lw(`M${r(tx - 6 * s)} ${r(y + 1 * s)}L${r(tx + 2 * s)} ${r(y + 2 * s)}`, 0.8),
    sub(ca('base', r(x - 14 * s), r(y - 18 * s), r(x + 20 * s), r(y - 12 * s), r(11 * s), r(9 * s)), 0.45),
    sub(lf('base', x - 18 * s, y + 8 * s, x - 46 * s, y + 18 * s, 17 * s, -2), 0.5),
  ];
};

/**
 * A membrane wing: the arm rises from the shoulder (sx, sy) to the wrist (wx, wy); finger spars run
 * to three tips (t, flat x/y), and the trailing edge between them scallops in. The frost band is the
 * full membrane in the frost slot under a base membrane pulled 18% towards the wrist.
 */
function wing(sx: number, sy: number, wx: number, wy: number, t: number[], full = true) {
  const mem = (f: number) => {
    const P = (i: number): XY => [wx + ((t[i] ?? 0) - wx) * f, wy + ((t[i + 1] ?? 0) - wy) * f];
    const C = (a: XY, b: XY): string =>
      `${r(wx + ((a[0] + b[0]) / 2 - wx) * 0.72)} ${r(wy + ((a[1] + b[1]) / 2 - wy) * 0.72)}`;
    const [a, b, c] = [P(0), P(2), P(4)];
    const end: XY = [sx - 16, sy + 14];
    return `M${sx} ${sy}L${wx} ${wy}L${r(a[0])} ${r(a[1])}Q${C(a, b)} ${r(b[0])} ${r(b[1])}Q${C(b, c)} ${r(c[0])} ${r(c[1])}Q${r((c[0] + end[0]) / 2 + 4)} ${r((c[1] + end[1]) / 2 - 4)} ${end[0]} ${end[1]}Z`;
  };
  const out = [pa('second', mem(1)), sub(pa('base', mem(0.8)), 0.45), ca('base', sx, sy, wx, wy, 11, 8)];
  if (full)
    out.push(
      ...[0, 2, 4].map((i) =>
        lw(`M${wx} ${wy}L${r(wx + ((t[i] ?? 0) - wx) * 0.92)} ${r(wy + ((t[i + 1] ?? 0) - wy) * 0.92)}`, 0.8),
      ),
      sub(horn(wx, wy + 4, wx + 18, wy - 12, 16, 2), 0.4),
    );
  return out;
}

/** Glacinip: a pup sitting up on its haunches, forelegs straight, tail curled round its feet. */
const glacinip = form({
  id: 'glacinip',
  family,
  plan: 'drake',
  cls: 's',
  palette,
  surface: 'glossy',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([-58, -52], [-26, -34], [-44, -14], 18),
      ...leg([8, -96], [12, -56], [12, -14], 14),
    ),
    px(
      'tail',
      'tail1',
      2,
      scales,
      pa(
        'base',
        tube([
          [-50, -50, 20],
          [-86, -30, 14],
          [-74, -10, 10],
          [-36, -8, 8],
          [-4, -8, 6],
        ]),
      ),
      hex(-82, -30, 10),
    ),
    px(
      'spine',
      'body',
      3,
      { ...ice, role: 'hook' },
      hex(-56, -94, 13),
      hex(-46, -122, 15),
      hex(-28, -146, 13),
    ),
    px(
      'body',
      'body',
      4,
      { ...scales, belly: { fill: 'second', depth: 0.34 } },
      el('base', -12, -86, 58, 44, -62),
      lw('M-20 -136Q4 -120 6 -100', 0.6),
    ),
    px(
      'wing',
      'wingN',
      5,
      { ...scales, role: 'feature' },
      lf('base', -16, -116, -52, -138, 26, -6),
      sub(lf('second', -22, -120, -48, -136, 13, -4), 0.45),
    ),
    pc(
      'legs',
      'legFN',
      6,
      ...leg([-40, -54], [-6, -36], [-24, -14], 21),
      ...leg([28, -100], [34, -58], [34, -14], 16),
    ),
    px(
      'head',
      'head',
      7,
      scales,
      ca('base', 8, -110, 26, -146, 26, 22),
      ...head(38, -164, 1.05, 46),
      horn(24, -184, -8, -206, 16),
      sub(horn(38, -188, 18, -220, 15), 0.5),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [38, -170],
      [56, -172],
    ],
    size: 25,
    iris: 'accent',
  },
  head: [38, -164],
  mouth: [86, -150],
  center: [-12, -86],
  k: 0.96,
  dx: 6,
  motion: motion('breathe', 'pounce', 0.5, 0.04),
  anatomy: ['legs', 'tail', 'jaws', 'claws', 'horns'],
  hook: 'three hexagonal ice facets standing up along the spine of a wingless indigo pup',
});

/**
 * Glaciclaw: a monitor-lizard stalk, belly low and legs sprawled, the neck stretched level and the
 * head lowered forward; the new wings are half raised and the tail runs long behind.
 */
const glaciclaw = form({
  id: 'glaciclaw',
  family,
  plan: 'drake',
  cls: 'm',
  palette,
  surface: 'glossy',
  pieces: [
    px('wingF', 'wingF', 1, scales, ...wing(-4, -88, 6, -184, [-36, -208, -70, -192, -78, -140], false)),
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([-66, -56], [-90, -40], [-80, -14], 18),
      ...leg([28, -56], [48, -40], [42, -14], 17),
    ),
    px(
      'tail',
      'tail1',
      2,
      scales,
      pa(
        'base',
        tube([
          [-74, -66, 24],
          [-110, -58, 17],
          [-136, -74, 12],
          [-144, -104, 9],
          [-134, -128, 7],
        ]),
      ),
      hex(-108, -72, 14),
      hex(-134, -96, 12),
    ),
    px('spine', 'body', 3, { ...ice, role: 'hook' }, hex(-90, -88, 15), hex(8, -100, 16), hex(36, -104, 15)),
    px(
      'body',
      'body',
      4,
      { ...scales, belly: { fill: 'second', depth: 0.34 } },
      el('base', -24, -64, 70, 34, 2),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([-52, -50], [-80, -34], [-64, -14], 21),
      ...leg([38, -52], [64, -36], [56, -14], 19),
    ),
    px(
      'wing',
      'wingN',
      6,
      { ...scales, role: 'feature' },
      ...wing(-14, -86, -40, -182, [-100, -196, -120, -148, -96, -100]),
    ),
    px(
      'head',
      'head',
      7,
      scales,
      pa(
        'base',
        tube([
          [22, -70, 25],
          [48, -82, 21],
          [72, -86, 18],
        ]),
      ),
      ...head(90, -88, 0.92, 56),
      horn(76, -106, 38, -122, 16, 8),
      sub(horn(88, -110, 56, -134, 15, 8), 0.5),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [90, -95],
      [104, -97],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [90, -88],
  mouth: [138, -78],
  center: [-24, -64],
  k: 0.78,
  dx: 2,
  motion: motion('breathe', 'swoop', 0.4, 0.035),
  anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
  hook: 'hexagonal ice facets along the tail, back and neck of a low-stalking drake, now with half-raised frost-edged wings',
});

/**
 * Glaciwyrm: reared upright on its hind legs with the tail braced on the ground behind, forelegs
 * raised with claws out, the neck held high and both frost-edged wings spread wide.
 */
const glaciwyrm = form({
  id: 'glaciwyrm',
  family,
  plan: 'drake',
  cls: 'l',
  palette,
  surface: 'glossy',
  pieces: [
    px('wingF', 'wingF', 1, scales, ...wing(16, -186, 66, -278, [140, -288, 160, -226, 126, -174])),
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([-34, -84], [-6, -50], [-24, -14], 22),
      ...limb({
        hip: [14, -184],
        knee: [42, -164],
        ankle: [52, -196],
        thigh: 14,
        shin: 11,
        fill: 'base',
        foot: 'none',
        haunch: false,
      }),
      ...claws('extra', [[52, -198]], 16, -40, 0.3),
    ),
    px(
      'tail',
      'tail1',
      2,
      scales,
      pa(
        'base',
        tube([
          [-26, -90, 26],
          [-64, -48, 18],
          [-104, -20, 12],
          [-138, -12, 9],
          [-160, -20, 7],
        ]),
      ),
      hex(-96, -28, 12),
    ),
    px(
      'spine',
      'body',
      3,
      { ...ice, role: 'hook' },
      hex(-52, -124, 18),
      hex(-46, -162, 18),
      hex(-32, -198, 16),
      hex(-14, -228, 15),
      hex(4, -252, 13),
    ),
    px(
      'body',
      'body',
      4,
      { ...scales, belly: { fill: 'second', depth: 0.36 } },
      el('base', -2, -138, 74, 42, -74),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([-18, -86], [16, -54], [-2, -14], 26),
      ...limb({
        hip: [26, -176],
        knee: [58, -158],
        ankle: [70, -190],
        thigh: 14,
        shin: 12,
        fill: 'base',
        foot: 'none',
        haunch: false,
      }),
      ...claws(
        'extra',
        [
          [70, -192],
          [64, -196],
        ],
        18,
        -40,
        0.3,
      ),
    ),
    px(
      'wing',
      'wingN',
      6,
      { ...scales, role: 'feature' },
      ...wing(-14, -192, -58, -282, [-150, -288, -170, -212, -132, -150]),
    ),
    px(
      'head',
      'head',
      7,
      scales,
      pa(
        'base',
        tube([
          [2, -190, 26],
          [12, -226, 21],
          [26, -252, 18],
        ]),
      ),
      ...head(42, -262, 0.95, 68),
      horn(28, -280, -10, -300, 17, 10),
      sub(horn(40, -286, 8, -316, 16, 10), 0.5),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [44, -269],
      [59, -271],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [42, -262],
  mouth: [104, -250],
  center: [-2, -138],
  k: 0.72,
  dx: 6,
  motion: motion('breathe', 'swoop', 0.35, 0.03),
  anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
  hook: 'a crest of five hexagonal ice facets running up the back to the neck of a drake reared upright under spread frost-edged wings',
});

export default {
  provenance: provenance('content/families/glacinip/brief.ts', 'pilot-b', 1),
  arts: [glacinip, glaciclaw, glaciwyrm],
} satisfies FormArtModule;
