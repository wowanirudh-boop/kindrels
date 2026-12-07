import type { FormArt, FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  form,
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
  tuft,
} from '../../art/plans/kit';

type XY = [number, number];
const family = 'sporestar';
const batch = 'T23d';
/** Warm ochre hide, cream rosette spots and belly, moss-green spine fringe, deep blue display throat. */
const palette = {
  base: '#A0703C',
  second: '#FBF1DC',
  accent: '#6E9B3A',
  extra: '#56688F',
};
const r = (v: number) => Math.round(v * 10) / 10;

/** A sprawling lizard leg: upper limb to the elbow or knee, forearm to the foot, splayed toes. */
function leg(hip: XY, knee: XY, foot: XY, t: number, dir: 1 | -1, tr = 5.5): Prim[] {
  const [fx, fy] = foot;
  const toe = (dx: number, dy: number) =>
    sub(ca('base', fx, fy, r(fx + (dx * tr) / 5.5), r(fy + dy), tr, tr), 0.45);
  return [
    ca('base', hip[0], hip[1], knee[0], knee[1], t, r(t * 0.85)),
    ca('base', knee[0], knee[1], fx, fy, r(t * 0.85), r(t * 0.7)),
    toe(dir * 17, 0),
    toe(dir * 12, 3),
    toe(dir * -5, 3),
  ];
}

/** A pale star spot (the starred agama's mark): `n` blunt points round (x, y). */
function rosette(x: number, y: number, R: number, n: number, seed: number, rot = 0): Prim {
  // Uneven tips and notches (deterministic), squashed along the body and turned with it.
  const j = (i: number) => (Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453) % 1;
  const t = (rot * Math.PI) / 180;
  const P = (a: number, rr: number) => {
    const u = Math.cos(a) * rr * 1.15;
    const v = Math.sin(a) * rr * 0.85;
    return `${r(x + u * Math.cos(t) - v * Math.sin(t))} ${r(y + u * Math.sin(t) + v * Math.cos(t))}`;
  };
  const step = (2 * Math.PI) / n;
  const a0 = seed;
  let d = `M${P(a0 - step / 2, R * 0.6)}`;
  for (let i = 0; i < n; i++) {
    const a = a0 + step * i + Math.abs(j(i)) * step * 0.25;
    d += `Q${P(a, R * (0.95 + 0.3 * Math.abs(j(i + 7))))} ${P(a0 + step * (i + 0.5), R * (0.55 + 0.12 * Math.abs(j(i + 3))))}`;
  }
  return mk(pa('second', `${d}Z`));
}

/** A small pale dot between the rosettes. */
const dot = (x: number, y: number, rad: number) => mk(el('second', x, y, rad, rad));

/** Rough-tail spines: small keeled points standing off the tail's upper edge. */
const spines = (pts: [number, number, number][], h: number): Prim[] =>
  pts.map(([x, y, a]) => {
    const t = (a * Math.PI) / 180;
    const [ux, uy] = [Math.cos(t), Math.sin(t)];
    return sub(
      po('base', r(x - uy * 7), r(y + ux * 7), r(x + ux * h), r(y + uy * h), r(x + uy * 7), r(y - ux * 7)),
      0.45,
    );
  });

/** Moss and lichen fringe along the spine: green tufts rooted in the skin. */
const moss = (specs: [XY, XY, number][]): Prim[] => specs.map(([b, t, w]) => tuft('accent', b, t, 3, w));

const sporestar = form({
  id: 'sporestar',
  family,
  plan: 'saurian',
  cls: 'xs',
  palette,
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([36, -28], [58, -38], [68, -9], 8.5, 1, 6),
      ...leg([-36, -28], [-60, -38], [-58, -9], 9, -1, 6),
    ),
    px(
      'crest',
      'crest',
      2,
      { role: 'hook' },
      ...moss([
        [[34, -46], [26, -66], 22],
        [[8, -48], [0, -70], 24],
        [[-20, -46], [-28, -68], 24],
        [[-48, -38], [-60, -58], 20],
      ]),
    ),
    pc(
      'tail',
      'tail1',
      2,
      pa(
        'base',
        tube([
          [-52, -28, 16],
          [-86, -22, 12],
          [-112, -38, 9.5],
          [-118, -70, 8],
          [-102, -98, 7],
          [-82, -106, 6.5],
        ]),
      ),
      ...spines(
        [
          [-78, -35, -100],
          [-100, -38, -125],
          [-116, -58, -170],
        ],
        12,
      ),
    ),
    px(
      'body',
      'body',
      3,
      {},
      el('base', -4, -30, 62, 21, -2),
      rosette(-34, -35, 16, 7, 1.3),
      rosette(-1, -39, 19, 8, 2.1),
      rosette(32, -33, 14, 6, 0.7),
      rosette(-16, -19, 12, 6, 3.4),
      dot(14, -22, 6.5),
      dot(-54, -28, 6.5),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([30, -22], [50, -32], [58, -9], 9, 1, 6),
      ...leg([-32, -22], [-54, -34], [-48, -9], 9.5, -1, 6),
    ),
    px(
      'head',
      'head',
      5,
      {},
      ...spines(
        [
          [44, -46, -110],
          [56, -50, -100],
          [68, -54, -95],
        ],
        13,
      ),
      ca('base', 40, -32, 58, -38, 18, 16),
      el('base', 78, -40, 36, 15, -3),
      sub(el('base', 104, -37, 14, 9, 4), 0.5),
      lw('M114 -34Q96 -29 76 -33', 0.8),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [82, -48],
      [95, -49],
    ],
    size: 20,
  },
  head: [76, -40],
  mouth: [112, -34],
  center: [-4, -30],
  k: 0.9,
  dx: 10,
  motion: motion('breathe', 'lunge', 0.4, 0.025),
  anatomy: ['legs'],
  hook: 'a flat ochre rock agama basking, its back spotted with pale stars and fringed with moss',
  batch,
});

