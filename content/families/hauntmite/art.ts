import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  form,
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
      sub(ci('base', x + rr * 0.32, y - rr * 0.18, rr * 0.86), 0.4),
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
      pa('base', 'M22 -126C20 -176 0 -220 -40 -232C-58 -196 -40 -150 10 -116Z'),
      pa('base', 'M10 -104C-20 -110 -60 -96 -74 -72C-56 -62 -20 -74 6 -94Z'),
    ),
    px('legs', 'legFN', 2, {}, ...legs(16, -92, 1)),
    px('body', 'body', 3, fur, ...body(16, -112, 30, 26, [-44, -66], 20)),
    px(
      'hind',
      'wingN',
      4,
      { role: 'feature' },
      pa(
        'base',
        'M2 -106C-40 -124 -96 -118 -108 -88C-112 -68 -98 -56 -86 -60L-72 -44L-62 -64C-42 -76 -16 -86 2 -96Z',
      ),
      mk(pa('second', 'M-112 -80C-104 -64 -96 -58 -86 -60L-72 -44L-62 -64C-74 -66 -94 -70 -112 -80Z')),
      wisp(-86, -60, 2.2, 34, 0.7, 6),
      wisp(-72, -46, 1.9, 34, 0.7, 6),
      ...veins(0, -102, [-90, -96], [-70, -66]),
    ),
    px(
      'fore',
      'wingN',
      5,
      { role: 'hook' },
      pa('base', 'M10 -128C-6 -190 -56 -234 -102 -226C-120 -190 -100 -146 -4 -110Z'),
      mk(pa('second', 'M-102 -226C-120 -190 -100 -146 -50 -122C-78 -150 -86 -190 -66 -230Z')),
      ...veins(4, -124, [-24, -212], [-84, -150]),
      ...eyespot(-50, -180, 21, 'dot'),
    ),
    px('head', 'head', 6, fur, ...head(54, -118, 28, [100, -196], [62, -200], 22)),
  ],
  eyes: {
    style: 'compound',
    at: [
      [62, -122],
      [76, -118],
    ],
    size: 34,
    iris: 'extra',
  },
  head: [52, -118],
  mouth: [72, -104],
  center: [-10, -120],
  k: 1,
  dx: 0,
  dy: 0,
  motion: mo,
  anatomy: ['wings', 'floating', 'legs'],
  hook: 'a pale furred moth with a big glowing gold eyespot on each forewing and wisp-frayed hindwings',
});

/** Lamp-stage forewing and body used by Hauntlamp and Hauntcandle. */
const lampBody = (sc: number) => [
  px('legs', 'legFN', 2, {}, ...legs(16, -92, sc)),
  px('body', 'body', 3, fur, ...body(16, -112, 32, 28, [-52, -62], 22)),
];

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
      pa('base', 'M24 -128C22 -184 0 -232 -44 -246C-64 -206 -44 -152 12 -116Z'),
      pa('base', 'M10 -104C-20 -112 -66 -100 -82 -72C-62 -60 -22 -74 6 -94Z'),
    ),
    ...lampBody(1.1),
    px(
      'hind',
      'wingN',
      4,
      { role: 'feature' },
      pa(
        'base',
        'M2 -106C-44 -128 -108 -124 -120 -88C-124 -64 -108 -52 -96 -56L-86 -34L-72 -52L-58 -38L-52 -64C-36 -76 -14 -86 2 -96Z',
      ),
      mk(
        pa(
          'second',
          'M-123 -78C-118 -62 -106 -54 -96 -56L-86 -34L-72 -52L-58 -38L-52 -64C-70 -68 -100 -66 -123 -78Z',
        ),
      ),
      wisp(-96, -57, 2.3, 38, 0.7, 6),
      wisp(-86, -36, 2.0, 40, -0.7, 6),
      wisp(-58, -40, 1.7, 38, 0.7, 6),
      ...veins(0, -102, [-104, -100], [-80, -64]),
    ),
    px(
      'fore',
      'wingN',
      5,
      { role: 'hook' },
      pa('base', 'M10 -128C-4 -196 -60 -246 -116 -238C-136 -196 -112 -146 -4 -110Z'),
      mk(pa('second', 'M-116 -238C-136 -196 -112 -146 -52 -122C-88 -150 -98 -196 -78 -242Z')),
      ...veins(4, -124, [-28, -222], [-94, -152]),
      ...eyespot(-58, -186, 19, 'lamp'),
    ),
    px('head', 'head', 6, fur, ...head(58, -120, 26, [108, -206], [70, -212], 24)),
  ],
  eyes: {
    style: 'compound',
    at: [
      [66, -124],
      [79, -120],
    ],
    size: 30,
    iris: 'extra',
  },
  head: [58, -120],
  mouth: [78, -104],
  center: [-12, -124],
  k: 0.92,
  dx: 10,
  dy: -12,
  motion: mo,
  anatomy: ['wings', 'floating', 'legs'],
  hook: 'broad pale wings whose gold eyespots glow like lamps ringed with radial star points',
});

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
      pa('base', 'M24 -130C24 -194 6 -244 -36 -262C-60 -220 -44 -156 12 -116Z'),
      pa('base', 'M10 -104C-20 -112 -66 -100 -82 -72C-62 -60 -22 -74 6 -94Z'),
    ),
    ...lampBody(1.1),
    px(
      'hind',
      'wingN',
      4,
      { role: 'feature' },
      ...smoke(-92, -74, 2.15, 70, 12, 11),
      ...smoke(-62, -76, 1.85, 66, -11, 10.5),
      pa(
        'base',
        'M2 -106C-44 -128 -104 -124 -114 -94C-116 -76 -100 -66 -84 -70L-58 -72C-36 -78 -14 -86 2 -96Z',
      ),
      mk(pa('second', 'M-117 -84C-110 -70 -98 -68 -84 -70L-58 -72C-76 -86 -100 -92 -117 -96Z')),
      ...veins(0, -102, [-100, -100], [-74, -74]),
    ),
    px(
      'fore',
      'wingN',
      5,
      { role: 'hook' },
      pa('base', 'M10 -130C0 -206 -50 -262 -112 -258C-132 -210 -110 -150 -4 -110Z'),
      mk(pa('second', 'M-112 -258C-132 -210 -110 -150 -52 -122C-86 -154 -94 -206 -72 -262Z')),
      ...veins(4, -124, [-26, -240], [-92, -156]),
      ...eyespot(-56, -196, 20, 'lamp'),
    ),
    px('head', 'head', 6, fur, ...head(58, -120, 26, [112, -214], [72, -222], 26)),
  ],
  eyes: {
    style: 'compound',
    at: [
      [66, -124],
      [79, -120],
    ],
    size: 30,
    iris: 'extra',
  },
  head: [58, -120],
  mouth: [78, -104],
  center: [-12, -128],
  k: 0.85,
  dx: 16,
  dy: -14,
  motion: mo,
  anatomy: ['wings', 'floating', 'legs'],
  hook: 'lamp-eyed pale wings over two long hindwing tails that twist down like candle smoke',
});

