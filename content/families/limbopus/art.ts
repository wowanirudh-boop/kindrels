import type { FormArtModule } from '../../../src/contracts/art';
import { ci, form, lw, motion, pa, pc, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'limbopus';
/** Pale mint-white ghost flesh, deep teal shadow arms, amber candle flames, lavender mottles. */
const palette = { base: '#C4ECE3', second: '#2E5560', accent: '#FFB648', extra: '#9A92C8' };
const gel = { surface: 'gel' } as const;
type P3 = [number, number, number];

/** A curling arm: a tapering tube, with a fine sucker-row line along its inner side. */
const arm = (pts: P3[], fill: 'base' | 'second' = 'base') => pa(fill, tube(pts));

/** A candle flame on a lavender sucker: an upright teardrop flame with a pale core. */
const flame = (x: number, y: number, h = 28, w = 11) => {
  const drop = (fill: 'accent' | 'base', cy: number, hh: number, ww: number) =>
    pa(
      fill,
      `M${x + 2} ${cy - hh}C${x + ww * 1.1} ${cy - hh * 0.4} ${x + ww} ${cy + ww * 0.7} ${x} ${cy + ww * 0.7}C${x - ww} ${cy + ww * 0.7} ${x - ww} ${cy - hh * 0.4} ${x + 2} ${cy - hh}Z`,
    );
  return [
    sub(ci('extra', x, y + 4, 8), 0.4),
    sub(drop('accent', y - 4, h, w), 0.45),
    sub(drop('base', y - 2, h * 0.45, 5), 0.3),
  ];
};

const limbopus = form({
  id: 'limbopus',
  family,
  plan: 'tentacled',
  batch: 'P08',
  cls: 'm',
  palette,
  surface: 'gel',
  pieces: [
    pc(
      'armsF',
      'armF',
      1,
      arm(
        [
          [-20, -112, 14],
          [-62, -86, 11],
          [-74, -50, 8],
          [-62, -26, 6],
        ],
        'second',
      ),
      arm(
        [
          [34, -112, 14],
          [76, -100, 11],
          [100, -70, 8],
          [104, -44, 6],
        ],
        'second',
      ),
    ),
    px(
      'mantle',
      'body',
      2,
      gel,
      pa(
        'base',
        'M-48 -112C-72 -130 -76 -160 -72 -174C-92 -190 -114 -186 -126 -164Q-134 -200 -100 -216C-74 -232 -44 -228 -20 -226C40 -226 74 -184 66 -136C62 -108 40 -94 8 -94C-14 -94 -34 -100 -48 -112Z',
      ),
      lw('M-38 -204Q-70 -208 -100 -196', 0.7),
      lw('M-30 -184Q-50 -184 -66 -176', 0.6),
      sub(pa('base', 'M-58 -118Q-80 -110 -88 -128Q-80 -140 -62 -134Z'), 0.5),
    ),
    px(
      'arms',
      'armN',
      3,
      gel,
      arm([
        [-30, -104, 17],
        [-70, -76, 14],
        [-90, -42, 11],
        [-78, -16, 8],
        [-56, -20, 7],
      ]),
      arm([
        [-6, -100, 18],
        [-22, -62, 14],
        [-12, -28, 11],
        [-30, -10, 8],
        [-50, -16, 7],
      ]),
      arm([
        [20, -100, 18],
        [34, -60, 14],
        [26, -28, 11],
        [42, -10, 8],
        [62, -18, 7],
      ]),
      arm([
        [42, -108, 17],
        [78, -84, 14],
        [96, -50, 11],
        [86, -24, 8],
        [68, -28, 7],
      ]),
      lw('M-58 -86Q-80 -60 -80 -34', 0.6),
      lw('M-12 -66Q-6 -44 -16 -26', 0.6),
      lw('M42 -64Q42 -44 36 -28', 0.6),
      lw('M88 -78Q102 -56 98 -38', 0.6),
      sub(pa('base', 'M-44 -112Q8 -76 60 -114Q56 -86 8 -78Q-36 -84 -44 -112Z'), 0.5),
    ),
    px(
      'candles',
      'tail1',
      4,
      { surface: 'glossy', role: 'hook' },
      ...flame(-96, -64),
      ...flame(-84, -26),
      ...flame(-12, -44),
      ...flame(46, -44),
      ...flame(106, -66),
      ...flame(100, -28),
    ),
  ],
  eyes: {
    style: 'oval',
    at: [
      [12, -136],
      [46, -134],
    ],
    size: 31,
    iris: 'accent',
  },
  head: [24, -140],
  mouth: [30, -104],
  center: [-6, -130],
  motion: motion('sway', 'strike', 0.3, 0.035),
  anatomy: ['tentacles', 'noLegs', 'floating'],
  hook: 'amber candle-flame suckers burning along the curled arms',
  k: 0.93,
  dx: 4,
  dy: -6,
});

export default {
  provenance: provenance('content/families/limbopus/brief.ts', 'P08', 1),
  arts: [limbopus],
} satisfies FormArtModule;
