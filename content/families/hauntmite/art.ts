import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  form,
  hemBand,
  hollowEyes,
  jointLeg,
  lw,
  mk,
  motion,
  pa,
  po,
  provenance,
  px,
  sub,
  tube,
  tuft,
  wispTrail,
} from '../../art/plans/kit';

const family = 'hauntmite';
/** Pale cream fur and wings, lavender wisps and antennae, gold eyespots, plum pupils and eyes. */
const pale = { base: '#F1E4B0', second: '#9A8EB6', accent: '#F0A62E', extra: '#4B3B6B' };
const fur = { surface: 'fur' } as const;
const mo = motion('hover', 'swoop', 0.7, 0.05);
const r = Math.round;
type S = 'base' | 'second' | 'accent' | 'extra';

/** A tapering wisp from (x, y) along angle `a` (radians) that swings by `turn` and back. */
function wisp(x: number, y: number, a: number, len: number, turn: number, w = 7, fill: S = 'second') {
  const at = (d: number, ang: number, o: [number, number]): [number, number] => [
    o[0] + Math.cos(ang) * d,
    o[1] + Math.sin(ang) * d,
  ];
  const n = a + Math.PI / 2;
  const c1 = at(len * 0.45, a, [x, y]);
  const c2 = at(len * 0.4, a + turn, c1);
  const tip = at(len * 0.35, a + turn * 0.2, c2);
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
 * A candle-smoke tail from (x, y) along angle `a`: a ribbon `len` long that snakes `amp` to each
 * side and tapers from half-width `w`, ending in a pale wisp.
 */
function smoke(x: number, y: number, a: number, len: number, amp: number, w: number) {
  const pts: [number, number, number][] = [];
  const nx = -Math.sin(a);
  const ny = Math.cos(a);
  for (let i = 0; i <= 6; i++) {
    const t = i / 6;
    const lat = amp * Math.sin(Math.PI * 2 * t) * Math.min(1, t * 2);
    pts.push([
      r(x + Math.cos(a) * len * t + nx * lat),
      r(y + Math.sin(a) * len * t + ny * lat),
      Math.round(w * (1 - 0.5 * t) * 10) / 10,
    ]);
  }
  const [ex, ey] = pts[6] as [number, number, number];
  const [qx, qy] = pts[5] as [number, number, number];
  return [
    pa('second', tube(pts)),
    wisp(ex, ey, Math.atan2(ey - qy, ex - qx), 30, amp > 0 ? 0.9 : -0.9, w * 0.5 + 0.5),
  ];
}

/** A star of `n` radial points (outer radius ro, inner ri) as a sub-part. */
function star(fill: S, x: number, y: number, ro: number, ri: number, n = 8, rot = 0) {
  const p: number[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = rot + (Math.PI * i) / n;
    const d = i % 2 ? ri : ro;
    p.push(r(x + Math.cos(a) * d), r(y + Math.sin(a) * d));
  }
  return sub(po(fill, ...p), 0.4);
}

/** An eyespot: gold disc, plum pupil and a pale glint; 'lamp' adds radial star points around it. */
function eyespot(x: number, y: number, rr: number, kind: 'dot' | 'lamp' | 'eclipse'): Prim[] {
  if (kind === 'eclipse')
    return [
      sub(ci('second', x, y, rr * 1.3), 0.45),
      sub(ci('accent', x, y, rr), 0.4),
      sub(ci('extra', x + rr * 0.32, y - rr * 0.18, rr * 0.86), 0.4),
    ];
  return [
    ...(kind === 'lamp' ? [star('accent', x, y, rr * 1.75, rr * 1.05, 8, 0.2)] : []),
    sub(ci('accent', x, y, rr), 0.45),
    sub(ci('extra', x + rr * 0.08, y + rr * 0.05, rr * 0.52), 0.4),
    sub(ci('base', x - rr * 0.18, y - rr * 0.22, Math.max(6.5, rr * 0.2)), 0.3),
  ];
}

/** Wing veins: fine lines from the wing root (x, y) to each point. */
const veins = (x: number, y: number, ...to: [number, number][]) =>
  to.map(([tx, ty]) => lw(`M${x} ${y}Q${r((x + tx) / 2)} ${r((y + ty) / 2 - 6)} ${tx} ${ty}`, 0.55));

/**
 * Ghost cue: the abdomen tip frays into a lavender wisp trail, `len` long with `lobes` tips,
 * carrying on the abdomen's line from `root` through `ab`, with a pale faded hem below `hem`.
 */
const abWisp = (
  root: [number, number],
  ab: [number, number],
  ar: number,
  len: number,
  lobes: number,
  hem: [number, number, number],
  bend = 0,
): Prim[] => {
  const ang = Math.atan2(ab[1] - root[1], ab[0] - root[0]);
  const nx = -Math.sin(ang) * ar * 1.5;
  const ny = Math.cos(ang) * ar * 1.5;
  const back: [number, number] = [ab[0] - Math.cos(ang) * ar * 0.8, ab[1] - Math.sin(ang) * ar * 0.8];
  return [
    wispTrail('second', [r(back[0] + nx), r(back[1] + ny)], [r(back[0] - nx), r(back[1] - ny)], len, {
      angle: (ang * 180) / Math.PI + bend,
      lobes,
      curl: 0.8,
    }),
    hemBand('base', hem[0], hem[1], hem[2], 80, { n: 3, h: 7 }),
  ];
};

/** The furred body: thorax with a ruff and a banded abdomen tilted down and back. */
const body = (x: number, y: number, rx: number, ry: number, ab: [number, number], ar: number) => [
  ca('base', x - rx * 0.4, y + ry * 0.3, ab[0], ab[1], ar, ar * 0.6),
  el('base', x, y, rx, ry),
  sub(tuft('base', [x + rx * 0.55, y - ry * 0.55], [x + rx * 1.05, y + ry * 0.2], 4, ry * 1.4), 0.45),
  ...[0.3, 0.55, 0.78].map((t) => {
    const cx = x - rx * 0.4 + (ab[0] - (x - rx * 0.4)) * t;
    const cy = y + ry * 0.3 + (ab[1] - (y + ry * 0.3)) * t;
    const w = ar * (1 - t * 0.4);
    return lw(
      `M${r(cx - w * 0.6)} ${r(cy - w * 0.8)}Q${r(cx + w * 0.2)} ${r(cy - w * 0.1)} ${r(cx + w * 0.7)} ${r(cy + w * 0.8)}`,
      0.6,
    );
  }),
];

/** A feathered (comb) antenna from (x, y) to (tx, ty), `w` wide at its middle, with a shaft line. */
function comb(x: number, y: number, tx: number, ty: number, w: number, n = 6): Prim[] {
  const L = Math.hypot(tx - x, ty - y);
  const ux = (tx - x) / L;
  const uy = (ty - y) / L;
  const side = (sg: number) => {
    const out: string[] = [];
    for (let i = 0; i <= n * 2; i++) {
      const t = i / (n * 2);
      const hw = (w / 2) * Math.sin(Math.PI * Math.min(1, t * 1.15)) ** 0.7 * (i % 2 ? 0.55 : 1) + 2;
      const along = t * L + (i % 2 ? 0 : -L * 0.03);
      out.push(`${r(x + ux * along - uy * hw * sg)} ${r(y + uy * along + ux * hw * sg)}`);
    }
    return out;
  };
  const d = `M${side(1).join('L')}L${side(-1).reverse().join('L')}Z`;
  return [pa('second', d), lw(`M${x} ${y}L${r(x + ux * L * 0.9)} ${r(y + uy * L * 0.9)}`, 0.6)];
}

/** Head: furred, with a neck ruff, a coiled proboscis and two feathered antennae. */
const head = (
  x: number,
  y: number,
  hr: number,
  ant: [number, number],
  antF: [number, number],
  aw: number,
) => [
  ...comb(r(x - hr * 0.2), r(y - hr * 0.8), antF[0], antF[1], aw * 0.8).slice(0, 1),
  sub(tuft('base', [x - hr * 0.5, y + hr * 0.1], [x - hr * 1.0, y + hr * 0.75], 4, hr * 1.3), 0.45),
  ci('base', x, y, hr),
  ...comb(r(x + hr * 0.25), r(y - hr * 0.85), ant[0], ant[1], aw),
  lw(
    `M${r(x + hr * 0.7)} ${r(y + hr * 0.6)}Q${r(x + hr * 1.1)} ${r(y + hr * 1.0)} ${r(x + hr * 0.8)} ${r(y + hr * 1.25)}Q${r(x + hr * 0.5)} ${r(y + hr * 1.25)} ${r(x + hr * 0.6)} ${r(y + hr * 1.0)}`,
    0.8,
  ),
];

/** Two tucked jointed legs under the thorax. */
const legs = (x: number, y: number, s: number) => [
  ...jointLeg(
    'base',
    [
      [x + 10 * s, y],
      [x + 24 * s, y + 16 * s],
      [x + 20 * s, y + 34 * s],
    ],
    7.2,
    { hook: 'second' },
  ),
  ...jointLeg(
    'base',
    [
      [x - 4 * s, y + 2],
      [x, y + 22 * s],
      [x - 8 * s, y + 38 * s],
    ],
    7.2,
    { hook: 'second' },
  ),
];

/** Compound eyes and sockets for a head at (x, y). */
const eyesAt = (x: number, y: number, size: number, iris: S) => ({
  style: 'compound' as const,
  at: [
    [x + 8, y - 4],
    [x + 22, y],
  ] as [number, number][],
  size,
  iris,
});

/** Stage 1: resting, the wings folded back over the body like a low roof, wisps trailing off the tips. */
const hauntmite = form({
  id: 'hauntmite',
  family,
  plan: 'moth',
  cls: 's',
  palette: pale,
  surface: 'matte',
  pieces: [
    px(
      'wingF',
      'wingF',
      1,
      {},
      pa('base', 'M22 -132C-14 -170 -70 -158 -96 -110C-70 -108 -30 -116 10 -118Z'),
      wisp(-94, -110, 2.6, 30, 0.8, 6),
    ),
    px('legs', 'legFN', 2, {}, ...legs(14, -94, 1)),
    px('trail', 'tail1', 2, {}, ...abWisp([4, -104], [-40, -80], 20, 70, 3, [-140, -40, -40], -45)),
    px('body', 'body', 3, fur, ...body(16, -112, 30, 26, [-40, -80], 20)),
    px(
      'hind',
      'wingN',
      4,
      { role: 'feature' },
      pa('base', 'M0 -100C-36 -104 -76 -88 -96 -56C-76 -52 -40 -66 -4 -88Z'),
      mk(pa('second', 'M-96 -56C-76 -52 -52 -60 -30 -72C-56 -74 -80 -68 -96 -56Z')),
      wisp(-94, -58, 2.2, 38, -0.8, 6.5),
      wisp(-72, -56, 1.9, 32, 0.8, 6),
    ),
    px(
      'fore',
      'wingN',
      5,
      { role: 'hook' },
      pa('base', 'M26 -126C-6 -156 -70 -140 -108 -76C-74 -72 -26 -84 8 -96Z'),
      mk(pa('second', 'M-108 -76C-90 -74 -70 -76 -54 -80C-70 -94 -86 -96 -96 -94Z')),
      ...veins(20, -122, [-76, -90], [-40, -124]),
      ...eyespot(-28, -110, 16, 'dot'),
    ),
    px('head', 'head', 6, fur, ...head(52, -116, 26, [80, -190], [50, -190], 20)),
  ],
  eyes: hollowEyes(eyesAt(52, -116, 32, 'extra'), 'second'),
  head: [52, -116],
  mouth: [70, -100],
  center: [-16, -108],
  k: 1.05,
  dx: 12,
  dy: 0,
  motion: mo,
  anatomy: ['wings', 'floating', 'legs'],
  hook: 'a pale furred moth with a big glowing gold eyespot on each forewing and wisp-frayed hindwings',
});

/** Stage 2: rears upright with both forewings raised in a tall V, the lamp eyespots facing out. */
const hauntlamp = form({
  id: 'hauntlamp',
  family,
  plan: 'moth',
  cls: 'm',
  palette: pale,
  pieces: [
    px(
      'wingF',
      'wingF',
      1,
      {},
      pa('base', 'M18 -146C40 -204 80 -240 118 -248C134 -200 104 -150 26 -126Z'),
      mk(pa('second', 'M118 -246C128 -206 104 -176 78 -162C96 -190 108 -218 104 -242Z')),
      ...eyespot(78, -204, 13, 'lamp'),
    ),
    px(
      'hind',
      'wingN',
      2,
      { role: 'feature' },
      pa('base', 'M-2 -116C-56 -122 -104 -100 -104 -58C-84 -40 -36 -62 -4 -92Z'),
      mk(pa('second', 'M-100 -60C-80 -50 -60 -58 -44 -68C-66 -70 -86 -66 -100 -60Z')),
      wisp(-98, -62, 2.4, 40, 0.8, 6.5),
      wisp(-72, -54, 2.0, 38, -0.8, 6),
      wisp(-46, -66, 1.7, 32, 0.8, 5.5),
    ),
    px('legs', 'legFN', 3, {}, ...legs(14, -96, 1.1)),
    px('trail', 'tail1', 3, {}, ...abWisp([-1, -109], [-18, -54], 22, 70, 3, [-80, 20, -24], 20)),
    px('body', 'body', 4, fur, ...body(10, -118, 28, 30, [-18, -54], 22)),
    px(
      'fore',
      'wingN',
      5,
      { role: 'hook' },
      pa('base', 'M10 -140C26 -196 10 -252 -24 -278C-78 -262 -92 -190 -20 -126Z'),
      mk(pa('second', 'M-24 -278C-66 -262 -78 -206 -50 -168C-56 -206 -46 -250 -14 -270Z')),
      ...veins(2, -136, [-10, -250], [-50, -180]),
      ...eyespot(-20, -206, 17, 'lamp'),
    ),
    px('head', 'head', 6, fur, ...head(44, -146, 26, [86, -214], [54, -222], 22)),
  ],
  eyes: hollowEyes(eyesAt(44, -146, 30, 'extra'), 'second'),
  head: [44, -146],
  mouth: [62, -128],
  center: [0, -150],
  k: 0.86,
  dx: 0,
  dy: 0,
  motion: mo,
  anatomy: ['wings', 'floating', 'legs'],
  hook: 'both forewings raised in a tall V, their gold eyespots glowing like lamps ringed with radial star points',
});

/** Stage 3: a long-winged glider, forewings swept straight back, two smoke tails hanging below. */
const hauntcandle = form({
  id: 'hauntcandle',
  family,
  plan: 'moth',
  cls: 'l',
  palette: pale,
  pieces: [
    px(
      'wingF',
      'wingF',
      1,
      {},
      pa('base', 'M16 -170C-20 -216 -84 -238 -132 -230C-116 -194 -56 -170 6 -158Z'),
    ),
    px(
      'hind',
      'wingN',
      2,
      { role: 'feature' },
      ...smoke(-80, -132, 2.3, 74, 12, 10.5),
      ...smoke(-52, -134, 2.0, 84, -12, 10.5),
      pa('base', 'M0 -150C-40 -162 -100 -156 -114 -126C-84 -112 -40 -124 -4 -138Z'),
      mk(pa('second', 'M-108 -128C-84 -118 -60 -122 -40 -130C-64 -136 -90 -136 -108 -128Z')),
    ),
    px('legs', 'legFN', 3, {}, ...legs(22, -142, 0.9)),
    px('trail', 'tail1', 3, {}, ...abWisp([12, -151], [-60, -150], 20, 80, 3, [-170, -60, -110], -50)),
    px('body', 'body', 4, fur, ...body(24, -158, 30, 24, [-60, -150], 20)),
    px(
      'fore',
      'wingN',
      5,
      { role: 'hook' },
      pa('base', 'M20 -166C-30 -200 -110 -204 -148 -180C-130 -140 -66 -132 6 -146Z'),
      mk(pa('second', 'M-148 -180C-130 -140 -98 -136 -68 -138C-94 -152 -116 -170 -134 -188Z')),
      ...veins(14, -162, [-136, -184], [-84, -144]),
      ...eyespot(-62, -172, 16, 'lamp'),
    ),
    px('head', 'head', 6, fur, ...head(64, -162, 24, [118, -214], [88, -222], 24)),
  ],
  eyes: hollowEyes(eyesAt(64, -162, 28, 'extra'), 'second'),
  head: [64, -162],
  mouth: [82, -144],
  center: [-20, -150],
  k: 0.86,
  dx: 16,
  dy: 0,
  motion: mo,
  anatomy: ['wings', 'floating', 'legs'],
  hook: 'long lamp-eyed forewings swept back like a glider over two hindwing tails that hang down like candle smoke',
});

/** Branch palette: dimmed cream fur, violet wisps and rings, gold disc, near-black plum wings. */
const umbraPal = { base: '#DCCB98', second: '#8C6FD8', accent: '#F4C64A', extra: '#2B2338' };

/**
 * Branch: the same moth, recoloured for the eclipse: near-black forewings spread wide in a
 * symmetric crescent with hooked crescent tips, violet-hemmed, over lavender wisp hindwings.
 */
const hauntumbra = form({
  id: 'hauntumbra',
  family,
  plan: 'moth',
  cls: 'l',
  palette: umbraPal,
  pieces: [
    px(
      'wingF',
      'wingF',
      1,
      {},
      pa(
        'extra',
        'M22 -150C52 -196 86 -236 120 -254C134 -260 144 -248 136 -234C128 -240 118 -240 110 -232C112 -194 92 -156 34 -132Z',
      ),
      mk(pa('second', 'M108 -232C108 -196 88 -160 30 -136L46 -112C96 -146 118 -186 128 -230Z')),
    ),
    px(
      'hind',
      'wingN',
      2,
      { role: 'feature' },
      pa('extra', 'M-2 -118C-50 -124 -94 -104 -96 -66C-78 -50 -36 -70 -4 -96Z'),
      mk(pa('second', 'M-96 -66C-78 -52 -58 -60 -42 -72C-62 -76 -82 -74 -96 -66Z')),
      wisp(-92, -66, 2.3, 40, 0.8, 6.5),
      wisp(-66, -60, 1.9, 36, -0.8, 6),
      wisp(-40, -72, 1.6, 30, 0.8, 5.5),
    ),
    px('legs', 'legFN', 3, {}, ...legs(14, -110, 1.05)),
    px('body', 'body', 4, fur, ...body(12, -134, 28, 30, [-10, -72], 21)),
    px(
      'fore',
      'wingN',
      5,
      { role: 'hook' },
      pa(
        'extra',
        'M8 -148C-24 -190 -64 -240 -108 -262C-124 -270 -136 -256 -128 -242C-120 -248 -108 -248 -100 -240C-112 -200 -112 -152 -86 -118C-52 -114 -16 -126 4 -134Z',
      ),
      mk(pa('second', 'M-100 -240C-112 -200 -112 -152 -86 -118L-58 -118C-84 -154 -86 -200 -82 -232Z')),
      ...veins(6, -144, [-98, -232], [-80, -128]),
      ...eyespot(-50, -184, 22, 'eclipse'),
    ),
    px('head', 'head', 6, fur, ...head(36, -166, 26, [84, -232], [56, -242], 24)),
  ],
  eyes: eyesAt(36, -166, 28, 'second'),
  head: [36, -166],
  mouth: [54, -148],
  center: [4, -140],
  k: 0.88,
  dx: 0,
  dy: 0,
  motion: mo,
  anatomy: ['wings', 'floating', 'legs'],
  hook: 'the pale furred moth recoloured for an eclipse: near-black forewings spread in a crescent with hooked tips, an eclipse eyespot (a violet ring and a dark disc over gold) and lavender wisp hindwings',
});

export default {
  provenance: provenance('content/families/hauntmite/brief.ts', 'P06', 2),
  arts: [hauntmite, hauntlamp, hauntcandle, hauntumbra],
} satisfies FormArtModule;
