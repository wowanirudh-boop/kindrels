import type { FormArtModule } from '../../../src/contracts/art';
import type { PieceOpts } from '../../art/plans/kit';
import {
  ca,
  ci,
  el,
  form,
  lf,
  limb,
  lw,
  motion,
  pc,
  po,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'yewcurl';
const batch = 'P15';
/** Moss-green hide, umber beak and feet, pale new-leaf green, ivory tusks. */
const palette = { base: '#5E9E4A', second: '#6E4A2C', accent: '#B8D878', extra: '#EADFB8' };
type XY = [number, number];

const hide: PieceOpts = {
  surface: 'matte',
  belly: { fill: 'accent', depth: 0.16 },
};

const leg = (hip: XY, knee: XY, ankle: XY, thigh: number, shin: number, foot: 'paw' | 'sole' = 'paw') =>
  limb({ hip, knee, ankle, thigh, shin, fill: 'base', foot, footFill: 'second', toes: 3, claws: 'second' });

/**
 * A tongue leaf (the deep-time seed-fern leaf the line grows on its back): a pale blade with a
 * midrib, rooted at `a`, tip at `b`.
 */
const tongue = (a: XY, b: XY, w: number, bend = 0) => [
  sub(lf('accent', a[0], a[1], b[0], b[1], w, bend), 0.5),
  lw(
    `M${a[0]} ${a[1]}Q${(a[0] + b[0]) / 2 + bend} ${(a[1] + b[1]) / 2} ${Math.round(a[0] + (b[0] - a[0]) * 0.85)} ${Math.round(a[1] + (b[1] - a[1]) * 0.85)}`,
    0.6,
  ),
];

/** A clump of tongue leaves fanning from one root between angles a0 and a1 (degrees, -90 = up). */
const clump = (root: XY, a0: number, a1: number, lens: number[], w: number) =>
  lens.flatMap((len, i) => {
    const t = lens.length === 1 ? 0.5 : i / (lens.length - 1);
    const a = ((a0 + (a1 - a0) * t) * Math.PI) / 180;
    const tip: XY = [Math.round(root[0] + Math.cos(a) * len), Math.round(root[1] + Math.sin(a) * len)];
    return tongue(root, tip, w, Math.round((t - 0.5) * 8));
  });

/**
 * The beaked head: a deep rounded skull, a short snout ending in a hooked umber horn beak, an
 * ivory tusk growing down from the upper jaw behind the beak, and a cheek flange.
 */
function head(c: XY, rx: number, ry: number, tusk: number, z: number) {
  const [x, y] = c;
  const sx = x + rx * 0.7;
  const sy = y + ry * 0.12;
  const bx = sx + rx * 0.32;
  const R = Math.round;
  return [
    px(
      'head',
      'head',
      z,
      { surface: 'matte' },
      el('base', x, y, rx, ry, -6),
      el('base', R(sx), R(sy), R(rx * 0.45), R(ry * 0.6), 8),
      sub(el('base', R(x - rx * 0.25), R(y + ry * 0.55), R(rx * 0.5), R(ry * 0.38), 12), 0.5),
      lw(
        `M${R(sx)} ${R(sy + ry * 0.4)}Q${R(x)} ${R(y + ry * 0.62)} ${R(x - rx * 0.5)} ${R(y + ry * 0.3)}`,
        0.8,
      ),
    ),
    pc(
      'beak',
      'jaw',
      z + 1,
      sub(
        po(
          'second',
          R(bx - rx * 0.2),
          R(sy - ry * 0.5),
          R(bx + rx * 0.16),
          R(sy - ry * 0.3),
          R(bx + rx * 0.3),
          R(sy + ry * 0.15),
          R(bx + rx * 0.14),
          R(sy + ry * 0.85),
          R(bx - rx * 0.02),
          R(sy + ry * 0.48),
          R(bx - rx * 0.18),
          R(sy + ry * 0.4),
        ),
        0.55,
      ),
    ),
    px(
      'tusk',
      'jaw',
      z + 2,
      { surface: 'glossy', role: 'feature' },
      sub(
        ca(
          'extra',
          R(sx - rx * 0.12),
          R(sy + ry * 0.3),
          R(sx - rx * 0.04),
          R(sy + ry * 0.3 + tusk),
          Math.max(7, R(tusk * 0.26)),
          Math.max(7, R(tusk * 0.16)),
        ),
        0.55,
      ),
    ),
  ];
}

const yewcurl = form({
  id: 'yewcurl',
  family,
  batch,
  plan: 'heavy',
  cls: 'xs',
  palette,
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([12, -40], [20, -24], [22, -12], 14, 11),
      ...leg([-70, -44], [-78, -24], [-74, -12], 15, 11),
    ),
    pc('tail', 'tail1', 2, ca('base', -86, -56, -100, -36, 11, 7)),
    px('leaves', 'crest', 3, { role: 'hook' }, ...clump([-34, -136], -146, -64, [62, 80, 58], 26)),
    px(
      'body',
      'body',
      4,
      hide,
      el('base', -28, -78, 64, 66, -12),
      sub(tuft('accent', [-38, -136], [-40, -152], 4, 56), 0.45),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([26, -42], [36, -24], [36, -12], 15, 12),
      ...leg([-56, -44], [-62, -24], [-56, -12], 16, 12),
    ),
    ...head([50, -64], 48, 42, 18, 6),
  ],
  eyes: {
    style: 'round',
    at: [
      [50, -80],
      [74, -80],
    ],
    size: 22,
  },
  head: [50, -64],
  mouth: [102, -48],
  center: [-26, -74],
  motion: motion('breathe', 'pounce', 0.4, 0.035),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'a moss-backed burrower with two pale tongue leaves sprouting from its back',
});

