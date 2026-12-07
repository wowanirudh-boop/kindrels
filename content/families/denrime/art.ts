import type { FormArtModule } from '../../../src/contracts/art';
import {
  ci,
  el,
  form,
  limb,
  lw,
  mk,
  motion,
  muzzle,
  pc,
  po,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'denrime';
/** Frost-pale fur, grey cliff rock, ice-cyan crystals, dark nose and soles. */
const palette = { base: '#A9D6E8', second: '#5E6670', accent: '#5EC4EE', extra: '#2C2F38' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/** A hexagonal ice prism from base centre (x, y), `w` wide and `h` tall, leaning `tilt` degrees. */
function crystal(x: number, y: number, w: number, h: number, tilt: number) {
  const a = (tilt * Math.PI) / 180;
  const ux = Math.sin(a);
  const uy = -Math.cos(a);
  const nx = -uy;
  const ny = ux;
  const P = (u: number, o: number) => [r1(x + ux * u + nx * o), r1(y + uy * u + ny * o)];
  const pts = [...P(0, -w / 2), ...P(h * 0.72, -w / 2), ...P(h, 0), ...P(h * 0.72, w / 2), ...P(0, w / 2)];
  const [fx, fy] = P(h * 0.72, w * 0.12) as [number, number];
  const [tx, ty] = P(h * 0.9, w * 0.02) as [number, number];
  const [bx, by] = P(4, w * 0.12) as [number, number];
  return [po('accent', ...pts), lw(`M${tx} ${ty}L${fx} ${fy}L${bx} ${by}`, 0.7)];
}

/** An icicle hanging from (x, y): a narrow downward spike `len` long with a facet seam. */
const icicle = (x: number, y: number, w: number, len: number, lean = 0) => [
  sub(po('accent', r1(x - w / 2), y, r1(x + w / 2), y, r1(x + lean), y + len), 0.45),
];

/** A frozen waterfall over the rump: an ice curtain breaking into icicles near the ground. */
const curtain = (x: number, y: number, s: number) => {
  const P = (dx: number, dy: number) => [r1(x + dx * s), r1(y + dy * s)];
  return [
    po(
      'accent',
      ...P(20, -10),
      ...P(-16, 4),
      ...P(-34, 30),
      ...P(-40, 62),
      ...P(-38, 96),
      ...P(-30, 74),
      ...P(-24, 100),
      ...P(-16, 70),
      ...P(-8, 92),
      ...P(0, 62),
      ...P(8, 80),
      ...P(14, 40),
    ),
    lw(`M${P(-14, 10).join(' ')}Q${P(-28, 40).join(' ')} ${P(-28, 76).join(' ')}`, 0.6),
    lw(`M${P(4, 6).join(' ')}Q${P(-10, 36).join(' ')} ${P(-12, 64).join(' ')}`, 0.6),
  ];
};

/** A stubby leg on a dark padded sole with toe seams. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number, fill: 'base' | 'second' = 'base') =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.75,
    fill,
    foot: 'paw',
    footFill: 'second',
    toes: 3,
    footLen: t * 2.4,
  });

/** A small round ear with a dark inner ear. */
const ear = (x: number, y: number, r: number) => [
  ci('base', x, y, r),
  mk(ci('extra', r1(x + 2), r1(y + 2), r1(r * 0.55))),
];

const denrime = form({
  id: 'denrime',
  family,
  plan: 'mineral',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([-56, -46], [-62, -28], [-58, -14], 18),
      ...leg([48, -44], [54, -28], [52, -14], 17),
    ),
    px(
      'crystals',
      'crest',
      2,
      { surface: 'gel', role: 'hook' },
      ...crystal(-48, -114, 28, 70, -24),
      ...crystal(-16, -124, 34, 92, 4),
      ...crystal(16, -116, 24, 58, 28),
    ),
    px(
      'rock',
      'crest',
      3,
      { surface: 'stone' },
      po('second', -84, -80, -74, -120, -32, -136, 20, -130, 48, -100, 34, -84, -60, -74),
      lw('M-62 -112L-30 -124L6 -118', 0.7),
      lw('M-30 -124L-38 -96', 0.6),
      lw('M10 -118L22 -96', 0.6),
    ),
    px(
      'body',
      'body',
      4,
      { ...fur, belly: { fill: 'second', depth: 0.18 } },
      el('base', -6, -60, 82, 50),
      sub(tuft('base', [-80, -66], [-102, -60], 3, 26), 0.45),
      lw('M-40 -30Q-26 -22 -10 -24', 0.7),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([-36, -40], [-42, -24], [-38, -14], 20),
      ...leg([62, -40], [68, -24], [68, -14], 19),
    ),
    pc('earN', 'earN', 6, ...ear(48, -104, 15)),
    px(
      'head',
      'head',
      7,
      fur,
      ci('base', 70, -70, 40),
      sub(tuft('base', [46, -40], [34, -24], 3, 24), 0.45),
      ...muzzle('base', 100, -58, 18, 15, { nose: 'extra', rot: -6 }),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [66, -80],
      [90, -80],
    ],
    size: 24,
    iris: 'extra',
  },
  head: [72, -72],
  mouth: [106, -52],
  center: [-6, -62],
  motion: motion('pulse', 'slam', 0.5, 0.02),
  anatomy: ['legs', 'jaws'],
  hook: 'a stubby frost-furred hyrax with three faceted ice crystals growing from a rock slab on its back',
  batch: 'p03',
});

