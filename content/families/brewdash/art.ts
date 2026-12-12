import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  claws,
  el,
  form,
  lf,
  limb,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'brewdash';
/** Teal hide, cream throat, belly and flank stripe, flame-orange crest and sail, dark teal bands. */
const palette = { base: '#4FA88E', second: '#F2E6C2', accent: '#F07A2E', extra: '#2A5F70' };
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/** A long hind leg: haunch, shin and a long clawed sole with a skin fringe along the toes. */
const hind = (hip: XY, knee: XY, ankle: XY, t: number, fl: number, dir: 1 | -1 = 1) => [
  ...limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.55,
    fill: 'base',
    foot: 'sole',
    footLen: fl,
    toes: 3,
    claws: 'second',
    dir,
    ground: -2,
  }),
  sub(
    tuft(
      'base',
      [r1(ankle[0] + dir * fl * 0.42), -12],
      [r1(ankle[0] + dir * fl * 0.46), -3],
      3,
      r1(fl * 0.55),
    ),
    0.4,
  ),
];

/** A short arm with a clawed hand. */
const arm = (sh: XY, elb: XY, hand: XY, r: number) => [
  ca('base', sh[0], sh[1], elb[0], elb[1], r, r * 0.85),
  sub(ca('base', elb[0], elb[1], hand[0], hand[1], r * 0.85, r * 0.75), 0.45),
  ...claws(
    'second',
    [
      [hand[0] + 2, hand[1] - 2],
      [hand[0], hand[1] + 3],
    ],
    r * 1.6,
    60,
    0.3,
  ),
];

