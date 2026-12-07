import type { ArtPiece, FormArtModule, Prim } from '../../../src/contracts/art';
import { ca, ci, claws, el, form, lf, lw, motion, pc, po, provenance, px, sub } from '../../art/plans/kit';

const family = 'sumpcrawl';
/** Acid green tergites, sludge-violet warning stripes, far legs and claws, violet glands, pale bile drips. */
const palette = { base: '#B8C83A', second: '#4A3550', accent: '#9A5CC8', extra: '#E9F0A8' };

type XY = [number, number];
/** A spine point: x, y, segment radius. Spines run tail first. */
type S3 = [number, number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/** Tangent (u, towards the head) and ventral normal (n) of the spine at i, and a local mapper. */
function frame(sp: S3[], i: number) {
  const a = sp[Math.max(0, i - 1)] as S3;
  const b = sp[Math.min(sp.length - 1, i + 1)] as S3;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const ux = (b[0] - a[0]) / l;
  const uy = (b[1] - a[1]) / l;
  const [x, y] = sp[i] as S3;
  const L = (u: number, v: number): XY => [r1(x + ux * u - uy * v), r1(y + uy * u + ux * v)];
  return { ux, uy, nx: -uy, ny: ux, deg: (Math.atan2(uy, ux) * 180) / Math.PI, L };
}

const leg = (fill: 'base' | 'second', p: XY[], r: number): Prim[] =>
  p.slice(1).map((q, i) => {
    const a = p[i] as XY;
    const c = ca(
      fill,
      a[0],
      a[1],
      q[0],
      q[1],
      r1(Math.max(5.8, r * (1 - 0.1 * i))),
      r1(Math.max(5.8, r * (0.9 - 0.1 * i))),
    );
    return i ? sub(c, 0.45) : c;
  });

interface Crawl {
  sp: S3[];
  /** Splay of the walking legs: rear legs sweep back by `back`, front legs forward by `fore`. */
  back: number;
  fore: number;
  glands: number[];
  drips: number[];
  /** Segments from this index on hold their legs out instead of standing. */
  held: number;
}

/**
 * A centipede trunk: armoured tergites with a dark warning stripe on each, arched splayed legs
 * (femur out, tibia down; the rear ones sweep back, the front ones forward), violet gland bulbs
 * on alternate segments with bile drips, and legs held out on the reared segments.
 */
function trunk(c: Crawl): ArtPiece[] {
  const { sp } = c;
  const near: Prim[] = [];
  const far: Prim[] = [];
  const held: Prim[] = [];
  const body: Prim[] = [];
  const glands: Prim[] = [];
  sp.forEach(([x, y, r], i) => {
    const f = frame(sp, i);
    const seg = el('base', x, y, r1(r * 0.82), r, r1(f.deg));
    body.push(i ? sub(seg, 0.55) : seg);
    body.push(sub(ca('second', ...f.L(-r * 0.5, -r * 0.82), ...f.L(-r * 0.5, r * 0.55), 5.8, 5.8), 0.4));
    if (c.glands.includes(i)) {
      const [gx, gy] = f.L(r * 0.05, -r * 0.92);
      glands.push(ci('accent', gx, gy, r1(Math.max(8, r * 0.5))));
      if (c.drips.includes(i))
        glands.push(sub(lf('extra', r1(gx + 6), r1(gy + 2), r1(gx + 9), r1(gy + r * 0.95), 12, 0), 0.4));
    }
    const hip = f.L(0, r * 0.6);
    if (i >= c.held) {
      const k = f.L(r * 0.5, r + 22);
      held.push(...leg('base', [hip, k, f.L(r * 1.5, r + 40)], 6.4));
      return;
    }
    const s = i / Math.max(1, c.held - 1);
    const dx = -c.back + (c.back + c.fore) * s;
    const knee: XY = [r1(hip[0] + dx * 0.55), r1(hip[1] - 2)];
    near.push(...leg('base', [hip, knee, [r1(hip[0] + dx * 1.25), -5]], 6.4));
    if (i % 2 === 1) {
      const fh: XY = [hip[0] + 7, hip[1] - 6];
      far.push(...leg('second', [fh, [r1(fh[0] + dx * 0.6), r1(fh[1] - 6)], [r1(fh[0] + dx * 1.3), -7]], 6));
    }
  });
  return [
    pc('legsF', 'legBF', 1, ...far),
    pc('legs', 'legFN', 2, ...near),
    px('body', 'body', 3, { surface: 'chitin' }, ...body),
    px('glands', 'body', 4, { surface: 'glossy', role: 'hook' }, ...glands),
    ...(held.length ? [pc('held', 'armN', 5, ...held)] : []),
  ];
}

/** The long trailing last pair of legs, swept back like a second set of antennae. */
const tailLegs = (sp: S3[], a: XY[], b: XY[]): Prim[] => {
  const [x, y] = sp[0] as S3;
  return [...leg('second', [[x, y], ...b], 5.2), ...leg('base', [[x, y + 4], ...a], 5.6)];
};

/**
 * The head: a flat armoured plate (a raised dark crest plate when `crest`), segmented antennae
 * and the violet forcipules hooking forward from under it (`open` spreads them apart).
 */
function head(
  x: number,
  y: number,
  s: number,
  tilt: number,
  ant: XY[][],
  open: number,
  crest: boolean,
): Prim[] {
  const a = (tilt * Math.PI) / 180;
  const P = (u: number, v: number): XY => [
    r1(x + (u * Math.cos(a) - v * Math.sin(a)) * s),
    r1(y + (u * Math.sin(a) + v * Math.cos(a)) * s),
  ];
  const poly = (...uv: XY[]) => uv.flatMap(([u, v]) => P(u, v));
  const antennae = ant.flatMap((p) => leg('second', p, 5.2));
  return [
    ...antennae,
    po('base', ...poly([-22, -12], [0, -17], [26, -11], [34, 2], [22, 13], [-18, 14])),
    ...(crest ? [sub(po('second', ...poly([-20, -11], [0, -24], [22, -14], [6, -8], [-12, -4])), 0.45)] : []),
    lw(`M${P(-8, -12).join(' ')}Q${P(2, -2).join(' ')} ${P(-6, 10).join(' ')}`, 0.6),
    ...claws('accent', [P(14, 12)], r1(26 * s), tilt + 10 - open, 0.75),
    ...claws('accent', [P(4, 13)], r1(24 * s), tilt + 40 + open, 0.6),
  ];
}

/* ------------------------------------------------- stage 1: a long low centipede on the prowl */

const sp1: S3[] = [
  [-72, -54, 17],
  [-48, -56, 20],
  [-22, -58, 21],
  [4, -58, 21],
  [30, -59, 21],
  [56, -62, 20],
];
const ant = (...p: number[]): XY[] => p.flatMap((v, i) => (i % 2 ? [] : [[v, p[i + 1]] as XY]));

const sumpcrawl = form({
  id: 'sumpcrawl',
  family,
  plan: 'myriapod',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: [
    pc('cerci', 'tail1', 0, ...tailLegs(sp1, ant(-96, -66, -118, -60), ant(-92, -78, -110, -96))),
    ...trunk({ sp: sp1, back: 30, fore: 26, glands: [0, 2, 4], drips: [2], held: 99 }),
    px(
      'head',
      'head',
      6,
      { surface: 'chitin' },
      ...head(
        84,
        -66,
        1.05,
        6,
        [ant(98, -76, 116, -92, 128, -110), ant(92, -78, 100, -100, 102, -118)],
        0,
        false,
      ),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [86, -72],
      [100, -70],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [84, -66],
  mouth: [110, -52],
  center: [-6, -58],
  k: 0.9,
  dx: -2,
  motion: motion('slither', 'strike', 0.6, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'violet gland bulbs on alternate dark-striped acid-green segments, over arched legs that splay fore and aft',
});

/* ---------------------- stage 2: the front third reared, forcipules spread, glands swollen */

const sp2: S3[] = [
  [-84, -58, 17],
  [-64, -52, 20],
  [-38, -49, 22],
  [-12, -51, 23],
  [12, -62, 23],
  [26, -84, 23],
  [32, -108, 23],
  [40, -130, 22],
];

const sumpmaw = form({
  id: 'sumpmaw',
  family,
  plan: 'myriapod',
  cls: 'l',
  palette,
  surface: 'chitin',
  pieces: [
    pc('cerci', 'tail1', 0, ...tailLegs(sp2, ant(-104, -66, -122, -58), ant(-100, -78, -114, -94))),
    ...trunk({ sp: sp2, back: 22, fore: 30, glands: [1, 3, 5, 7], drips: [3], held: 5 }),
    px(
      'head',
      'head',
      6,
      { surface: 'chitin' },
      ...head(
        60,
        -152,
        1.25,
        14,
        [ant(82, -168, 106, -174, 126, -160), ant(74, -170, 94, -188, 118, -192)],
        26,
        true,
      ),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [64, -160],
      [80, -156],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [60, -152],
  mouth: [94, -128],
  center: [-20, -56],
  k: 0.9,
  dx: 2,
  motion: motion('slither', 'strike', 0.45, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a striped centipede rearing its front third with violet forcipules spread, glands swollen and dripping',
});

export default {
  provenance: provenance('content/families/sumpcrawl/brief.ts', 'T23d', 2),
  arts: [sumpcrawl, sumpmaw],
} satisfies FormArtModule;
