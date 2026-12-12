import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ci, el, form, lf, ln, lw, motion, pa, pc, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'zestink';
/** Acid violet mantle, pale lilac fin skirt, acid-green toxin bulbs, dark plum bands and rings. */
const palette = { base: '#8A4FB8', second: '#E4D2F0', accent: '#A6E23A', extra: '#3E2257' };
/** The metal branch: steel cuttlebone shell, brass rivets; the bulbs stay acid green. */
const plated = { base: '#8A4FB8', second: '#A9B3C6', accent: '#A6E23A', extra: '#C99A3E' };
const R = Math.round;
type XY = [number, number];
type E = [number, number, number, number, number];

/** A point on the ellipse e = [cx, cy, rx, ry, rot] at angle t (degrees), scaled by s. */
function ep([cx, cy, rx, ry, rot]: E, t: number, s = 1): XY {
  const a = (t * Math.PI) / 180;
  const r = (rot * Math.PI) / 180;
  const x = rx * s * Math.cos(a);
  const y = ry * s * Math.sin(a);
  return [R(cx + x * Math.cos(r) - y * Math.sin(r)), R(cy + x * Math.sin(r) + y * Math.cos(r))];
}

/** The fin skirt: a scalloped frill all round the mantle ellipse (drawn behind it). */
function skirt(e: E, n: number, amp: number): Prim {
  let d = `M${ep(e, 0).join(' ')}`;
  for (let i = 0; i < n; i++) {
    const t0 = (360 * i) / n;
    const t1 = (360 * (i + 1)) / n;
    d += `Q${ep(e, (t0 + t1) / 2, 1 + amp).join(' ')} ${ep(e, t1).join(' ')}`;
  }
  return pa('second', `${d}Z`);
}

/** The mantle with a few fin-ray seams where the skirt meets it. */
const mantle = (e: E, rays: number[]) => [
  el('base', ...e),
  ...rays.map((t) => {
    const [a, b] = [ep(e, t, 0.9), ep(e, t, 1.1)];
    return lw(`M${a.join(' ')}L${b.join(' ')}`, 0.6);
  }),
];

/** Ringed toxin bulbs on the skirt rim: acid green, a dark plum ring, a green core. */
function bulbs(e: E, ts: number[], r: number, s = 1.02): Prim[] {
  return ts.flatMap((t) => {
    const [x, y] = ep(e, t, s);
    return [
      ci('accent', x, y, r),
      sub(ci('extra', x, y, R(r * 0.66)), 0.4),
      sub(ci('accent', x, y, Math.max(6, R(r * 0.4))), 0.4),
    ];
  });
}

/** An arm: a tapering curl through [x, y, radius] points, with sucker pads on the first `s`. */
const arm = (pts: [number, number, number][], s: XY[] = [], fill: 'base' | 'second' = 'base') => [
  pa(fill, tube(pts)),
  ...s.map(([x, y]) => sub(ci('second', x, y, 6.2), 0.4)),
];

/** The head: a rounded block with a pale lower lid fold and the arm-root crease. */
const head = (x: number, y: number, rx: number, ry: number, rot = 0) => [
  el('base', x, y, rx, ry, rot),
  sub(lf('second', x - rx * 0.55, y + ry * 0.2, x + rx * 0.7, y + ry * 0.25, 13, 4), 0.45),
  ln(
    `M${R(x + rx * 0.2)} ${R(y + ry * 0.9)}Q${R(x + rx * 0.8)} ${R(y + ry * 0.6)} ${R(x + rx)} ${R(y + ry * 0.1)}`,
  ),
];

