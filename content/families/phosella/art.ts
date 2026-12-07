import type { FormArtModule, Prim } from '../../../src/contracts/art';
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

/** A splayed salamander leg: upper leg, forearm and a round-toed foot. */
const leg = (
  hip: [number, number],
  knee: [number, number],
  ankle: [number, number],
  t: number,
  dir: 1 | -1 = 1,
) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.8,
    fill: 'base',
    foot: 'paw',
    footLen: t * 2.4,
    toes: 4,
    dir,
    haunch: false,
  });

/** Broad flat salamander head: skull, eye bulges, a wide mouth line and a parotoid gland with a drip. */
function head(x: number, y: number, s: number): Prim[] {
  const P = (dx: number, dy: number) => `${r1(x + dx * s)} ${r1(y + dy * s)}`;
  return [
    pa(
      'base',
      `M${P(-32, -14)}Q${P(-6, -34)} ${P(26, -26)}Q${P(54, -16)} ${P(52, 4)}Q${P(46, 24)} ${P(12, 24)}Q${P(-24, 26)} ${P(-34, 12)}Q${P(-40, 0)} ${P(-32, -14)}Z`,
    ),
    sub(el('base', r1(x + 6 * s), r1(y - 20 * s), r1(22 * s), r1(13 * s)), 0.5),
    gland(r1(x - 22 * s), r1(y - 8 * s), r1(17 * s), r1(11 * s), -10),
    ln(`M${P(48, 6)}Q${P(22, 14)} ${P(-12, 8)}`),
    lw(`M${P(44, -8)}Q${P(46, -6)} ${P(46, -3)}`, 0.7),
    lw(`M${P(-2, 12)}Q${P(14, 18)} ${P(32, 14)}`, 0.5),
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
      ...leg([32, -42], [52, -32], [56, -12], 12.5),
      ...leg([-48, -42], [-66, -32], [-64, -12], 12, -1),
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
      skin,
      el('base', -6, -50, 64, 28, -4),
      ca('base', 40, -58, 70, -76, 22, 20),
      mk(el('second', -40, -66, 16, 9, -6)),
      mk(el('second', -4, -70, 18, 9, 0)),
      mk(el('second', 30, -60, 12, 8, 10)),
      lw('M-50 -28Q-6 -20 40 -30', 0.6),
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
      ...leg([24, -38], [44, -26], [48, -10], 12),
      ...leg([-40, -38], [-60, -26], [-56, -10], 13, -1),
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
      ...leg([34, -58], [58, -42], [62, -14], 14),
      ...leg([-52, -56], [-74, -40], [-72, -14], 15, -1),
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
      skin,
      el('base', -8, -70, 70, 40, -8),
      ca('base', 40, -84, 74, -100, 28, 24),
      gland(-62, -92, 16, 11, -24),
      gland(-30, -108, 18, 12, -12),
      gland(6, -114, 19, 12, 0),
      gland(40, -106, 16, 11, 16),
      lw('M-58 -38Q-8 -28 48 -40', 0.6),
    ),
    px(
      'legs',
      'legFN',
      5,
      skin,
      ...leg([28, -52], [54, -36], [58, -12], 15),
      ...leg([-44, -50], [-68, -34], [-64, -12], 16, -1),
    ),
    px('head', 'head', 6, skin, ...head(92, -106, 1.15)),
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
  arts: [phosella, phosmander],
} satisfies FormArtModule;
