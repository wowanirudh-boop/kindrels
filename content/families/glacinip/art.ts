import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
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

/** A drake head: skull, long snout with a nostril and a jaw seam, cheek spike. */
const head = (x: number, y: number, s: number) => [
  el('base', x, y, 34 * s, 28 * s, -6),
  sub(el('base', x + 34 * s, y + 8 * s, 30 * s, 16 * s, 8), 0.5),
  sub(el('second', x + 28 * s, y + 20 * s, 26 * s, 9 * s, 10), 0.45),
  lw(
    `M${r(x + 8 * s)} ${r(y + 14 * s)}Q${r(x + 34 * s)} ${r(y + 22 * s)} ${r(x + 62 * s)} ${r(y + 12 * s)}`,
    0.8,
  ),
  lw(`M${r(x + 54 * s)} ${r(y)}L${r(x + 58 * s)} ${r(y + 2 * s)}`, 0.7),
  sub(lf('base', x - 18 * s, y + 8 * s, x - 44 * s, y + 18 * s, 14 * s, -2), 0.5),
];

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
  const out = [pa('second', mem(1)), sub(pa('base', mem(0.8)), 0.45), ca('base', sx, sy, wx, wy, 10, 7)];
  if (full)
    out.push(
      ...[0, 2, 4].map((i) =>
        lw(`M${wx} ${wy}L${r(wx + ((t[i] ?? 0) - wx) * 0.92)} ${r(wy + ((t[i + 1] ?? 0) - wy) * 0.92)}`, 0.8),
      ),
      sub(horn(wx, wy + 4, wx + 16, wy - 10, 13, 2), 0.4),
    );
  return out;
}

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
      ...leg([-62, -62], [-78, -38], [-70, -14], 16),
      ...leg([28, -62], [40, -38], [34, -14], 15),
    ),
    px(
      'tail',
      'tail1',
      2,
      scales,
      pa(
        'base',
        tube([
          [-56, -76, 22],
          [-92, -64, 15],
          [-116, -42, 10],
          [-124, -20, 6],
        ]),
      ),
      hex(-100, -62, 11),
    ),
    px(
      'spine',
      'body',
      3,
      { ...ice, role: 'hook' },
      hex(-46, -112, 15),
      hex(-16, -122, 17),
      hex(14, -118, 14),
    ),
    px(
      'body',
      'body',
      4,
      { ...scales, belly: { fill: 'second', depth: 0.34 } },
      el('base', -12, -76, 64, 40, -4),
      lw('M-40 -100Q-30 -80 -38 -54', 0.6),
      lw('M10 -104Q20 -84 14 -58', 0.6),
    ),
    px(
      'wing',
      'wingN',
      5,
      { ...scales, role: 'feature' },
      lf('base', 2, -96, -40, -120, 26, -6),
      sub(lf('second', -6, -102, -36, -118, 13, -4), 0.45),
    ),
    pc(
      'legs',
      'legFN',
      6,
      ...leg([-42, -60], [-58, -34], [-48, -14], 19),
      ...leg([42, -62], [56, -36], [52, -14], 17),
    ),
    px(
      'head',
      'head',
      7,
      scales,
      ca('base', 30, -86, 56, -112, 24, 20),
      ...head(70, -132, 1),
      horn(56, -152, 24, -176, 16),
      sub(horn(70, -156, 52, -186, 15), 0.5),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [76, -140],
      [94, -142],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [70, -132],
  mouth: [126, -116],
  center: [-12, -76],
  k: 0.86,
  motion: motion('breathe', 'pounce', 0.5, 0.04),
  anatomy: ['legs', 'tail', 'jaws', 'claws', 'horns'],
  hook: 'three hexagonal ice facets standing up along the spine of a wingless indigo pup',
});

