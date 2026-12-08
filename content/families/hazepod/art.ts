import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  form,
  hollowEyes,
  lw,
  mk,
  motion,
  pa,
  provenance,
  px,
  sub,
  tube,
  tubeBelly,
  wispTrail,
} from '../../art/plans/kit';

const family = 'hazepod';
/** Lavender mantle, pale fog undersides and wisps, violet spots and eyes, a sea-mint fog glow. */
const palette = { base: '#A99CC8', second: '#ECE7F8', accent: '#54468F', extra: '#C7EEE8' };
const skin = { surface: 'glossy' } as const;
const mo = motion('hover', 'strike', 0.3, 0.05);
const r = Math.round;
type P = [number, number, number];

/**
 * A fog wisp from (x, y): it leaves along angle `a` (radians), swings by `turn` radians and back
 * (an S curl) and tapers from half-width `w` to a point `len` away; a pale sub-part.
 */
function wisp(
  x: number,
  y: number,
  a: number,
  len: number,
  turn: number,
  w = 7,
  fill: 'second' | 'extra' = 'second',
) {
  const at = (d: number, ang: number, ox: number, oy: number): [number, number] => [
    ox + Math.cos(ang) * d,
    oy + Math.sin(ang) * d,
  ];
  const n = a + Math.PI / 2;
  const c1 = at(len * 0.45, a, x, y);
  const c2 = at(len * 0.4, a + turn, c1[0], c1[1]);
  const tip = at(len * 0.35, a + turn * 0.2, c2[0], c2[1]);
  const off = (p: [number, number], k: number) => `${r(p[0] + Math.cos(n) * k)} ${r(p[1] + Math.sin(n) * k)}`;
  return sub(
    pa(
      fill,
      `M${off([x, y], w)}C${off(c1, w * 0.9)} ${off(c2, w * 0.55)} ${off(tip, 0)}C${off(c2, -w * 0.45)} ${off(c1, -w * 0.9)} ${off([x, y], -w)}Z`,
    ),
    0.45,
  );
}

/**
 * An octopus arm: a tapering tube, a pale underside band with sucker seams (near arms) and a tip
 * that thins out into a pale S-curled fog wisp.
 */
function arm(
  pts: P[],
  o: { belly?: boolean; len?: number; flip?: boolean; share?: number; turn?: number } = {},
): Prim[] {
  const out: Prim[] = [pa('base', tube(pts))];
  if (o.belly) {
    const b = tubeBelly(o.flip ? [...pts].reverse() : pts, o.share ?? 0.3, 1);
    const band = b.band.map(([x, y, w]): P => [x, y, Math.max(6.4, w)]);
    out.push(mk(pa('second', tube(band))), ...b.scutes.slice(1).map((d) => lw(d, 0.55)));
  }
  const [x, y] = pts[pts.length - 1] as P;
  const [qx, qy] = pts[pts.length - 2] as P;
  const a = Math.atan2(y - qy, x - qx);
  const len = o.len ?? 44;
  const w = (pts[pts.length - 1] as P)[2] + 0.5;
  out.push(wisp(x, y, a, len, o.turn ?? -1, w, 'extra'));
  return out;
}

/** The head: eye bulges over the eyes and a siphon tube on the side. */
const head = (x: number, y: number, rx: number, ry: number, e: [number, number], er: number, sy: number) => [
  el('base', x, y, rx, ry),
  sub(ci('base', e[0], e[1] - 3, er), 0.5),
  sub(ca('base', x - rx * 0.55, y + sy, x - rx * 0.9, y + sy + 18, 10, 8), 0.5),
];

/** The family mark: a row of three big violet spots down the mantle (the same on every form). */
const spotRow = (...pts: [number, number, number][]) => pts.map(([x, y, rr]) => mk(ci('accent', x, y, rr)));

/** A short web between the arm roots that frays into wisp lobes (the ghost cue); arms stay apart. */
const web = (a: [number, number], b: [number, number], len: number, angle: number) =>
  px('veil', 'body', 2.5, { surface: 'matte' }, wispTrail('base', a, b, len, { angle, lobes: 3, curl: 0.6 }));

