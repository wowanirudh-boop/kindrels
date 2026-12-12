import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ci,
  earLeaf,
  form,
  hemBand,
  hollowEyes,
  lf,
  lw,
  mk,
  motion,
  muzzle,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
  tuft,
  wispTrail,
} from '../../art/plans/kit';

const family = 'raggard';
const palette = { base: '#C7BCEA', second: '#F5F2FF', accent: '#5B5FC7', extra: '#5EB6EC' };
const wisp = { surface: 'fur' } as const;
type XY = [number, number];

/** A wispy ghost paw reaching forward: a tapered leaf with a pale tip. */
const paw = (x1: number, y1: number, x2: number, y2: number, w: number) => [
  lf('base', x1, y1, x2, y2, w, 4),
  sub(lf('second', x1 + (x2 - x1) * 0.55, y1 + (y2 - y1) * 0.55, x2, y2, w * 0.6, 2), 0.4),
];

/** A ghost-stoat head: skull, pale muzzle with an indigo nose, a white cheek ruff. */
const head = (x: number, y: number, r: number) => [
  ci('base', x, y, r),
  sub(tuft('second', [x - r * 0.1, y + r * 0.55], [x - r * 0.45, y + r * 1.05], 4, r * 0.95), 0.4),
  ...muzzle('second', x + r * 0.8, y + r * 0.3, r * 0.52, r * 0.36, { nose: 'accent', rot: -6 }),
];

/**
 * The rearing ghost-stoat body: a long weasel neck rising from the hip like a flagpole, a pale
 * throat, and a short wisp below the chest that trails off (no legs) into a pale hem.
 */
const body = (pts: [number, number, number][], throat: string, a: XY, b: XY, len: number, hem: number) =>
  px(
    'body',
    'body',
    2,
    wisp,
    wispTrail('base', a, b, len, { angle: 112, lobes: 3, curl: 0.7 }),
    hemBand('second', a[0] - len, b[0] + 10, hem, len, { n: 3, h: 7 }),
    pa('base', tube(pts)),
    sub(pa('second', throat), 0.4),
  );

/**
 * The pennant tail: a tapering banner from the hoist at the hip (`w0` deep) that waves back and
 * up along a curve (p0, c1, c2, p3) to a notched tip (`w1` deep, fork `fork` deep). The upper edge
 * is smooth, the lower edge tattered; one indigo stripe runs along its length and fold lines cross
 * it.
 */
function pennant(p0: XY, c1: XY, c2: XY, p3: XY, w0: number, w1: number, fork: number) {
  const r = Math.round;
  const at = (t: number): XY => {
    const u = 1 - t;
    return [
      u * u * u * p0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p3[0],
      u * u * u * p0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p3[1],
    ];
  };
  const nrm = (t: number): XY => {
    const a = at(Math.max(0, t - 0.01));
    const b = at(Math.min(1, t + 0.01));
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    // Left of the direction of travel (the banner runs back, so this is its upper edge).
    return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
  };
  const half = (t: number) => (w0 + (w1 - w0) * t) / 2;
  const off = (t: number, f: number): string => {
    const c = at(t);
    const n = nrm(t);
    return `${r(c[0] + n[0] * half(t) * f)} ${r(c[1] + n[1] * half(t) * f)}`;
  };
  const N = 12;
  let d = `M${off(0, 1)}`;
  for (let i = 1; i <= N; i++) d += `L${off(i / N, 1)}`;
  // The forked tip: the two points reach on past the end, the notch cuts back into it.
  const e = at(1);
  const n1 = nrm(1);
  const dir: XY = [-n1[1], n1[0]];
  const tipU = `${r(e[0] + n1[0] * half(1) + dir[0] * 14)} ${r(e[1] + n1[1] * half(1) + dir[1] * 14)}`;
  const notch = `${r(e[0] - dir[0] * fork)} ${r(e[1] - dir[1] * fork)}`;
  const tipL = `${r(e[0] - n1[0] * half(1) + dir[0] * 20)} ${r(e[1] - n1[1] * half(1) + dir[1] * 20)}`;
  d += `L${tipU}L${notch}L${tipL}`;
  // Tattered lower edge: teeth from the tip back to the hoist.
  for (let i = N; i >= 0; i--) d += `L${off(i / N, i > 1 && i < N - 1 && i % 2 ? -0.5 : -1.06)}`;
  d += 'Z';
  let stripe = `M${off(0, 0.5)}`;
  for (let i = 1; i <= N; i++) stripe += `L${off(i / N, 0.5)}`;
  stripe += `L${off(1.04, 0.5)}L${off(1.04, -0.12)}`;
  for (let i = N; i >= 0; i--) stripe += `L${off(i / N, -0.12)}`;
  stripe += 'Z';
  const folds = [0.36, 0.68].map((t) => `M${off(t, 0.9)}Q${off(t + 0.04, 0)} ${off(t, -0.8)}`);
  const tipXY = (f: number, reach: number): XY => [
    e[0] + n1[0] * half(1) * f + dir[0] * reach,
    e[1] + n1[1] * half(1) * f + dir[1] * reach,
  ];
  return { d, stripe, folds, tips: { u: tipXY(1, 14), l: tipXY(-1, 20), dir, n: n1 } };
}

