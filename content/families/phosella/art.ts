import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ca, el, form, limb, ln, lw, mk, motion, pa, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'phosella';
/** Dark wine skin, orange-yellow toxin glands, flame red-orange tips with pale yellow cores. */
const palette = { base: '#6B2A4C', second: '#F2A23A', accent: '#E8552A', extra: '#FFE07A' };
const skin = { surface: 'glossy' } as const;
const r1 = (v: number) => Math.round(v * 10) / 10;

/** A flame tip rising from (x, y): an outer tongue and a yellow core, leaning by `lean`. */
function flame(x: number, y: number, w: number, h: number, lean = 0.3): Prim[] {
  const tip = (k: number): [number, number] => [r1(x + w * lean * k * 2), r1(y - h * k)];
  const t = tip(1);
  const c = tip(0.72);
  return [
    sub(
      pa(
        'accent',
        `M${r1(x - w)} ${y}Q${r1(x - w * 1.05)} ${r1(y - h * 0.55)} ${t[0]} ${t[1]}Q${r1(x + w * 0.9)} ${r1(y - h * 0.45)} ${r1(x + w)} ${y}Z`,
      ),
      0.5,
    ),
    sub(
      pa(
        'extra',
        `M${r1(x - w * 0.5)} ${r1(y - 1)}Q${r1(x - w * 0.55)} ${r1(y - h * 0.4)} ${c[0]} ${c[1]}Q${r1(x + w * 0.45)} ${r1(y - h * 0.3)} ${r1(x + w * 0.5)} ${r1(y - 1)}Z`,
      ),
      0.4,
    ),
  ];
}

/** A raised glossy gland bulb. */
const gland = (x: number, y: number, rx: number, ry: number, rot = 0) =>
  sub(el('second', x, y, rx, ry, rot), 0.5);

/**
 * A sprawling salamander leg: the upper leg runs out to a raised elbow or knee, the forearm drops
 * to the wrist, and `toes` round-tipped toes splay along the ground (`dir` 1 points them forward).
 */
function leg(
  hip: [number, number],
  knee: [number, number],
  ankle: [number, number],
  t: number,
  toes: number,
  dir: 1 | -1 = 1,
): Prim[] {
  const wrist: [number, number] = [ankle[0], ankle[1] - 6];
  const out = limb({
    hip,
    knee,
    ankle: wrist,
    thigh: t * 0.62,
    shin: t * 0.6,
    fill: 'base',
    foot: 'none',
    dir,
  });
  const spread = [-0.85, 0.1, 1.0, 1.75];
  const r = Math.max(6.2, t * 0.36);
  for (let i = 0; i < toes; i++) {
    const f = spread[toes === 3 ? i + 1 : i] as number;
    const tx = ankle[0] + dir * t * 1.25 * f;
    out.push(sub(ca('base', wrist[0], wrist[1] + 2, r1(tx), r1(-r), r1(r * 1.05), r1(r)), 0.5));
  }
  return out;
}

/** Fine interior lines: costal grooves down the flank, throat folds, belly seams. */
const grooves = (pts: [number, number, number, number][]) =>
  pts.map(([x0, y0, x1, y1]) =>
    lw(`M${x0} ${y0}Q${r1((x0 + x1) / 2 + 3)} ${r1((y0 + y1) / 2)} ${x1} ${y1}`, 0.55),
  );

/** Broad flat salamander head: skull, eye bulges, nostril, a wide mouth line and a parotoid gland. */
function head(x: number, y: number, s: number, gape = 0): Prim[] {
  const P = (dx: number, dy: number) => `${r1(x + dx * s)} ${r1(y + dy * s)}`;
  return [
    pa(
      'base',
      `M${P(-32, -14)}Q${P(-6, -34)} ${P(26, -26)}Q${P(54, -16)} ${P(52, 4)}Q${P(46, 24 + gape)} ${P(12, 24 + gape)}Q${P(-24, 26)} ${P(-34, 12)}Q${P(-40, 0)} ${P(-32, -14)}Z`,
    ),
    sub(el('base', r1(x + 6 * s), r1(y - 20 * s), r1(22 * s), r1(13 * s)), 0.5),
    gland(r1(x - 22 * s), r1(y - 8 * s), r1(17 * s), r1(11 * s), -10),
    ln(`M${P(50, 6)}Q${P(24, 14 + gape)} ${P(-10 - gape, 8)}Q${P(-16 - gape, 6)} ${P(-16 - gape, 1)}`),
    lw(`M${P(42, -10)}Q${P(46, -9)} ${P(46, -5)}`, 0.9),
    lw(`M${P(-2, 16 + gape)}Q${P(16, 22 + gape)} ${P(34, 17 + gape / 2)}`, 0.5),
  ];
}