/** Fin rays: fine lines from the sail base to each tip. */
const rays = (pairs: [XY, XY][]) => pairs.map(([a, b]) => lw(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`, 0.6));

/**
 * A sail along the back: flame-tipped spines from the shoulder (`x0`) back to the hips (`x1`),
 * each tip swept back; `tips` are [x, y] spine tips from front to back, `base` the back line y at
 * x0 and x1.
 */
function sail(x0: number, y0: number, x1: number, y1: number, tips: XY[]): string {
  let d = `M${x0} ${y0}`;
  let px0 = x0;
  let py0 = y0;
  tips.forEach(([tx, ty], i) => {
    // Rise to the tip with a forward bulge, then dip back to a notch.
    d += `C${r1(px0 - 2)} ${r1((py0 + ty) / 2 - 6)} ${r1(tx + 8)} ${r1(ty + 18)} ${tx} ${ty}`;
    const next = tips[i + 1];
    const nx = next ? (tx + next[0]) / 2 : x1;
    const ny = next ? Math.max(ty, next[1]) + 22 : y1;
    d += `C${r1(tx - 2)} ${r1(ty + 14)} ${r1(nx + 6)} ${r1(ny - 4)} ${r1(nx)} ${r1(ny)}`;
    px0 = nx;
    py0 = ny;
  });
  return `${d}L${x1 + 10} ${y1 + 16}L${x0 - 6} ${y0 + 16}Z`;
}

/** A lizard head: neck, skull, snout, throat patch, mouth line, nostril and ear disc. */
const head = (x: number, y: number, s: number) => [
  ca('base', x - 38 * s, y + 30 * s, x - 16 * s, y + 6 * s, 18 * s, 15 * s),
  el('base', x, y, 32 * s, 23 * s, -4),
  sub(el('base', x + 26 * s, y + 8 * s, 21 * s, 14 * s, -4), 0.5),
  mk(el('second', x - 4 * s, y + 16 * s, 26 * s, 10 * s, -8)),
  lw(
    `M${r1(x + 44 * s)} ${r1(y + 8 * s)}Q${r1(x + 24 * s)} ${r1(y + 16 * s)} ${r1(x + 2 * s)} ${r1(y + 12 * s)}`,
    0.8,
  ),
  sub(ci('extra', r1(x + 40 * s), r1(y - 2 * s), 5), 0.3),
  sub(ci('base', r1(x - 18 * s), r1(y - 2 * s), r1(7 * s)), 0.45),
];

const brewdash = form({
  id: 'brewdash',
  family,
  batch: 'P01',
  plan: 'theropod',
  cls: 's',
  palette,
  pieces: [
    px('legsF', 'legBF', 1, {}, ...hind([-16, -88], [-34, -56], [-62, -20], 17, 30, -1)),
    px(
      'tail',
      'tail1',
      2,
      { marking: { kind: 'bands', fill: 'extra', n: 4, size: 0.16, angle: 40 } },
      pa(
        'base',
        tube([
          [-40, -98, 17],
          [-76, -88, 12.5],
          [-102, -64, 8.5],
          [-114, -32, 5.5],
        ]),
      ),
    ),
    px(
      'sail',
      'crest',
      3,
      { surface: 'gel', role: 'hook' },
      pa(
        'accent',
        sail(26, -118, -56, -100, [
          [12, -162],
          [-18, -180],
          [-48, -152],
        ]),
      ),
      ...rays([
        [
          [14, -124],
          [12, -156],
        ],
        [
          [-16, -116],
          [-18, -172],
        ],
        [
          [-40, -108],
          [-46, -146],
        ],
      ]),
    ),
    px(
      'body',
      'body',
      4,
      { belly: { fill: 'second', depth: 0.34 } },
      el('base', -6, -98, 54, 31, -12),
      mk(lf('second', -54, -98, 36, -112, 12, 4)),
    ),
    pc('arm', 'armN', 5, ...arm([30, -98], [48, -84], [62, -92], 7)),
    px('legs', 'legBN', 6, {}, ...hind([6, -88], [40, -62], [30, -18], 18, 34)),
    px('head', 'head', 7, {}, ...head(68, -136, 1)),
    px(
      'crest',
      'earN',
      8,
      { surface: 'gel', role: 'feature' },
      pa('accent', 'M50 -152C46 -176 32 -192 14 -202C40 -204 62 -190 68 -158Z'),
      lw('M54 -160L30 -194', 0.6),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [70, -144],
      [87, -146],
    ],
    size: 21,
    iris: 'accent',
  },
  head: [68, -136],
  mouth: [110, -128],
  center: [-6, -96],
  dx: 2,
  motion: motion('breathe', 'lunge', 0.5, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a teal lizard in mid-sprint with a flame-tipped orange crest and back sail',
});

/** A steam plume: overlapping puffs [x, y, r] that merge into one billowing outline. */
const plume = (puffs: [number, number, number][]) => puffs.map(([x, y, r]) => ci('second', x, y, r));

const brewstrider = form({
  id: 'brewstrider',
  family,
  batch: 'P01',
  plan: 'theropod',
  cls: 'm',
  palette,
  pieces: [
    px('legsF', 'legBF', 1, {}, ...hind([-20, -108], [-40, -70], [-70, -22], 19, 34, -1)),
    px(
      'tail',
      'tail1',
      2,
      { marking: { kind: 'bands', fill: 'extra', n: 5, size: 0.14, angle: 40 } },
      pa(
        'base',
        tube([
          [-42, -118, 18],
          [-80, -108, 13],
          [-104, -80, 9],
          [-114, -46, 6.5],
          [-108, -16, 5.5],
        ]),
      ),
    ),
    px(
      'steam',
      'tail2',
      3,
      { surface: 'gel', role: 'feature' },
      ...plume([
        [8, -192, 10],
        [-10, -204, 13],
        [-32, -212, 14],
        [-54, -206, 14],
        [-74, -194, 12],
        [-92, -180, 10],
      ]),
      lw('M-38 -214Q-30 -220 -22 -214', 0.6),
      lw('M-78 -196Q-70 -202 -62 -198', 0.6),
    ),
    px(
      'sail',
      'crest',
      2,
      { surface: 'gel', role: 'hook' },
      pa(
        'accent',
        sail(30, -142, -62, -120, [
          [12, -188],
          [-22, -204],
          [-54, -172],
        ]),
      ),
      ...rays([
        [
          [16, -146],
          [12, -182],
        ],
        [
          [-18, -138],
          [-22, -198],
        ],
        [
          [-48, -126],
          [-54, -166],
        ],
      ]),
      lw('M2 -168L10 -162', 1),
      lw('M-30 -184L-22 -178', 1),
      lw('M-60 -152L-52 -148', 1),
    ),
    px(
      'body',
      'body',
      4,
      { belly: { fill: 'second', depth: 0.34 } },
      el('base', -6, -120, 54, 32, -18),
      mk(lf('second', -54, -118, 38, -138, 12, 4)),
    ),
    pc('arm', 'armN', 5, ...arm([36, -124], [56, -106], [72, -114], 8)),
    px('legs', 'legBN', 6, {}, ...hind([8, -106], [50, -78], [38, -20], 21, 38)),
    px('head', 'head', 7, {}, ...head(72, -166, 1)),
    px(
      'crest',
      'earN',
      8,
      { surface: 'gel', role: 'feature' },
      pa(
        'accent',
        'M52 -182C46 -202 36 -214 16 -226C38 -228 52 -222 62 -208C62 -218 58 -228 52 -238C70 -232 80 -214 76 -186Z',
      ),
      lw('M56 -190L30 -220', 0.6),
      lw('M68 -194L60 -228', 0.6),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [74, -175],
      [92, -177],
    ],
    size: 21,
    iris: 'accent',
  },
  head: [72, -166],
  mouth: [116, -158],
  center: [-6, -120],
  dx: -4,
  motion: motion('breathe', 'lunge', 0.4, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a tall crested lizard striding on long legs under a high flame sail that vents steam',
});

export default {
  provenance: provenance('content/families/brewdash/brief.ts', 'P01', 1),
  arts: growingStages([brewdash, brewstrider], ['brewstride', 0, 1, 0, 0, 'm']),
} satisfies FormArtModule;
