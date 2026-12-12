import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  claws,
  earLeaf,
  el,
  form,
  limb,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

const family = 'mythroll';
/** Mauve stone shell, pale pink skin, teal glyph glow, deep plum carving. */
const palette = { base: '#C48BB0', second: '#F4E2E8', accent: '#5FE0D6', extra: '#7A4468' };
const stone = { surface: 'stone' } as const;
const r = Math.round;
type XY = [number, number];

/**
 * One shell band of a rolled ball: a wedge fanning from the curl point (px, py) between angles
 * a0 and a1 (degrees, 0 = right, -90 = up) out to radius R around (cx, cy), standing `rise`
 * past the rim as a ridge, with a carved step glyph near its outer edge.
 */
function band(
  cx: number,
  cy: number,
  R: number,
  p: XY,
  a0: number,
  a1: number,
  rise: number,
  glyph = true,
): Prim[] {
  const at = (a: number, d: number): XY => [
    r(cx + Math.cos((a * Math.PI) / 180) * d),
    r(cy + Math.sin((a * Math.PI) / 180) * d),
  ];
  const [x0, y0] = at(a0, R + rise);
  const [x1, y1] = at(a1, R + rise);
  const [mx, my] = at((a0 + a1) / 2, (R + rise) * 1.04);
  const out: Prim[] = [sub(pa('base', `M${p[0]} ${p[1]}L${x0} ${y0}Q${mx} ${my} ${x1} ${y1}Z`), 0.55)];
  if (glyph) {
    const [gx, gy] = at((a0 + a1) / 2, R * 0.74);
    out.push(
      sub(
        po(
          'extra',
          gx - 9,
          gy + 6,
          gx - 9,
          gy,
          gx - 4,
          gy,
          gx - 4,
          gy - 6,
          gx + 4,
          gy - 6,
          gx + 4,
          gy,
          gx + 9,
          gy,
          gx + 9,
          gy + 6,
        ),
        0.4,
      ),
    );
  }
  return out;
}

/** Masonry courses on the rear shield: arcs at radius fractions, with staggered joints. */
function masonry(cx: number, cy: number, R: number, a0: number, a1: number): Prim[] {
  const at = (a: number, d: number) =>
    `${r(cx + Math.cos((a * Math.PI) / 180) * d)} ${r(cy + Math.sin((a * Math.PI) / 180) * d)}`;
  const out: Prim[] = [];
  for (const [f, off] of [
    [0.74, 0],
    [0.48, 0.5],
  ] as const) {
    out.push(lw(`M${at(a0, R * f)}Q${at((a0 + a1) / 2, R * f * 1.08)} ${at(a1, R * f)}`, 0.9));
    for (let i = 0; i < 3; i++) {
      const a = a0 + ((a1 - a0) * (i + 0.5 + off * 0.5)) / 3.4;
      out.push(lw(`M${at(a, R * f)}L${at(a, R * (f + 0.24))}`, 0.8));
    }
  }
  return out;
}

/** A rolled ball shell: the masonry rear shield, three carved bands and the front shield. */
const ball = (cx: number, cy: number, R: number, p: XY): Prim[] => [
  ci('base', cx, cy, R),
  ...masonry(cx, cy, R, -215, -125),
  ...band(cx, cy, R, p, -120, -95, 8),
  ...band(cx, cy, R, p, -95, -70, 8),
  ...band(cx, cy, R, p, -70, -45, 8),
  ...band(cx, cy, R, p, -45, -6, 0, false),
];

/** The third-eye glyph: a teal almond with a plum pupil and three short rays. */
const glyphEye = (x: number, y: number, s: number, rot = 0): Prim[] => [
  sub(po('accent', x - s, y, r(x - s * 0.2), r(y - s * 0.6), x + s, y, r(x + s * 0.2), r(y + s * 0.6)), 0.45),
  sub(ci('extra', x, y, Math.max(5.5, s * 0.3)), 0.4),
  ...[-50, -90, -130].map((a) => {
    const t = ((a + rot) * Math.PI) / 180;
    return lw(
      `M${r(x + Math.cos(t) * s * 0.8)} ${r(y + Math.sin(t) * s * 0.8)}L${r(x + Math.cos(t) * s * 1.25)} ${r(y + Math.sin(t) * s * 1.25)}`,
      0.8,
    );
  }),
];

/** The head: a shield cap over a tapering pale snout, a small ear, and the third-eye glyph. */
function head(x: number, y: number, s: number, rot: number): Prim[] {
  const t = (rot * Math.PI) / 180;
  const f = (u: number, v: number): XY => [
    r(x + Math.cos(t) * u - Math.sin(t) * v),
    r(y + Math.sin(t) * u + Math.cos(t) * v),
  ];
  const [sx, sy] = f(s * 1.5, s * 0.25);
  const [nx, ny] = f(s * 1.62, s * 0.22);
  const [gx, gy] = f(s * 0.05, -s * 0.38);
  return [
    ca('second', x, y, sx, sy, s * 0.7, s * 0.34),
    sub(el('extra', nx, ny, 6, 6), 0.4),
    sub(el('base', ...f(-s * 0.05, -s * 0.12), s * 0.95, s * 0.62, rot), 0.55),
    lw(
      `M${f(-s * 0.7, -s * 0.15).join(' ')}Q${f(0, -s * 0.5).join(' ')} ${f(s * 0.7, -s * 0.05).join(' ')}`,
      0.6,
    ),
    ...glyphEye(gx, gy, s * 0.46, rot),
  ];
}

