import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  earLeaf,
  el,
  form,
  lf,
  limb,
  lw,
  motion,
  muzzle,
  pa,
  pc,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'pinnabud';
/** Leaf-green fur, cream belly, pale lime leaf membranes, russet samara tail, nose and inner ears. */
const palette = { base: '#6FB24A', second: '#F4ECCB', accent: '#C6E46C', extra: '#A8642E' };
const fur = { surface: 'fur' } as const;
const r1 = (v: number) => Math.round(v * 10) / 10;
type XY = [number, number];

/** A leaf blade with a midrib and `n` pairs of side veins (gliding membrane). */
function blade(a: XY, b: XY, w: number, bend: number, n: number) {
  const out = [lf('accent', a[0], a[1], b[0], b[1], w, bend)];
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ux = (b[0] - a[0]) / len;
  const uy = (b[1] - a[1]) / len;
  // Perpendicular, and the bent midrib's control point.
  const nx = -uy;
  const ny = ux;
  const cx = mx + nx * bend;
  const cy = my + ny * bend;
  out.push(lw(`M${a[0]} ${a[1]}Q${r1(cx)} ${r1(cy)} ${r1(a[0] + (b[0] - a[0]) * 0.92)} ${r1(a[1] + (b[1] - a[1]) * 0.92)}`, 0.8));
  for (let i = 1; i <= n; i++) {
    const t = i / (n + 1);
    // A point on the midrib (quadratic) and veins angled towards the tip on both sides.
    const px0 = (1 - t) ** 2 * a[0] + 2 * (1 - t) * t * cx + t * t * b[0];
    const py0 = (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * cy + t * t * b[1];
    const half = (w / 2) * Math.sin(Math.PI * t) * 0.78;
    for (const sgn of [1, -1]) {
      const ex = px0 + nx * half * sgn + ux * half * 0.7;
      const ey = py0 + ny * half * sgn + uy * half * 0.7;
      out.push(lw(`M${r1(px0)} ${r1(py0)}L${r1(ex)} ${r1(ey)}`, 0.55));
    }
  }
  return out;
}

/**
 * A samara (winged seed) tail: a russet seed at the root and a one-sided veined wing sweeping to
 * the tip, its thick leading edge as a seam.
 */
function samara(root: XY, tip: XY, w: number, bend: number, seed: number) {
  const out = [
    lf('second', root[0], root[1], tip[0], tip[1], w, bend),
    sub(el('extra', root[0], root[1], seed, seed * 0.82, -30), 0.5),
  ];
  const len = Math.hypot(tip[0] - root[0], tip[1] - root[1]);
  const ux = (tip[0] - root[0]) / len;
  const uy = (tip[1] - root[1]) / len;
  const nx = -uy;
  const ny = ux;
  for (let i = 1; i <= 3; i++) {
    const t = 0.2 + i * 0.16;
    const sx = root[0] + ux * len * t * 0.55 - nx * w * 0.15;
    const sy = root[1] + uy * len * t * 0.55 - ny * w * 0.15;
    const ex = root[0] + ux * len * (t + 0.28) + nx * w * 0.18;
    const ey = root[1] + uy * len * (t + 0.28) + ny * w * 0.18;
    out.push(lw(`M${r1(sx)} ${r1(sy)}Q${r1((sx + ex) / 2 + nx * 6)} ${r1((sy + ey) / 2 + ny * 6)} ${r1(ex)} ${r1(ey)}`, 0.6));
  }
  return out;
}

const leg = (hip: XY, knee: XY, ankle: XY, thigh: number, shin: number, o: { haunch?: boolean } = {}) =>
  limb({ hip, knee, ankle, thigh, shin, fill: 'base', foot: 'paw', footFill: 'second', toes: 3, ...o });

const pinnabud = form({
  id: 'pinnabud',
  family,
  plan: 'quadruped',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...limb({
        hip: [-6, -60],
        knee: [14, -40],
        ankle: [4, -14],
        thigh: 16,
        shin: 9,
        fill: 'base',
        foot: 'sole',
        footFill: 'second',
        footLen: 40,
        haunch: false,
      }),
    ),
    px('tail', 'tail1', 2, { surface: 'matte', role: 'hook' }, ...samara([-56, -38], [-86, -196], 48, 14, 15)),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.3 } },
      el('base', -8, -86, 50, 64, -8),
      sub(tuft('base', [-50, -120], [-66, -130], 3, 22), 0.45),
    ),
    pc(
      'legs',
      'legBN',
      5,
      ...limb({
        hip: [-18, -56],
        knee: [8, -36],
        ankle: [-6, -14],
        thigh: 24,
        shin: 10,
        fill: 'base',
        foot: 'sole',
        footFill: 'second',
        footLen: 46,
        toes: 3,
      }),
    ),
    px('membrane', 'body', 6, { surface: 'matte' }, ...blade([34, -96], [-30, -22], 40, -10, 3)),
    pc(
      'arms',
      'legFN',
      7,
      ca('base', 16, -104, 34, -84, 9, 8),
      ca('base', 26, -110, 44, -90, 10, 9),
      sub(el('second', 48, -86, 12, 10, 0), 0.5),
    ),
    pc('ear', 'earN', 8, ...earLeaf('base', 'extra', [2, -196], [-8, -230], 30, -4)),
    px(
      'head',
      'head',
      9,
      fur,
      ci('base', 18, -162, 46),
      sub(tuft('base', [-12, -138], [-26, -122], 3, 24), 0.45),
      ...muzzle('second', 54, -144, 20, 15, { nose: 'extra', rot: -6 }),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [24, -170],
      [52, -172],
    ],
    size: 32,
  },
  head: [20, -164],
  mouth: [66, -140],
  center: [-8, -86],
  k: 1,
  motion: motion('breathe', 'pounce', 0.55, 0.04),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'a samara-wing tail standing up behind a round green squirrel with a leaf folded on its flank',
  batch: 'P11',
});

