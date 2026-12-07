import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  feathers,
  form,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'firnfinch';
/** Ice-white body, deep ice-blue back and wings, glacial cyan icicles, slate beak and talons. */
const palette = { base: '#DDEBF5', second: '#5B8FC9', accent: '#7FE0F0', extra: '#4A5A6E' };
type XY = [number, number];
type S = 'base' | 'second' | 'accent' | 'extra';
const r1 = (v: number) => Math.round(v * 10) / 10;
const rad = (a: number) => (a * Math.PI) / 180;
const down = { surface: 'fur' } as const;

/** A faceted icicle hanging from a feather tip p, pointing along angle a, with a facet seam. */
function icicle(p: XY, a: number, len: number, w: number): Prim[] {
  const c = Math.cos(rad(a));
  const s = Math.sin(rad(a));
  const tip: XY = [r1(p[0] + c * len), r1(p[1] + s * len)];
  const sh: XY = [r1(p[0] + c * len * 0.35 - s * w * 0.32), r1(p[1] + s * len * 0.35 + c * w * 0.32)];
  return [
    sub(
      po(
        'accent',
        r1(p[0] + s * w * 0.5),
        r1(p[1] - c * w * 0.5),
        r1(p[0] - s * w * 0.5),
        r1(p[1] + c * w * 0.5),
        sh[0],
        sh[1],
        tip[0],
        tip[1],
      ),
      0.5,
    ),
    lw(`M${p[0]} ${p[1]}L${r1(p[0] + c * len * 0.62)} ${r1(p[1] + s * len * 0.62)}`, 0.6),
  ];
}

/**
 * A wing: primaries fanning from `root` between angles a0 and a1, a covert layer over their roots
 * and, when `ice` is set, an icicle hanging from every primary tip.
 */
function wing(
  root: XY,
  a0: number,
  a1: number,
  n: number,
  len: number,
  w: number,
  o: { ice?: number; iw?: number; cov?: number; fill?: S; shrink?: number; drop?: number } = {},
): Prim[] {
  const fill = o.fill ?? 'second';
  const shrink = o.shrink ?? 0.25;
  const out: Prim[] = feathers(fill, root, a0, a1, n, len, w, { shrink });
  const am = (a0 + a1) / 2;
  const cl = len * (o.cov ?? 0.55);
  out.push(
    sub(
      lf(
        fill,
        root[0],
        root[1],
        r1(root[0] + Math.cos(rad(am)) * cl),
        r1(root[1] + Math.sin(rad(am)) * cl),
        w * 1.9,
        0,
      ),
      0.5,
    ),
  );
  out.push(
    sub(
      lf(
        'base',
        root[0],
        root[1],
        r1(root[0] + Math.cos(rad(am)) * cl * 0.6),
        r1(root[1] + Math.sin(rad(am)) * cl * 0.6),
        w * 1.3,
        0,
      ),
      0.45,
    ),
  );
  if (o.ice)
    for (let i = 0; i < n; i++) {
      const t = n === 1 ? 0 : i / (n - 1);
      const a = a0 + (a1 - a0) * t;
      const l = len * (1 - shrink * t) - 3;
      out.push(
        ...icicle(
          [r1(root[0] + Math.cos(rad(a)) * l), r1(root[1] + Math.sin(rad(a)) * l)],
          o.drop ?? a + 8,
          o.ice * (1 - 0.3 * t),
          o.iw ?? 12,
        ),
      );
    }
  return out;
}

/** A bird foot: a short slate tarsus, a toe pad and hooked talons. */
const foot = (x: number, y: number, len: number, r: number): Prim[] => [
  ca('extra', x, y, x + 2, -8, r, r * 0.85),
  sub(el('extra', x + len * 0.3, -Math.max(6, r * 0.9), len * 0.55, Math.max(6, r * 0.9)), 0.5),
  ...claws(
    'extra',
    [
      [x + len * 0.8, -9],
      [x + len * 0.35, -8],
    ],
    11,
    30,
    0.3,
  ),
];

