import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ci,
  claws,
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
  tube,
} from '../../art/plans/kit';

const family = 'cometfly';
/** Indigo shell, glowing pale-gold lantern, pale star dots, amber constellation and pronotum rim. */
const palette = { base: '#2E2F72', second: '#F6DE84', accent: '#DCE4FF', extra: '#E3703F' };
const shell = { surface: 'chitin' } as const;

/** Half of a tilted orbit ring (an ellipse around cx, cy) as a thin tube: back (upper) or front half. */
function orbit(cx: number, cy: number, rx: number, ry: number, tilt: number, front: boolean): Prim {
  const a = (tilt * Math.PI) / 180;
  const pts: [number, number, number][] = [];
  for (let i = 0; i <= 10; i++) {
    const t = Math.PI * (front ? i / 10 : 1 + i / 10);
    const x = Math.cos(t) * rx;
    const y = Math.sin(t) * ry;
    pts.push([
      Math.round(cx + x * Math.cos(a) - y * Math.sin(a)),
      Math.round(cy + x * Math.sin(a) + y * Math.cos(a)),
      5.5,
    ]);
  }
  return pa('accent', tube(pts));
}

const legs = (sets: [number, number][][], r: number, fill: 'base' | 'second') =>
  sets.flatMap((pts) => jointLeg(fill, pts, r, { hook: 'extra' }));

const cometfly = form({
  id: 'cometfly',
  family,
  plan: 'insect',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: [
    px('orbitBack', 'tail1', 1, { surface: 'glossy' }, orbit(-66, -62, 50, 15, -22, false)),
    pc(
      'legsF',
      'legFF',
      1,
      ...legs(
        [
          [
            [50, -76],
            [78, -60],
            [94, -26],
          ],
          [
            [24, -76],
            [38, -56],
            [32, -26],
          ],
          [
            [-2, -74],
            [-18, -56],
            [-26, -26],
          ],
        ],
        6.6,
        'base',
      ),
    ),
    pc(
      'antennaF',
      'earN',
      2,
      pa(
        'base',
        tube([
          [76, -108, 5.5],
          [90, -132, 5.5],
          [104, -146, 5.5],
        ]),
      ),
    ),
    px(
      'lantern',
      'tail1',
      3,
      { role: 'hook', surface: 'glossy' },
      el('second', -52, -64, 48, 32, -10),
      sub(el('second', -74, -58, 30, 26, -14), 0.45),
      sub(el('second', -92, -54, 18, 18, -14), 0.45),
      ci('extra', -40, -72, 6),
      ci('extra', -58, -58, 6),
      ci('extra', -80, -66, 6),
      lw('M-40 -72L-58 -58L-80 -66', 0.6),
    ),
    px(
      'wing',
      'wingN',
      4,
      { surface: 'matte' },
      lf('accent', 14, -108, -70, -188, 36, -12),
      lw('M8 -112Q-32 -150 -60 -176', 0.6),
    ),
    px(
      'elytra',
      'body',
      5,
      { ...shell, marking: { kind: 'spots', fill: 'accent', n: 6, size: 0.09, seed: 4 } },
      pa('base', 'M52 -110C20 -138 -46 -136 -84 -104C-92 -96 -86 -86 -76 -88C-40 -96 10 -94 52 -88Z'),
      lw('M44 -100Q-10 -116 -74 -96', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      6,
      ...legs(
        [
          [
            [42, -74],
            [64, -58],
            [76, -26],
          ],
          [
            [18, -72],
            [22, -54],
            [8, -26],
          ],
          [
            [-8, -72],
            [-32, -56],
            [-46, -26],
          ],
        ],
        6.5,
        'second',
      ),
    ),
    px('orbit', 'tail1', 7, { surface: 'glossy' }, orbit(-66, -62, 50, 15, -22, true)),
    px(
      'head',
      'head',
      8,
      shell,
      ci('base', 74, -82, 28),
      mk(el('second', 84, -78, 22, 24, -10)),
      pa('base', 'M28 -96C28 -124 74 -132 98 -106C102 -98 96 -92 88 -96C72 -106 50 -104 28 -96Z'),
      mk(pa('extra', 'M30 -104C44 -128 80 -130 98 -106C88 -114 62 -120 30 -104Z')),
      ...claws(
        'base',
        [
          [92, -66],
          [84, -62],
        ],
        11,
        80,
        0.5,
      ),
    ),
    pc(
      'antenna',
      'earN',
      9,
      pa(
        'base',
        tube([
          [86, -104, 5.5],
          [104, -124, 5.5],
          [120, -134, 5.5],
          [130, -152, 5.5],
        ]),
      ),
      sub(ci('base', 104, -124, 6.5), 0.4),
      sub(ci('base', 120, -134, 6.5), 0.4),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [70, -86],
      [90, -84],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [76, -86],
  mouth: [98, -72],
  center: [-20, -84],
  motion: motion('bob', 'pounce', 0.6, 0.03),
  anatomy: ['legs', 'jaws', 'wings'],
  hook: 'a glowing segmented lantern abdomen holding a constellation, circled by a small orbit ring',
  batch: 'P02',
  k: 0.94,
  dy: 20,
  dx: -4,
});

export default {
  provenance: provenance('content/families/cometfly/brief.ts', 'P02', 1),
  arts: [cometfly],
} satisfies FormArtModule;
