import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ca, el, form, limb, ln, lw, motion, pa, pc, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'sparkflue';
/** Charcoal hide, ash-grey belly and claws, ember orange glow, flame yellow. */
const palette = { base: '#3A3640', second: '#B9B1AA', accent: '#F07A2A', extra: '#FFD24A' };
const r = Math.round;
type XY = [number, number];
type F = 'base' | 'second' | 'accent' | 'extra';

/** A teardrop flame tip from a round base at b to a point at t, w wide, the tip curling `curl`. */
function flame(fill: F, b: XY, t: XY, w: number, curl = 0): Prim {
  const len = Math.hypot(t[0] - b[0], t[1] - b[1]);
  const ux = (t[0] - b[0]) / len;
  const uy = (t[1] - b[1]) / len;
  const nx = -uy;
  const ny = ux;
  const h = w / 2;
  const P = (x: number, y: number) => `${r(x)} ${r(y)}`;
  const tx = t[0] + nx * curl;
  const ty = t[1] + ny * curl;
  return pa(
    fill,
    `M${P(b[0] + nx * h, b[1] + ny * h)}Q${P(b[0] + ux * len * 0.55 + nx * h * 1.05, b[1] + uy * len * 0.55 + ny * h * 1.05)} ${P(tx, ty)}Q${P(b[0] + ux * len * 0.5 - nx * h * 0.9, b[1] + uy * len * 0.5 - ny * h * 0.9)} ${P(b[0] - nx * h, b[1] - ny * h)}C${P(b[0] - nx * h - ux * h * 1.2, b[1] - ny * h - uy * h * 1.2)} ${P(b[0] + nx * h - ux * h * 1.2, b[1] + ny * h - uy * h * 1.2)} ${P(b[0] + nx * h, b[1] + ny * h)}Z`,
  );
}

/**
 * Banked-coal back: an ember seam (accent) along the spine with charcoal coal scales over it,
 * gaps between them glowing; each scale rises into a small flame-tip point.
 */
function coals(pts: [number, number, number][], lean = -0.5): Prim[] {
  const out: Prim[] = [];
  const a = pts[0] as [number, number, number];
  const z = pts[pts.length - 1] as [number, number, number];
  out.push(sub(ca('accent', a[0], a[1], z[0], z[1], 7, 6), 0.4));
  for (const [x, y, s] of pts)
    out.push(sub(flame('base', [x, y + s * 0.15], [x + s * lean, y - s * 0.9], s * 1.05, 0), 0.5));
  return out;
}

/**
 * A bellows throat pouch: an ember sac hanging from the jaw down the throat, folded across in
 * pleats like a forge bellows, with a yellow hot glow at the bottom of the fold.
 */
function pouch(cx: number, cy: number, rx: number, ry: number, pleats: number): Prim[] {
  const out: Prim[] = [el('accent', cx, cy, rx, ry, -18)];
  out.push(sub(el('extra', cx + rx * 0.1, cy + ry * 0.42, rx * 0.55, ry * 0.36, -18), 0.4));
  for (let i = 0; i < pleats; i++) {
    const y = cy - ry * 0.62 + (ry * 1.25 * (i + 0.5)) / pleats;
    const w = rx * Math.sqrt(Math.max(0.2, 1 - ((y - cy) / ry) ** 2)) * 0.92;
    out.push(
      lw(`M${r(cx - w)} ${r(y + w * 0.3)}Q${r(cx)} ${r(y + ry * 0.24)} ${r(cx + w)} ${r(y - w * 0.32)}`, 0.6),
    );
  }
  return out;
}

/** A sprawling leg: haunch bent out, shin down to a clawed paw (claws on near legs only). */
const leg = (hip: XY, knee: XY, ankle: XY, t: number, near: boolean, dir: 1 | -1 = 1) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t * 0.82,
    shin: t * 0.72,
    fill: 'base',
    foot: 'paw',
    toes: near ? 3 : 2,
    ...(near ? { claws: 'second' as const } : {}),
    footLen: t * 2.4,
    dir,
  });