const firnfinch = form({
  id: 'firnfinch',
  family,
  plan: 'avian',
  cls: 'xs',
  palette,
  pieces: [
    pc('feet', 'legFN', 1, ...foot(-14, -34, 28, 6.5), ...foot(20, -34, 28, 6.5)),
    pc(
      'tail',
      'tail1',
      1,
      ...feathers('second', [-64, -96], 188, 214, 3, 58, 22),
      ...icicle([-116, -112], 100, 22, 12),
    ),
    px(
      'body',
      'body',
      2,
      down,
      el('base', -6, -86, 80, 60, -8),
      mk(pa('second', 'M-84 -96C-78 -130 -40 -150 0 -148C30 -146 50 -138 60 -128C20 -124 -30 -112 -80 -76Z')),
      sub(tuft('base', [0, -30], [0, -16], 4, 44), 0.45),
      lw('M44 -68Q54 -54 46 -42', 0.6),
    ),
    px('crest', 'crest', 2, { role: 'feature' }, sub(tuft('accent', [36, -168], [-6, -212], 3, 34), 0.5)),
    px(
      'wing',
      'wingN',
      3,
      { ...down, role: 'hook' },
      ...wing([22, -116], 160, 178, 4, 142, 22, { ice: 30, drop: 96 }),
    ),
    px(
      'head',
      'head',
      4,
      down,
      ci('base', 56, -136, 44),
      mk(pa('second', 'M14 -150C20 -172 44 -184 66 -180C84 -176 94 -164 98 -152C76 -162 50 -160 30 -146Z')),
      lw('M30 -104Q44 -96 60 -98', 0.6),
    ),
    px(
      'beak',
      'jaw',
      5,
      { surface: 'glossy' },
      po('extra', 92, -150, 120, -136, 92, -122),
      lw('M94 -136L114 -136', 0.6),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [60, -144],
      [80, -146],
    ],
    size: 28,
    iris: 'second',
  },
  head: [56, -136],
  mouth: [116, -136],
  center: [-6, -86],
  motion: motion('bob', 'swoop', 0.6, 0.04),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'stubby icicles hanging from the folded wing tips',
  batch: 'p04',
  k: 0.97,
  dx: 2,
});

/** A feathered raptor leg: a fluffy thigh, a slate tarsus and a taloned foot. */
const talon = (x: number, top: number, r: number): Prim[] => [
  ...foot(x, top + r * 2, r * 4.6, r),
  sub(el('base', x - 2, top, r * 2.2, r * 3.4, 8), 0.5),
];

/** A hooked raptor beak with a cere seam and a gape line. */
const hookBeak = (x: number, y: number, s: number): Prim[] => [
  pa(
    'extra',
    `M${x} ${y - s * 0.55}C${x + s * 0.9} ${y - s * 0.75} ${x + s * 1.35} ${y - s * 0.1} ${x + s * 1.15} ${y + s * 0.55}C${x + s} ${y + s * 0.2} ${x + s * 0.8} ${y + s * 0.1} ${x + s * 0.55} ${y + s * 0.25}L${x} ${y + s * 0.3}Z`,
  ),
  lw(`M${x + s * 0.18} ${y - s * 0.5}Q${x + s * 0.28} ${y - s * 0.1} ${x + s * 0.18} ${y + s * 0.25}`, 0.6),
  lw(`M${x + s * 0.1} ${y + s * 0.08}L${x + s * 0.7} ${y + s * 0.12}`, 0.6),
];

