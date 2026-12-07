import type { ArtPiece, FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ci,
  el,
  form,
  lf,
  limb,
  ln,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'hurlbur';
/** Yellow-green stems, a cream face and belly, leaf-green sprouts, dark brown nose, claws and burrs. */
const palette = { base: '#A7B04A', second: '#EFE3C2', accent: '#5E9A34', extra: '#6A4630' };
const r = Math.round;
const rad = (d: number) => (d * Math.PI) / 180;

/**
 * A stem coat: springy stem tips around an arc of an ellipse (angles in degrees, y down), each tip
 * leaning back (towards -x) like windswept stems; closed along the lower chord.
 */
function coat(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  a0: number,
  a1: number,
  n: number,
  tip: number,
  lean: number,
): string {
  const P = (a: number, k: number) =>
    `${r(cx + Math.cos(rad(a)) * rx * k)} ${r(cy + Math.sin(rad(a)) * ry * k)}`;
  let d = `M${P(a0, 1)}`;
  for (let i = 0; i < n; i++) {
    const a = a0 + ((a1 - a0) * (i + 0.5)) / n;
    const b = a0 + ((a1 - a0) * (i + 1)) / n;
    const k = 1 + tip / Math.min(rx, ry);
    d += `Q${P(a - lean * 0.3, k * 0.98)} ${P(a + lean, k)}Q${P(b - lean * 0.2, 1.02)} ${P(b, 1)}`;
  }
  return `${d}Q${r(cx + rx * 0.1)} ${r(cy + ry * 0.95)} ${P(a0, 1)}Z`;
}

/** Stem seams: curved lines from inside the coat out towards the tips. */
const stems = (cx: number, cy: number, rx: number, ry: number, angles: number[]) =>
  angles.map((a) => {
    const c = Math.cos(rad(a));
    const s = Math.sin(rad(a));
    return lw(
      `M${r(cx + c * rx * 0.45)} ${r(cy + s * ry * 0.45)}Q${r(cx + c * rx * 0.75 + 8)} ${r(cy + s * ry * 0.72)} ${r(cx + c * rx * 0.95)} ${r(cy + s * ry * 0.96)}`,
      0.6,
    );
  });

/** A leaf sprout on a stem tip, with a midrib. */
const sprout = (x: number, y: number, x2: number, y2: number, w: number) => [
  sub(lf('accent', x, y, x2, y2, w, 3), 0.5),
  lw(`M${x} ${y}L${r(x + (x2 - x) * 0.8)} ${r(y + (y2 - y) * 0.8)}`, 0.6),
];

/** A short clawed hedgehog foot. */
const foot = (fill: 'second' | 'base', hip: [number, number], t: number) =>
  limb({
    hip,
    knee: [hip[0] + 4, hip[1] + t * 1.2],
    ankle: [hip[0] + 4, -t * 0.9],
    thigh: t,
    shin: t * 0.78,
    fill,
    foot: 'paw',
    toes: 3,
    claws: 'extra',
    footLen: t * 2.4,
  });

interface Hog {
  /** Coat centre and radii. */
  c: [number, number, number, number];
  /** Coat tips: count, length, lean. */
  tips: [number, number, number];
  /** Head (face) centre and radius; snout tip. */
  h: [number, number, number];
  snout: [number, number];
  feet: number;
  extras: ArtPiece[];
  sprouts: number[][];
  curls?: Prim[];
}

function hog(o: Hog): ArtPiece[] {
  const [cx, cy, rx, ry] = o.c;
  const [hx, hy, hr] = o.h;
  const [sx, sy] = o.snout;
  const t = o.feet;
  return [
    pc(
      'feetF',
      'legBN',
      1,
      ...foot('base', [cx - rx * 0.35, -t * 2.6], t).slice(0, 3),
      ...foot('base', [hx - hr * 0.1, -t * 2.6], t).slice(0, 3),
    ),
    px(
      'body',
      'body',
      2,
      { surface: 'fur' },
      el('second', r(cx + rx * 0.2), r(-ry * 0.62), r(rx * 0.86), r(ry * 0.6)),
      lw(
        `M${r(cx - rx * 0.4)} ${r(-ry * 0.3)}Q${r(cx + rx * 0.1)} ${r(-ry * 0.1)} ${r(cx + rx * 0.6)} ${r(-ry * 0.32)}`,
        0.6,
      ),
    ),
    pc(
      'feet',
      'legFN',
      3,
      ...foot('second', [cx - rx * 0.5, -t * 2.2], t),
      ...foot('second', [hx - hr * 0.3, -t * 2.2], t),
    ),
    px(
      'coat',
      'body',
      4,
      { surface: 'matte', role: 'hook' },
      pa('base', coat(cx, cy, rx, ry, -14, -228, o.tips[0], o.tips[1], o.tips[2])),
      sub(
        pa(
          'base',
          coat(
            cx + rx * 0.06,
            cy + ry * 0.14,
            rx * 0.78,
            ry * 0.74,
            -24,
            -210,
            o.tips[0] - 3,
            o.tips[1] * 0.8,
            o.tips[2],
          ),
        ),
        0.5,
      ),
      ...(o.curls ?? []),
      ...stems(cx, cy, rx, ry, [-150, -100, -50]),
      ...o.sprouts.flatMap(([a, b, c2, d, w]) =>
        sprout(a as number, b as number, c2 as number, d as number, w as number),
      ),
    ),
    ...o.extras,
    pc(
      'ear',
      'earN',
      5,
      el('second', r(hx - hr * 0.35), r(hy - hr * 0.78), r(hr * 0.3), r(hr * 0.34), -20),
      mk(el('extra', r(hx - hr * 0.3), r(hy - hr * 0.74), r(Math.max(7.5, hr * 0.16)), r(hr * 0.2), -20)),
    ),
    px(
      'head',
      'head',
      6,
      { surface: 'fur' },
      ci('second', hx, hy, hr),
      pa(
        'second',
        `M${r(hx + hr * 0.2)} ${r(hy - hr * 0.62)}Q${r(sx - hr * 0.5)} ${r(sy - hr * 0.5)} ${sx} ${sy}Q${r(sx - hr * 0.3)} ${r(sy + hr * 0.62)} ${r(hx + hr * 0.1)} ${r(hy + hr * 0.82)}Z`,
      ),
      sub(ci('extra', sx - 2, sy, Math.max(9, hr * 0.2)), 0.45),
      ln(
        `M${r(sx - hr * 0.3)} ${r(sy + hr * 0.3)}Q${r(sx - hr * 0.6)} ${r(sy + hr * 0.45)} ${r(sx - hr * 0.85)} ${r(sy + hr * 0.3)}`,
      ),
      lw(
        `M${r(hx - hr * 0.6)} ${r(hy - hr * 0.5)}Q${r(hx - hr * 0.75)} ${r(hy)} ${r(hx - hr * 0.5)} ${r(hy + hr * 0.6)}`,
        0.6,
      ),
    ),
  ];
}

const H1: Hog = {
  c: [-24, -104, 92, 78],
  tips: [10, 30, 12],
  h: [56, -82, 44],
  snout: [128, -66],
  feet: 13.5,
  extras: [],
  sprouts: [
    [-30, -196, -10, -222, 18],
    [-110, -150, -138, -160, 16],
  ],
};
const hurlbur = form({
  id: 'hurlbur',
  family,
  plan: 'round',
  surface: 'fur',
  cls: 'xs',
  palette,
  pieces: hog(H1),
  eyes: {
    style: 'round',
    at: [
      [70, -96],
      [94, -98],
    ],
    size: 24,
  },
  head: [56, -82],
  mouth: [110, -56],
  center: [-10, -96],
  k: 0.83,
  dx: 4,
  motion: motion('bob', 'pounce', 0.55, 0.04),
  anatomy: ['legs', 'claws'],
  hook: 'a hedgehog whose spines are a dome of springy green-gold stems with leaf sprouts',
});

/** A hooked seed burr: a brown spiky ball with a seam. */
const burr = (x: number, y: number, s: number) => {
  const pts: number[] = [];
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8;
    const k = i % 2 ? s * 0.62 : s;
    pts.push(r(x + Math.cos(a) * k), r(y + Math.sin(a) * k));
  }
  return [
    sub(po('extra', ...pts), 0.45),
    lw(
      `M${r(x - s * 0.35)} ${r(y - s * 0.2)}Q${x} ${r(y + s * 0.25)} ${r(x + s * 0.35)} ${r(y - s * 0.2)}`,
      0.6,
    ),
  ];
};

