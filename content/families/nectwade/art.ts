import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  feathers,
  form,
  lf,
  ln,
  lw,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

const family = 'nectwade';
/** Sky-blue frog, pale aqua belly and water, bromeliad green, coral pads and irises. */
const palette = { base: '#2F8FD8', second: '#D8F3F2', accent: '#5DB84A', extra: '#F2643F' };
const skin = { surface: 'glossy', belly: { fill: 'second', depth: 0.38 } } as const;
type XY = [number, number];

/** Splayed frog toes from (x, y) to each tip, each ending in a round coral pad. */
const toes = (x: number, y: number, tips: XY[], r: number) =>
  tips.flatMap(([tx, ty]) => [ca('base', x, y, tx, ty, r, r), sub(ci('extra', tx, ty, r * 1.2), 0.4)]);

/**
 * The bromeliad tank: back leaves fanning from a root, an oval of water, and front leaves that
 * cup the near rim of the water; the leaves carry midribs.
 */
function tank(x: number, y: number, s: number, back: number, front: number[], w = 23) {
  const top = y - 48 * s;
  const r = (v: number) => Math.round(v);
  return [
    ...feathers('accent', [x, y], 196, 344, back, 80 * s, w * s, { line: 0.5 }),
    sub(el('second', x, top, 38 * s, 11 * s), 0.5),
    ...front.flatMap((a) => {
      const tx = x + Math.cos((a * Math.PI) / 180) * 46 * s;
      const ty = top + 10 * s;
      return [
        sub(lf('accent', x, y + 4, r(tx), r(ty), (w - 1) * s, 0), 0.5),
        lw(`M${x} ${y}L${r(x + (tx - x) * 0.7)} ${r(y + (ty - y) * 0.7)}`, 0.6),
      ];
    }),
  ];
}

const nectwade = form({
  id: 'nectwade',
  family,
  batch: 'P10',
  plan: 'hopper',
  cls: 's',
  palette,
  surface: 'glossy',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      sub(el('base', -74, -40, 26, 18, -30), 0.5),
      ...toes(
        -84,
        -10,
        [
          [-108, -8],
          [-104, -22],
        ],
        5,
      ),
    ),
    pc('armF', 'legFF', 1, ca('base', 26, -74, 22, -16, 9, 7), ...toes(22, -12, [[8, -6]], 5)),
    px('tank', 'body', 2, { role: 'hook' }, ...tank(-34, -104, 1, 5, [-140, -90, -40])),
    px(
      'body',
      'body',
      3,
      {
        ...skin,
        marking: { kind: 'spots', fill: 'second', n: 4, size: 0.08, seed: 3, area: [0.1, 0, 0.8, 0.45] },
      },
      el('base', -16, -66, 66, 46, -22),
      ln('M-74 -86Q-50 -60 -20 -54'),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ca('base', -4, -26, -54, -14, 12, 10),
      sub(el('base', -40, -48, 40, 24, -28), 0.55),
      sub(lf('base', -64, -9, -6, -9, 15, 0), 0.5),
      ...toes(
        -10,
        -9,
        [
          [14, -16],
          [20, -7],
          [6, -6],
        ],
        5,
      ),
    ),
    px(
      'head',
      'head',
      5,
      { ...skin, belly: { fill: 'second', depth: 0.32 } },
      el('base', 50, -102, 48, 32, -10),
      ci('base', 34, -126, 18),
      ci('base', 68, -130, 18),
      ln('M96 -98Q74 -82 28 -86'),
      lw('M90 -112L94 -110', 0.7),
    ),
    pc(
      'arm',
      'legFN',
      6,
      ca('base', 44, -78, 54, -16, 11, 8),
      ...toes(
        54,
        -12,
        [
          [36, -6],
          [56, -7],
          [76, -8],
        ],
        5,
      ),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [34, -129],
      [68, -133],
    ],
    size: 25,
    iris: 'extra',
  },
  head: [50, -104],
  mouth: [94, -96],
  center: [-14, -66],
  motion: motion('breathe', 'pounce', 0.5, 0.035),
  anatomy: ['legs', 'jaws'],
  hook: 'a small bromeliad leaf cup on the back, brimming with water',
  dx: 12,
});

const nectopond = form({
  id: 'nectopond',
  family,
  batch: 'P10',
  plan: 'hopper',
  cls: 'm',
  palette,
  surface: 'glossy',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      sub(el('base', -96, -34, 30, 20, -20), 0.5),
      ...toes(
        -108,
        -10,
        [
          [-134, -8],
          [-130, -24],
        ],
        6,
      ),
    ),
    pc('armF', 'legFF', 1, ca('base', 44, -60, 40, -16, 11, 9), ...toes(40, -12, [[22, -6]], 6)),
    px(
      'tank',
      'body',
      2,
      { role: 'hook' },
      ...tank(-34, -86, 1.45, 6, [-150, -110, -70, -30], 18),
      sub(lf('base', -62, -160, -40, -156, 12, 3), 0.4),
      sub(lf('base', -8, -163, 12, -160, 12, -3), 0.4),
    ),
    pc(
      'spill',
      'body',
      4,
      pa('second', 'M-80 -150Q-100 -138 -104 -108Q-106 -90 -100 -82Q-92 -96 -90 -114Q-86 -134 -70 -146Z'),
      sub(ci('second', -104, -70, 8), 0.4),
    ),
    px(
      'body',
      'body',
      3,
      {
        ...skin,
        marking: { kind: 'spots', fill: 'second', n: 6, size: 0.08, seed: 3, area: [0.05, 0, 0.8, 0.45] },
      },
      el('base', -10, -56, 92, 46, -8),
      ln('M-96 -62Q-60 -40 -10 -36'),
    ),
    pc(
      'legs',
      'legBN',
      5,
      ca('base', 0, -22, -64, -14, 15, 12),
      sub(el('base', -46, -42, 50, 28, -20), 0.55),
      sub(lf('base', -76, -10, 0, -10, 18, 0), 0.5),
      ...toes(
        -6,
        -10,
        [
          [24, -18],
          [32, -7],
          [14, -7],
        ],
        6,
      ),
    ),
    px(
      'head',
      'head',
      6,
      { ...skin, belly: { fill: 'second', depth: 0.36 } },
      el('base', 70, -78, 54, 34, -4),
      ci('base', 56, -104, 19),
      ci('base', 92, -106, 19),
      ln('M122 -72Q96 -56 46 -62'),
      lw('M116 -88L120 -86', 0.7),
      lw('M50 -48Q70 -42 92 -48', 0.6),
    ),
    pc(
      'arm',
      'legFN',
      7,
      ca('base', 70, -54, 82, -16, 14, 10),
      ...toes(
        82,
        -12,
        [
          [62, -6],
          [86, -7],
          [108, -8],
        ],
        6,
      ),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [56, -107],
      [92, -109],
    ],
    size: 26,
    iris: 'extra',
  },
  head: [70, -80],
  mouth: [118, -70],
  center: [-10, -56],
  motion: motion('breathe', 'pounce', 0.4, 0.03),
  anatomy: ['legs', 'jaws'],
  hook: 'a whole back of bromeliad leaves cupping a brimming pool that spills over, with tadpoles',
  k: 0.86,
  dx: 6,
});

export default {
  provenance: provenance('content/families/nectwade/brief.ts', 'P10', 1),
  arts: [nectwade, nectopond],
} satisfies FormArtModule;
