import type { ArtPiece, FormArtModule } from '../../../src/contracts/art';
import { ca, claws, el, form, jointLeg, lf, lw, motion, po, provenance, px, sub } from '../../art/plans/kit';

const family = 'vowpetal';
/** Orchid pink, petal white, violet heart-petal accent, leaf-green eyes. */
const palette = { base: '#E08CB8', second: '#FAF0F4', accent: '#8E5CC8', extra: '#7CC88A' };
const petal = { surface: 'glossy' } as const;
type XY = [number, number];

/** A walking leg (femur, tibia, tarsus) with a broad petal lobe on its femur (the family hook). */
const petalLeg = (hip: XY, knee: XY, foot: XY, lobe: number, bend: number) => [
  ...jointLeg(
    'base',
    [hip, knee, [foot[0], -16], [foot[0] + (foot[0] > knee[0] ? 16 : -16), -6]],
    7.5,
  ),
  sub(lf('base', hip[0], hip[1] + 4, knee[0], knee[1] + 4, lobe, bend), 0.5),
];

/** A pale wing: a long leaf with a vein along it and one cross vein. */
const wing = (a: XY, b: XY, w: number, bend: number) => {
  const m: XY = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  return [
    lf('second', a[0], a[1], b[0], b[1], w, bend),
    lw(
      `M${a[0]} ${a[1]}Q${m[0] + bend} ${m[1]} ${b[0] - (b[0] - a[0]) * 0.1} ${b[1] - (b[1] - a[1]) * 0.1}`,
      0.6,
    ),
  ];
};

/**
 * One mantis, built on a shared layout: hind and mid legs with petal lobes, a petal abdomen
 * curled up behind, a long prothorax, a triangular head with bulging eye corners and the
 * forelegs folded in prayer under the chin. `wings` and `crest` are the stage extras.
 */
function mantis(lobe: number, wings: ArtPiece[], crest: ArtPiece[]): ArtPiece[] {
  return [
    ...wings,
    px(
      'legsF',
      'legBF',
      1,
      petal,
      ...petalLeg([-26, -88], [-70, -62], [-86, -4], lobe * 0.8, 6),
      ...petalLeg([-4, -92], [36, -66], [44, -4], lobe * 0.8, -6),
    ),
    px(
      'tail',
      'tail1',
      2,
      { ...petal, marking: { kind: 'bands', fill: 'second', n: 4, size: 0.12, angle: 60 } },
      lf('base', 4, -94, -122, -158, 62, -12),
    ),
    px('wingFold', 'wingF', 3, petal, ...wing([-2, -112], [-96, -156], 26, -6)),
    px('body', 'body', 3, petal, ca('base', -8, -96, 26, -164, 16, 10)),
    px(
      'legs',
      'legFN',
      4,
      { ...petal, role: 'hook' },
      ...petalLeg([-14, -90], [-58, -58], [-70, -4], lobe, 7),
      ...petalLeg([8, -92], [54, -60], [62, -4], lobe, -7),
    ),
    ...crest,
    px(
      'head',
      'head',
      6,
      petal,
      po('base', 12, -190, 56, -194, 40, -150),
      sub(el('base', 36, -186, 16, 9, -6), 0.5),
      lw('M44 -166L43 -154', 0.6),
    ),
    px(
      'arm',
      'armN',
      7,
      petal,
      ca('base', 22, -156, 40, -132, 10, 8),
      sub(ca('base', 40, -132, 58, -170, 9.5, 8), 0.45),
      sub(lf('base', 38, -128, 62, -172, 20, -6), 0.5),
      sub(ca('base', 58, -170, 54, -142, 7, 6), 0.45),
      ...claws('second', [[54, -142]], 13, 120, 0.3),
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
  pieces: mantis(26, [], []).map((p) => (p.id === 'wingFold' ? { ...p, role: 'feature' as const } : p)),
  eyes: {
    style: 'round',
    at: [
      [16, -186],
      [52, -190],
    ],
    size: 22,
    iris: 'extra',
  },
  head: [34, -180],
  mouth: [42, -156],
  center: [-20, -110],
  k: 1.1,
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
  pieces: mantis(
    32,
    [
      px(
        'wingsUp',
        'wingN',
        0,
        { ...petal, role: 'feature' },
        ...wing([-4, -118], [-60, -246], 64, -12),
        ...wing([-8, -114], [-124, -214], 56, -10),
      ),
    ],
    [
      px(
        'crest',
        'crest',
        5,
        { ...petal, role: 'feature' },
        lf('base', 22, -190, -16, -226, 24, -6),
        lf('base', 36, -192, 58, -238, 24, 6),
        sub(lf('second', 28, -190, 22, -246, 24, 2), 0.5),
        sub(lf('accent', 28, -196, 24, -228, 12, 1), 0.5),
      ),
    ],
  ),
  eyes: {
    style: 'round',
    at: [
      [16, -186],
      [52, -190],
    ],
    size: 23,
    iris: 'extra',
  },
  head: [34, -180],
  mouth: [42, -156],
  center: [-20, -110],
  k: 0.94,
  dx: 16,
  dy: -1,
  motion: motion('sway', 'strike', 0.35, 0.03),
  anatomy: ['legs', 'claws', 'jaws', 'wings'],
  hook: 'raises large pale wings and a petal crest above its petal-lobed legs and praying forelegs',
});

export default {
  provenance: provenance('content/families/vowpetal/brief.ts', 'p15', 1),
  arts: [vowpetal, vowzephyr],
} satisfies FormArtModule;
