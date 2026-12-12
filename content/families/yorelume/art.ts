import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  el,
  form,
  glowRim,
  lf,
  limb,
  lw,
  mk,
  motion,
  muzzle,
  pa,
  pc,
  provenance,
  px,
  rayFrill,
  sub,
  tube,
  tubeBelly,
} from '../../art/plans/kit';

const family = 'yorelume';
/** Ivory hide, a pale dawn-rose chest and toe pads, sunrise-gold bands, a halo of pale light. */
const palette = { base: '#E8D9A8', second: '#EEBFAA', accent: '#EFA93A', extra: '#FFF8DC' };
const r = Math.round;
type XY = [number, number];
type T3 = [number, number, number];

/** An elephantine leg: a deep haunch, a thick shin and a broad padded foot with three toe pads. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.8,
    fill: 'base',
    foot: 'paw',
    footFill: 'second',
    footLen: t * 1.9,
    toes: 3,
  });

/**
 * The antler-halo: a beam of pale living antler grows from the back of the skull and curls round a
 * centre `c` into an almost-closed ring, a thinner gold inner ring glows inside it, and long tines
 * ray outward like sunrise, alternately gold and ivory.
 */
function halo(c: XY, rad: number) {
  const pt = (deg: number, k = 1): XY => {
    const t = (deg * Math.PI) / 180;
    return [r(c[0] + rad * k * Math.cos(t)), r(c[1] - rad * k * Math.sin(t))];
  };
  const ring = (degs: number[], k: number, w0: number, w1: number): T3[] =>
    degs.map((d, i) => [...pt(d, k), w0 + ((w1 - w0) * i) / (degs.length - 1)] as T3);
  const out = [
    rayFrill('accent', c, rad * 1.05, rad * 1.7, -60, 240, 10),
    sub(el('extra', c[0], c[1], rad * 0.8, rad * 0.8), 0.4),
    pa('extra', tube(ring([-62, -20, 25, 70, 115, 160, 205, 238], 1, 22, 14))),
    sub(pa('extra', tube(ring([-30, 20, 70, 120, 170, 215], 0.66, 12, 12))), 0.45),
  ];
  [-8, 22, 52, 82, 112, 142, 172, 202, 230].forEach((d, i) => {
    const a = pt(d);
    const b = pt(d + 2, i % 2 ? 1.5 : 1.78);
    out.push(sub(lf(i % 2 ? 'extra' : 'accent', a[0], a[1], b[0], b[1], 27, 0), 0.45));
  });
  return out;
}

const neckPts: T3[] = [
  [56, -196, 66],
  [126, -224, 46],
  [166, -264, 34],
  [174, -306, 28],
];
const throat = tubeBelly(neckPts, 0.42, 9);

const yorelume = form({
  id: 'yorelume',
  family,
  plan: 'longneck',
  cls: 'colossal',
  palette,
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([96, -168], [104, -92], [100, -26], 34),
      ...leg([-56, -180], [-42, -98], [-52, -26], 38),
    ),
    px(
      'tail',
      'tail1',
      2,
      {
        belly: { fill: 'second', depth: 0.3 },
        marking: { kind: 'bands', fill: 'accent', n: 3, size: 0.1, angle: 35, area: [0.05, 0, 0.55, 0.5] },
      },
      pa(
        'base',
        tube([
          [-120, -204, 56],
          [-196, -176, 38],
          [-248, -118, 25],
          [-276, -48, 16],
          [-270, -14, 13],
        ]),
      ),
    ),
    px(
      'neck',
      'head',
      2,
      {},
      pa('base', tube(neckPts)),
      mk(pa('second', tube(throat.band))),
      lw('M104 -250Q120 -236 136 -238', 0.6),
      lw('M134 -284Q150 -272 162 -272', 0.6),
    ),
    px(
      'body',
      'body',
      3,
      {
        belly: { fill: 'second', depth: 0.28 },
        marking: { kind: 'bands', fill: 'accent', n: 4, size: 0.09, angle: 24, area: [0.08, 0, 0.9, 0.5] },
      },
      pa(
        'base',
        'M118 -178C120 -232 54 -270 -28 -270C-112 -270 -156 -226 -152 -178C-148 -132 -104 -110 -20 -110C64 -110 116 -132 118 -178Z',
      ),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([70, -170], [78, -94], [74, -26], 38),
      ...leg([-84, -184], [-70, -100], [-80, -26], 44),
      lw('M50 -214Q66 -196 62 -176', 0.7),
      lw('M-104 -226Q-84 -210 -88 -188', 0.7),
      lw('M-20 -122Q20 -118 44 -130', 0.7),
    ),
    px('halo', 'crest', 5, { role: 'hook' }, ...halo([150, -390], 72)),
    pc(
      'head',
      'head',
      6,
      el('base', 198, -318, 44, 28, 14),
      glowRim('extra', 198, -318, 44, 28, 9, 200, 330),
      ...muzzle('base', 230, -296, 23, 17, { rot: 30 }),
      sub(el('second', 200, -298, 26, 12, 20), 0.45),
      lw('M174 -338Q192 -348 210 -340', 0.7),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [194, -326],
      [216, -322],
    ],
    size: 44,
    iris: 'accent',
    lid: 0.3,
  },
  head: [198, -318],
  mouth: [246, -284],
  center: [-20, -190],
  motion: motion('sway', 'strike', 0.25, 0.02),
  anatomy: ['legs', 'tail', 'jaws', 'horns'],
  hook: 'a radiant halo of pale and gold living antler crowning the small head atop a vast curved neck',
  batch: 'p15',
  k: 0.42,
  dx: 2,
  dy: -1,
});

export default {
  provenance: provenance('content/families/yorelume/brief.ts', 'p15', 1),
  arts: growingStages([yorelume], ['relicglow', 18, 0.9922, 2, 0, 'm'], ['yorelit', 0, 1, 6, 0, 'xs']),
} satisfies FormArtModule;
