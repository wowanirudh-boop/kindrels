import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  form,
  lw,
  mk,
  motion,
  pa,
  provenance,
  px,
  sub,
  tube,
  tubeBelly,
} from '../../art/plans/kit';

const family = 'hazepod';
/** Lavender mantle, pale fog undersides and wisps, violet spots and eyes, a sea-mint fog glow. */
const palette = { base: '#A99CC8', second: '#ECE7F8', accent: '#54468F', extra: '#C7EEE8' };
const skin = { surface: 'glossy' } as const;
const spots = { ...skin, marking: { kind: 'spots', fill: 'accent', n: 6, size: 0.055, seed: 3 } } as const;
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
  out.push(wisp(x, y, a, len, o.turn ?? -1, w));
  return out;
}

/** The head: eye bulges over the eyes and a siphon tube on the side. */
const head = (x: number, y: number, rx: number, ry: number, e: [number, number], er: number, sy: number) => [
  el('base', x, y, rx, ry),
  sub(ci('base', e[0], e[1] - 3, er), 0.5),
  sub(ca('base', x - rx * 0.55, y + sy, x - rx * 0.9, y + sy + 18, 10, 8), 0.5),
];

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
          [-6, -98, 15],
          [-34, -76, 13],
          [-54, -50, 11],
          [-74, -36, 8],
          [-90, -40, 6],
        ],
        { len: 40 },
      ),
      ...arm(
        [
          [50, -96, 14],
          [72, -72, 12],
          [80, -46, 9],
          [74, -26, 6],
        ],
        { len: 30, turn: 1 },
      ),
    ),
    px(
      'mantle',
      'body',
      2,
      spots,
      pa('base', 'M44 -108C30 -150 -10 -224 -64 -214C-108 -204 -106 -150 -70 -120C-40 -96 10 -88 44 -108Z'),
      lw('M-76 -138Q-52 -112 -8 -104', 0.6),
    ),
    px(
      'armsN',
      'armN',
      4,
      { role: 'hook' },
      ...arm(
        [
          [0, -92, 16],
          [-8, -60, 14],
          [-2, -34, 11],
          [14, -18, 8],
          [32, -14, 6],
        ],
        { belly: true, flip: true, len: 38, turn: -0.9 },
      ),
      ...arm(
        [
          [28, -92, 17],
          [40, -62, 15],
          [58, -40, 12],
          [80, -32, 8.5],
          [96, -42, 6],
        ],
        { belly: true, flip: true, len: 46, turn: -1.1 },
      ),
    ),
    px('head', 'head', 5, skin, ...head(34, -112, 42, 34, [58, -126], 17, 6)),
  ],
  eyes: {
    style: 'bar',
    at: [
      [58, -128],
      [80, -124],
    ],
    size: 32,
    iris: 'accent',
  },
  head: [40, -118],
  mouth: [60, -96],
  center: [-10, -140],
  k: 0.93,
  dx: 2,
  dy: -4,
  motion: mo,
  anatomy: ['tentacles', 'noLegs', 'floating'],
  hook: 'a lavender octopus whose arm tips fray into pale curling fog wisps',
});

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
          [-10, -108, 15],
          [-44, -86, 13],
          [-70, -58, 11],
          [-94, -42, 8],
          [-110, -48, 6],
        ],
        { len: 40 },
      ),
      ...arm(
        [
          [44, -106, 13],
          [64, -80, 11],
          [68, -52, 9],
          [60, -28, 6],
        ],
        { len: 32, turn: 1 },
      ),
    ),
    px(
      'mantle',
      'body',
      2,
      spots,
      pa('base', 'M40 -120C30 -170 -22 -240 -80 -230C-126 -218 -122 -162 -86 -132C-52 -106 6 -100 40 -120Z'),
      lw('M-94 -150Q-66 -122 -16 -114', 0.6),
      lw('M-70 -214Q-50 -200 -36 -180', 0.6),
    ),
    px(
      'armsN',
      'armN',
      4,
      { role: 'hook' },
      ...arm(
        [
          [-4, -100, 16],
          [-16, -68, 14],
          [-14, -38, 11],
          [0, -16, 8],
          [20, -10, 6],
        ],
        { belly: true, flip: true, len: 42, turn: -0.8 },
      ),
      ...arm(
        [
          [18, -100, 16],
          [24, -68, 14],
          [36, -42, 11],
          [54, -28, 8],
          [70, -32, 6],
        ],
        { belly: true, flip: true, len: 40, turn: -1 },
      ),
    ),
    px('head', 'head', 5, skin, ...head(30, -120, 40, 32, [54, -134], 15, 6)),
    px(
      'reach',
      'armN',
      6,
      { role: 'feature' },
      ...arm(
        [
          [46, -96, 14],
          [84, -86, 12],
          [112, -102, 10],
          [120, -134, 8],
          [108, -160, 6],
        ],
        { belly: true, flip: true, len: 44, turn: -1.5 },
      ),
    ),
  ],
  eyes: {
    style: 'bar',
    at: [
      [54, -136],
      [74, -132],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [36, -124],
  mouth: [56, -104],
  center: [-14, -150],
  k: 0.85,
  dx: 10,
  dy: -6,
  motion: mo,
  anatomy: ['tentacles', 'noLegs', 'floating'],
  hook: 'one long near arm reaches forward and up, curling into a fog-wisp hand',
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
          [40, -112, 13],
          [62, -86, 11],
          [70, -56, 9],
          [62, -30, 6],
        ],
        { len: 34, turn: 1 },
      ),
    ),
    px(
      'cape',
      'tail1',
      2,
      { role: 'feature', surface: 'matte' },
      pa(
        'second',
        'M16 -110C-20 -150 -84 -178 -128 -152C-138 -132 -114 -122 -120 -104C-124 -86 -100 -84 -104 -66C-106 -48 -82 -50 -80 -34C-76 -20 -58 -24 -48 -18C-30 -50 -6 -84 16 -110Z',
      ),
      wisp(-124, -152, 2.85, 36, -0.9, 7),
      wisp(-112, -96, 2.9, 30, 0.8, 7),
      wisp(-96, -58, 2.6, 30, -0.8, 7),
      lw('M4 -112Q-60 -152 -118 -148', 0.6),
      lw('M-2 -104Q-60 -112 -112 -100', 0.6),
      lw('M-8 -96Q-56 -86 -96 -66', 0.6),
      lw('M-14 -86Q-48 -64 -76 -38', 0.6),
    ),
    px('head', 'head', 3, skin, ...head(48, -126, 42, 32, [72, -136], 15, 6)),
    px(
      'mantle',
      'body',
      4,
      spots,
      pa(
        'base',
        'M-86 -144C-118 -176 -116 -232 -66 -240C-10 -248 44 -206 72 -178C88 -166 104 -160 102 -148C98 -140 72 -150 52 -152C30 -150 6 -126 -22 -122C-50 -118 -70 -128 -86 -144Z',
      ),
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
          [6, -112, 17],
          [-2, -78, 15],
          [4, -48, 12],
          [-6, -24, 9],
          [-30, -12, 6],
        ],
        { belly: true, len: 48, turn: 1 },
      ),
      ...arm(
        [
          [30, -108, 17],
          [40, -78, 15],
          [54, -54, 12],
          [76, -40, 8.5],
          [94, -48, 6],
        ],
        { belly: true, flip: true, len: 44, turn: -1.1 },
      ),
    ),
  ],
  eyes: {
    style: 'bar',
    at: [
      [72, -136],
      [92, -132],
    ],
    size: 24,
    iris: 'accent',
    lid: 0.25,
  },
  head: [52, -138],
  mouth: [70, -118],
  center: [-14, -160],
  k: 0.83,
  dx: 12,
  dy: -2,
  motion: mo,
  anatomy: ['tentacles', 'noLegs', 'floating'],
  hook: 'the web between its back arms trails behind as a frayed shroud-like cape under a hooded mantle brow',
});

export default {
  provenance: provenance('content/families/hazepod/brief.ts', 'P06', 1),
  arts: [hazepod, hazereach, hazemantle],
} satisfies FormArtModule;