const hauntumbra = form({
  id: 'hauntumbra',
  family,
  plan: 'moth',
  cls: 'l',
  palette: { base: '#3C3527', second: '#7F66C9', accent: '#F4DA86', extra: '#F1E4B0' },
  pieces: [
    px(
      'wingF',
      'wingF',
      1,
      {},
      pa('base', 'M24 -128C22 -184 4 -236 -36 -254C-34 -244 -38 -236 -46 -232C-62 -196 -44 -150 12 -116Z'),
      pa('base', 'M10 -104C-20 -112 -66 -100 -82 -72C-62 -60 -22 -74 6 -94Z'),
    ),
    ...lampBody(1.1),
    px(
      'hind',
      'wingN',
      4,
      { role: 'feature' },
      pa(
        'base',
        'M2 -106C-44 -128 -110 -126 -124 -92Q-108 -88 -112 -70Q-94 -74 -92 -56Q-76 -66 -64 -52C-44 -72 -16 -86 2 -96Z',
      ),
      mk(
        pa(
          'second',
          'M-126 -86Q-108 -88 -112 -70Q-94 -74 -92 -56Q-76 -66 -64 -52C-70 -70 -100 -84 -126 -96Z',
        ),
      ),
      wisp(-64, -53, 1.6, 40, 2, 7, 'base'),
      ...veins(0, -102, [-108, -98], [-84, -66]),
    ),
    px(
      'fore',
      'wingN',
      5,
      { role: 'hook' },
      pa(
        'base',
        'M10 -128C-4 -196 -56 -250 -112 -250C-120 -250 -128 -244 -134 -234C-122 -236 -110 -232 -110 -222C-128 -186 -108 -144 -4 -110Z',
      ),
      mk(pa('second', 'M-112 -230C-126 -190 -106 -146 -52 -122C-86 -150 -94 -196 -80 -238Z')),
      ...veins(4, -124, [-30, -226], [-94, -150]),
      ...eyespot(-58, -188, 20, 'eclipse'),
    ),
    px(
      'head',
      'head',
      6,
      fur,
      ...head(58, -120, 26, [108, -206], [70, -212], 24),
      sub(tuft('extra', [40, -104], [26, -84], 4, 30), 0.45),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [66, -124],
      [78, -120],
    ],
    size: 28,
    iris: 'second',
  },
  head: [58, -120],
  mouth: [78, -104],
  center: [-12, -124],
  k: 0.93,
  dx: 8,
  dy: 0,
  motion: mo,
  anatomy: ['wings', 'floating', 'legs'],
  hook: 'near-black hook-tipped wings, each with an eclipse eyespot: a violet ring and a dark disc over gold',
});

export default {
  provenance: provenance('content/families/hauntmite/brief.ts', 'P06', 1),
  arts: [hauntmite, hauntlamp, hauntcandle, hauntumbra],
} satisfies FormArtModule;