const firnhawk = form({
  id: 'firnhawk',
  family,
  plan: 'avian',
  cls: 'm',
  palette,
  pieces: [
    px('wingF', 'wingF', 0, down, ...wing([4, -150], -112, -72, 5, 112, 22, { ice: 22, cov: 0.5 })),
    pc('tail', 'tail1', 1, ...feathers('second', [-26, -70], 112, 132, 3, 72, 22)),
    pc('legs', 'legFN', 2, ...talon(-14, -50, 7.5), ...talon(20, -50, 7.5)),
    px(
      'body',
      'body',
      3,
      down,
      el('base', 4, -106, 42, 66, 16),
      mk(
        pa('second', 'M-38 -96C-40 -140 -20 -168 10 -172C-6 -150 -14 -110 -22 -52C-32 -62 -38 -78 -38 -96Z'),
      ),
    ),
    px(
      'wing',
      'wingN',
      4,
      { ...down, role: 'hook' },
      ...wing([-4, -140], -160, -118, 5, 124, 24, { ice: 26, cov: 0.5 }),
    ),
    px(
      'head',
      'head',
      5,
      down,
      ci('base', 50, -172, 32),
      mk(pa('second', 'M20 -180C24 -200 44 -208 62 -204C76 -200 82 -192 84 -184C66 -192 44 -190 30 -176Z')),
      sub(tuft('base', [24, -150], [14, -128], 3, 28), 0.45),
    ),
    px('beak', 'jaw', 6, { surface: 'glossy' }, ...hookBeak(76, -172, 26)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [56, -178],
      [73, -180],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [50, -172],
  mouth: [104, -160],
  center: [4, -106],
  motion: motion('breathe', 'swoop', 0.45, 0.03),
  anatomy: ['beak', 'wings', 'legs', 'claws'],
  hook: 'raised wings whose long primaries end in an icicle fringe',
  batch: 'p04',
  k: 0.87,
  dx: 8,
});

const firnlammer = form({
  id: 'firnlammer',
  family,
  plan: 'avian',
  cls: 'l',
  palette,
  pieces: [
    px(
      'wingF',
      'wingF',
      0,
      down,
      ...wing([36, -132], -12, 30, 5, 98, 26, { ice: 30, iw: 15, cov: 0.45, shrink: 0.1 }),
    ),
    pc('tail', 'tail1', 1, ...feathers('second', [-20, -70], 112, 134, 4, 76, 26)),
    pc('legs', 'legFN', 2, ...talon(-14, -50, 9), ...talon(26, -50, 9)),
    px(
      'body',
      'body',
      3,
      down,
      el('base', 6, -104, 50, 66, 8),
      mk(pa('second', 'M-42 -96C-44 -140 -24 -166 8 -170C-6 -148 -14 -108 -20 -48C-34 -58 -42 -76 -42 -96Z')),
    ),
    px(
      'wing',
      'wingN',
      4,
      { ...down, role: 'hook' },
      ...wing([-12, -144], 152, 204, 5, 136, 28, { ice: 34, iw: 15, cov: 0.42, shrink: 0.1 }),
    ),
    px(
      'neck',
      'head',
      5,
      { ...down, role: 'feature' },
      ca('base', 18, -150, 42, -196, 26, 22),
      sub(tuft('base', [22, -176], [30, -120], 6, 84), 0.5),
    ),
    px(
      'head',
      'head',
      6,
      down,
      ci('base', 58, -208, 36),
      mk(pa('second', 'M24 -214C28 -234 48 -246 66 -242C80 -238 88 -230 92 -220C72 -228 50 -226 34 -208Z')),
      mk(pa('extra', 'M66 -216C76 -224 90 -222 96 -212L82 -206C76 -210 70 -212 66 -216Z')),
    ),
    px(
      'beak',
      'jaw',
      7,
      { surface: 'glossy' },
      ...hookBeak(86, -208, 30),
      sub(tuft('extra', [92, -192], [88, -156], 3, 16, false), 0.45),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [64, -214],
      [82, -216],
    ],
    size: 26,
    iris: 'accent',
    lid: 0.15,
  },
  head: [58, -208],
  mouth: [116, -196],
  center: [6, -104],
  motion: motion('breathe', 'swoop', 0.35, 0.03),
  anatomy: ['beak', 'wings', 'legs', 'claws'],
  hook: 'a broad soaring span of wings with long fingered icicle primaries out to both sides',
  batch: 'p04',
  k: 0.72,
  dx: 0,
});

/** Firnseer: the Terrace branch; lilac wings, a violet facial disc and a halo ruff, no icicles. */
const seer = { base: '#DDEBF5', second: '#8E6BD1', accent: '#E5D3FF', extra: '#4A3F66' };
const halo = Array.from({ length: 9 }, (_, i) => {
  const a = rad(-200 + i * 30);
  return sub(lf('accent', 46, -168, r1(46 + Math.cos(a) * 62), r1(-168 + Math.sin(a) * 62), 26, 0), 0.45);
});
const firnseer = form({
  id: 'firnseer',
  family,
  plan: 'avian',
  cls: 'l',
  palette: seer,
  pieces: [
    px('halo', 'crest', 0, { role: 'hook' }, ci('second', 46, -168, 48), ...halo),
    pc('tail', 'tail1', 1, ...feathers('second', [-34, -80], 110, 134, 4, 80, 24)),
    pc('legs', 'legFN', 2, ...talon(-16, -52, 7.5), ...talon(22, -52, 7.5)),
    px('body', 'body', 3, down, el('base', 0, -100, 50, 70, 10)),
    px('wing', 'wingN', 4, down, ...wing([-8, -146], 104, 122, 5, 140, 26, { cov: 0.5 })),
    px(
      'ruff',
      'body',
      5,
      { ...down, role: 'feature' },
      sub(tuft('base', [24, -146], [36, -104], 5, 64), 0.5),
    ),
    px(
      'head',
      'head',
      6,
      down,
      ci('base', 52, -174, 30),
      mk(el('second', 64, -178, 26, 20, -6)),
      lw('M48 -180Q54 -194 66 -190Q76 -184 70 -174', 0.7),
      lw('M62 -170Q80 -164 88 -178', 0.7),
    ),
    px(
      'beak',
      'jaw',
      7,
      { surface: 'glossy' },
      ...hookBeak(80, -170, 24),
      sub(tuft('extra', [86, -156], [88, -130], 3, 16), 0.45),
    ),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [60, -180],
      [76, -182],
    ],
    size: 19,
    iris: 'extra',
    lidFill: 'second',
  },
  head: [52, -174],
  mouth: [106, -160],
  center: [0, -100],
  motion: motion('hover', 'strike', 0.3, 0.03),
  anatomy: ['beak', 'wings', 'legs', 'claws'],
  hook: 'a round lilac halo ruff behind a violet facial disc with spiral eye-rings',
  batch: 'p04',
  k: 0.98,
  dx: 4,
});

export default {
  provenance: provenance('content/families/firnfinch/brief.ts', 'p04', 1),
  arts: [firnfinch, firnhawk, firnlammer, firnseer],
} satisfies FormArtModule;
