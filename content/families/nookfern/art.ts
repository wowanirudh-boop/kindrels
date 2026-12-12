import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  earLeaf,
  el,
  form,
  lf,
  limb,
  lw,
  mk,
  motion,
  muzzle,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'nookfern';
type XY = [number, number];
/** Chestnut coat, cream belly and leaf dapples, fern-green fronds, dark hooves and nose. */
const palette = { base: '#B5583C', second: '#F2DDBF', accent: '#5FA83E', extra: '#3E2A26' };
const r = Math.round;
const fur = { surface: 'fur' } as const;

const leg = (hip: XY, knee: XY, ankle: XY, thigh: number, shin: number, haunch = true) =>
  limb({ hip, knee, ankle, thigh, shin, fill: 'base', foot: 'hoof', footFill: 'extra', haunch });

/** Leaf-shaped cream dapples on the flank: [x, y, length, angle]. */
const dapples = (list: [number, number, number, number][]) =>
  list.map(([x, y, l, a]) => {
    const c = Math.cos((a * Math.PI) / 180) * l;
    const s = Math.sin((a * Math.PI) / 180) * l;
    return mk(
      lf('second', r(x - c / 2), r(y - s / 2), r(x + c / 2), r(y + s / 2), Math.max(12.5, r(l * 0.5))),
    );
  });

/** A curled fiddlehead: a stalk rising from `at` that coils forward into a tight scroll. */
function fiddle(at: XY, h: number, s: number, rad: number): Prim[] {
  const [x, y] = at;
  const pts: [number, number, number][] = [
    [x, y, rad],
    [x - 2 * s, y - h * 0.5, rad],
    [x + 2 * s, y - h * 0.85, rad],
    [x + 12 * s, y - h, rad],
    [x + 20 * s, y - h * 0.86, rad * 0.95],
    [x + 16 * s, y - h * 0.68, rad * 0.9],
    [x + 8 * s, y - h * 0.74, rad * 0.85],
  ];
  return [pa('accent', tube(pts)), lw(`M${x - s} ${r(y - h * 0.3)}L${x + 6 * s} ${r(y - h * 0.36)}`, 0.6)];
}

/**
 * An unfurled fern frond along the stalk `pts`: a saw-toothed blade (one pinna per side at each
 * point, longest in the middle), a midrib and a curled tip.
 */
function frond(pts: XY[], len: number): Prim[] {
  const n = pts.length;
  const L: number[] = [];
  const R: number[] = [];
  for (let i = 0; i < n; i++) {
    const [ax, ay] = pts[Math.max(0, i - 1)] as XY;
    const [x, y] = pts[i] as XY;
    const [bx, by] = pts[Math.min(n - 1, i + 1)] as XY;
    const d = Math.hypot(bx - ax, by - ay) || 1;
    const tx = (bx - ax) / d;
    const ty = (by - ay) / d;
    const l = i === 0 ? 5 : len * Math.sin((Math.PI * (i + 0.6)) / (n + 0.6));
    const notch = i === 0 ? 5 : 6;
    // A notch near the stalk, then the pinna tip swept towards the frond tip.
    L.push(
      r(x - ty * notch - tx * 4),
      r(y + tx * notch - ty * 4),
      r(x - ty * l + tx * l * 0.5),
      r(y + tx * l + ty * l * 0.5),
    );
    R.unshift(
      r(x + ty * l + tx * l * 0.5),
      r(y - tx * l + ty * l * 0.5),
      r(x + ty * notch - tx * 4),
      r(y - tx * notch - ty * 4),
    );
  }
  const [ex, ey] = pts[n - 1] as XY;
  const mid = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('');
  return [po('accent', ...L, ...R), sub(el('accent', ex, ey, 9, 8), 0.45), lw(mid, 0.6)];
}

