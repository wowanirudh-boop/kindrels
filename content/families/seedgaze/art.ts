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
          r(Math.max(15, d * 0.4)),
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
        marking: { kind: 'spots', fill: 'second', n: 5, size: 0.08, seed: 3, area: [0.2, 0.6, 0.8, 0.95] },
      },
      pa('accent', heart(x, y, d)),
      sub(lf('base', x, r(y - d * 0.55), x, r(y + d * 0.15), r(Math.max(15, d * 0.38)), 0), 0.45),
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
      el('base', 6, -152, 64, 58),
      sub(tuft('base', [-12, -204], [-22, -220], 3, 40), 0.45),
      sub(tuft('base', [-52, -164], [-72, -156], 3, 30), 0.45),
    ),
    ...face([40, -148], 38, 6),
  ],
  eyes: {
    style: 'wide',
    at: [
      [23, -156],
      [57, -156],
    ],
    size: 25,
    iris: 'second',
  },
  head: [30, -150],
  mouth: [40, -132],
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
      ...feathers('base', [24, -134], 236, 286, 4, 96, 28, { shrink: 0.3, bend: 4 }),
    ),
    pc('tail', 'tail1', 2, ...feathers('base', [-70, -100], 182, 206, 3, 70, 26, { shrink: 0.2 })),
    pc('legs', 'legFN', 3, ...foot(-14, -50, 18, 19), ...foot(30, -50, 18, 19)),
    px(
      'body',
      'body',
      4,
      breast,
      el('second', 0, -98, 86, 52, -14),
      sub(tuft('second', [20, -54], [18, -38], 4, 60), 0.45),
    ),
    px(
      'wing',
      'wingN',
      5,
      { surface: 'glossy', role: 'feature' },
      ...feathers('base', [-12, -128], 196, 256, 5, 118, 30, { shrink: 0.3, bend: -4 }),
      sub(el('base', -14, -114, 50, 26, -14), 0.5),
      lw('M-20 -126Q-60 -150 -92 -178', 0.6),
    ),
    px(
      'ears',
      'crest',
      6,
      { surface: 'glossy', role: 'hook' },
      lf('base', 60, -208, 48, -266, 24, -6),
      lf('base', 104, -204, 122, -258, 24, 6),
      lw('M60 -212Q52 -236 50 -256', 0.6),
      lw('M104 -208Q114 -230 119 -250', 0.6),
    ),
    px(
      'head',
      'head',
      7,
      { surface: 'fur' },
      el('base', 86, -164, 60, 52, 8),
      sub(tuft('base', [132, -170], [156, -160], 3, 30), 0.45),
      sub(tuft('base', [92, -118], [104, -104], 4, 52), 0.45),
    ),
    ...face([64, -160], 40, 8),
  ],
  eyes: {
    style: 'stern',
    at: [
      [46, -168],
      [82, -168],
    ],
    size: 27,
    iris: 'second',
  },
  head: [74, -162],
  mouth: [64, -144],
  center: [0, -100],
  motion: motion('bob', 'swoop', 0.35, 0.025),
  anatomy: ['beak', 'wings', 'legs', 'claws'],
  hook: 'a bigger owl face, plum heart disc edged with gold petal-feathers, turned back over the shoulder under two tall leaf ear tufts',
  k: 0.72,
  dx: -10,
});

const prov = provenance('content/families/seedgaze/brief.ts', batch, 2);

export default {
  provenance: prov,
  arts: [seedgaze, swivelgaze].map((a) => ({ ...a, provenance: prov })),
} satisfies FormArtModule;
