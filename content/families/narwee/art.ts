import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  form,
  lf,
  ln,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'narwee';
/** Sea blue with a pale belly; the ice of tusk and spire in pale cyan. */
const palette = { base: '#4F8FBF', second: '#EAF4F7', accent: '#7FE0F5', extra: '#2B5A86' };

/** A crescent blowhole on top of the head. */
const blow = (x: number, y: number) => lw(`M${x - 8} ${y}Q${x} ${y + 6} ${x + 8} ${y}`, 0.8);
const ice = { surface: 'glossy' } as const;

/** A flipper: a leaf with a fine seam along its leading edge and two digit lines. */
const flipper = (x: number, y: number, tx: number, ty: number, w: number) => [
  lf('base', x, y, tx, ty, w, 6),
  sub(lf('extra', x + (tx - x) * 0.45, y + (ty - y) * 0.45, tx, ty, w * 0.55, 4), 0.4),
  lw(
    `M${x + (tx - x) * 0.2} ${y + (ty - y) * 0.2 - 4}Q${x + (tx - x) * 0.55} ${y + (ty - y) * 0.5 - 2} ${x + (tx - x) * 0.85} ${y + (ty - y) * 0.86}`,
    0.6,
  ),
];

/** A fluke: two lobes from a stock, with a midline seam. */
const fluke = (x: number, y: number, s: number, up = false) => {
  const d = up ? -1 : 1;
  return [
    po(
      'base',
      x,
      y,
      x - 22 * s,
      y - 36 * s * d,
      x - 6 * s,
      y - 14 * s * d + 2,
      x + 4 * s,
      y - 40 * s * d,
      x + 12 * s,
      y,
    ),
    lw(`M${x + 2 * s} ${y - 4 * s * d}L${x - 4 * s} ${y - 16 * s * d}`, 0.6),
  ];
};

const narwee = form({
  id: 'narwee',
  family,
  plan: 'swimmer',
  cls: 's',
  palette,
  pieces: [
    pc(
      'fluke',
      'tail2',
      1,
      po('base', -70, -64, -114, -100, -100, -62, -114, -22),
      lw('M-76 -62L-100 -62', 0.6),
    ),
    px(
      'tusk',
      'crest',
      1,
      { ...ice, role: 'hook' },
      ca('accent', 54, -108, 112, -154, 13, 5),
      lw('M66 -124L76 -110', 0.8),
      lw('M80 -136L88 -122', 0.8),
      lw('M93 -146L99 -134', 0.8),
    ),
    px(
      'body',
      'body',
      2,
      {
        surface: 'glossy',
        belly: { fill: 'second', depth: 0.34 },
        marking: { kind: 'dapples', fill: 'extra', n: 8, size: 0.055, seed: 2, area: [0.05, 0.08, 0.7, 0.5] },
      },
      el('base', -4, -74, 84, 70),
      lw('M30 -36Q46 -32 60 -40', 0.6),
      lw('M22 -26Q40 -20 56 -28', 0.6),
      lw('M14 -16Q32 -10 48 -18', 0.6),
      blow(6, -140),
    ),
    px('fin', 'wingN', 3, { surface: 'glossy' }, ...flipper(-6, -46, -46, -8, 30)),
    pc('face', 'head', 4, ln('M50 -58Q64 -48 78 -58')),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [38, -90],
      [62, -92],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [40, -80],
  mouth: [70, -54],
  center: [-4, -74],
  motion: motion('swim', 'lunge', 0.5, 0.04),
  anatomy: ['fins', 'tail', 'noLegs', 'horns'],
  hook: 'a short grooved ice tusk on a round whale calf',
});

const spirewhal = form({
  id: 'spirewhal',
  family,
  plan: 'swimmer',
  cls: 'xl',
  palette,
  pieces: [
    pc('fluke', 'tail2', 1, ...fluke(-92, -130, 1.3, true)),
    px(
      'spire',
      'crest',
      2,
      { ...ice, role: 'hook' },
      po('accent', 60, -130, 76, -140, 104, -212, 96, -238, 78, -218, 48, -144),
      sub(po('second', 76, -140, 104, -212, 96, -238, 88, -206, 70, -150), 0.4),
      sub(po('accent', 56, -170, 40, -196, 50, -204, 64, -180), 0.45),
      lw('M66 -170L84 -168', 0.7),
      lw('M72 -192L90 -190', 0.7),
    ),
    px(
      'body',
      'body',
      3,
      {
        surface: 'glossy',
        belly: { fill: 'second', depth: 0.3 },
        marking: { kind: 'dapples', fill: 'extra', n: 9, size: 0.06, seed: 4, area: [0.1, 0.1, 0.75, 0.5] },
      },
      pa(
        'base',
        tube([
          [-92, -124, 14],
          [-82, -82, 26],
          [-50, -56, 40],
          [0, -48, 46],
          [50, -60, 48],
          [80, -92, 44],
        ]),
      ),
      ci('base', 80, -92, 44),
      blow(52, -134),
      lw('M60 -30Q80 -28 96 -40', 0.6),
      lw('M54 -20Q76 -16 94 -28', 0.6),
      lw('M-30 -96Q-14 -104 0 -100', 0.7),
      lw('M2 -100Q16 -106 30 -104', 0.7),
    ),
    px('fin', 'wingN', 4, { surface: 'glossy' }, ...flipper(14, -48, -26, -6, 32)),
    pc('face', 'head', 5, ln('M92 -66Q106 -56 120 -66')),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [80, -100],
      [100, -102],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [80, -92],
  mouth: [112, -62],
  center: [0, -60],
  motion: motion('swim', 'slam', 0.3, 0.03),
  anatomy: ['fins', 'tail', 'noLegs', 'horns'],
  hook: 'a tall faceted ice spire rising from the brow',
  k: 0.96,
  dx: -2,
});

export default {
  provenance: provenance('content/families/narwee/brief.ts', 'pilot-b', 3),
  arts: [narwee, spirewhal],
} satisfies FormArtModule;