const sporegrove = form({
  id: 'sporegrove',
  family,
  plan: 'saurian',
  cls: 's',
  palette,
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([52, -74], [80, -50], [92, -10], 9.5, 1, 7),
      ...leg([-40, -40], [-66, -32], [-62, -10], 10, -1, 7),
    ),
    px(
      'crest',
      'crest',
      2,
      { role: 'hook' },
      ...moss([
        [[52, -96], [40, -126], 26],
        [[28, -84], [16, -116], 30],
        [[2, -70], [-10, -102], 30],
        [[-24, -56], [-38, -86], 28],
        [[-50, -44], [-66, -66], 24],
      ]),
    ),
    pc(
      'tail',
      'tail1',
      2,
      pa(
        'base',
        tube([
          [-48, -40, 17],
          [-90, -24, 13],
          [-122, -36, 10.5],
          [-132, -66, 9],
          [-118, -96, 8],
          [-96, -106, 7.5],
        ]),
      ),
      ...spines(
        [
          [-76, -38, -100],
          [-104, -38, -120],
          [-128, -54, -165],
        ],
        14,
      ),
    ),
    px(
      'body',
      'body',
      3,
      {},
      el('base', 2, -58, 64, 25, -22),
      rosette(-30, -47, 17, 7, 1.3, -22),
      rosette(2, -62, 20, 8, 2.1, -22),
      rosette(34, -77, 14, 6, 0.7, -22),
      rosette(-12, -34, 12, 6, 3.4, -22),
      dot(22, -54, 7),
      dot(-52, -40, 7),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([40, -78], [52, -46], [58, -10], 10, 1, 7),
      ...leg([-32, -34], [-56, -24], [-46, -10], 10.5, -1, 7),
    ),
    px(
      'head',
      'head',
      5,
      {},
      ...spines(
        [
          [52, -106, -120],
          [62, -116, -110],
          [74, -124, -100],
        ],
        15,
      ),
      ca('base', 46, -84, 66, -102, 21, 19),
      sub(el('extra', 80, -98, 19, 10, -40), 0.5),
      el('base', 92, -114, 37, 16, -16),
      sub(el('base', 116, -124, 15, 10, -12), 0.5),
      lw('M128 -122Q110 -108 88 -104', 0.8),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [94, -122],
      [107, -126],
    ],
    size: 23,
  },
  head: [90, -114],
  mouth: [126, -120],
  center: [2, -58],
  k: 0.82,
  dx: 4,
  motion: motion('breathe', 'lunge', 0.45, 0.03),
  anatomy: ['legs'],
  hook: 'reared up on straight forelegs mid head-bob, deep blue throat flushed, a thick moss crest along its star-spotted back',
  batch,
});

/**
 * Rig frame fix: a small cap behind the top of each eye. The eyes are this form's highest point,
 * and the frame counts an eye as `size / 2` while its outline reaches a little further.
 */
function eyeCap(a: FormArt): FormArt {
  const h = a.eyes.size / 2;
  const caps = a.eyes.at.map(([x, y]) => ci('base', x, y - h + 1, 6));
  const i = Math.max(
    0,
    a.pieces.findIndex((p) => p.bone === 'head'),
  );
  return { ...a, pieces: a.pieces.map((p, j) => (j === i ? { ...p, prims: [...p.prims, ...caps] } : p)) };
}

export default {
  provenance: provenance('content/families/sporestar/brief.ts', 'T23d', 3),
  arts: [sporestar, eyeCap(sporegrove)],
} satisfies FormArtModule;
