import type { ArtPiece, FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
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
/** Dry straw-gold tumbleweed stems, a russet-tan face and belly, leaf-green sprouts, dark brown nose, claws and burrs. */
const palette = { base: '#D6B45E', second: '#9A5636', accent: '#4E9A36', extra: '#3E261A' };
const r = Math.round;
const rad = (d: number) => (d * Math.PI) / 180;

/**
 * A tumbleweed ball: a round tangle of dry stems at (cx, cy) with radii (rx, ry), its rim broken
 * into `n` rounded stem loops that bulge out by `bulge`, from angle a0 to a1 (degrees, y down);
 * closed along the chord between them.
 */
function ball(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  a0: number,
  a1: number,
  n: number,
  bulge: number,
): string {
  const P = (a: number, k: number) =>
    `${r(cx + Math.cos(rad(a)) * (rx * k))} ${r(cy + Math.sin(rad(a)) * (ry * k))}`;
  const kb = 1 + bulge / Math.min(rx, ry);
  let d = `M${P(a0, 1)}`;
  for (let i = 0; i < n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    const b = a0 + ((a1 - a0) * (i + 1)) / n;
    const s = (b - a) * 0.12;
    d += `C${P(a + s, kb)} ${P(b - s, kb * (i % 2 ? 1.04 : 0.98))} ${P(b, 1)}`;
  }
  return `${d}Z`;
}

/**
 * Tangled stems inside the ball: long crossing stem arcs drawn as heavy interior lines, so the coat
 * reads as a woven tumbleweed, not spines or a mat.
 */
function tangle(cx: number, cy: number, rx: number, ry: number): Prim[] {
  const arcs: [number, number, number, number][] = [
    [-170, -20, 0.8, 0.3],
    [-220, -95, 0.72, -0.34],
    [-130, 30, 0.6, 0.4],
    [-60, 170, 0.62, 0.36],
    [140, 250, 0.7, -0.3],
    [-100, -200, 0.45, 0.5],
  ];
  return arcs.map(([a, b, k, bend]) => {
    const p: [number, number] = [cx + Math.cos(rad(a)) * rx * k, cy + Math.sin(rad(a)) * ry * k];
    const q: [number, number] = [cx + Math.cos(rad(b)) * rx * k, cy + Math.sin(rad(b)) * ry * k];
    const m: [number, number] = [
      (p[0] + q[0]) / 2 - (q[1] - p[1]) * bend,
      (p[1] + q[1]) / 2 + (q[0] - p[0]) * bend,
    ];
    return lw(`M${r(p[0])} ${r(p[1])}Q${r(m[0])} ${r(m[1])} ${r(q[0])} ${r(q[1])}`, 1.2);
  });
}

/** A loose stem loop springing out of the rim: an open curl of tube. */
function loop(x: number, y: number, R: number, a0: number, dir: 1 | -1, w = 7): Prim {
  const pts: [number, number, number][] = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const a = rad(a0) + dir * t * Math.PI * 1.55;
    const rr = R * (1 - t * 0.45);
    pts.push([r(x + Math.cos(a) * rr), r(y + Math.sin(a) * rr), w - t * 1.5]);
  }
  return sub(pa('base', tube(pts)), 0.5);
}

/** A leaf sprout on a stem tip, with a midrib. */
const sprout = (x: number, y: number, x2: number, y2: number, w: number) => [
  sub(lf('accent', x, y, x2, y2, w, 3), 0.5),
  lw(`M${x} ${y}L${r(x + (x2 - x) * 0.8)} ${r(y + (y2 - y) * 0.8)}`, 0.6),
];

/** A hooked seed burr: a dark spiky ball with a seam. */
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

/** The face: an ear, a round russet head and a long pointed snout with a dark nose. */
const face = (hx: number, hy: number, hr: number, sx: number, sy: number, z = 6): ArtPiece[] => [
  pc(
    'ear',
    'earN',
    z - 1,
    el('second', r(hx - hr * 0.3), r(hy - hr * 0.8), r(hr * 0.32), r(hr * 0.36), -20),
    mk(el('extra', r(hx - hr * 0.26), r(hy - hr * 0.76), r(Math.max(8.5, hr * 0.17)), r(hr * 0.21), -20)),
  ),
  px(
    'head',
    'head',
    z,
    { surface: 'fur' },
    ci('second', hx, hy, hr),
    pa(
      'second',
      `M${r(hx + hr * 0.2)} ${r(hy - hr * 0.62)}Q${r(sx - hr * 0.5)} ${r(sy - hr * 0.42)} ${sx} ${sy}Q${r(sx - hr * 0.3)} ${r(sy + hr * 0.55)} ${r(hx + hr * 0.1)} ${r(hy + hr * 0.82)}Z`,
    ),
    sub(ci('extra', sx - 2, sy, Math.max(9, hr * 0.21)), 0.45),
    ln(
      `M${r(sx - hr * 0.3)} ${r(sy + hr * 0.3)}Q${r(sx - hr * 0.6)} ${r(sy + hr * 0.45)} ${r(sx - hr * 0.85)} ${r(sy + hr * 0.3)}`,
    ),
    lw(
      `M${r(hx - hr * 0.6)} ${r(hy - hr * 0.5)}Q${r(hx - hr * 0.75)} ${r(hy)} ${r(hx - hr * 0.5)} ${r(hy + hr * 0.6)}`,
      0.6,
    ),
  ),
];