// Phosella: low and sprawling, gland blotches on the back, a crest of three flame lobes on the nape.
const phosella = form({
  id: 'phosella',
  family,
  plan: 'saurian',
  cls: 's',
  palette,
  pieces: [
    px(
      'legsF',
      'legFF',
      1,
      skin,
      ...leg([32, -42], [54, -40], [58, -14], 14, 3),
      ...leg([-48, -42], [-70, -40], [-70, -14], 14, 3, -1),
    ),
    px(
      'tail',
      'tail1',
      2,
      skin,
      pa(
        'base',
        tube([
          [-50, -48, 21],
          [-84, -38, 16],
          [-110, -44, 11],
          [-120, -66, 7],
        ]),
      ),
      mk(el('second', -80, -46, 12, 7, -10)),
      mk(el('second', -108, -50, 8, 6, -40)),
    ),
    px(
      'body',
      'body',
      3,
      { ...skin, belly: { fill: 'extra', depth: 0.2 } },
      el('base', -6, -50, 64, 28, -4),
      ca('base', 40, -58, 70, -76, 22, 20),
      ...grooves([
        [-30, -50, -32, -30],
        [-14, -52, -16, -28],
        [2, -52, 0, -28],
        [62, -70, 60, -54],
        [-40, -24, -40, -30],
        [-10, -22, -10, -28],
        [20, -24, 20, -30],
      ]),
      mk(el('second', -40, -66, 16, 9, -6)),
      mk(el('second', -4, -70, 18, 9, 0)),
      mk(el('second', 30, -60, 12, 8, 10)),
    ),
    px(
      'crest',
      'head',
      4,
      { ...skin, role: 'hook' },
      ...flame(38, -84, 9, 26, 0.25),
      ...flame(52, -92, 10, 32, 0.3),
      ...flame(66, -96, 9, 24, 0.35),
    ),
    px(
      'legs',
      'legFN',
      5,
      skin,
      ...leg([24, -36], [48, -34], [50, -12], 15, 4),
      ...leg([-40, -36], [-64, -34], [-62, -12], 16, 4, -1),
    ),
    px('head', 'head', 6, skin, ...head(88, -82, 1)),
  ],
  eyes: {
    style: 'round',
    at: [
      [86, -103],
      [108, -104],
    ],
    size: 22,
    lid: 0.15,
    iris: 'extra',
  },
  head: [90, -84],
  mouth: [132, -76],
  center: [-6, -50],
  motion: motion('breathe', 'lunge', 0.35, 0.025),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'a nape crest of three flame-tipped lobes',
  batch: 'P11',
  k: 0.88,
  dx: -4,
});

// Phosmander: heavy, high-shouldered; the glands line up into a smouldering ridge along the back.
const phosmander = form({
  id: 'phosmander',
  family,
  plan: 'saurian',
  cls: 'm',
  palette,
  pieces: [
    px(
      'legsF',
      'legFF',
      1,
      skin,
      ...leg([34, -58], [62, -54], [66, -16], 17, 3),
      ...leg([-52, -56], [-80, -52], [-80, -16], 17, 3, -1),
    ),
    px(
      'tail',
      'tail1',
      2,
      skin,
      pa(
        'base',
        tube([
          [-56, -64, 28],
          [-92, -48, 21],
          [-118, -40, 14],
          [-132, -58, 8],
        ]),
      ),
      mk(el('second', -92, -58, 14, 8, -10)),
      mk(el('second', -120, -44, 9, 7, -40)),
    ),
    px(
      'ridge',
      'body',
      3,
      { ...skin, role: 'hook' },
      ...flame(-62, -94, 9, 24, 0.2),
      ...flame(-30, -114, 10, 30, 0.25),
      ...flame(6, -122, 11, 34, 0.3),
      ...flame(40, -116, 10, 28, 0.35),
    ),
    px(
      'body',
      'body',
      4,
      { ...skin, belly: { fill: 'extra', depth: 0.2 } },
      el('base', -8, -70, 70, 40, -8),
      ca('base', 40, -84, 74, -100, 28, 24),
      ...grooves([
        [-38, -76, -40, -44],
        [-20, -80, -22, -42],
        [-2, -82, -4, -40],
        [16, -80, 14, -42],
        [70, -96, 66, -74],
        [-46, -36, -46, -44],
        [-12, -32, -12, -40],
        [22, -34, 22, -42],
      ]),
      gland(-62, -92, 16, 11, -24),
      gland(-30, -108, 18, 12, -12),
      gland(6, -114, 19, 12, 0),
      gland(40, -106, 16, 11, 16),
    ),
    px(
      'legs',
      'legFN',
      5,
      skin,
      ...leg([28, -50], [58, -46], [60, -14], 18, 4),
      ...leg([-44, -48], [-74, -44], [-72, -14], 19, 4, -1),
    ),
    px('head', 'head', 6, skin, ...head(92, -106, 1.15, 6)),
  ],
  eyes: {
    style: 'round',
    at: [
      [90, -131],
      [114, -132],
    ],
    size: 24,
    iris: 'extra',
    lid: 0.25,
  },
  head: [94, -108],
  mouth: [144, -100],
  center: [-8, -70],
  motion: motion('breathe', 'lunge', 0.3, 0.025),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'a smouldering ridge of gland bulbs along the back, each with a flame tip',
  batch: 'P11',
  k: 0.82,
  dx: -2,
});

export default {
  provenance: provenance('content/families/phosella/brief.ts', 'P11', 1),
  arts: growingStages([phosella, phosmander], ['phosglow', 0, 1, -2, 0, 'm']),
} satisfies FormArtModule;
