import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  feathers,
  form,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'cirrip';
/** White body, sky-blue wings and streamers, a black cap, an orange-red bill and feet. */
const palette = { base: '#F3F6FA', second: '#8EBFE4', accent: '#262C3A', extra: '#EE6A3A' };
const down = { surface: 'fur' } as const;
const sleek = { surface: 'glossy' } as const;

/** A webbed foot: a fan of three toes from the ankle, with two toe seams. */
const foot = (x: number, y: number, w: number): Prim[] => [
  sub(po('extra', x - 4, y - 9, x + w, y - 4, x + w - 3, y + 5, x - w * 0.35, y + 5), 0.5),
  lw(`M${x + 2} ${y - 5}L${x + w * 0.62} ${y + 3}`, 0.7),
];

/** A sharp tern bill from the face at (x, y) to the tip, with a gape seam. */
const bill = (x: number, y: number, len: number, h: number, droop = 4): Prim[] => [
  po('extra', x, y - h / 2, x + len, y + droop, x, y + h / 2),
  lw(`M${x + 2} ${y + 1}L${x + len - 6} ${y + droop}`, 0.7),
];

/** The forked tail: two streamers from the rump, `a` and `b` their tips. */
const streamers = (root: [number, number], a: [number, number], b: [number, number], w: number) => [
  lf('second', root[0], root[1], a[0], a[1], w, 4),
  sub(lf('second', root[0] + 2, root[1] + 4, b[0], b[1], w * 0.9, -4), 0.45),
  lw(
    `M${root[0]} ${root[1]}L${Math.round(root[0] + (a[0] - root[0]) * 0.7)} ${Math.round(root[1] + (a[1] - root[1]) * 0.7)}`,
    0.6,
  ),
];

const cirrip = form({
  id: 'cirrip',
  family,
  plan: 'avian',
  cls: 'xs',
  palette,
  pieces: [
    px(
      'tail',
      'tail1',
      1,
      { role: 'hook', surface: 'glossy' },
      ...streamers([-60, -92], [-124, -128], [-118, -62], 22),
    ),
    pc(
      'feet',
      'legFN',
      1,
      ca('extra', -22, -36, -24, -14, 7, 6),
      ca('extra', 18, -36, 20, -14, 7, 6),
      ...foot(-30, -6, 36),
      ...foot(12, -6, 36),
    ),
    px(
      'body',
      'body',
      2,
      { ...down, belly: { fill: 'base', depth: 0.3 } },
      ci('base', 0, -98, 78),
      mk(
        pa('accent', 'M-40 -150C-30 -182 30 -192 62 -158C46 -156 30 -152 18 -150C0 -150 -20 -146 -40 -150Z'),
      ),
      sub(tuft('base', [6, -172], [0, -202], 3, 30), 0.45),
      sub(tuft('base', [20, -28], [26, -12], 4, 54), 0.45),
      sub(tuft('base', [-66, -60], [-84, -52], 3, 30), 0.45),
      sub(tuft('base', [62, -80], [80, -70], 3, 26), 0.45),
      lw('M42 -70Q30 -56 12 -52', 0.6),
    ),
    px(
      'wing',
      'wingN',
      3,
      down,
      lf('second', -4, -116, -62, -64, 38, -6),
      ...feathers('second', [-34, -86], 120, 150, 3, 40, 18),
      lw('M-10 -110Q-30 -96 -44 -76', 0.6),
    ),
    px('beak', 'jaw', 4, sleek, ...bill(70, -114, 30, 18)),
  ],
  eyes: {
    style: 'round',
    at: [
      [30, -122],
      [56, -120],
    ],
    size: 30,
    iris: 'accent',
  },
  head: [20, -130],
  mouth: [96, -110],
  center: [0, -98],
  motion: motion('bob', 'swoop', 0.6, 0.04),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a short forked tail of two sky-blue streamers on a fluffy chick',
  batch: 'P02',
  k: 0.96,
  dx: 4,
});