/** A sky-blue streamer flying on from a fork tip, splaying away from the other tip. */
const streamer = (at: XY, dir: XY, n: XY, side: 1 | -1) => {
  const L = 46;
  const tx = at[0] + dir[0] * L * 0.75 + n[0] * side * L * 0.6;
  const ty = at[1] + dir[1] * L * 0.75 + n[1] * side * L * 0.6;
  const bx = at[0] - dir[0] * 10;
  const by = at[1] - dir[1] * 10;
  return sub(lf('extra', Math.round(bx), Math.round(by), Math.round(tx), Math.round(ty), 22, side * 6), 0.45);
};

const tail = (p: { d: string; stripe: string; folds: string[] }, id = 'tail') =>
  px(
    id,
    'tail1',
    1,
    { role: 'hook' },
    pa('base', p.d),
    mk(pa('accent', p.stripe)),
    ...p.folds.map((f) => lw(f, 0.6)),
  );

/* Stage 1: a small stoat rearing at the hoist of its pennant; the banner waves back and up behind. */
const p1 = pennant([-2, -106], [-66, -92], [-100, -128], [-110, -188], 74, 40, 18);
const raggard = form({
  id: 'raggard',
  family,
  plan: 'floater',
  cls: 's',
  palette,
  pieces: [
    pc('earF', 'earF', 1, lf('base', 58, -194, 46, -226, 22, -4)),
    tail(p1),
    body(
      [
        [66, -164, 22],
        [54, -126, 26],
        [28, -102, 28],
        [-2, -98, 24],
      ],
      'M60 -130C54 -106 40 -88 18 -80C30 -96 40 -112 46 -136Z',
      [-8, -86],
      [42, -80],
      56,
      -40,
    ),
    px('paws', 'armN', 4, wisp, ...paw(56, -118, 102, -102, 22), ...paw(46, -104, 90, -78, 22)),
    px('head', 'head', 5, wisp, ...head(76, -172, 34)),
    px('ear', 'earN', 6, { role: 'feature' }, ...earLeaf('base', 'second', [80, -198], [92, -234], 26, 4)),
  ],
  eyes: hollowEyes({
    style: 'wide',
    at: [
      [70, -180],
      [94, -182],
    ],
    size: 26,
    iris: 'accent',
  }),
  head: [76, -172],
  mouth: [108, -152],
  center: [-10, -120],
  motion: motion('hover', 'swoop', 0.4, 0.05),
  anatomy: ['floating', 'noLegs'],
  hook: 'a rearing ghost stoat whose tail is a tattered striped pennant waving back and up behind it, notched at the end',
  batch: 'ART2-C',
  k: 0.92,
  dx: 6,
  dy: 2,
});

/*
 * Stage 2: a ghost marten rearing high on a long neck. New: a swept cloth mane with a stripe
 * running back from the crown, a longer pennant that dips and then climbs to a deep swallow-tail
 * fork, and two sky-blue streamers flying from the fork tips.
 */
const p2 = pennant([-2, -120], [-104, -100], [-128, -170], [-112, -250], 80, 60, 46);
const pennantom = form({
  id: 'pennantom',
  family,
  plan: 'floater',
  cls: 'm',
  palette,
  pieces: [
    pc('earF', 'earF', 1, lf('base', 74, -238, 56, -268, 22, -4)),
    px(
      'streamers',
      'tail1',
      0,
      { role: 'feature' },
      streamer(p2.tips.u, p2.tips.dir, p2.tips.n, 1),
      streamer(p2.tips.l, p2.tips.dir, p2.tips.n, -1),
    ),
    tail(p2, 'swallowtail'),
    px(
      'mane',
      'body',
      2,
      { role: 'feature' },
      pa(
        'base',
        'M96 -232C72 -252 34 -258 -6 -250L4 -232L-16 -222L8 -212L-4 -192L22 -194L16 -170L40 -180L40 -156L58 -172L66 -150Z',
      ),
      mk(pa('accent', 'M88 -230C62 -244 30 -248 0 -244L4 -232C30 -232 60 -226 84 -216Z')),
      lw('M30 -234Q22 -210 14 -190', 0.6),
      lw('M58 -230Q50 -206 42 -182', 0.6),
    ),
    body(
      [
        [80, -200, 24],
        [66, -154, 28],
        [36, -118, 30],
        [-2, -108, 26],
      ],
      'M72 -156C66 -120 48 -98 20 -88C36 -108 50 -132 56 -160Z',
      [-10, -92],
      [48, -86],
      66,
      -46,
    ),
    px('paws', 'armN', 4, wisp, ...paw(68, -146, 118, -128, 24), ...paw(56, -128, 106, -100, 24)),
    px('head', 'head', 5, wisp, ...head(92, -212, 34)),
    px('ear', 'earN', 6, wisp, ...earLeaf('base', 'second', [90, -240], [68, -274], 26, -6)),
  ],
  eyes: hollowEyes({
    style: 'wide',
    at: [
      [86, -220],
      [110, -222],
    ],
    size: 25,
    iris: 'accent',
  }),
  head: [92, -212],
  mouth: [124, -192],
  center: [-20, -140],
  motion: motion('hover', 'swoop', 0.35, 0.05),
  anatomy: ['floating', 'noLegs'],
  hook: 'a ghost marten whose pennant tail climbs to a deep swallow fork with sky-blue streamers, and whose mane lifts into a swept cloth crest',
  batch: 'ART2-C',
  k: 0.79,
  dx: 14,
  dy: 10,
});

export default {
  provenance: provenance('content/families/raggard/brief.ts', 'ART2-C', 5),
  arts: growingStages([raggard, pennantom], ['ragmantle', 0, 1, -2, 35, 'm']),
} satisfies FormArtModule;