const yewfrond = form({
  id: 'yewfrond',
  family,
  batch,
  plan: 'heavy',
  cls: 'm',
  palette,
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([44, -66], [66, -46], [60, -14], 17, 13),
      ...leg([-70, -66], [-46, -44], [-52, -14], 19, 13),
    ),
    pc('tail', 'tail1', 2, ca('base', -104, -84, -124, -72, 12, 7)),
    px(
      'leaves',
      'crest',
      3,
      { role: 'hook' },
      ...clump([-74, -112], -150, -96, [52, 66, 58], 28),
      ...clump([4, -120], -112, -60, [64, 54], 28),
    ),
    px(
      'body',
      'body',
      4,
      hide,
      el('base', -26, -84, 86, 44, -2),
      sub(tuft('accent', [-74, -118], [-78, -132], 4, 60), 0.45),
      sub(tuft('accent', [4, -124], [6, -138], 3, 44), 0.45),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([54, -70], [78, -48], [74, -14], 18, 14),
      ...leg([-60, -70], [-32, -46], [-38, -14], 20, 14),
    ),
    ...head([92, -112], 44, 36, 28, 6),
  ],
  eyes: {
    style: 'keen',
    at: [
      [92, -126],
      [114, -126],
    ],
    size: 24,
  },
  head: [92, -112],
  mouth: [140, -96],
  center: [-30, -84],
  motion: motion('breathe', 'lunge', 0.35, 0.03),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'a low sprawling grazer with two clumps of pale tongue leaves growing from its back',
  k: 0.8,
});

const yewtower = form({
  id: 'yewtower',
  family,
  batch,
  plan: 'heavy',
  cls: 'l',
  palette,
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([30, -120], [32, -64], [32, -16], 16, 18, 'sole'),
      ...leg([-74, -120], [-80, -64], [-76, -16], 17, 18, 'sole'),
    ),
    pc('tail', 'tail1', 2, ca('base', -116, -150, -138, -128, 13, 8)),
    px('grove', 'crest', 3, { role: 'hook' }, ...clump([-30, -196], -160, -30, [60, 74, 84, 80, 68, 54], 30)),
    px(
      'body',
      'body',
      4,
      hide,
      el('base', -26, -150, 98, 58, -6),
      ci('base', 22, -168, 50),
      sub(tuft('accent', [-30, -202], [-34, -216], 6, 110), 0.45),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([46, -124], [48, -66], [48, -16], 17, 20, 'sole'),
      ...leg([-58, -124], [-64, -66], [-58, -16], 18, 20, 'sole'),
    ),
    ...head([96, -176], 46, 38, 40, 6),
  ],
  eyes: {
    style: 'stern',
    at: [
      [96, -190],
      [118, -190],
    ],
    size: 24,
  },
  head: [96, -176],
  mouth: [146, -158],
  center: [-26, -150],
  motion: motion('breathe', 'slam', 0.3, 0.025),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'a pillar-legged giant carrying a tall fan of tongue leaves on its shoulders',
  k: 0.78,
  dx: -8,
});

const prov = provenance('content/families/yewcurl/brief.ts', batch, 2);

export default {
  provenance: prov,
  arts: [yewcurl, yewfrond, yewtower].map((a) => ({ ...a, provenance: prov })),
} satisfies FormArtModule;