const ZK: E = [-30, -128, 76, 44, 12];
const zestink = form({
  id: 'zestink',
  family,
  batch: 'p16',
  plan: 'tentacled',
  cls: 'xs',
  palette,
  surface: 'glossy',
  pieces: [
    pc(
      'armF',
      'armF',
      1,
      ...arm([
        [36, -96, 10],
        [22, -70, 8],
        [6, -56, 6.5],
        [-6, -62, 5.5],
      ]),
    ),
    px('skirt', 'tail1', 2, { surface: 'gel' }, skirt([-30, -128, 90, 57, 12], 11, 0.07)),
    px(
      'bulbs',
      'crest',
      3,
      { role: 'hook', surface: 'gel' },
      ...bulbs([-30, -128, 90, 57, 12], [205, 240, 275, 310], 14),
    ),
    px(
      'mantle',
      'body',
      4,
      {
        marking: { kind: 'stripes', fill: 'extra', n: 4, size: 0.1, angle: 12 },
        belly: { fill: 'second', depth: 0.3 },
      },
      ...mantle(ZK, [150, 190, 230, 300]),
    ),
    px('head', 'head', 5, {}, ...head(54, -114, 38, 34)),
    pc(
      'arms',
      'armN',
      6,
      ...arm([
        [48, -90, 11],
        [40, -64, 9],
        [28, -46, 7],
        [14, -42, 6],
        [10, -52, 5.5],
      ]),
      ...arm(
        [
          [62, -88, 12],
          [66, -62, 10],
          [60, -38, 8],
          [48, -22, 6.5],
          [36, -26, 5.5],
        ],
        [
          [56, -40],
          [50, -26],
        ],
      ),
      ...arm(
        [
          [76, -92, 12],
          [92, -70, 10],
          [94, -46, 8],
          [84, -30, 6.5],
          [72, -34, 5.5],
        ],
        [
          [88, -48],
          [80, -34],
        ],
      ),
      ...arm(
        [
          [84, -104, 12],
          [106, -92, 10],
          [116, -70, 8],
          [110, -52, 6.5],
          [98, -54, 5.5],
        ],
        [[110, -70]],
      ),
    ),
  ],
  eyes: {
    style: 'bar',
    at: [
      [54, -126],
      [80, -130],
    ],
    size: 30,
    iris: 'accent',
  },
  head: [54, -114],
  mouth: [80, -96],
  center: [-20, -120],
  motion: motion('swim', 'strike', 0.45, 0.04),
  anatomy: ['tentacles', 'noLegs', 'fins'],
  hook: 'four ringed acid-green toxin bulbs along the mantle rim',
  k: 0.92,
});

const ZX: E = [-22, -150, 80, 40, 62];
const SX: E = [-22, -150, 92, 52, 62];
const [qx, qy] = ep(SX, 150, 1.02);
const zestoxin = form({
  id: 'zestoxin',
  family,
  batch: 'p16',
  plan: 'tentacled',
  cls: 'm',
  palette,
  surface: 'glossy',
  pieces: [
    pc(
      'armF',
      'armF',
      1,
      ...arm([
        [20, -70, 10],
        [-6, -46, 8],
        [-26, -24, 6.5],
        [-46, -16, 5.5],
        [-54, -28, 5],
      ]),
      ...arm([
        [46, -84, 10],
        [70, -96, 8],
        [94, -92, 6.5],
        [104, -78, 5.5],
      ]),
    ),
    px('skirt', 'tail1', 2, { surface: 'gel' }, skirt(SX, 13, 0.08)),
    px(
      'bulbs',
      'crest',
      3,
      { role: 'hook', surface: 'gel' },
      ...bulbs(SX, [150, 195, 225, 255, 285, 315], 12),
      pa(
        'accent',
        `M${qx - 7} ${qy + 8}Q${qx - 10} ${qy + 28} ${qx} ${qy + 36}Q${qx + 10} ${qy + 28} ${qx + 7} ${qy + 8}Z`,
      ),
    ),
    px(
      'mantle',
      'body',
      4,
      {
        marking: { kind: 'stripes', fill: 'extra', n: 5, size: 0.1, angle: 62 },
        belly: { fill: 'second', depth: 0.3 },
      },
      ...mantle(ZX, [150, 190, 230, 290, 330]),
    ),
    px(
      'tentacles',
      'tail2',
      5,
      { role: 'feature' },
      ...arm([
        [60, -96, 8],
        [84, -120, 7],
        [96, -150, 6],
      ]),
      sub(lf('base', 90, -140, 108, -186, 18, -5), 0.5),
      sub(ci('second', 101, -164, 6.2), 0.4),
      ...arm([
        [66, -90, 8],
        [96, -106, 7],
        [114, -128, 6],
      ]),
      sub(lf('base', 108, -120, 136, -150, 16, -4), 0.5),
      sub(ci('second', 122, -136, 6.2), 0.4),
    ),
    px('head', 'head', 6, {}, ...head(34, -82, 40, 34, 8)),
    pc(
      'arms',
      'armN',
      7,
      ...arm(
        [
          [18, -62, 11],
          [6, -36, 9],
          [-12, -18, 7],
          [-30, -12, 6],
          [-34, -24, 5.5],
        ],
        [
          [4, -30],
          [-14, -16],
        ],
      ),
      ...arm(
        [
          [38, -54, 11],
          [44, -30, 9],
          [56, -14, 7],
          [74, -10, 6],
          [80, -22, 5.5],
        ],
        [
          [44, -30],
          [60, -14],
        ],
      ),
      ...arm(
        [
          [58, -60, 11],
          [80, -52, 9],
          [102, -40, 7],
          [118, -42, 6],
          [118, -56, 5.5],
        ],
        [
          [84, -50],
          [104, -40],
        ],
      ),
    ),
  ],
  eyes: {
    style: 'bar',
    at: [
      [36, -94],
      [60, -100],
    ],
    size: 28,
    iris: 'accent',
    lid: 0.2,
    tilt: 0.2,
  },
  head: [34, -82],
  mouth: [66, -66],
  center: [-22, -150],
  motion: motion('swim', 'strike', 0.35, 0.03),
  anatomy: ['tentacles', 'noLegs', 'fins'],
  hook: 'six ringed toxin bulbs along a rearing mantle, the rearmost dripping',
  k: 0.94,
  dx: -16,
});

