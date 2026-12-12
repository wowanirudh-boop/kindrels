import type { ArtPiece, FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ca, claws, form, lf, lw, motion, pa, po, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'vowpetal';
/** Orchid pink, petal white, violet heart-petal accent, leaf-green eyes. */
const palette = { base: '#E08CB8', second: '#FAF0F4', accent: '#8E5CC8', extra: '#7CC88A' };
const petal = { surface: 'glossy' } as const;
type XY = [number, number];

/**
 * A thin walking leg: a tapering femur with a flat petal lobe along it (the family hook), a
 * tapering tibia and a short tarsus. No knee balls: each segment overlaps the last with a seam.
 */
const petalLeg = (hip: XY, knee: XY, foot: XY, lobe: number, side: 1 | -1) => {
  const ank: XY = [foot[0] + (foot[0] - knee[0]) * 0.05, foot[1] - 12];
  const toe: XY = [foot[0] + (foot[0] > hip[0] ? 14 : -14), foot[1]];
  const mx = (hip[0] + knee[0]) / 2;
  const my = (hip[1] + knee[1]) / 2;
  const nx = -(knee[1] - hip[1]);
  const ny = knee[0] - hip[0];
  const n = Math.hypot(nx, ny) || 1;
  const off = (lobe * 0.42 * side) / n;
  return [
    sub(
      lf('second', hip[0] + nx * off * 0.3, hip[1] + ny * off * 0.3, knee[0], knee[1], lobe, side * 6),
      0.5,
    ),
    ca('base', hip[0], hip[1], knee[0], knee[1], 6, 5.2),
    sub(ca('base', knee[0], knee[1], ank[0], ank[1], 5.2, 5), 0.45),
    sub(ca('base', ank[0], ank[1], toe[0], toe[1], 5, 5), 0.45),
    lw(`M${Math.round(mx + nx * off)} ${Math.round(my + ny * off)}L${Math.round(mx)} ${Math.round(my)}`, 0.6),
  ];
};

/** A spread or folded wing: a long pale leaf with a vein. */
const wing = (a: XY, b: XY, w: number, bend: number) => [
  lf('second', a[0], a[1], b[0], b[1], w, bend),
  lw(
    `M${a[0]} ${a[1]}Q${(a[0] + b[0]) / 2 + bend} ${(a[1] + b[1]) / 2} ${Math.round(b[0] - (b[0] - a[0]) * 0.1)} ${Math.round(b[1] - (b[1] - a[1]) * 0.1)}`,
    0.6,
  ),
];

/** A small spine on the inner edge of the raptorial femur. */
const spine = (x: number, y: number) => sub(po('second', x - 5, y - 4, x + 5, y + 4, x - 8, y + 10), 0.4);

/**
 * One orchid mantis on a shared layout: petal-lobed mid and hind legs, a curled-up petal
 * abdomen, a long thin upright prothorax, a big triangular head with eyes on its corners, and
 * the raptorial forelegs folded in prayer under the chin. `extra` adds the stage's pieces.
 */
function mantis(lobe: number, fold: boolean, extra: ArtPiece[]): ArtPiece[] {
  return [
    ...extra,
    px(
      'legsF',
      'legBF',
      1,
      petal,
      ...petalLeg([-24, -90], [-84, -86], [-104, -4], lobe * 0.8, 1),
      ...petalLeg([-10, -92], [36, -90], [42, -4], lobe * 0.8, -1),
    ),
    px(
      'tail',
      'tail1',
      2,
      { ...petal, marking: { kind: 'bands', fill: 'second', n: 4, size: 0.12, angle: 50 } },
      pa(
        'base',
        tube([
          [-10, -96, 15],
          [-46, -102, 22],
          [-78, -120, 22],
          [-92, -152, 14],
          [-82, -170, 8],
        ]),
      ),
      sub(lf('base', -40, -86, -88, -100, 22, 6), 0.5),
      sub(lf('base', -84, -108, -112, -146, 22, 4), 0.5),
    ),
    ...(fold
      ? [px('wingFold', 'wingF', 3, { ...petal, role: 'feature' }, ...wing([-2, -110], [-86, -152], 24, -6))]
      : []),
    px(
      'legs',
      'legFN',
      4,
      { ...petal, role: 'hook' },
      ...petalLeg([-14, -88], [-74, -80], [-90, -4], lobe, 1),
      ...petalLeg([0, -90], [52, -84], [64, -4], lobe, -1),
    ),
    px(
      'body',
      'body',
      5,
      petal,
      ca('base', -14, -94, 8, -104, 15, 13),
      sub(ca('base', 4, -102, 30, -178, 10, 7), 0.45),
    ),
    px(
      'head',
      'head',
      6,
      petal,
      po('base', 2, -200, 70, -208, 44, -150),
      sub(po('base', 30, -172, 50, -174, 44, -152), 0.45),
      lw('M36 -186L42 -164', 0.6),
    ),
    px(
      'arm',
      'armN',
      7,
      petal,
      ca('base', 22, -164, 48, -126, 9, 7),
      sub(ca('base', 48, -126, 70, -166, 8, 6), 0.45),
      spine(56, -140),
      spine(62, -152),
      sub(ca('base', 70, -166, 58, -130, 6, 5), 0.45),
      ...claws('second', [[58, -130]], 12, 120, 0.3),
    ),
  ];
}

const vowpetal = form({
  id: 'vowpetal',
  family,
  plan: 'mantid',
  cls: 's',
  palette,
  surface: 'glossy',
  pieces: mantis(30, true, []),
  eyes: {
    style: 'round',
    at: [
      [16, -185],
      [58, -190],
    ],
    size: 26,
    iris: 'extra',
  },
  head: [38, -186],
  mouth: [44, -156],
  center: [-20, -110],
  dx: 14,
  dy: -1,
  motion: motion('sway', 'strike', 0.4, 0.025),
  anatomy: ['legs', 'claws', 'jaws', 'wings'],
  hook: 'an orchid-pink mantis on petal-lobed legs, its forelegs folded as if in prayer',
});

const vowzephyr = form({
  id: 'vowzephyr',
  family,
  plan: 'mantid',
  cls: 'm',
  palette,
  surface: 'glossy',
  pieces: mantis(34, false, [
    px(
      'wings',
      'wingN',
      0,
      { ...petal, role: 'feature' },
      ...wing([-4, -118], [-66, -236], 66, -14),
      ...wing([-8, -112], [-136, -170], 58, -10),
    ),
    px(
      'crest',
      'crest',
      6,
      { ...petal, role: 'feature' },
      lf('base', 26, -198, -4, -228, 24, -6),
      lf('base', 44, -200, 70, -230, 24, 6),
      sub(lf('second', 34, -198, 32, -238, 24, 2), 0.5),
      sub(lf('accent', 34, -204, 33, -230, 12, 1), 0.5),
    ),
  ]).map((p) => (p.id === 'crest' ? { ...p, z: 5.5 } : p)),
  eyes: {
    style: 'round',
    at: [
      [12, -196],
      [60, -202],
    ],
    size: 27,
    iris: 'extra',
  },
  head: [38, -186],
  mouth: [44, -156],
  center: [-20, -120],
  dx: 20,
  dy: -1,
  motion: motion('sway', 'strike', 0.35, 0.03),
  anatomy: ['legs', 'claws', 'jaws', 'wings'],
  hook: 'raises large pale wings up and back and a petal crest above its petal-lobed legs and praying forelegs',
});

export default {
  provenance: provenance('content/families/vowpetal/brief.ts', 'p15', 1),
  arts: growingStages([vowpetal, vowzephyr], ['vowbloom', 0, 1, 6, 0, 'm']),
} satisfies FormArtModule;