/** Stage 1: hovering upright, the egg mantle tipped back, four short arms fanned wide apart. */
const hazepod = form({
  id: 'hazepod',
  family,
  plan: 'tentacled',
  cls: 'xs',
  palette,
  pieces: [
    px(
      'armsF',
      'armF',
      1,
      {},
      ...arm(
        [
          [-4, -96, 12],
          [-40, -88, 10],
          [-64, -68, 8],
          [-72, -46, 6],
        ],
        { len: 28, turn: 1.4 },
      ),
      ...arm(
        [
          [40, -96, 12],
          [72, -88, 10],
          [94, -70, 8],
          [102, -48, 6],
        ],
        { len: 28, turn: -1.4 },
      ),
    ),
    web([-6, -100], [40, -96], 34, 92),
    px(
      'mantle',
      'body',
      2,
      skin,
      el('base', 0, -164, 40, 58, -18),
      ...spotRow([-16, -198, 11], [-2, -170, 12], [12, -142, 10]),
      lw('M-28 -132Q2 -118 34 -136', 0.6),
    ),
    px('head', 'head', 3, skin, ...head(16, -108, 40, 30, [38, -118], 15, 4)),
    px(
      'armsN',
      'armN',
      4,
      { role: 'hook' },
      ...arm(
        [
          [0, -90, 14],
          [-16, -66, 12],
          [-28, -46, 9],
          [-30, -28, 6.5],
        ],
        { belly: true, flip: true, len: 26, turn: 1.6 },
      ),
      ...arm(
        [
          [32, -88, 14],
          [44, -64, 12],
          [58, -46, 9],
          [66, -28, 6.5],
        ],
        { belly: true, flip: true, len: 26, turn: -1.6 },
      ),
    ),
  ],
  eyes: hollowEyes(
    {
      style: 'bar',
      at: [
        [36, -120],
        [58, -116],
      ],
      size: 32,
      iris: 'second',
    },
    'second',
  ),
  head: [20, -112],
  mouth: [40, -88],
  center: [12, -130],
  k: 1,
  dx: -12,
  dy: 0,
  motion: mo,
  anatomy: ['tentacles', 'noLegs', 'floating'],
  hook: 'a lavender octopus with a row of three violet spots on its mantle and arms that fray into curling fog wisps',
});

/** Stage 2: jets mantle-first on a long diagonal, arms streaming apart, one long arm reaching up. */
const hazereach = form({
  id: 'hazereach',
  family,
  plan: 'tentacled',
  cls: 'm',
  palette,
  pieces: [
    px(
      'armsF',
      'armF',
      1,
      {},
      ...arm(
        [
          [18, -102, 13],
          [54, -92, 11],
          [88, -90, 9],
          [116, -100, 6.5],
        ],
        { len: 34, turn: -1.2 },
      ),
      ...arm(
        [
          [0, -94, 13],
          [-26, -70, 11],
          [-44, -48, 9],
          [-46, -26, 6.5],
        ],
        { len: 30, turn: 1.3 },
      ),
    ),
    web([-4, -104], [30, -92], 40, 120),
    px(
      'mantle',
      'body',
      2,
      skin,
      el('base', -40, -164, 88, 40, 34),
      ...spotRow([-90, -196, 12], [-54, -172, 13], [-18, -148, 11]),
      lw('M-6 -116Q-16 -142 2 -160', 0.6),
    ),
    px('head', 'head', 3, skin, ...head(30, -112, 38, 30, [54, -124], 14, 4)),
    px(
      'armsN',
      'armN',
      4,
      { role: 'hook' },
      ...arm(
        [
          [12, -92, 15],
          [18, -64, 13],
          [30, -42, 10],
          [52, -28, 7],
        ],
        { belly: true, flip: true, len: 34, turn: -1.2 },
      ),
    ),
    px(
      'reach',
      'armN',
      6,
      { role: 'feature' },
      ...arm(
        [
          [44, -98, 15],
          [84, -104, 13],
          [112, -128, 11],
          [120, -164, 8],
          [106, -192, 6],
        ],
        { belly: true, flip: true, len: 40, turn: -1.4 },
      ),
    ),
  ],
  eyes: hollowEyes(
    {
      style: 'bar',
      at: [
        [54, -126],
        [74, -122],
      ],
      size: 26,
      iris: 'second',
    },
    'second',
  ),
  head: [34, -114],
  mouth: [58, -94],
  center: [-10, -130],
  k: 0.82,
  dx: 4,
  dy: 0,
  motion: mo,
  anatomy: ['tentacles', 'noLegs', 'floating'],
  hook: 'it jets mantle-first up through the fog, its arms streaming apart, one long near arm reaching ahead and curling into a fog-wisp hand',
});

