import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  form,
  hemBand,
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

/**
 * Ghost cue: the web under the head hangs as a lavender veil that trails off into broad wisp
 * lobes with a pale faded hem (`hem` is the hem's top y).
 */
const veil = (
  a: [number, number],
  b: [number, number],
  len: number,
  angle: number,
  lobes: number,
  hem: number,
) =>
  px(
    'veil',
    'body',
    2.5,
    { surface: 'matte' },
    wispTrail('base', a, b, len, { angle, lobes, curl: 0.8 }),
    hemBand('second', Math.min(a[0], b[0]) - len, Math.max(a[0], b[0]) + len, hem, 120, { n: 4, h: 8 }),
  );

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
          [-4, -96, 13],
          [-30, -82, 11],
          [-46, -58, 9],
          [-40, -36, 6.5],
        ],
        { len: 30, turn: 1.6 },
      ),
      ...arm(
        [
          [40, -94, 13],
          [62, -76, 11],
          [72, -52, 9],
          [62, -32, 6.5],
        ],
        { len: 30, turn: -1.6 },
      ),
    ),
    veil([-18, -104], [34, -80], 80, 128, 3, -40),
    px(
      'mantle',
      'body',
      2,
      spots,
      pa('base', 'M-12 -118C-34 -150 -30 -206 6 -218C42 -228 62 -190 56 -150C52 -128 44 -118 34 -112Z'),
      lw('M-8 -138Q14 -126 40 -132', 0.6),
    ),
    px('head', 'head', 3, skin, ...head(16, -108, 40, 30, [38, -118], 15, 4)),
    px(
      'armsN',
      'armN',
      4,
      { role: 'hook' },
      ...arm(
        [
          [2, -90, 15],
          [-10, -62, 13],
          [-8, -38, 10],
          [8, -24, 7],
        ],
        { belly: true, flip: true, len: 34, turn: -1.8 },
      ),
      ...arm(
        [
          [30, -88, 15],
          [32, -60, 13],
          [42, -38, 10],
          [60, -32, 7],
        ],
        { belly: true, flip: true, len: 34, turn: -1.8 },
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
  dx: -10,
  dy: 0,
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
          [16, -100, 13],
          [50, -82, 11],
          [86, -74, 9],
          [114, -82, 6.5],
        ],
        { len: 34, turn: -1.2 },
      ),
      ...arm(
        [
          [0, -94, 13],
          [-14, -64, 11],
          [-6, -38, 9],
          [14, -24, 6.5],
        ],
        { len: 32, turn: -1.3 },
      ),
    ),
    veil([-6, -126], [30, -84], 96, 160, 3, -70),
    px(
      'mantle',
      'body',
      2,
      spots,
      pa(
        'base',
        'M26 -124C12 -164 -40 -222 -96 -222C-128 -220 -132 -188 -110 -160C-84 -128 -20 -98 26 -104Z',
      ),
      lw('M-112 -176Q-70 -130 -6 -112', 0.6),
      lw('M-60 -212Q-48 -196 -42 -178', 0.6),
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
          [22, -62, 13],
          [48, -42, 10],
          [78, -34, 7],
        ],
        { belly: true, flip: true, len: 38, turn: -1.2 },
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
  hook: 'it jets mantle-first up through the fog, one long near arm reaching ahead and curling into a fog-wisp hand',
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
    veil([-10, -130], [30, -100], 104, 150, 3, -80),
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
  k: 0.83,
  dx: 12,
  dy: -2,
  motion: mo,
  anatomy: ['tentacles', 'noLegs', 'floating'],
  hook: 'the web between its back arms trails behind as a frayed shroud-like cape under a hooded mantle brow',
});

export default {
  provenance: provenance('content/families/hazepod/brief.ts', 'P06', 2),
  arts: [hazepod, hazereach, hazemantle],
} satisfies FormArtModule;