/** A monitor head: a flat skull, a long tapering snout, jaw seam and nostril. */
const head = (x: number, y: number, s: number, rot: number): Prim[] => [
  el('base', x, y, 24 * s, 14 * s, rot),
  ca('base', x + 6 * s, y + 1 * s, x + 40 * s, y + 6 * s, 12 * s, 8 * s),
  ln(`M${r(x + 2 * s)} ${r(y + 10 * s)}Q${r(x + 22 * s)} ${r(y + 15 * s)} ${r(x + 46 * s)} ${r(y + 8 * s)}`),
  lw(`M${r(x + 36 * s)} ${r(y - 1 * s)}L${r(x + 41 * s)} ${r(y + 1 * s)}`, 0.6),
];

const sparkflue = form({
  id: 'sparkflue',
  family,
  plan: 'saurian',
  cls: 's',
  palette,
  surface: 'matte',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([28, -40], [46, -32], [50, -12], 11, false),
      ...leg([-54, -40], [-74, -32], [-70, -12], 12, false),
    ),
    px(
      'tail',
      'tail1',
      2,
      { belly: { fill: 'second', depth: 0.25 } },
      pa(
        'base',
        tube([
          [-58, -46, 18],
          [-86, -36, 13],
          [-106, -24, 9],
          [-120, -16, 6],
        ]),
      ),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.3 } },
      el('base', -14, -48, 56, 22, -3),
      pa(
        'base',
        tube([
          [22, -56, 19],
          [40, -74, 15],
          [52, -90, 13],
        ]),
      ),
    ),
    px(
      'coals',
      'body',
      4,
      { role: 'feature' },
      ...coals([
        [-48, -64, 14],
        [-28, -68, 16],
        [-6, -70, 16],
        [14, -67, 14],
      ]),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([18, -38], [36, -28], [40, -10], 12, true),
      ...leg([-42, -38], [-62, -28], [-56, -10], 13, true),
    ),
    px('pouch', 'jaw', 6, { role: 'hook', surface: 'gel' }, ...pouch(56, -70, 17, 16, 3)),
    px('head', 'head', 7, {}, ...head(58, -98, 1, -8)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [56, -103],
      [68, -105],
    ],
    size: 18,
    iris: 'accent',
  },
  head: [62, -98],
  mouth: [100, -90],
  center: [-14, -48],
  dx: 2,
  dy: -1.5,
  motion: motion('breathe', 'lunge', 0.4, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'an inflatable ember throat pouch pleated like a forge bellows',
  batch: 'P13',
});

const scorchflue = form({
  id: 'scorchflue',
  family,
  plan: 'saurian',
  cls: 'm',
  palette,
  surface: 'matte',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([30, -44], [52, -36], [56, -12], 12, false),
      ...leg([-60, -44], [-82, -36], [-80, -12], 13, false),
    ),
    px(
      'tail',
      'tail1',
      2,
      { belly: { fill: 'second', depth: 0.25 } },
      pa(
        'base',
        tube([
          [-64, -54, 22],
          [-94, -42, 16],
          [-114, -42, 11],
          [-126, -54, 8],
        ]),
      ),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.3 } },
      el('base', -16, -52, 62, 22, -2),
      pa(
        'base',
        tube([
          [26, -60, 19],
          [42, -90, 15],
          [50, -122, 13],
        ]),
      ),
    ),
    px(
      'coals',
      'body',
      4,
      { role: 'feature' },
      ...coals([
        [-60, -73, 13],
        [-40, -78, 15],
        [-18, -80, 16],
        [4, -79, 15],
        [24, -75, 13],
      ]),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([20, -42], [42, -32], [46, -10], 13, true),
      ...leg([-46, -42], [-68, -32], [-62, -10], 14, true),
    ),
    px('pouch', 'jaw', 6, { role: 'hook', surface: 'gel' }, ...pouch(56, -100, 20, 20, 3)),
    px(
      'vents',
      'head',
      7,
      { role: 'feature' },
      sub(flame('base', [94, -130], [100, -146], 12, 2), 0.5),
      sub(flame('base', [104, -127], [112, -141], 11, 2), 0.5),
      sub(el('extra', 96, -136, 5.6, 5.6, -10), 0.4),
      sub(el('extra', 106, -132, 5.6, 5.6, -10), 0.4),
    ),
    px('head', 'head', 8, {}, ...head(60, -128, 1.05, -10)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [58, -133],
      [71, -135],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [64, -128],
  mouth: [104, -122],
  center: [-16, -52],
  k: 0.94,
  dx: 2,
  motion: motion('breathe', 'lunge', 0.4, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a bigger bellows throat pouch on a raised neck; glowing flue vents rise from the nostrils',
  batch: 'P13',
});