/** A short clawed foot. */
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

/** Hurlbur: a round tumbleweed ball of dry stems with leaf sprouts, a long snout and tiny feet poking out. */
const hurlbur = form({
  id: 'hurlbur',
  family,
  plan: 'round',
  surface: 'fur',
  cls: 'xs',
  palette,
  pieces: [
    pc(
      'feetF',
      'legBN',
      1,
      ...foot('second', [-44, -30], 12).slice(0, 3),
      ...foot('second', [30, -30], 12).slice(0, 3),
    ),
    px('body', 'body', 2, { surface: 'fur' }, el('second', 0, -36, 64, 30)),
    pc('feet', 'legFN', 3, ...foot('second', [-24, -26], 12.5), ...foot('second', [48, -26], 12.5)),
    px(
      'coat',
      'body',
      4,
      { surface: 'matte', role: 'hook' },
      pa('base', ball(-18, -96, 82, 78, -10, 330, 15, 10)),
      ...tangle(-18, -96, 82, 78),
      loop(-94, -150, 18, 180, 1),
      loop(40, -172, 16, 250, -1),
      loop(-108, -60, 15, 140, -1),
      ...sprout(-20, -174, 2, -212, 24),
      ...sprout(-82, -148, -118, -172, 22),
      ...sprout(44, -150, 78, -172, 22),
    ),
    ...face(64, -64, 38, 128, -50),
  ],
  eyes: {
    style: 'round',
    at: [
      [74, -78],
      [96, -80],
    ],
    size: 24,
  },
  head: [64, -64],
  mouth: [112, -38],
  center: [-14, -90],
  k: 0.92,
  dx: -2,
  motion: motion('bob', 'pounce', 0.55, 0.04),
  anatomy: ['legs', 'claws'],
  hook: 'a round tumbleweed ball of dry gold stems with green leaf sprouts, a long snout poking out in front',
});

/** A long running leg: haunch, shin and a clawed paw. */
const runLeg = (
  fill: 'second' | 'base',
  hip: [number, number],
  knee: [number, number],
  ankle: [number, number],
  t: number,
) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.8,
    fill,
    foot: 'paw',
    toes: 2,
    claws: 'extra',
    footLen: t * 2,
  });

/**
 * Hurlbramble: grown long-legged, it bounds along on all fours at full stretch under a great
 * tumbleweed of stems with hooked seed burrs, loose bramble streamers blowing out behind, and a
 * bramble whip tail.
 */
const hurlbramble = form({
  id: 'hurlbramble',
  family,
  plan: 'round',
  surface: 'fur',
  cls: 'm',
  palette,
  pieces: [
    px(
      'tail',
      'tail1',
      0,
      { surface: 'matte', role: 'feature' },
      pa(
        'base',
        tube([
          [-70, -100, 12],
          [-120, -86, 10],
          [-160, -104, 9],
          [-176, -138, 8],
          [-158, -160, 7],
          [-138, -150, 6],
        ]),
      ),
      ...burr(-126, -88, 13),
      ...sprout(-160, -158, -184, -184, 18),
    ),
    pc(
      'legsF',
      'legBF',
      1,
      ...runLeg('second', [-46, -92], [-76, -62], [-112, -36], 18),
      ...runLeg('second', [58, -96], [92, -84], [122, -50], 18),
    ),
    px(
      'body',
      'body',
      2,
      { surface: 'fur' },
      el('second', 4, -94, 82, 38, -6),
      lw('M-40 -66Q4 -54 52 -66', 0.6),
    ),
    px(
      'coat',
      'body',
      3,
      { surface: 'matte', role: 'hook' },
      pa('base', ball(-14, -150, 96, 80, -20, 330, 17, 12)),
      ...tangle(-14, -150, 96, 80),
      loop(-112, -196, 20, 180, 1),
      loop(-118, -122, 18, 140, -1),
      loop(34, -232, 18, 250, -1),
      ...burr(-62, -186, 14),
      ...burr(4, -206, 13),
      ...sprout(-24, -232, 0, -272, 26),
      ...sprout(-96, -212, -132, -240, 25),
      ...sprout(56, -200, 94, -224, 24),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...runLeg('second', [-30, -84], [-58, -48], [-96, -22], 19),
      ...runLeg('second', [70, -86], [106, -64], [140, -28], 19),
    ),
    ...face(94, -128, 38, 162, -112, 6),
  ],
  eyes: {
    style: 'keen',
    at: [
      [104, -142],
      [127, -144],
    ],
    size: 30,
  },
  head: [94, -128],
  mouth: [148, -100],
  center: [-6, -120],
  k: 0.66,
  dx: 4,
  motion: motion('bob', 'pounce', 0.45, 0.035),
  anatomy: ['legs', 'claws'],
  hook: 'a long-legged runner bounding under a great tumbleweed of gold stems and seed burrs',
});

export default {
  provenance: provenance('content/families/hurlbur/brief.ts', 'P06', 1),
  arts: growingStages([hurlbur, hurlbramble], ['hurlspine', 14, 0.9581, -3, -1, 'm']),
} satisfies FormArtModule;
