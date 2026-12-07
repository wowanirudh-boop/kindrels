import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  feathers,
  form,
  lf,
  lw,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'sedgejab';
/** Sedge-green back plumage, cream breast and ruff straw, rust legs and face, dark seed-brown bill. */
const palette = { base: '#9BBE5A', second: '#F2E8C8', accent: '#C4532F', extra: '#6E4E2E' };
type XY = [number, number];
type Fill = 'base' | 'second' | 'accent' | 'extra';
const r1 = (v: number) => Math.round(v * 10) / 10;

/** A sedge-blade feather: a leaf, with a midrib seam when `rib` is set (a sub-part when `inner` is given). */
function blade(fill: Fill, base: XY, tip: XY, w: number, bend = 0, inner?: number, rib = true): Prim[] {
  const leaf = lf(fill, base[0], base[1], tip[0], tip[1], w, bend);
  const out = [inner === undefined ? leaf : sub(leaf, inner)];
  if (rib) {
    const mx = r1((base[0] + tip[0]) / 2 + bend * 0.3);
    const my = r1((base[1] + tip[1]) / 2);
    const ex = r1(base[0] + (tip[0] - base[0]) * 0.8);
    const ey = r1(base[1] + (tip[1] - base[1]) * 0.8);
    out.push(lw(`M${base[0]} ${base[1]}Q${mx} ${my} ${ex} ${ey}`, 0.6));
  }
  return out;
}

/** A fan of sedge blades rooted at `c`, from angle a0 to a1 (degrees, y down), no midribs. */
function fan(
  fill: Fill,
  c: XY,
  a0: number,
  a1: number,
  n: number,
  len: number,
  w: number,
  inner?: number,
): Prim[] {
  const out: Prim[] = [];
  for (let i = 0; i < n; i++) {
    const a = ((a0 + ((a1 - a0) * i) / Math.max(1, n - 1)) * Math.PI) / 180;
    const tip: XY = [r1(c[0] + Math.cos(a) * len), r1(c[1] + Math.sin(a) * len)];
    out.push(...blade(fill, c, tip, w, 0, i === 0 ? inner : (inner ?? 0.45), false));
  }
  return out;
}

/**
 * A wader leg in rust-orange: a feathered thigh, the bare shank and two long toes. A grounded
 * foot puts the toes on the ground line; a raised foot spreads them at `foot`.
 */
function leg(hip: XY, knee: XY, foot: XY, s: number, grounded = true): Prim[] {
  const tw = r1(13 * s);
  const ty = grounded ? r1(-tw / 2) : foot[1];
  return [
    el('base', r1((hip[0] + knee[0]) / 2), r1((hip[1] + knee[1]) / 2), r1(15 * s), r1(21 * s), 20),
    sub(ca('accent', knee[0], knee[1], foot[0], ty, 7 * s, 6.5 * s), 0.45),
    sub(lf('accent', foot[0] - 4, ty, r1(foot[0] + 30 * s), r1(ty + (grounded ? 0 : -8)), tw, -2), 0.45),
    sub(lf('accent', foot[0] + 4, ty, r1(foot[0] - 18 * s), ty, tw, 2), 0.45),
  ];
}

/** A small round head with a short straight jabbing bill (angle in degrees) and a mandible seam. */
function head(c: XY, r: number, bill: number, ang: number, bw: number): Prim[] {
  const a = (ang * Math.PI) / 180;
  const b0: XY = [r1(c[0] + Math.cos(a) * r * 0.55), r1(c[1] + Math.sin(a) * r * 0.55 + 3)];
  const tip: XY = [r1(b0[0] + Math.cos(a) * bill), r1(b0[1] + Math.sin(a) * bill)];
  return [
    ci('base', c[0], c[1], r),
    sub(el('second', r1(c[0] + r * 0.15), r1(c[1] + r * 0.5), r1(r * 0.6), r1(r * 0.38), 0), 0.5),
    sub(lf('extra', b0[0], b0[1], tip[0], tip[1], bw, 1), 0.5),
    lw(
      `M${r1(b0[0] + 3)} ${r1(b0[1] + 2)}L${r1(tip[0] - Math.cos(a) * 8)} ${r1(tip[1] - Math.sin(a) * 8 + 1)}`,
      0.7,
    ),
  ];
}

