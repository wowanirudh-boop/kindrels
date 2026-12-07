import type { FormArtModule } from '../../../src/contracts/art';
import type { PieceOpts } from '../../art/plans/kit';
import {
  ci,
  claws,
  el,
  feathers,
  form,
  lf,
  lw,
  motion,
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

/** A ring of `n` gold petal feathers round (cx, cy) from radius r0 to r1, `w` wide. */
function petals(
  cx: number,
  cy: number,
  r0: number,
  r1: number,
  n: number,
  w: number,
  a0: number,
  inner = false,
) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = ((a0 + (360 * i) / n) * Math.PI) / 180;
    const p = lf(
      'second',
      r(cx + Math.cos(a) * r0),
      r(cy + Math.sin(a) * r0),
      r(cx + Math.cos(a) * r1),
      r(cy + Math.sin(a) * r1),
      w,
      3,
    );
    out.push(inner ? sub(p, 0.45) : p);
  }
  return out;
}

/** The sunflower face (hook): a gold petal-feather rim round a plum seed disc. */
function face(c: XY, disc: number, ruff: number, n: number, z: number) {
  return [
    px(
      'ruff',
      'head',
      z,
      { role: 'hook' },
      ...petals(c[0], c[1], disc * 0.78, ruff, n, disc * 0.55, 8, true),
    ),
    px(
      'disc',
      'head',
      z + 1,
      {
        surface: 'fur',
        marking: {
          kind: 'spots',
          fill: 'second',
          n: 12,
          size: 0.08,
          seed: 3,
          area: [0.05, 0.05, 0.95, 0.95],
        },
      },
      el('accent', c[0], c[1], disc, disc * 0.94),
    ),
  ];
}

/** A small hooked beak between the eyes. */
const beak = (x: number, y: number, s: number, z: number) =>
  pc(
    'beak',
    'head',
    z,
    sub(
      po(
        'extra',
        x - s * 0.45,
        y - s * 0.5,
        x + s * 0.45,
        y - s * 0.5,
        x + s * 0.12,
        y + s,
        x - s * 0.08,
        y + s * 0.55,
      ),
      0.5,
    ),
  );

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
      el('base', 12, -150, 62, 52),
      sub(tuft('base', [-8, -196], [-22, -214], 3, 34), 0.45),
      sub(tuft('base', [-40, -162], [-62, -152], 3, 30), 0.45),
    ),
    ...face([40, -146], 30, 50, 12, 6),
    beak(40, -136, 13, 8),
  ],
  eyes: {
    style: 'wide',
    at: [
      [26, -152],
      [54, -152],
    ],
    size: 22,
    iris: 'second',
  },
  head: [28, -148],
  mouth: [40, -126],
  center: [0, -84],
  motion: motion('bob', 'strike', 0.4, 0.03),
  anatomy: ['beak', 'wings', 'legs', 'claws'],
  hook: 'a sunflower face: a gold petal-feather rim round a plum facial disc speckled with seeds',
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
      ...feathers('base', [-26, -176], 196, 246, 5, 104, 30, { shrink: 0.3, bend: -4 }),
    ),
    pc('tail', 'tail1', 2, ...feathers('base', [-36, -70], 128, 158, 4, 78, 26, { shrink: 0.2 })),
    pc('legs', 'legFN', 3, ...foot(-18, -44, 18, 19), ...foot(26, -44, 18, 19)),
    px(
      'body',
      'body',
      4,
      breast,
      el('second', 2, -122, 54, 88, 4),
      sub(tuft('second', [0, -48], [-2, -30], 4, 64), 0.45),
    ),
    px(
      'wing',
      'wingN',
      5,
      { surface: 'glossy', role: 'feature' },
      ...feathers('base', [22, -160], 4, 72, 5, 104, 30, { shrink: 0.35, bend: 4 }),
      sub(el('base', 20, -160, 32, 22, 24), 0.5),
      lw('M24 -164Q62 -164 96 -156', 0.6),
    ),
    px(
      'ears',
      'crest',
      6,
      { surface: 'glossy' },
      lf('base', -12, -246, -36, -306, 24, -6),
      lf('base', 34, -252, 44, -310, 24, 6),
      lw('M-13 -250Q-26 -274 -33 -296', 0.6),
      lw('M34 -256Q40 -278 43 -300', 0.6),
    ),
    px(
      'head',
      'head',
      7,
      { surface: 'fur' },
      el('base', 14, -214, 60, 50),
      sub(tuft('base', [-36, -226], [-62, -212], 3, 30), 0.45),
    ),
    ...face([40, -208], 34, 58, 14, 8),
    beak(40, -196, 15, 10),
  ],
  eyes: {
    style: 'stern',
    at: [
      [24, -216],
      [56, -216],
    ],
    size: 26,
    iris: 'second',
  },
  head: [30, -210],
  mouth: [40, -184],
  center: [0, -130],
  motion: motion('bob', 'swoop', 0.35, 0.025),
  anatomy: ['beak', 'wings', 'legs', 'claws'],
  hook: 'a bigger sunflower face, a wide gold petal-feather rim round a plum seed disc, under two tall leaf ear tufts',
  k: 0.72,
});

const prov = provenance('content/families/seedgaze/brief.ts', batch, 2);

export default {
  provenance: prov,
  arts: [seedgaze, swivelgaze].map((a) => ({ ...a, provenance: prov })),
} satisfies FormArtModule;
