import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  claws,
  el,
  form,
  limb,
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

const family = 'fissurefang';
/** Slate hide, schist belly, teal crack and frill, amber eyes and claws. */
const palette = { base: '#5E6B7E', second: '#C9C3B6', accent: '#2F9C8F', extra: '#E0A33A' };
const stone = { surface: 'stone' } as const;
type XY = [number, number];

/** A big theropod hind leg: heavy thigh, shin, a long clawed foot. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.6,
    fill: 'base',
    foot: 'paw',
    footFill: 'base',
    footLen: 46,
    toes: 3,
    claws: 'extra',
  });

/** A jagged slate plate standing on the back, tilted back, with one strata seam. */
const plate = (x: number, y: number, h: number, w: number, seam: number) => [
  sub(
    po(
      'base',
      x - w / 2,
      y + 8,
      x - w / 2 - 6,
      y - h * 0.55,
      x - w * 0.15,
      y - h,
      x + w / 2,
      y - h * 0.62,
      x + w / 2 + 2,
      y + 8,
    ),
    0.55,
  ),
  lw(`M${x - w / 2 - 3} ${y - h * seam}L${x + w / 2} ${y - h * seam - 3}`, 0.7),
];

/** A zigzag crack: a polyline strip with mitred joins, `w` wide. */
function crack(pts: XY[], w: number) {
  const l: number[] = [];
  const r: number[][] = [];
  pts.forEach(([x, y], i) => {
    const [ax, ay] = pts[Math.max(0, i - 1)] as XY;
    const [bx, by] = pts[Math.min(pts.length - 1, i + 1)] as XY;
    const d = Math.hypot(bx - ax, by - ay) || 1;
    const nx = (-(by - ay) / d) * (w / 2);
    const ny = ((bx - ax) / d) * (w / 2);
    l.push(Math.round(x + nx), Math.round(y + ny));
    r.unshift([Math.round(x - nx), Math.round(y - ny)]);
  });
  return sub(po('accent', ...l, ...r.flat()), 0.5);
}

const tail: [number, number, number][] = [
  [-30, -124, 32],
  [-80, -114, 22],
  [-122, -96, 15],
  [-148, -78, 11],
];

const fissurefang = form({
  id: 'fissurefang',
  family,
  plan: 'theropod',
  cls: 'l',
  palette,
  surface: 'stone',
  pieces: [
    pc('legsF', 'legBF', 1, ...leg([-30, -112], [-4, -74], [-26, -28], 22)),
    pc('armF', 'armF', 1, ca('base', 32, -130, 50, -108, 8, 7), ...claws('extra', [[52, -104]], 12, 60, 0.3)),
    px(
      'tail',
      'tail1',
      2,
      { ...stone, belly: { fill: 'second', depth: 0.22 } },
      pa('base', tube(tail)),
      sub(po('base', -138, -92, -166, -96, -174, -70, -150, -60), 0.55),
      sub(po('base', -148, -64, -170, -66, -164, -40, -142, -46), 0.55),
      lw('M-100 -120L-96 -100', 0.6),
    ),
    px(
      'body',
      'body',
      3,
      { ...stone, belly: { fill: 'second', depth: 0.36 } },
      el('base', -6, -124, 62, 42, -8),
      pa(
        'base',
        tube([
          [30, -138, 26],
          [60, -158, 20],
        ]),
      ),
      lw('M-30 -92L-26 -84', 0.6),
      lw('M0 -90L2 -82', 0.6),
      lw('M28 -100L28 -92', 0.6),
    ),
    px(
      'plates',
      'crest',
      4,
      { ...stone, role: 'hook' },
      ...plate(-112, -112, 24, 20, 0.45),
      ...plate(-84, -130, 30, 24, 0.45),
      ...plate(-54, -146, 36, 26, 0.45),
      ...plate(-12, -168, 40, 28, 0.7),
      ...plate(22, -166, 32, 26, 0.7),
      crack(
        [
          [-22, -200],
          [-32, -186],
          [-24, -170],
          [-36, -152],
          [-30, -136],
        ],
        15,
      ),
    ),
    pc('legs', 'legBN', 5, ...leg([-12, -116], [18, -76], [-4, -26], 26)),
    px(
      'head',
      'head',
      6,
      stone,
      po('accent', 54, -188, 26, -204, 34, -176, 22, -164, 50, -160),
      po('base', 52, -176, 88, -196, 124, -186, 138, -166, 112, -160, 58, -150),
      sub(po('second', 64, -156, 134, -162, 126, -140, 82, -132), 0.5),
      sub(po('second', 108, -162, 116, -162, 112, -146), 0.4),
      sub(po('second', 124, -164, 132, -164, 128, -150), 0.4),
      sub(po('base', 70, -188, 106, -199, 112, -182, 76, -174), 0.5),
    ),
    px(
      'arm',
      'armN',
      7,
      stone,
      ca('base', 44, -130, 64, -106, 9, 8),
      sub(ca('base', 64, -106, 80, -112, 8, 7), 0.45),
      ...claws(
        'extra',
        [
          [82, -112],
          [80, -104],
        ],
        13,
        50,
        0.35,
      ),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [92, -178],
      [110, -179],
    ],
    size: 24,
    iris: 'extra',
  },
  head: [94, -172],
  mouth: [132, -152],
  center: [-6, -124],
  k: 0.765,
  dx: 8,
  motion: motion('breathe', 'lunge', 0.4, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'offset fault-split slate plates down the back with a teal crack through the break',
});

export default {
  provenance: provenance('content/families/fissurefang/brief.ts', 'p04', 1),
  arts: growingStages([fissurefang], ['cragmaw', 0, 0.9971, 6, -1, 'm'], ['riftcub', 2, 0.9971, 6, -1, 'xs']),
} satisfies FormArtModule;