/** A small clawed foot peeking from under the shell. */
const foot = (x: number, y: number, w: number): Prim[] => [
  sub(el('second', x, y, w, 9), 0.5),
  ...claws(
    'extra',
    [
      [x + w - 4, y - 2],
      [x + w - 10, y + 2],
    ],
    10,
    10,
    0.3,
  ),
];

const mythroll = form({
  id: 'mythroll',
  family,
  plan: 'round',
  cls: 'xs',
  palette,
  batch: 'P09',
  pieces: [
    pc('feetF', 'legBN', 1, ...foot(-14, -10, 18), ...foot(56, -10, 16)),
    pc('earF', 'earF', 2, ...earLeaf('second', 'extra', [54, -96], [38, -128], 18, -2)),
    pc(
      'tail',
      'legBN',
      2,
      ca('base', -56, -40, -88, -12, 15, 9),
      lw('M-74 -46L-66 -22', 0.7),
      lw('M-80 -30L-74 -14', 0.7),
    ),
    px(
      'shell',
      'body',
      3,
      { ...stone, role: 'hook', belly: { fill: 'second', depth: 0.16 } },
      ...ball(0, -104, 88, [18, -70]),
    ),
    pc('feet', 'legFN', 4, ...foot(-34, -9, 20), ...foot(30, -9, 20)),
    px('head', 'head', 5, stone, ...head(76, -56, 36, 22)),
    pc('ear', 'earN', 6, ...earLeaf('second', 'extra', [66, -92], [62, -130], 20, 2)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [94, -58],
      [110, -52],
    ],
    size: 18,
    lid: 0.2,
  },
  head: [80, -64],
  mouth: [124, -44],
  center: [0, -104],
  k: 1.02,
  dx: -10,
  motion: motion('bob', 'pounce', 0.45, 0.035),
  anatomy: ['legs', 'shell', 'claws', 'tail'],
  hook: 'a ball-shaped mauve stone shell of three bands carved with step glyphs, snout and clawed feet peeking out',
});

/**
 * The stepped dome: shell tiers stacked like a step-pyramid, each [x0, x1, y0, y1] a stone plate
 * with a carved step glyph; returns the plates back to front (bottom tier first).
 */
function tiers(ts: number[][]): Prim[] {
  return ts.flatMap(([x0 = 0, x1 = 0, y0 = 0, y1 = 0], i) => {
    const k = (y0 - y1) * 0.5;
    const plate = pa(
      'base',
      `M${x0} ${y0}C${x0} ${y1 + k} ${x0 + 14} ${y1} ${r((x0 + x1) / 2)} ${y1 - 6}C${x1 - 14} ${y1} ${x1} ${y1 + k} ${x1} ${y0}Q${r((x0 + x1) / 2)} ${y0 + 8} ${x0} ${y0}Z`,
    );
    const g = (x1 + x0) / 2 + (i % 2 ? 28 : -30);
    const y = (y0 + y1) / 2;
    return [
      i === 0 ? plate : sub(plate, 0.55),
      ...(i === 0
        ? [
            lw(
              `M${g - 12} ${y + 6}L${g - 12} ${y - 2}L${g - 4} ${y - 2}L${g - 4} ${y - 8}L${g + 4} ${y - 8}L${g + 4} ${y - 2}L${g + 12} ${y - 2}L${g + 12} ${y + 6}`,
              0.8,
            ),
          ]
        : []),
    ];
  });
}

const leg = (hip: XY, knee: XY, ankle: XY, dir: 1 | -1 = 1) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: 13,
    shin: 11,
    fill: 'base',
    foot: 'paw',
    footFill: 'second',
    claws: 'extra',
    toes: 3,
    dir,
  });

const mythseer = form({
  id: 'mythseer',
  family,
  plan: 'round',
  cls: 'm',
  palette,
  batch: 'P09',
  pieces: [
    pc(
      'legsF',
      'legBN',
      1,
      ...leg([-50, -64], [-56, -38], [-54, -14]),
      ...leg([40, -64], [48, -38], [46, -14]),
    ),
    pc('earF', 'earF', 2, ...earLeaf('second', 'extra', [62, -100], [50, -140], 20, -2)),
    pc(
      'tail',
      'legBN',
      2,
      ca('base', -76, -70, -96, -16, 16, 9),
      lw('M-92 -52L-80 -44', 0.7),
      lw('M-96 -34L-84 -28', 0.7),
    ),
    px(
      'shell',
      'body',
      3,
      { ...stone, role: 'hook', belly: { fill: 'extra', depth: 0.1 } },
      ...tiers([
        [-94, 72, -50, -110],
        [-74, 54, -100, -152],
        [-48, 30, -144, -188],
      ]),
      ...glyphEye(-12, -124, 30),
    ),
    pc(
      'legs',
      'legFN',
      2,
      ...leg([-34, -62], [-28, -36], [-36, -14]),
      ...leg([54, -62], [62, -36], [58, -14]),
    ),
    px('head', 'head', 5, stone, ...head(80, -74, 34, 30)),
    pc('ear', 'earN', 6, ...earLeaf('second', 'extra', [74, -104], [72, -146], 20, 2)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [94, -74],
      [108, -66],
    ],
    size: 18,
    lid: 0.25,
  },
  head: [82, -74],
  mouth: [116, -36],
  center: [-10, -120],
  dx: -6,
  motion: motion('bob', 'pounce', 0.4, 0.03),
  anatomy: ['legs', 'shell', 'claws', 'tail'],
  hook: 'a stepped dome of glyph-carved stone bands with a great carved eye that glows teal',
});

export default {
  provenance: provenance('content/families/mythroll/brief.ts', 'P09', 1),
  arts: growingStages([mythroll, mythseer], ['mythtumble', 18, 0.9401, -1, 0, 'm']),
} satisfies FormArtModule;