/** A bramble stem curling out of the coat into a loop. */
function curl(x: number, y: number, R: number, a0: number, dir: 1 | -1): Prim {
  const pts: [number, number, number][] = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const a = rad(a0) + dir * t * Math.PI * 1.6;
    const rr = R * (1 - t * 0.5);
    pts.push([r(x + Math.cos(a) * rr), r(y + Math.sin(a) * rr), 6.8 - t * 0.2]);
  }
  return sub(pa('base', tube(pts)), 0.5);
}

const H2: Hog = {
  c: [-20, -132, 106, 106],
  tips: [12, 36, 12],
  h: [76, -80, 40],
  snout: [144, -64],
  feet: 15,
  extras: [
    px(
      'burrs',
      'body',
      4.5,
      { surface: 'matte', role: 'feature' },
      ...burr(-60, -170, 15),
      ...burr(6, -196, 13),
      ...burr(-96, -112, 13),
      ...burr(-14, -130, 12),
    ),
  ],
  curls: [curl(-150, -150, 26, 0, -1), curl(-86, -250, 24, 90, 1), curl(40, -232, 20, 150, 1)],
  sprouts: [
    [-48, -240, -26, -262, 18],
    [-130, -176, -160, -186, 16],
    [44, -218, 66, -236, 15],
  ],
};
const hurlbramble = form({
  id: 'hurlbramble',
  family,
  plan: 'round',
  surface: 'fur',
  cls: 'm',
  palette,
  pieces: hog(H2),
  eyes: {
    style: 'round',
    at: [
      [88, -94],
      [111, -96],
    ],
    size: 25,
  },
  head: [72, -84],
  mouth: [126, -56],
  center: [-10, -120],
  k: 0.73,
  dx: 6,
  motion: motion('bob', 'pounce', 0.45, 0.035),
  anatomy: ['legs', 'claws'],
  hook: 'a big bramble ball of long curling stems with seed burrs, on a hedgehog with a long snout',
});

export default {
  provenance: provenance('content/families/hurlbur/brief.ts', 'P06', 1),
  arts: [hurlbur, hurlbramble],
} satisfies FormArtModule;
