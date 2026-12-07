import type { FormArtModule } from '../../../src/contracts/art';
import {
  ci,
  earLeaf,
  el,
  form,
  limb,
  ln,
  lw,
  motion,
  pa,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'pangroll';
/** Gunmetal shell, pink-tan skin, bright steel bands (the metal cue), brass rivets and irises. */
const palette = { base: '#6F8A96', second: '#EBD3C2', accent: '#C3D2DA', extra: '#D6A04A' };
const shell = { surface: 'metal' } as const;
const skin = { surface: 'matte' } as const;
const r1 = (v: number) => Math.round(v * 10) / 10;

/** The dome's upper edge at x for an ellipse (cx, cy, rx, ry), raised by `rim`. */
const top = (cx: number, cy: number, rx: number, ry: number, x: number, rim: number) =>
  cy - ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2)) - rim;

/**
 * A slice of the dome between x0 and x1 (a shield or a band): its top follows the dome raised by
 * `rim`, its sides bow forward like rings round a barrel and meet the skirt at yb.
 */
function slice(
  d0: { cx: number; cy: number; rx: number; ry: number },
  x0: number,
  x1: number,
  yb: number,
  rim: number,
  fill: 'base' | 'accent',
  bow = 5,
) {
  const { cx, cy, rx, ry } = d0;
  const foot = (x: number) => r1(cx + (x - cx) * 0.9);
  const t0 = top(cx, cy, rx, ry, x0, rim);
  const t1 = top(cx, cy, rx, ry, x1, rim);
  let d = `M${foot(x0)} ${yb}Q${r1(x0 + bow)} ${r1((t0 + yb) / 2)} ${r1(x0)} ${r1(t0)}`;
  for (let i = 1; i <= 6; i++) {
    const x = x0 + ((x1 - x0) * i) / 6;
    d += `L${r1(x)} ${r1(top(cx, cy, rx, ry, x, rim))}`;
  }
  d += `Q${r1(x1 + bow)} ${r1((t1 + yb) / 2)} ${foot(x1)} ${yb}Q${r1((foot(x0) + foot(x1)) / 2)} ${yb + 5} ${foot(x0)} ${yb}Z`;
  return sub(pa(fill, d), 0.6);
}

/** A steel band set in the shell: the slice and a bevel line along its front third. */
function band(
  d0: { cx: number; cy: number; rx: number; ry: number },
  x0: number,
  x1: number,
  yb: number,
  rim: number,
) {
  const xm = x0 + (x1 - x0) * 0.62;
  return [
    slice(d0, x0, x1, yb, rim, 'accent'),
    lw(
      `M${r1(xm)} ${r1(top(d0.cx, d0.cy, d0.rx, d0.ry, xm, rim - 5))}Q${r1(xm + 5)} ${r1((top(d0.cx, d0.cy, d0.rx, d0.ry, xm, 0) + yb) / 2)} ${r1(d0.cx + (xm - d0.cx) * 0.9)} ${yb - 5}`,
      0.6,
    ),
  ];
}

/** Tile seams on a shield: two arcs following the dome. */
const tiles = (x: number, y0: number, y1: number, bow: number) =>
  lw(`M${x} ${y0}Q${x + bow} ${(y0 + y1) / 2} ${x} ${y1}`, 0.6);

/** A short leg with a clawed foot. */
const leg = (
  hip: [number, number],
  knee: [number, number],
  ankle: [number, number],
  t: number,
  fore: boolean,
) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.72,
    fill: 'second',
    foot: 'paw',
    footFill: 'second',
    footLen: t * 2.3,
    toes: 3,
    claws: fore ? 'accent' : undefined,
    haunch: false,
  });

