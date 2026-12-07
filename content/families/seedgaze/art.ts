import type { FormArtModule } from '../../../src/contracts/art';
import type { PieceOpts } from '../../art/plans/kit';
import {
  claws,
  el,
  feathers,
  form,
  lf,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'seedgaze';
const batch = 'P13';
/** Golden breast, leaf-green feathers, a plum seed-disc face, umber beak and talons. */
const palette = { base: '#5E9A3A', second: '#E9B42C', accent: '#6E3466', extra: '#7A4E2C' };
type XY = [number, number];
const r = (v: number) => Math.round(v);

const breast: PieceOpts = {
  surface: 'fur',
  marking: { kind: 'spots', fill: 'extra', n: 12, size: 0.045, seed: 5, area: [0.4, 0.3, 1, 0.9] },
};

/** A heart-shaped owl facial disc of half-width `d` round (x, y), as a path. */
function heart(x: number, y: number, d: number) {
  const P = (u: number, v: number) => `${r(x + u * d)} ${r(y + v * d)}`;
  return (
    `M${P(0, -0.5)}C${P(0.25, -0.95)} ${P(0.95, -0.95)} ${P(1, -0.25)}` +
    `C${P(1, 0.35)} ${P(0.4, 0.8)} ${P(0, 0.95)}` +
    `C${P(-0.4, 0.8)} ${P(-1, 0.35)} ${P(-1, -0.25)}` +
    `C${P(-0.95, -0.95)} ${P(-0.25, -0.95)} ${P(0, -0.5)}Z`
  );
}

/**
 * The owl face (hook): a plum heart-shaped facial disc edged by a narrow ruff of short gold
 * petal-feathers, a green feather ridge between the eyes, a hooked umber beak and a few seeds.
 */
function face(c: XY, d: number, z: number) {
  const [x, y] = c;
  const tips = [];
  for (let i = 0; i < 9; i++) {
    const a = ((-205 + 230 * (i / 8)) * Math.PI) / 180;
    const k = Math.abs(Math.cos(a)) * 0.08 + 1;
    tips.push(
      sub(
        lf(
          'second',
          r(x + Math.cos(a) * d * 0.95 * k),
          r(y + Math.sin(a) * d * 0.85),
          r(x + Math.cos(a) * d * 1.3 * k),
          r(y + Math.sin(a) * d * 1.18),
          r(d * 0.3),
          0,
        ),
        0.45,
      ),
    );
  }
  return [
    px('ruff', 'head', z, { role: 'hook' }, ...tips, pa('second', heart(x, y + 2, d * 1.18))),
    px(
      'disc',
      'head',
      z + 1,
      {
        surface: 'fur',
        marking: { kind: 'spots', fill: 'second', n: 5, size: 0.05, seed: 3, area: [0.2, 0.6, 0.8, 0.95] },
      },
      pa('accent', heart(x, y, d)),
      sub(lf('base', x, r(y - d * 0.55), x, r(y + d * 0.15), r(d * 0.28), 0), 0.45),
    ),
    pc(
      'beak',
      'head',
      z + 2,
      sub(
        po(
          'extra',
          r(x - d * 0.16),
          r(y + d * 0.02),
          r(x + d * 0.16),
          r(y + d * 0.02),
          r(x + d * 0.04),
          r(y + d * 0.5),
          r(x - d * 0.06),
          r(y + d * 0.3),
        ),
        0.5,
      ),
    ),
  ];
}

/** A feathered gold leg with three umber talons gripping forward. */
const foot = (x: number, top: number, w: number, len: number) => [
  sub(el('second', x, (top - 8) / 2, w, (-top - 8) / 2 + 2), 0.5),
  ...claws(
    'extra',
    [
      [x - w * 0.3, -8],
      [x + w * 0.3, -8],
      [x + w * 0.9, -9],
    ],
    len,
    6,
    0.35,
  ),
];

const seedgaze = form({
  id: 'seedgaze',
  family,
  batch,
  plan: 'avian',
  cls: 's',
  palette,
  pieces: [
    pc('tail', 'tail1', 1, ...feathers('base', [-40, -40], 140, 168, 3, 50, 22, { shrink: 0.15 })),
    pc('legs', 'legFN', 2, ...foot(-14, -30, 15, 15), ...foot(22, -30, 15, 15)),
    px(
      'body',
      'body',
      3,
      breast,
      el('second', 2, -78, 56, 62),
      sub(tuft('second', [-4, -30], [-6, -14], 4, 56), 0.45),
    ),
    px(
      'wing',
      'wingN',
      4,
      { surface: 'glossy', role: 'feature' },
      lf('base', 4, -112, -46, -30, 50, -10),
      ...feathers('base', [-18, -76], 112, 132, 3, 58, 20, { shrink: 0.2 }),
      lw('M-2 -108Q-22 -80 -34 -46', 0.6),
    ),
    px(
      'head',
      'head',
      5,
      { surface: 'fur' },
      el('base', 14, -152, 68, 58),
      sub(tuft('base', [-4, -204], [-14, -220], 3, 40), 0.45),
      sub(tuft('base', [-46, -164], [-68, -156], 3, 30), 0.45),
    ),
    ...face([26, -148], 38, 6),
  ],
  eyes: {
    style: 'wide',
    at: [
      [9, -156],
      [43, -156],
    ],
    size: 25,
    iris: 'second',
  },
  head: [24, -150],
  mouth: [26, -132],
  center: [0, -84],
  motion: motion('bob', 'strike', 0.4, 0.03),
  anatomy: ['beak', 'wings', 'legs', 'claws'],
  hook: 'an owl face: a plum heart-shaped facial disc edged by a ruff of short gold petal-feathers',
});

const swivelgaze = form({
  id: 'swivelgaze',
  family,
  batch,
  plan: 'avian',
  cls: 'm',
  palette,
  pieces: [
    px(
      'wingF',
      'wingF',
      1,
      { surface: 'glossy' },
      ...feathers('base', [44, -164], -34, 20, 4, 92, 28, { shrink: 0.3, bend: 4 }),
    ),
    pc('tail', 'tail1', 2, ...feathers('base', [-34, -74], 140, 168, 4, 74, 26, { shrink: 0.2 })),
    pc('legs', 'legFN', 3, ...foot(-8, -44, 18, 19), ...foot(30, -44, 18, 19)),
    px(
      'body',
      'body',
      4,
      breast,
      el('second', 12, -122, 52, 90, 26),
      sub(tuft('second', [-2, -50], [-6, -32], 4, 60), 0.45),
    ),
    px(
      'wing',
      'wingN',
      5,
      { surface: 'glossy', role: 'feature' },
      ...feathers('base', [-4, -170], 192, 250, 5, 118, 30, { shrink: 0.3, bend: -4 }),
      sub(el('base', 4, -160, 38, 26, -30), 0.5),
      lw('M-2 -168Q-40 -196 -70 -230', 0.6),
    ),
    px(
      'ears',
      'crest',
      6,
      { surface: 'glossy' },
      lf('base', 20, -266, 2, -322, 24, -6),
      lf('base', 66, -268, 80, -322, 24, 6),
      lw('M19 -270Q8 -294 4 -314', 0.6),
      lw('M66 -272Q74 -294 78 -314', 0.6),
    ),
    px(
      'head',
      'head',
      7,
      { surface: 'fur' },
      el('base', 42, -226, 66, 54, 6),
      sub(tuft('base', [92, -232], [118, -222], 3, 32), 0.45),
      sub(tuft('base', [40, -180], [52, -166], 4, 56), 0.45),
    ),
    ...face([24, -222], 40, 8),
  ],
  eyes: {
    style: 'stern',
    at: [
      [6, -230],
      [42, -230],
    ],
    size: 27,
    iris: 'second',
  },
  head: [30, -224],
  mouth: [24, -206],
  center: [10, -124],
  motion: motion('bob', 'swoop', 0.35, 0.025),
  anatomy: ['beak', 'wings', 'legs', 'claws'],
  hook: 'a bigger owl face, plum heart disc edged with gold petal-feathers, turned back over the shoulder under two tall leaf ear tufts',
  k: 0.7,
});

const prov = provenance('content/families/seedgaze/brief.ts', batch, 2);

export default {
  provenance: prov,
  arts: [seedgaze, swivelgaze].map((a) => ({ ...a, provenance: prov })),
} satisfies FormArtModule;