const smeltflue = form({
  id: 'smeltflue',
  family,
  plan: 'saurian',
  cls: 'l',
  palette,
  surface: 'matte',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([26, -54], [52, -44], [56, -14], 17, false),
      ...leg([-66, -54], [-90, -44], [-88, -14], 18, false),
    ),
    px(
      'tail',
      'tail1',
      2,
      { belly: { fill: 'second', depth: 0.25 } },
      pa(
        'base',
        tube([
          [-74, -62, 28],
          [-100, -44, 20],
          [-116, -26, 13],
          [-122, -12, 8],
        ]),
      ),
    ),
    px(
      'crest',
      'crest',
      3,
      { role: 'feature', surface: 'gel' },
      flame('accent', [-74, -84], [-92, -116], 20, -4),
      flame('accent', [-48, -96], [-60, -140], 26, -5),
      flame('accent', [-20, -100], [-26, -152], 28, -5),
      flame('accent', [8, -96], [8, -140], 24, -4),
      sub(flame('extra', [-26, -108], [-26, -140], 16, -3), 0.4),
      sub(flame('extra', [-58, -104], [-62, -130], 14, -3), 0.4),
      sub(flame('extra', [8, -102], [8, -130], 13, -3), 0.4),
    ),
    px(
      'body',
      'body',
      4,
      { belly: { fill: 'second', depth: 0.32 } },
      el('base', -24, -66, 70, 34, -2),
      pa(
        'base',
        tube([
          [22, -74, 28],
          [40, -84, 22],
          [52, -92, 18],
        ]),
      ),
    ),
    px(
      'coals',
      'body',
      5,
      {},
      ...coals(
        [
          [-62, -84, 18],
          [-36, -93, 20],
          [-8, -95, 20],
          [18, -90, 18],
        ],
        -0.3,
      ),
    ),
    pc(
      'legs',
      'legFN',
      6,
      ...leg([14, -52], [40, -38], [44, -12], 18, true),
      ...leg([-54, -52], [-78, -38], [-70, -12], 19, true),
    ),
    px('pouch', 'jaw', 7, { role: 'hook', surface: 'gel' }, ...pouch(62, -62, 30, 27, 4)),
    px(
      'vents',
      'head',
      8,
      { role: 'feature' },
      sub(flame('base', [100, -100], [106, -118], 14, 2), 0.5),
      sub(flame('base', [112, -97], [120, -113], 12, 2), 0.5),
      sub(el('extra', 102, -106, 6, 6, -10), 0.4),
      sub(el('extra', 114, -102, 5.6, 5.6, -10), 0.4),
    ),
    px('head', 'head', 9, {}, ...head(64, -96, 1.2, -4)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [62, -102],
      [76, -104],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [68, -96],
  mouth: [114, -86],
  center: [-24, -66],
  k: 0.94,
  dx: 2,
  motion: motion('breathe', 'slam', 0.3, 0.025),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a huge glowing bellows throat under a heavy low head; a crest of flame scutes along the back',
  batch: 'P13',
});

export default {
  provenance: provenance('content/families/sparkflue/brief.ts', 'P13', 1),
  arts: [sparkflue, scorchflue, smeltflue],
} satisfies FormArtModule;