/** Armadillo head: skull, a shield cap, a long tapering snout with a nose pad, and a mouth line. */
function head(x: number, y: number, s: number) {
  return [
    el('second', x, y, 32 * s, 27 * s, 14),
    pa(
      'second',
      `M${r1(x + 14 * s)} ${r1(y - 18 * s)}Q${r1(x + 44 * s)} ${r1(y - 6 * s)} ${r1(x + 66 * s)} ${r1(y + 18 * s)}L${r1(x + 60 * s)} ${r1(y + 30 * s)}Q${r1(x + 34 * s)} ${r1(y + 22 * s)} ${r1(x + 8 * s)} ${r1(y + 20 * s)}Z`,
    ),
    sub(el('base', r1(x - 2 * s), r1(y - 14 * s), r1(26 * s), r1(14 * s), 14), 0.5),
    sub(el('base', r1(x + 64 * s), r1(y + 24 * s), r1(8 * s), r1(8 * s)), 0.45),
    ln(
      `M${r1(x + 56 * s)} ${r1(y + 28 * s)}Q${r1(x + 36 * s)} ${r1(y + 24 * s)} ${r1(x + 20 * s)} ${r1(y + 18 * s)}`,
    ),
    lw(
      `M${r1(x + 30 * s)} ${r1(y - 8 * s)}Q${r1(x + 34 * s)} ${r1(y + 2 * s)} ${r1(x + 30 * s)} ${r1(y + 10 * s)}`,
      0.6,
    ),
  ];
}

// Pangroll: a high-domed armadillo, snout down, three raised bands mid-shell.
const D = { cx: -8, cy: -86, rx: 88, ry: 74 };
const pangroll = form({
  id: 'pangroll',
  family,
  plan: 'round',
  cls: 's',
  palette,
  surface: 'matte',
  pieces: [
    px(
      'legsF',
      'legBN',
      1,
      skin,
      ...leg([-58, -40], [-66, -24], [-64, -12], 13, false),
      ...leg([46, -40], [56, -24], [58, -12], 13, true),
    ),
    px(
      'tail',
      'tail1',
      1,
      shell,
      pa(
        'base',
        tube([
          [-84, -48, 15],
          [-100, -32, 11],
          [-108, -14, 7],
        ]),
      ),
      lw('M-98 -48L-88 -32', 0.6),
      lw('M-108 -32L-98 -22', 0.6),
    ),
    px(
      'ears',
      'earN',
      2,
      skin,
      ...earLeaf('second', 'base', [56, -92], [38, -130], 22, -3),
      ...earLeaf('second', 'base', [66, -92], [62, -140], 25, -3),
    ),
    px(
      'shell',
      'body',
      3,
      shell,
      el('base', D.cx, D.cy + 6, D.rx, D.ry - 12),
      sub(pa('base', 'M-98 -64Q-104 -30 -92 -24Q-8 -14 82 -24Q92 -34 86 -60Q-6 -42 -98 -64Z'), 0.5),
      slice(D, -94, -40, -40, 0, 'base', 6),
      lw('M-90 -42Q-82 -36 -72 -40Q-62 -32 -50 -36Q-40 -30 -28 -34', 0.6),
      lw('M30 -32Q40 -28 50 -34Q60 -28 70 -36', 0.6),
      tiles(-70, -126, -60, -8),
      tiles(-54, -138, -58, -6),
    ),
    px(
      'bands',
      'body',
      4,
      { ...shell, role: 'hook' },
      ...band(D, -40, -24, -38, 5),
      ...band(D, -18, -2, -38, 6),
      ...band(D, 4, 20, -38, 5),
    ),
    px(
      'shieldF',
      'body',
      4.5,
      shell,
      slice(D, 20, 79, -40, 0, 'base', 6),
      tiles(40, -142, -58, 6),
      tiles(58, -128, -60, 8),
    ),
    px(
      'legs',
      'legFN',
      5,
      skin,
      ...leg([-48, -40], [-56, -24], [-52, -12], 15, false),
      ...leg([56, -42], [68, -26], [70, -12], 15, true),
    ),
    px('head', 'head', 6, skin, ...head(76, -76, 1)),
  ],
  eyes: {
    style: 'round',
    at: [
      [76, -84],
      [94, -84],
    ],
    size: 21,
    iris: 'extra',
  },
  head: [80, -80],
  mouth: [136, -50],
  center: [-8, -84],
  motion: motion('bob', 'pounce', 0.5, 0.04),
  anatomy: ['legs', 'claws', 'tail'],
  hook: 'three bevelled steel bands set across the middle of the domed shell',
  batch: 'P11',
  k: 0.88,
  dx: -8,
});