/**
 * A gliding membrane seen from below: one leaf blade stretched between the four paws, each edge
 * drawn taut (bowed in) between two paws, with a midrib along the body and veins to the corners.
 */
function sail(nf: XY, ff: XY, fh: XY, nh: XY, sag: number) {
  const P = (p: XY) => `${p[0]} ${p[1]}`;
  const mid = (a: XY, b: XY, t: number, toward: XY): string => {
    const m: XY = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    return `${r1(m[0] + (toward[0] - m[0]) * t)} ${r1(m[1] + (toward[1] - m[1]) * t)}`;
  };
  const c: XY = [(nf[0] + ff[0] + fh[0] + nh[0]) / 4, (nf[1] + ff[1] + fh[1] + nh[1]) / 4];
  return pa(
    'accent',
    `M${P(nf)}Q${mid(nf, ff, sag * 0.6, c)} ${P(ff)}Q${mid(ff, fh, sag, c)} ${P(fh)}Q${mid(fh, nh, sag * 0.6, c)} ${P(nh)}Q${mid(nh, nf, sag, c)} ${P(nf)}Z`,
  );
}

const pinnaglide = form({
  id: 'pinnaglide',
  family,
  plan: 'quadruped',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'wing',
      'wingN',
      1,
      { surface: 'matte', role: 'feature' },
      sail([108, -66], [82, -200], [-100, -204], [-112, -60], 0.62),
      lw('M30 -160Q60 -176 76 -194', 0.8),
      lw('M-40 -162Q-70 -180 -94 -198', 0.8),
      lw('M40 -100Q74 -86 100 -70', 0.8),
      lw('M-44 -98Q-80 -82 -106 -64', 0.8),
      lw('M54 -170L62 -160', 0.55),
      lw('M-64 -176L-70 -166', 0.55),
      lw('M74 -86L68 -96', 0.55),
      lw('M-78 -84L-72 -94', 0.55),
    ),
    pc(
      'legsF',
      'legFF',
      2,
      ca('base', 34, -140, 76, -186, 10, 8),
      sub(el('second', 80, -192, 11, 10, 0), 0.5),
      ca('base', -48, -140, -90, -190, 10, 8),
      sub(el('second', -96, -196, 12, 9, -30), 0.5),
    ),
    px('tail', 'tail1', 3, { surface: 'matte', role: 'hook' }, ...samara([-70, -128], [-122, -228], 42, -12, 16)),
    px(
      'body',
      'body',
      4,
      { ...fur, belly: { fill: 'second', depth: 0.4 } },
      el('base', -4, -128, 70, 34, -2),
      sub(tuft('base', [-58, -146], [-74, -156], 3, 20), 0.45),
    ),
    pc(
      'legs',
      'legFN',
      6,
      ca('base', 40, -112, 98, -76, 12, 9),
      sub(el('second', 104, -72, 13, 11, 0), 0.5),
      lw('M110 -76L114 -70', 0.6),
      sub(el('base', -46, -114, 28, 17, 30), 0.5),
      ca('base', -58, -106, -104, -70, 11, 9),
      sub(el('second', -112, -66, 16, 10, -30), 0.5),
    ),
    pc('ear', 'earN', 7, ...earLeaf('base', 'extra', [62, -176], [48, -210], 28, -4)),
    px(
      'head',
      'head',
      8,
      fur,
      ci('base', 74, -146, 38),
      sub(tuft('base', [46, -126], [34, -110], 3, 22), 0.45),
      ...muzzle('second', 104, -132, 18, 13, { nose: 'extra', rot: -8 }),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [80, -154],
      [104, -156],
    ],
    size: 28,
  },
  head: [76, -148],
  mouth: [116, -126],
  center: [-4, -126],
  k: 0.93,
  dy: 44,
  motion: motion('hover', 'swoop', 0.4, 0.04),
  anatomy: ['legs', 'tail', 'jaws', 'wings'],
  hook: 'a wide veined leaf blade spread from wrist to ankle, steered by a samara-wing tail',
  batch: 'P11',
});