const cirrotern = form({
  id: 'cirrotern',
  family,
  plan: 'avian',
  cls: 'm',
  palette,
  pieces: [
    px(
      'tail',
      'tail1',
      1,
      { role: 'hook', surface: 'glossy' },
      ...streamers([-64, -80], [-110, -178], [-130, -116], 18),
    ),
    pc(
      'feet',
      'legFN',
      1,
      ca('extra', -16, -40, -18, -14, 7, 6),
      ca('extra', 10, -40, 12, -14, 7, 6),
      ...foot(-26, -6, 36),
      ...foot(4, -6, 36),
    ),
    px(
      'body',
      'body',
      2,
      sleek,
      el('base', -8, -76, 74, 40, -12),
      mk(el('second', -20, -104, 66, 18, -10)),
      ca('base', 30, -94, 64, -126, 28, 24),
      lw('M46 -74Q20 -48 -30 -48', 0.6),
    ),
    px(
      'head',
      'head',
      3,
      sleek,
      ci('base', 72, -134, 32),
      mk(pa('accent', 'M30 -136C30 -176 84 -182 104 -150C90 -152 70 -152 56 -150C44 -146 36 -140 30 -136Z')),
      ...bill(98, -132, 40, 18, 6),
    ),
    px(
      'wing',
      'wingN',
      4,
      sleek,
      lf('second', 32, -102, -114, -92, 44, 8),
      sub(lf('second', -30, -86, -114, -92, 24, 4), 0.45),
      mk(lf('accent', -70, -90, -114, -92, 20, 3)),
      lw('M20 -100Q-30 -94 -86 -88', 0.6),
      lw('M10 -88Q-20 -84 -40 -82', 0.6),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [72, -138],
      [92, -136],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [72, -134],
  mouth: [140, -126],
  center: [-8, -76],
  motion: motion('bob', 'swoop', 0.5, 0.03),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'long forked tail streamers sweeping up behind long folded wings',
  batch: 'P02',
  k: 0.86,
  dx: -4,
});

const cirrogale = form({
  id: 'cirrogale',
  family,
  plan: 'avian',
  cls: 'l',
  palette,
  pieces: [
    px(
      'wingF',
      'wingF',
      1,
      sleek,
      pa('base', 'M48 -128C62 -172 86 -212 116 -240C108 -204 96 -170 80 -150L16 -128Z'),
      mk(lf('accent', 92, -200, 120, -244, 30, 0)),
    ),
    px(
      'tail',
      'tail1',
      1,
      { role: 'hook', surface: 'glossy' },
      ...streamers([-50, -108], [-130, -66], [-114, -20], 24),
    ),
    px(
      'body',
      'body',
      2,
      sleek,
      el('base', 0, -112, 74, 36, -4),
      mk(el('second', -6, -140, 66, 16, -4)),
      ca('base', 44, -118, 72, -126, 24, 20),
      lw('M40 -98Q0 -86 -40 -94', 0.6),
    ),
    px(
      'head',
      'head',
      3,
      sleek,
      ci('base', 80, -132, 28),
      mk(pa('accent', 'M48 -134C46 -168 94 -172 108 -144C96 -146 80 -146 68 -144C60 -140 52 -136 48 -134Z')),
      ...bill(102, -130, 40, 16, 6),
    ),
    px(
      'wing',
      'wingN',
      4,
      sleek,
      pa(
        'base',
        'M34 -122C26 -190 -40 -232 -126 -242C-96 -216 -82 -172 -56 -152C-46 -142 -42 -130 -40 -116Z',
      ),
      mk(lf('accent', -66, -212, -132, -244, 40, -4)),
      sub(lf('base', -44, -138, -78, -136, 16, 2), 0.45),
      sub(lf('base', -58, -160, -94, -162, 16, 2), 0.45),
      sub(lf('base', -74, -184, -108, -192, 15, 2), 0.45),
      lw('M18 -140Q-4 -186 -60 -218', 0.7),
      lw('M2 -126Q-10 -160 -40 -184', 0.6),
      lw('M-16 -122Q-26 -146 -44 -164', 0.6),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [82, -134],
      [98, -132],
    ],
    size: 21,
    iris: 'accent',
  },
  head: [80, -132],
  mouth: [140, -124],
  center: [0, -112],
  motion: motion('hover', 'swoop', 0.3, 0.04),
  anatomy: ['beak', 'wings', 'floating'],
  hook: 'forked streamers twice the body length trailing under huge swept crescent wings',
  batch: 'P02',
  k: 0.88,
  dx: -4,
});

export default {
  provenance: provenance('content/families/cirrip/brief.ts', 'P02', 1),
  arts: [cirrip, cirrotern, cirrogale],
} satisfies FormArtModule;