const glaciclaw = form({
  id: 'glaciclaw',
  family,
  plan: 'drake',
  cls: 'm',
  palette,
  surface: 'glossy',
  pieces: [
    px('wingF', 'wingF', 1, scales, ...wing(-14, -118, -20, -200, [-80, -206, -104, -170, -96, -126], false)),
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([-66, -62], [-86, -36], [-76, -14], 17),
      ...leg([26, -64], [38, -38], [32, -14], 15),
    ),
    px(
      'tail',
      'tail1',
      2,
      scales,
      pa(
        'base',
        tube([
          [-60, -84, 24],
          [-100, -74, 17],
          [-118, -46, 11],
          [-114, -18, 7],
        ]),
      ),
    ),
    px(
      'spine',
      'body',
      3,
      { ...ice, role: 'hook' },
      hex(-88, -102, 15),
      hex(-114, -80, 12),
      hex(-60, -118, 14),
      hex(-32, -128, 17),
      hex(-2, -128, 16),
      hex(24, -136, 13),
    ),
    px(
      'body',
      'body',
      4,
      { ...scales, belly: { fill: 'second', depth: 0.34 } },
      el('base', -18, -84, 70, 40, -6),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([-46, -66], [-66, -38], [-54, -14], 20),
      ...leg([40, -70], [56, -40], [52, -14], 18),
    ),
    px(
      'wing',
      'wingN',
      6,
      { ...scales, role: 'feature' },
      ...wing(0, -112, -34, -196, [-104, -184, -116, -136, -84, -106]),
    ),
    px(
      'head',
      'head',
      7,
      scales,
      ca('base', 28, -96, 62, -148, 24, 18),
      ...head(80, -168, 0.95),
      horn(62, -186, 18, -212, 16, 8),
      sub(horn(74, -192, 38, -224, 15, 8), 0.5),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [84, -175],
      [100, -177],
    ],
    size: 23,
    iris: 'accent',
  },
  head: [80, -168],
  mouth: [134, -152],
  center: [-18, -84],
  k: 0.88,
  dx: 4,
  motion: motion('breathe', 'swoop', 0.4, 0.035),
  anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
  hook: 'a ridge of four hexagonal ice facets down the back, now with half-grown frost-edged wings',
});

const glaciwyrm = form({
  id: 'glaciwyrm',
  family,
  plan: 'drake',
  cls: 'l',
  palette,
  surface: 'glossy',
  pieces: [
    px('wingF', 'wingF', 1, scales, ...wing(-22, -126, 4, -250, [-60, -262, -78, -214, -66, -160], false)),
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([-70, -66], [-92, -38], [-80, -14], 19),
      ...leg([22, -70], [36, -40], [30, -14], 17),
    ),
    px(
      'tail',
      'tail1',
      2,
      scales,
      pa(
        'base',
        tube([
          [-64, -88, 26],
          [-104, -70, 18],
          [-118, -36, 12],
          [-104, -12, 8],
          [-84, -8, 6],
        ]),
      ),
    ),
    px(
      'spine',
      'body',
      3,
      { ...ice, role: 'hook' },
      hex(-96, -100, 16),
      hex(-122, -74, 13),
      hex(-66, -122, 15),
      hex(22, -142, 15),
      hex(38, -164, 13),
    ),
    px(
      'body',
      'body',
      4,
      { ...scales, belly: { fill: 'second', depth: 0.36 } },
      el('base', -22, -88, 74, 44, -8),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([-50, -70], [-72, -40], [-58, -14], 22),
      ...leg([38, -76], [58, -44], [54, -14], 20),
    ),
    px(
      'wing',
      'wingN',
      6,
      { ...scales, role: 'feature' },
      ...wing(-8, -118, -30, -240, [-128, -220, -140, -156, -100, -114]),
    ),
    px(
      'head',
      'head',
      7,
      scales,
      pa(
        'base',
        tube([
          [22, -100, 27],
          [50, -140, 21],
          [74, -176, 18],
        ]),
      ),
      ...head(94, -190, 0.95),
      horn(78, -206, 30, -222, 17, 10),
      sub(horn(88, -212, 50, -244, 16, 10), 0.5),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [98, -197],
      [113, -199],
    ],
    size: 23,
    iris: 'accent',
  },
  head: [94, -190],
  mouth: [148, -176],
  center: [-22, -88],
  k: 0.8,
  dx: 4,
  motion: motion('breathe', 'swoop', 0.35, 0.03),
  anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
  hook: 'a crest of five hexagonal ice facets running from tail root to neck, under spread frost-edged wings',
});

export default {
  provenance: provenance('content/families/glacinip/brief.ts', 'pilot-b', 1),
  arts: [glacinip, glaciclaw, glaciwyrm],
} satisfies FormArtModule;