// Pangyron: heavier, the bands fused into one riveted flywheel ring standing around its middle.
const G = { cx: -6, cy: -96, rx: 92, ry: 72 };
type P = [number, number, number];
/** Points on the flywheel ring (an upright ellipse seen nearly edge-on), from angle a0 to a1. */
const ring = (a0: number, a1: number, n: number): P[] => {
  const out: P[] = [];
  for (let i = 0; i <= n; i++) {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
    out.push([r1(4 + 34 * Math.cos(a)), r1(-122 + 112 * Math.sin(a)), 9]);
  }
  return out;
};
const rivets = (pts: [number, number][]) => pts.map(([x, y]) => sub(ci('extra', x, y, 6.5), 0.45));

const pangyron = form({
  id: 'pangyron',
  family,
  plan: 'round',
  cls: 'm',
  palette,
  surface: 'matte',
  pieces: [
    px('ringB', 'body', 0, { ...shell, role: 'hook' }, pa('accent', tube(ring(90, 270, 10)))),
    px(
      'legsF',
      'legBN',
      1,
      skin,
      ...leg([-60, -44], [-70, -26], [-68, -12], 15, false),
      ...leg([50, -44], [62, -26], [64, -12], 15, true),
    ),
    px(
      'tail',
      'tail1',
      1,
      shell,
      pa(
        'base',
        tube([
          [-86, -58, 17],
          [-108, -40, 12],
          [-122, -18, 7],
        ]),
      ),
      lw('M-104 -58L-94 -38', 0.6),
      lw('M-116 -42L-106 -26', 0.6),
    ),
    px(
      'ears',
      'earN',
      2,
      skin,
      ...earLeaf('second', 'base', [60, -104], [40, -144], 23, -3),
      ...earLeaf('second', 'base', [70, -104], [64, -154], 27, -3),
    ),
    px(
      'shell',
      'body',
      3,
      shell,
      el('base', G.cx, G.cy, G.rx, G.ry),
      sub(pa('base', 'M-98 -72Q-104 -34 -92 -28Q-8 -18 84 -28Q94 -38 88 -68Q-6 -50 -98 -72Z'), 0.5),
      lw('M-90 -46Q-82 -40 -72 -44Q-62 -36 -50 -40Q-40 -34 -28 -38', 0.6),
      lw('M34 -36Q44 -32 54 -38Q64 -32 74 -40', 0.6),
      tiles(-66, -144, -66, -10),
      tiles(-42, -160, -64, -8),
      tiles(-20, -166, -62, -6),
      tiles(56, -146, -66, 10),
      lw('M-18 -150Q4 -144 24 -150', 0.6),
    ),
    px(
      'legs',
      'legFN',
      5,
      skin,
      ...leg([-50, -44], [-60, -26], [-56, -12], 17, false),
      ...leg([60, -46], [74, -28], [76, -12], 17, true),
    ),
    px('head', 'head', 6, skin, ...head(80, -88, 1.08)),
    px(
      'ringF',
      'body',
      7,
      shell,
      pa('accent', tube(ring(-90, 90, 10))),
      lw('M4 -228Q42 -204 42 -122Q42 -40 4 -16', 0.6),
      ...rivets([
        [24, -218],
        [38, -174],
        [41, -122],
        [37, -70],
      ]),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [80, -97],
      [99, -97],
    ],
    size: 22,
    iris: 'extra',
  },
  head: [84, -92],
  mouth: [148, -58],
  center: [-6, -96],
  motion: motion('bob', 'slam', 0.45, 0.035),
  anatomy: ['legs', 'claws', 'tail'],
  hook: 'a riveted steel flywheel ring standing around its middle',
  batch: 'P11',
  k: 0.82,
  dx: -12,
});

export default {
  provenance: provenance('content/families/pangroll/brief.ts', 'P11', 1),
  arts: [pangroll, pangyron],
} satisfies FormArtModule;
