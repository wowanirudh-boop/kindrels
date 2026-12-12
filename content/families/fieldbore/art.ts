import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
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
  tuft,
} from '../../art/plans/kit';

const family = 'fieldbore';
/** Rust-ochre coat, a cream face stripe and belly, dark loam legs and ridge, a pink disc nose. */
const palette = { base: '#B8693A', second: '#F0DEC4', accent: '#4A3428', extra: '#E9A07A' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];

/** A plantigrade leg in loam with a broad paw; `big` adds the long cream digging claws. */
const leg = (hip: XY, knee: XY, ankle: XY, thigh: number, shin: number, big = 0, near = false) => [
  ...limb({ hip, knee, ankle, thigh, shin, fill: 'accent', foot: 'paw', toes: 3, haunch: near }).map(
    (p, i) => (i === 1 && near ? { ...p, fill: 'base' as const } : p),
  ),
  ...(big
    ? claws(
        'second',
        [
          [ankle[0] + shin * 1.6, -big * 0.6],
          [ankle[0] + shin * 1.05, -big * 0.52],
          [ankle[0] + shin * 0.5, -big * 0.46],
        ],
        big,
        14,
        0.25,
      )
    : []),
];

/** A bristle ridge: a sawtooth crest along the back line through `pts`, each bristle `h` tall. */
function ridge(pts: XY[], h: number): string {
  let d = `M${pts[0]?.[0]} ${pts[0]?.[1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1] as XY;
    const [bx, by] = pts[i] as XY;
    d += `L${Math.round((ax + bx) / 2 - 4)} ${Math.round((ay + by) / 2 - h)}L${bx} ${by}`;
  }
  const last = pts[pts.length - 1] as XY;
  const first = pts[0] as XY;
  return `${d}L${last[0] - 4} ${last[1] + 12}Q${(first[0] + last[0]) / 2} ${Math.min(first[1], last[1]) + 18} ${first[0] + 6} ${first[1] + 10}Z`;
}

/** The face: a rust head, a cream stripe over the eye and a dark loam mask band under it. */
const head = (x: number, y: number, r: number) => [
  el('base', x, y, r * 1.1, r * 0.95, -8),
  mk(lf('accent', x - r * 0.7, y - r * 0.05, x + r * 1.3, y - r * 0.12, r * 0.62, 2)),
  mk(lf('second', x - r * 1.0, y - r * 0.68, x + r * 1.5, y - r * 0.6, r * 0.42, -5)),
  sub(tuft('base', [x - r * 0.7, y + r * 0.6], [x - r * 1.15, y + r * 1.1], 3, r * 0.8), 0.45),
];

/** The shovel snout: a long tapering tube, a pink disc rhinarium with nostrils, a mouth seam. */
const snout = (x0: number, y0: number, x1: number, y1: number, r0: number, r1: number) => [
  ca('base', x0, y0, x1, y1, r0, r1),
  mk(ca('second', x0 + 2, y0 - r0 * 0.45, x1 - 2, y1 - r1 * 0.45, r0 * 0.42, r1 * 0.46)),
  sub(el('extra', x1 + r1 * 0.55, y1, r1 * 0.55, r1 * 1.15, -18), 0.5),
  lw(`M${x1 + r1 * 0.5} ${y1 - r1 * 0.45}L${x1 + r1 * 0.55} ${y1 - r1 * 0.1}`, 0.8),
  lw(`M${x1 + r1 * 0.55} ${y1 + r1 * 0.25}L${x1 + r1 * 0.6} ${y1 + r1 * 0.6}`, 0.8),
  lw(`M${x1 - r1 * 0.2} ${y1 + r1 * 0.9}Q${(x0 + x1) / 2} ${y1 + r1 * 1.6} ${x0} ${y0 + r0 * 0.9}`, 0.8),
  lw(`M${x0 + 8} ${y0 - r0 * 0.7}Q${x0 + 12} ${y0} ${x0 + 6} ${y0 + r0 * 0.8}`, 0.6),
];

/** A short tail with a loam tuft. */
const tail = (x: number, y: number, s: number) => [
  lf('base', x + s * 0.5, y, x - s * 0.9, y - s * 0.7, s * 0.7, 4),
  sub(tuft('accent', [x - s * 0.5, y - s * 0.45], [x - s * 1.2, y - s * 0.9], 3, s * 0.6), 0.45),
];

const fieldbore = form({
  id: 'fieldbore',
  family,
  plan: 'quadruped',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([28, -76], [38, -46], [38, -16], 14, 11, 18),
      ...leg([-58, -72], [-70, -42], [-60, -16], 16, 11),
    ),
    pc('tail', 'tail1', 2, ...tail(-74, -90, 26)),
    px(
      'ridge',
      'crest',
      2,
      fur,
      pa(
        'accent',
        ridge(
          [
            [-70, -104],
            [-48, -120],
            [-22, -128],
            [4, -129],
            [28, -122],
          ],
          17,
        ),
      ),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.3 } },
      pa(
        'base',
        'M-80 -78C-82 -112 -50 -128 -10 -128C28 -128 56 -112 60 -86L54 -58C24 -44 -36 -44 -66 -52C-78 -56 -80 -66 -80 -78Z',
      ),
      lw('M-6 -116Q4 -100 0 -82', 0.7),
    ),
    px(
      'legs',
      'legFN',
      4,
      { ...fur, role: 'feature' },
      ...leg([-44, -74], [-54, -42], [-44, -16], 17, 12, 0, true),
      ...leg([46, -80], [56, -46], [56, -16], 15, 12, 22, true),
    ),
    pc('ear', 'earN', 5, el('base', 50, -126, 13, 12), mk(el('accent', 52, -125, 7, 6))),
    px('head', 'head', 6, fur, ...head(64, -106, 28)),
    px('snout', 'head', 7, { ...fur, role: 'hook' }, ...snout(84, -98, 108, -68, 16, 12)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [68, -112],
      [84, -113],
    ],
    size: 18,
  },
  head: [64, -106],
  mouth: [116, -66],
  center: [-10, -86],
  motion: motion('breathe', 'lunge', 0.45, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a long shovel snout with a pink disc nose above huge cream digging claws',
  batch: 'p04',
  k: 1,
  dx: -8,
});

/** Plough tusks: two cream blades curving forward and up from the lip, with growth seams. */
const tusks = (x: number, y: number, s: number) => [
  pa(
    'second',
    `M${x} ${y - s * 0.15}C${x + s * 0.6} ${y + s * 0.1} ${x + s * 1.1} ${y + s * 0.2} ${x + s * 1.45} ${y - s * 0.32}C${x + s * 1.2} ${y + s * 0.5} ${x + s * 0.5} ${y + s * 0.45} ${x} ${y + s * 0.25}Z`,
  ),
  lw(`M${x + s * 0.5} ${y + s * 0.38}L${x + s * 0.55} ${y + s * 0.06}`, 0.6),
  lw(`M${x + s * 0.95} ${y + s * 0.36}L${x + s * 1.0} ${y + s * 0.12}`, 0.6),
];

/** A soil clod caught in the bristles. */
const clod = (x: number, y: number, r: number) => sub(el('base', x, y, r, r * 0.8, -10), 0.5);

const fieldtusk = form({
  id: 'fieldtusk',
  family,
  plan: 'quadruped',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([36, -94], [48, -54], [46, -18], 18, 15, 24),
      ...leg([-76, -88], [-90, -50], [-78, -18], 20, 15),
    ),
    pc('tail', 'tail1', 2, ...tail(-92, -104, 32)),
    px(
      'ridge',
      'crest',
      2,
      fur,
      pa(
        'accent',
        ridge(
          [
            [-88, -120],
            [-66, -146],
            [-40, -164],
            [-10, -172],
            [20, -168],
            [46, -152],
          ],
          22,
        ),
      ),
      clod(-52, -170, 10),
      clod(4, -186, 11),
      clod(34, -176, 9),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.28 } },
      pa(
        'base',
        'M-96 -92C-100 -136 -60 -168 -10 -170C36 -170 70 -140 74 -104L66 -66C28 -50 -40 -50 -80 -60C-92 -66 -96 -78 -96 -92Z',
      ),
      lw('M-6 -156Q8 -136 2 -112', 0.7),
    ),
    px(
      'legs',
      'legFN',
      4,
      { ...fur, role: 'feature' },
      ...leg([-56, -90], [-70, -50], [-56, -18], 20, 15, 0, true),
      ...leg([58, -98], [72, -56], [70, -18], 18, 16, 28, true),
    ),
    pc('ear', 'earN', 5, el('base', 66, -138, 14, 13), mk(el('accent', 68, -137, 8, 7))),
    px('head', 'head', 6, fur, ...head(82, -112, 32)),
    px(
      'snout',
      'head',
      7,
      { ...fur, role: 'hook' },
      ...snout(104, -106, 138, -88, 18, 13),
      ...tusks(90, -78, 24),
      ...tusks(98, -72, 26),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [86, -120],
      [104, -121],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [82, -112],
  mouth: [144, -86],
  center: [-14, -110],
  motion: motion('breathe', 'lunge', 0.35, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a long shovel snout with a pink disc nose, plough tusks and huge cream digging claws',
  batch: 'p04',
  k: 0.83,
  dx: -6,
});

export default {
  provenance: provenance('content/families/fieldbore/brief.ts', 'p04', 1),
  arts: growingStages([fieldbore, fieldtusk], ['fieldtunnel', 1, 1, 0, -1, 'm']),
} satisfies FormArtModule;
