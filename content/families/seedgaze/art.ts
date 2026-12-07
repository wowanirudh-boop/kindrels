import type { FormArtModule } from '../../../src/contracts/art';
import type { PieceOpts } from '../../art/plans/kit';
import { ci, claws, el, feathers, form, lf, lw, motion, pc, po, provenance, px, sub, tuft } from '../../art/plans/kit';

const family = 'seedgaze';
const batch = 'P13';
/** Golden breast, leaf-green feathers, a plum seed-disc face, umber beak and talons. */
const palette = { base: '#E9B42C', second: '#5E9A3A', accent: '#6E3466', extra: '#7A4E2C' };
type XY = [number, number];
const r = (v: number) => Math.round(v);

const breast: PieceOpts = {
  surface: 'fur',
  marking: { kind: 'stripes', fill: 'extra', n: 5, size: 0.05, angle: 90, area: [0.35, 0.3, 1, 0.95] },
};

/** A ring of `n` gold petal feathers round (cx, cy) from radius r0 to r1, `w` wide. */
function petals(cx: number, cy: number, r0: number, r1: number, n: number, w: number, a0: number, inner = false) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = ((a0 + (360 * i) / n) * Math.PI) / 180;
    const p = lf(
      'base',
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

/** The sunflower face (hook): a gold petal ruff round a plum seed disc. */
function face(c: XY, disc: number, ruff: number, n: number) {
  return [
    px(
      'ruff',
      'head',
      6,
      { role: 'hook' },
      ...petals(c[0], c[1], disc * 0.7, ruff, n, disc * 0.62, 6),
      ...petals(c[0], c[1], disc * 0.7, ruff * 0.86, n, disc * 0.5, 6 + 180 / n, true),
    ),
    px(
      'disc',
      'head',
      7,
      {
        surface: 'fur',
        marking: { kind: 'spots', fill: 'base', n: 14, size: 0.07, seed: 3, area: [0.05, 0.05, 0.95, 0.95] },
      },
      el('accent', c[0], c[1], disc, disc * 0.92),
      lw(
        `M${r(c[0])} ${r(c[1] + disc * 0.6)}Q${r(c[0] - disc * 0.6)} ${r(c[1] + disc * 0.6)} ${r(c[0] - disc * 0.62)} ${r(c[1])}`,
        0.6,
      ),
    ),
  ];
}

/** A small hooked beak between the eyes. */
const beak = (x: number, y: number, s: number) =>
  pc(
    'beak',
    'head',
    8,
    sub(po('extra', x - s * 0.5, y - s * 0.6, x + s * 0.5, y - s * 0.6, x + s * 0.15, y + s * 0.9, x - s * 0.1, y + s * 0.5), 0.5),
  );

/** A feathered leg with umber talons. */
const foot = (x: number, top: number, w: number, len: number) => [
  ca2(x, top, w),
  ...claws('extra', [
    [x - 2, -6],
    [x + w * 0.5, -5],
    [x + w, -6],
  ], len, 60, 0.3),
];
const ca2 = (x: number, top: number, w: number) => sub(el('base', x + w * 0.4, top / 2, w, -top / 2 + 2), 0.5);

const seedgaze = form({
  id: 'seedgaze',
  family,
  batch,
  plan: 'avian',
  cls: 's',
  palette,
  pieces: [
    pc('tail', 'tail1', 1, ...feathers('second', [-46, -40], 150, 175, 3, 50, 22, { shrink: 0.15 })),
    pc('legs', 'legFN', 2, ...foot(-18, -34, 14, 14), ...foot(20, -34, 14, 14)),
    px(
      'body',
      'body',
      3,
      breast,
      el('base', 0, -78, 58, 68),
      sub(tuft('base', [-10, -16], [-12, 0], 4, 60), 0.45),
    ),
    px(
      'wing',
      'wingN',
      4,
      { surface: 'glossy', role: 'feature' },
      lf('second', 2, -122, -52, -30, 52, -10),
      ...feathers('second', [-18, -86], 110, 128, 3, 66, 20, { shrink: 0.2 }),
      lw('M-6 -116Q-26 -84 -40 -48', 0.6),
    ),
    px(
      'head',
      'head',
      5,
      { surface: 'fur' },
      el('second', 12, -150, 60, 52),
      sub(tuft('second', [-30, -170], [-58, -160], 3, 34), 0.45),
    ),
    ...face([28, -150], 38, 64, 13),
    beak(28, -140, 14),
  ],
  eyes: {
    style: 'wide',
    at: [
      [14, -158],
      [44, -158],
    ],
    size: 26,
    iris: 'base',
  },
  head: [24, -152],
  mouth: [28, -134],
  center: [0, -84],
  motion: motion('bob', 'strike', 0.4, 0.03),
  anatomy: ['beak', 'wings', 'legs', 'claws'],
  hook: 'a sunflower face: a gold petal-feather ruff round a plum facial disc speckled with seeds',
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
      ...feathers('second', [-30, -150], 196, 236, 5, 104, 30, { shrink: 0.3, bend: -4 }),
    ),
    pc('tail', 'tail1', 2, ...feathers('second', [-40, -54], 130, 160, 4, 80, 26, { shrink: 0.2 })),
    pc('legs', 'legFN', 3, ...foot(-20, -46, 17, 18), ...foot(22, -46, 17, 18)),
    px(
      'body',
      'body',
      4,
      breast,
      el('base', -2, -110, 56, 84, 4),
      sub(tuft('base', [-12, -40], [-14, -22], 4, 64), 0.45),
    ),
    px(
      'wing',
      'wingN',
      5,
      { surface: 'glossy', role: 'feature' },
      ...feathers('second', [14, -150], -4, 62, 6, 118, 32, { shrink: 0.35, bend: 4 }),
      sub(el('second', 16, -146, 34, 24, 20), 0.5),
      lw('M18 -150Q60 -150 96 -140', 0.6),
    ),
    px(
      'ears',
      'crest',
      6,
      { surface: 'glossy' },
      lf('second', -8, -222, -30, -282, 24, -6),
      lf('second', 34, -226, 46, -284, 24, 6),
      lw('M-9 -226Q-22 -250 -27 -272', 0.6),
      lw('M34 -230Q42 -254 44 -276', 0.6),
    ),
    px(
      'head',
      'head',
      7,
      { surface: 'fur' },
      el('second', 12, -200, 54, 46),
      sub(tuft('second', [-26, -214], [-52, -200], 3, 30), 0.45),
    ),
    ...face([22, -198], 40, 74, 15).map((p) => ({ ...p, z: p.z + 1 })),
    { ...beak(22, -186, 15), z: 10 },
  ],
  eyes: {
    style: 'stern',
    at: [
      [6, -206],
      [38, -206],
    ],
    size: 26,
    iris: 'base',
  },
  head: [18, -200],
  mouth: [22, -180],
  center: [0, -120],
  motion: motion('bob', 'swoop', 0.35, 0.025),
  anatomy: ['beak', 'wings', 'legs', 'claws'],
  hook: 'a sunflower face, wider and ringed twice with gold petal feathers, under two tall leaf ear tufts',
  k: 0.82,
});

const prov = provenance('content/families/seedgaze/brief.ts', batch, 2);

export default {
  provenance: prov,
  arts: [seedgaze, swivelgaze].map((a) => ({ ...a, provenance: prov })),
} satisfies FormArtModule;