/** Scalloped back plumage: sedge-blade feathers with a midrib lying back along the body. */
const scallops = (at: XY[], len: number, w: number) =>
  at.flatMap(([x, y]) => blade('base', [x, y], [r1(x - len), r1(y + len * 0.2)], w, -3, 0.5));

/** A wing raised to spar: an arm covert from shoulder to wrist and primaries sweeping back like a scythe. */
function raisedWing(sh: XY, wr: XY, a: [number, number], len: number, n: number, fill: Fill): Prim[] {
  const mid: XY = [r1((sh[0] + wr[0]) / 2), r1((sh[1] + wr[1]) / 2)];
  return [
    ...feathers(fill, wr, a[0], a[1], n, len, 22, { shrink: 0.3, bend: 8 }),
    ...feathers('second', mid, a[0] - 16, a[1] - 26, 2, len * 0.6, 22, { shrink: 0.1, bend: 4 }),
    sub(lf('base', sh[0], sh[1], wr[0], wr[1], 32, -10), 0.55),
  ];
}

const sedgejab = form({
  id: 'sedgejab',
  family,
  plan: 'wader',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc('legsF', 'legFF', 1, ...leg([-18, -30], [-14, -18], [-20, 0], 0.8)),
    pc('tail', 'tail1', 2, ...fan('second', [-44, -62], 170, 192, 2, 24, 12)),
    px(
      'body',
      'body',
      3,
      { surface: 'fur', belly: { fill: 'second', depth: 0.45 } },
      el('base', -4, -60, 48, 38, -6),
      ...scallops([[-8, -88]], 26, 12),
    ),
    pc('legs', 'legFN', 4, ...leg([4, -30], [10, -18], [6, 0], 0.9)),
    pc('wing', 'wingN', 5, ...blade('base', [16, -74], [-36, -54], 28, -4, 0.55)),
    px('head', 'head', 6, { surface: 'fur' }, ...head([34, -102], 28, 26, 6, 13)),
    px(
      'hook',
      'crest',
      7,
      { surface: 'fur', role: 'hook' },
      ...blade('base', [30, -124], [-6, -146], 14, -4),
      ...blade('base', [34, -128], [6, -158], 14, -2),
      ...blade('base', [40, -128], [24, -160], 12, 2),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [34, -108],
      [52, -109],
    ],
    size: 22,
    iris: 'extra',
  },
  head: [34, -102],
  mouth: [80, -94],
  center: [-4, -60],
  motion: motion('bob', 'strike', 0.5, 0.03),
  anatomy: ['beak', 'wings', 'legs', 'tail'],
  hook: 'three downy sedge-blade tufts on the crown of a round chick crouched on big orange feet',
  batch: 'P13',
  k: 1.3,
  dx: -2,
});