/**
 * A compound-leaf membrane: the four-paw sail whose upper and lower edges are cut into leaflets,
 * each a pointed lobe sweeping back with its own vein. Returns the sail and the leaflet veins.
 */
function pinnateSail(nf: XY, ff: XY, fh: XY, nh: XY, n: number, depth: number, sag: number) {
  const P = (x: number, y: number) => `${r1(x)} ${r1(y)}`;
  const veins: string[] = [];
  // An edge from a to b, bowed towards the body by `sag` and cut into n lobes pointing `out`.
  const edge = (a: XY, b: XY, out: 1 | -1) => {
    let d = '';
    const at = (t: number): XY => [
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t + out * -sag * 4 * t * (1 - t),
    ];
    const back = b[0] < a[0] ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const t0 = i / n;
      const t1 = (i + 1) / n;
      const m = at((t0 + t1) / 2);
      const e = at(t1);
      const s = 0.75 + 0.25 * Math.sin(Math.PI * ((t0 + t1) / 2));
      const tip: XY = [m[0] - depth * 0.55 * s * (back === 1 ? -1 : 1) * -1, m[1] + out * depth * s];
      // The tip leans towards the tail (-x).
      tip[0] = m[0] - depth * 0.55 * s;
      const c1 = at(t0 + (t1 - t0) * 0.15);
      d += `Q${P(c1[0], c1[1] + out * depth * 0.7)} ${P(tip[0], tip[1])}Q${P(e[0] + 2, e[1] + out * depth * 0.35)} ${P(e[0], e[1])}`;
      veins.push(`M${P(m[0] + depth * 0.15, m[1] - out * depth * 0.25)}L${P(tip[0] + depth * 0.12, tip[1] - out * depth * 0.18)}`);
    }
    return d;
  };
  const c: XY = [(nf[0] + fh[0]) / 2, (nf[1] + fh[1]) / 2];
  const bow = (a: XY, b: XY): string => {
    const m: XY = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    return P(m[0] + (c[0] - m[0]) * 0.25, m[1] + (c[1] - m[1]) * 0.25);
  };
  const d = `M${P(...nf)}Q${bow(nf, ff)} ${P(...ff)}${edge(ff, fh, -1)}Q${bow(fh, nh)} ${P(...nh)}${edge(nh, nf, 1)}Z`;
  return [pa('accent', d), ...veins.map((v) => lw(v, 0.6))];
}

const pinnasail = form({
  id: 'pinnasail',
  family,
  plan: 'quadruped',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'wing',
      'wingN',
      1,
      { surface: 'matte', role: 'feature' },
      ...pinnateSail([112, -92], [88, -210], [-106, -214], [-118, -80], 4, 40, 14),
    ),
    pc(
      'legsF',
      'legFF',
      2,
      ca('base', 40, -158, 82, -204, 11, 9),
      sub(el('second', 88, -210, 12, 11, 0), 0.5),
      ca('base', -52, -150, -98, -208, 11, 9),
      sub(el('second', -106, -214, 13, 10, -30), 0.5),
    ),
    px('tail', 'tail1', 3, { surface: 'matte', role: 'hook' }, ...samara([-76, -134], [-134, -240], 46, -14, 18)),
    px(
      'body',
      'body',
      4,
      { ...fur, belly: { fill: 'second', depth: 0.4 } },
      el('base', -4, -136, 80, 38, -6),
      sub(tuft('base', [-66, -152], [-84, -162], 3, 22), 0.45),
      sub(tuft('base', [36, -170], [30, -186], 3, 26), 0.45),
    ),
    pc(
      'legs',
      'legFN',
      6,
      ca('base', 44, -124, 104, -94, 13, 10),
      sub(el('second', 110, -90, 14, 12, 0), 0.5),
      lw('M117 -94L121 -88', 0.6),
      sub(el('base', -52, -118, 32, 19, 30), 0.5),
      ca('base', -64, -110, -112, -82, 12, 10),
      sub(el('second', -120, -78, 17, 11, -30), 0.5),
    ),
    pc('ear', 'earN', 7, ...earLeaf('base', 'extra', [70, -196], [54, -232], 30, -4)),
    px(
      'head',
      'head',
      8,
      fur,
      ci('base', 82, -162, 40),
      sub(tuft('base', [52, -140], [40, -122], 3, 24), 0.45),
      ...muzzle('second', 114, -148, 19, 14, { nose: 'extra', rot: -10 }),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [88, -170],
      [112, -172],
    ],
    size: 28,
  },
  head: [84, -164],
  mouth: [126, -140],
  center: [-4, -136],
  k: 0.86,
  dy: 30,
  motion: motion('hover', 'swoop', 0.35, 0.04),
  anatomy: ['legs', 'tail', 'jaws', 'wings'],
  hook: 'a broad compound-leaf membrane of leaflets between its paws, steered by a samara-wing tail',
  batch: 'P11',
});

export default {
  provenance: provenance('content/families/pinnabud/brief.ts', 'P11', 1),
  arts: [pinnabud, pinnaglide, pinnasail],
} satisfies FormArtModule;