const hazemantle = form({
  id: 'hazemantle',
  family,
  plan: 'tentacled',
  cls: 'l',
  palette,
  pieces: [
    px(
      'armsF',
      'armF',
      1,
      {},
      ...arm(
        [
          [24, -112, 13],
          [26, -84, 11],
          [22, -58, 9],
          [28, -34, 6],
        ],
        { len: 32, turn: 1.2 },
      ),
    ),
    px(
      'cape',
      'tail1',
      2,
      { role: 'feature', surface: 'matte' },
      pa(
        'second',
        'M16 -110C-20 -150 -84 -178 -128 -152C-138 -132 -114 -122 -120 -104C-124 -86 -100 -84 -104 -66C-106 -48 -82 -50 -80 -34C-70 -30 -60 -40 -54 -46C-30 -70 -6 -92 16 -110Z',
      ),
      wisp(-124, -152, 2.85, 36, -0.9, 7),
      wisp(-112, -96, 2.9, 30, 0.8, 7),
      wisp(-96, -58, 2.6, 30, -0.8, 7),
      lw('M4 -112Q-60 -152 -118 -148', 0.6),
      lw('M-2 -104Q-60 -112 -112 -100', 0.6),
      lw('M-8 -96Q-56 -86 -96 -66', 0.6),
    ),
    px('head', 'head', 3, skin, ...head(48, -126, 42, 32, [72, -136], 15, 6)),
    px(
      'mantle',
      'body',
      4,
      skin,
      pa(
        'base',
        'M-86 -144C-118 -176 -116 -232 -66 -240C-10 -248 44 -206 72 -178C88 -166 104 -160 102 -148C98 -140 72 -150 52 -152C30 -150 6 -126 -22 -122C-50 -118 -70 -128 -86 -144Z',
      ),
      ...spotRow([-72, -202, 14], [-30, -200, 15], [10, -182, 13]),
      lw('M-92 -160Q-60 -134 -14 -128', 0.6),
      lw('M30 -164Q66 -166 96 -152', 0.6),
    ),
    px(
      'armsN',
      'armN',
      5,
      { role: 'hook' },
      ...arm(
        [
          [8, -112, 17],
          [-12, -84, 15],
          [-30, -60, 12],
          [-50, -42, 9],
          [-72, -36, 6],
        ],
        { belly: true, len: 42, turn: 1 },
      ),
      ...arm(
        [
          [40, -108, 17],
          [58, -82, 15],
          [80, -64, 12],
          [104, -58, 8.5],
          [122, -68, 6],
        ],
        { belly: true, flip: true, len: 40, turn: -1.1 },
      ),
    ),
  ],
  eyes: hollowEyes(
    {
      style: 'bar',
      at: [
        [72, -136],
        [92, -132],
      ],
      size: 24,
      iris: 'second',
      lid: 0.25,
    },
    'second',
  ),
  head: [52, -138],
  mouth: [70, -118],
  center: [-14, -160],
  k: 0.78,
  dx: 4,
  dy: -2,
  motion: mo,
  anatomy: ['tentacles', 'noLegs', 'floating'],
  hook: 'the web between its back arms trails behind as a frayed shroud-like cape under a hooded mantle brow',
});

export default {
  provenance: provenance('content/families/hazepod/brief.ts', 'P06', 2),
  arts: [hazepod, hazereach, hazemantle],
} satisfies FormArtModule;