const dendricle = form({
  id: 'dendricle',
  family,
  plan: 'mineral',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([-64, -50], [-72, -30], [-68, -14], 22),
      ...leg([52, -48], [60, -30], [58, -14], 21),
    ),
    px(
      'crystals',
      'crest',
      2,
      { surface: 'gel', role: 'hook' },
      ...crystal(-66, -116, 24, 58, -36),
      ...crystal(-40, -132, 30, 92, -14),
      ...crystal(-6, -140, 38, 118, 4),
      ...crystal(26, -130, 28, 78, 24),
      ...crystal(48, -112, 22, 50, 44),
    ),
    px(
      'rock',
      'crest',
      3,
      { surface: 'stone' },
      po('second', -94, -84, -86, -128, -40, -150, 20, -146, 58, -112, 44, -88, -70, -78),
      lw('M-70 -124L-36 -138L8 -134', 0.7),
      lw('M8 -134L34 -112', 0.6),
    ),
    px('cascade', 'tail1', 3, { surface: 'gel', role: 'feature' }, ...curtain(-84, -112, 1.05)),
    px(
      'body',
      'body',
      4,
      { ...fur, belly: { fill: 'second', depth: 0.18 } },
      el('base', -8, -64, 90, 56),
      sub(tuft('base', [-90, -70], [-114, -62], 3, 28), 0.45),
      lw('M-48 -30Q-32 -20 -14 -22', 0.7),
    ),
    px(
      'icicles',
      'body',
      5,
      { surface: 'gel' },
      ...icicle(-52, -112, 16, 34, -2),
      ...icicle(-26, -120, 18, 44, 0),
      ...icicle(2, -122, 16, 30, 2),
      ...icicle(26, -116, 14, 26, 2),
    ),
    pc(
      'legs',
      'legFN',
      6,
      ...leg([-42, -42], [-48, -26], [-44, -14], 24),
      ...leg([66, -42], [74, -26], [74, -14], 23),
    ),
    pc('earN', 'earN', 7, ...ear(56, -112, 17)),
    px(
      'head',
      'head',
      8,
      fur,
      ci('base', 80, -76, 44),
      sub(tuft('base', [54, -42], [40, -24], 3, 26), 0.45),
      ...muzzle('base', 112, -62, 20, 16, { nose: 'extra', rot: -6 }),
      lw('M66 -106Q78 -112 92 -108', 0.7),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [76, -86],
      [102, -86],
    ],
    size: 25,
    iris: 'extra',
  },
  head: [80, -78],
  mouth: [118, -56],
  center: [-8, -64],
  motion: motion('pulse', 'slam', 0.4, 0.02),
  anatomy: ['legs', 'jaws'],
  hook: 'a taller crown of ice crystals on a rock slab, with icicles cascading down its back and sides',
  batch: 'p03',
  k: 0.9,
});

export default {
  provenance: provenance('content/families/denrime/brief.ts', 'p03', 1),
  arts: [denrime, dendricle],
} satisfies FormArtModule;