const ZP: E = [-26, -150, 82, 40, 4];
const zestplate = form({
  id: 'zestplate',
  family,
  batch: 'p16',
  plan: 'tentacled',
  cls: 'm',
  palette: plated,
  surface: 'glossy',
  pieces: [
    pc(
      'armF',
      'armF',
      1,
      ...arm([
        [0, -114, 11],
        [-30, -80, 9],
        [-52, -40, 8],
        [-58, -10, 6.5],
        [-46, -6, 5.5],
      ]),
      ...arm([
        [46, -112, 11],
        [60, -70, 9],
        [66, -34, 8],
        [72, -8, 6.5],
        [86, -6, 5.5],
      ]),
    ),
    px('skirt', 'tail1', 2, { surface: 'gel' }, skirt([-26, -150, 96, 52, 4], 12, 0.08)),
    px(
      'bulbs',
      'crest',
      3,
      { role: 'hook', surface: 'gel' },
      ...bulbs([-26, -150, 96, 52, 4], [214, 248, 282, 316], 13, 1.0),
    ),
    px('mantle', 'body', 4, { belly: { fill: 'second', depth: 0.25 } }, ...mantle(ZP, [150, 170, 30, 10])),
    px(
      'shell',
      'body',
      5,
      { role: 'feature', surface: 'metal' },
      pa('second', 'M-104 -146C-100 -186 -40 -198 10 -194C40 -192 54 -178 56 -160L-20 -152Z'),
      ln('M-74 -180L-60 -150'),
      ln('M-36 -192L-26 -152'),
      ln('M6 -192L10 -154'),
      lw('M-96 -158Q-40 -168 44 -164', 0.8),
      sub(ci('extra', -84, -158, 5.5), 0.4),
      sub(ci('extra', -46, -164, 5.5), 0.4),
      sub(ci('extra', -8, -166, 5.5), 0.4),
      sub(ci('extra', 30, -164, 5.5), 0.4),
    ),
    px('head', 'head', 6, {}, ...head(54, -128, 34, 30)),
    pc(
      'arms',
      'armN',
      7,
      ...arm(
        [
          [22, -112, 12],
          [4, -76, 10],
          [-14, -38, 8],
          [-22, -10, 6.5],
          [-8, -6, 5.5],
        ],
        [
          [-4, -60],
          [-16, -32],
        ],
      ),
      ...arm(
        [
          [54, -104, 12],
          [40, -64, 10],
          [34, -30, 8],
          [38, -8, 6.5],
          [52, -8, 5.5],
        ],
        [
          [38, -46],
          [34, -24],
        ],
      ),
      ...arm(
        [
          [74, -106, 12],
          [92, -70, 10],
          [104, -36, 8],
          [112, -10, 6.5],
          [124, -12, 5.5],
        ],
        [
          [100, -52],
          [106, -30],
        ],
      ),
      ...arm([
        [84, -116, 11],
        [110, -110, 9],
        [124, -124, 7],
        [120, -140, 6],
        [108, -136, 5.5],
      ]),
    ),
  ],
  eyes: {
    style: 'bar',
    at: [
      [56, -140],
      [76, -144],
    ],
    size: 26,
    iris: 'accent',
    lid: 0.15,
  },
  head: [54, -128],
  mouth: [84, -112],
  center: [-20, -150],
  motion: motion('breathe', 'slam', 0.35, 0.03),
  anatomy: ['tentacles', 'noLegs', 'fins', 'shell'],
  hook: 'ringed toxin bulbs along the rim of a riveted metal cuttlebone shell',
  k: 0.92,
  dx: -2,
});

export default {
  provenance: provenance('content/families/zestink/brief.ts', 'p16', 1),
  arts: growingStages([zestink, zestoxin, zestplate], ['zestquill', 7, 1, -2, 13, 'm']),
} satisfies FormArtModule;