const scythejab = form({
  id: 'scythejab',
  family,
  plan: 'wader',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc('wingF', 'wingF', 1, ...feathers('base', [26, -250], 186, 214, 2, 62, 22, { shrink: 0.2, bend: 6 })),
    pc('legsF', 'legFF', 1, ...leg([-12, -126], [-2, -72], [-10, 0], 1.3)),
    pc('tail', 'tail1', 2, ...fan('base', [-40, -128], 128, 150, 2, 40, 16)),
    px(
      'body',
      'body',
      3,
      { surface: 'fur', belly: { fill: 'second', depth: 0.4 } },
      el('base', -2, -150, 50, 34, -38),
      pa(
        'base',
        tube([
          [24, -176, 16],
          [36, -198, 13],
          [44, -214, 14],
        ]),
      ),
    ),
    pc('legs', 'legFN', 4, ...leg([10, -124], [40, -104], [58, -82], 1.3, false)),
    px(
      'wing',
      'wingN',
      5,
      { surface: 'fur', role: 'feature' },
      ...raisedWing([4, -164], [-8, -260], [160, 200], 88, 3, 'base'),
    ),
    px(
      'hook',
      'crest',
      6,
      { surface: 'fur', role: 'hook' },
      ...fan('second', [42, -200], 40, 110, 4, 40, 16, 0.45),
      ...fan('accent', [42, -200], 55, 95, 2, 28, 14),
    ),
    px(
      'head',
      'head',
      7,
      { surface: 'fur' },
      ...head([54, -226], 24, 36, 4, 15),
      ...blade('base', [44, -244], [26, -270], 13, -3, 0.5, false),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [54, -232],
      [69, -233],
    ],
    size: 24,
    iris: 'extra',
  },
  head: [54, -226],
  mouth: [100, -220],
  center: [-2, -150],
  motion: motion('bob', 'strike', 0.45, 0.03),
  anatomy: ['beak', 'wings', 'legs', 'tail'],
  hook: 'leaps to spar on long orange legs, a wing raised like a scythe over a first short collar of sedge blades',
  batch: 'P13',
  k: 0.8,
  dx: -10,
});

const stookjab = form({
  id: 'stookjab',
  family,
  plan: 'wader',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    pc('legsF', 'legFF', 1, ...leg([-38, -116], [-22, -64], [-34, 0], 1.15)),
    pc('tail', 'tail1', 2, ...fan('base', [-84, -164], 194, 216, 3, 44, 18)),
    px(
      'body',
      'body',
      3,
      { surface: 'fur', belly: { fill: 'second', depth: 0.34 } },
      el('base', -20, -152, 74, 44, 10),
      ...scallops(
        [
          [-14, -188],
          [-44, -190],
        ],
        34,
        14,
      ),
    ),
    pc('legs', 'legFN', 4, ...leg([0, -116], [20, -64], [10, 0], 1.2)),
    px(
      'wing',
      'wingN',
      5,
      { surface: 'fur' },
      ...feathers('base', [-50, -142], 148, 170, 3, 56, 20, { shrink: 0.2, bend: -4 }),
      sub(lf('base', 16, -176, -70, -130, 46, 6), 0.55),
      ...scallops([[-6, -160]], 30, 14),
    ),
    px(
      'hook',
      'crest',
      6,
      { surface: 'fur', role: 'hook' },
      ...fan('second', [62, -168], 50, 290, 10, 74, 28),
      ...fan('accent', [64, -168], 90, 250, 4, 40, 20),
    ),
    px(
      'head',
      'head',
      7,
      { surface: 'fur' },
      ...head([80, -176], 24, 32, 48, 16),
      sub(el('accent', 90, -174, 14, 12, 10), 0.5),
    ),
    px(
      'tufts',
      'crest',
      8,
      { surface: 'fur', role: 'feature' },
      ...blade('extra', [70, -194], [38, -228], 18, -6),
      ...blade('extra', [80, -198], [66, -238], 16, -4),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [78, -184],
      [94, -185],
    ],
    size: 24,
    iris: 'extra',
  },
  head: [80, -176],
  mouth: [114, -144],
  center: [-20, -152],
  motion: motion('bob', 'lunge', 0.35, 0.03),
  anatomy: ['beak', 'wings', 'legs', 'tail'],
  hook: 'a huge fanned stook of sedge-blade feathers round the head, two ear tufts swept back, hunched forward with the bill down',
  batch: 'P13',
  k: 0.88,
  dx: 8,
});

export default {
  provenance: provenance('content/families/sedgejab/brief.ts', 'P13', 2),
  arts: [sedgejab, scythejab, stookjab],
} satisfies FormArtModule;