const nookfern = form({
  id: 'nookfern',
  family,
  batch: 'P10',
  plan: 'ungulate',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([24, -84], [30, -50], [28, -16], 11, 8.2),
      ...leg([-72, -94], [-86, -56], [-74, -16], 14, 8.2),
    ),
    px(
      'fern',
      'earN',
      2,
      { role: 'hook' },
      ...fiddle([70, -168], 44, -1, 6),
      ...fiddle([88, -172], 50, 1, 6.5),
    ),
    pc(
      'tail',
      'tail1',
      2,
      lf('base', -92, -118, -112, -104, 20, -4),
      sub(lf('second', -104, -110, -114, -102, 11), 0.45),
    ),
    pc(
      'legs',
      'legFN',
      3,
      ...leg([40, -80], [44, -48], [44, -16], 12, 8.2),
      ...leg([-56, -92], [-70, -54], [-58, -16], 16, 8.2),
    ),
    px(
      'body',
      'body',
      4,
      { ...fur, belly: { fill: 'second', depth: 0.3 } },
      el('base', -18, -104, 78, 44, 8),
      ...dapples([
        [-40, -114, 22, 20],
        [-10, -120, 20, -10],
        [-62, -104, 18, -30],
        [18, -112, 18, 10],
      ]),
      lw('M-54 -76Q-66 -96 -86 -102', 0.6),
    ),
    px(
      'head',
      'head',
      5,
      fur,
      ca('base', 36, -110, 66, -134, 22, 18),
      el('base', 84, -146, 34, 28, -10),
      ...muzzle('base', 112, -134, 18, 13, { nose: 'extra', rot: -20 }),
      mk(el('second', 66, -118, 16, 12, -30)),
    ),
    pc('ear', 'earN', 6, ...earLeaf('base', 'second', [70, -164], [50, -190], 22, -2)),
  ],
  eyes: {
    style: 'round',
    at: [
      [80, -152],
      [100, -154],
    ],
    size: 26,
    iris: 'extra',
  },
  head: [84, -146],
  mouth: [122, -128],
  center: [-18, -104],
  motion: motion('breathe', 'lunge', 0.5, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'horns'],
  hook: 'two curled fern fiddleheads sprouting from the brow of a tiny chestnut mouse-deer',
  k: 0.93,
  dx: -8,
});

const nookhart = form({
  id: 'nookhart',
  family,
  batch: 'P10',
  plan: 'ungulate',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([26, -104], [34, -60], [30, -16], 12, 8.2),
      ...leg([-74, -114], [-90, -64], [-76, -16], 15, 8.2),
    ),
    px(
      'fern',
      'earN',
      2,
      { role: 'hook' },
      ...frond(
        [
          [78, -204],
          [56, -218],
          [32, -226],
          [12, -230],
          [-8, -228],
          [-24, -222],
        ],
        22,
      ),
      ...frond(
        [
          [88, -206],
          [96, -228],
          [96, -250],
          [88, -268],
          [74, -278],
        ],
        22,
      ),
    ),
    pc(
      'tail',
      'tail1',
      2,
      lf('base', -96, -138, -116, -122, 20, -4),
      sub(lf('second', -108, -130, -118, -120, 13), 0.45),
    ),
    pc(
      'legs',
      'legFN',
      3,
      ...leg([42, -100], [48, -58], [48, -16], 13, 8.2),
      ...leg([-58, -112], [-74, -62], [-60, -16], 17, 8.2),
    ),
    px(
      'body',
      'body',
      4,
      { ...fur, belly: { fill: 'second', depth: 0.3 } },
      el('base', -22, -124, 80, 40, 6),
      ...dapples([
        [-44, -134, 22, 20],
        [-14, -140, 22, -10],
        [-68, -124, 18, -30],
        [16, -132, 20, 10],
      ]),
      lw('M-56 -100Q-70 -118 -90 -122', 0.6),
    ),
    px(
      'head',
      'head',
      5,
      fur,
      ca('base', 38, -132, 70, -176, 22, 16),
      el('base', 84, -188, 30, 24, -14),
      ...muzzle('base', 108, -174, 17, 12, { nose: 'extra', rot: -26 }),
      mk(el('second', 64, -150, 12, 24, -36)),
    ),
    pc('ear', 'earN', 6, ...earLeaf('base', 'second', [72, -204], [48, -226], 24, -2)),
  ],
  eyes: {
    style: 'round',
    at: [
      [80, -192],
      [98, -195],
    ],
    size: 22,
    iris: 'extra',
  },
  head: [84, -188],
  mouth: [118, -168],
  center: [-22, -124],
  motion: motion('breathe', 'lunge', 0.4, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'horns'],
  hook: 'unfurled fern-frond antlers with the tips still curled, on a slender chestnut deer',
  k: 0.82,
  dx: 2,
});

export default {
  provenance: provenance('content/families/nookfern/brief.ts', 'P10', 1),
  arts: growingStages([nookfern, nookhart], ['nookfrond', 16, 1, 1, 0, 'm']),
} satisfies FormArtModule;
