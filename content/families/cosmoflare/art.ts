import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  el,
  form,
  jointLeg,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

const family = 'cosmoflare';
/** Indigo shell, glowing pale-gold lantern, pale star dots, amber constellation and pronotum rim. */
const palette = { base: '#2E2F72', second: '#F6DE84', accent: '#DCE4FF', extra: '#E3703F' };
const shell = { surface: 'chitin' } as const;

type XY = [number, number];

const legs = (sets: XY[][], r: number): Prim[] => sets.flatMap((pts) => jointLeg('base', pts, r));

/** A short clubbed antenna from the head to a rounded club. */
const antenna = (x0: number, y0: number, x1: number, y1: number): Prim[] => [
  ca('base', x0, y0, x1, y1, 5.5, 5.5),
  sub(el('base', x1 + 4, y1 - 3, 10, 7, -30), 0.45),
];

/** The constellation: amber stars on the lantern, joined by thin lines. */
const stars: XY[] = [
  [-30, -76],
  [-52, -60],
  [-72, -78],
  [-90, -58],
  [-64, -44],
];

const cosmoflare = form({
  id: 'cosmoflare',
  family,
  plan: 'insect',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...legs(
        [
          [
            [54, -64],
            [80, -46],
            [90, -5],
          ],
        ],
        6.8,
      ),
    ),
    pc('antennaF', 'earN', 2, ...antenna(84, -104, 108, -122)),
    px(
      'hindwing',
      'wingF',
      2,
      { surface: 'matte' },
      lf('accent', 10, -108, -80, -176, 34, -10),
      lw('M2 -112Q-36 -146 -68 -168', 0.6),
      lw('M-10 -110Q-40 -132 -62 -146', 0.5),
    ),
    px(
      'lantern',
      'tail1',
      3,
      { role: 'hook', surface: 'glossy' },
      el('second', -58, -64, 58, 36, 6),
      sub(el('second', -86, -58, 32, 28, 10), 0.45),
      lw('M-36 -98Q-22 -66 -32 -32', 0.5),
      ...stars.map(([x, y]) => sub(ci('extra', x, y, 8), 0.4)),
      lw('M-30 -76L-52 -60L-72 -78L-90 -58', 0.5),
      lw('M-52 -60L-64 -44', 0.5),
    ),
    px('thorax', 'body', 4, shell, el('base', 24, -74, 36, 24, -6)),
    px(
      'elytra',
      'wingN',
      5,
      { ...shell, marking: { kind: 'spots', fill: 'accent', n: 6, size: 0.09, seed: 4 } },
      pa('base', 'M46 -96C24 -120 -24 -126 -66 -118C-56 -102 -32 -86 0 -80C18 -78 36 -82 46 -96Z'),
      lw('M38 -96Q-6 -110 -54 -112', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      6,
      ...legs(
        [
          [
            [44, -62],
            [72, -48],
            [86, -5],
          ],
          [
            [22, -58],
            [30, -36],
            [16, -5],
          ],
          [
            [-2, -56],
            [-30, -40],
            [-48, -5],
          ],
        ],
        6.8,
      ),
    ),
    px(
      'head',
      'head',
      7,
      shell,
      ci('base', 78, -80, 30),
      mk(el('second', 90, -76, 22, 26, -10)),
      pa('base', 'M30 -94C34 -122 76 -126 96 -102C100 -94 94 -90 86 -94C70 -102 50 -102 30 -94Z'),
      mk(pa('extra', 'M32 -102C46 -128 82 -130 98 -100C86 -108 62 -116 32 -102Z')),
      lw('M106 -64Q98 -58 90 -60', 0.8),
    ),
    pc('antenna', 'earN', 8, ...antenna(98, -100, 122, -110)),
  ],
  eyes: {
    style: 'round',
    at: [
      [78, -82],
      [98, -80],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [80, -82],
  mouth: [100, -66],
  center: [-14, -70],
  motion: motion('bob', 'pounce', 0.6, 0.03),
  anatomy: ['legs', 'jaws', 'wings'],
  hook: 'a long glowing segmented lantern abdomen holding a five-star constellation',
  batch: 'P02',
  k: 0.94,
  dx: -6,
});

export default {
  provenance: provenance('content/families/cosmoflare/brief.ts', 'P02', 1),
  arts: growingStages([cosmoflare], ['novabloom', 0, 1, -2, -1, 's'], ['starbit', 14, 0.9972, -2, -1, 'xs']),
} satisfies FormArtModule;
