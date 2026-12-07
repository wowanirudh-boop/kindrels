import type { FormArtModule } from '../../../src/contracts/art';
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
  type PieceOpts,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'tickeen';
/** Blue-black plumage, white belly and shoulder patches, violet sheen, teal-green tail sheen. */
const palette = { base: '#2E2B45', second: '#F4F2F6', accent: '#9A6AD0', extra: '#3FA39A' };
const plume = { surface: 'fur' } as const;
type XY = [number, number];

/** The wedge tail (the hook): graduated black feathers, each with a violet sheen vane and a teal tip. */
const sheen: PieceOpts = { surface: 'glossy', role: 'hook' };

/** A perching foot: three forward toes and a hind toe, dark, with small claws. */
const foot = (x: number, y: number, s: number) => [
  ca('base', x - s * 0.4, y, x + s, y + 1, 7, 6.5),
  sub(ca('base', x, y - 1, x + s * 0.8, y - 5, 6.5, 6.5), 0.45),
];

/** A folded wing: covert leaf, layered primaries with violet sheen, a round white shoulder patch. */
const wing = (root: XY, tip: XY, w: number) => {
  const a = (Math.atan2(tip[1] - root[1], tip[0] - root[0]) * 180) / Math.PI;
  const len = Math.hypot(tip[0] - root[0], tip[1] - root[1]);
  const mx = root[0] + (tip[0] - root[0]) * 0.42;
  const my = root[1] + (tip[1] - root[1]) * 0.42;
  return [
    lf('base', root[0], root[1], root[0] + (tip[0] - root[0]) * 0.78, root[1] + (tip[1] - root[1]) * 0.78, w, -6),
    ...feathers('accent', [mx, my], a - 8, a + 8, 3, len * 0.62, w * 0.46),
    mk(el('second', root[0] - 2, root[1] + w * 0.15, w * 0.62, w * 0.42, a)),
  ];
};

const tickeen = form({
  id: 'tickeen',
  family,
  plan: 'avian',
  cls: 's',
  palette,
  surface: 'glossy',
  pieces: [
    pc(
      'feet',
      'legFN',
      1,
      ca('base', -16, -44, -18, -10, 8, 7),
      ca('base', 14, -44, 16, -10, 8, 7),
      ...foot(-18, -7, 26),
      ...foot(16, -7, 26),
    ),
    px(
      'tail',
      'tail1',
      2,
      sheen,
      lf('base', -64, -94, -124, -76, 30, 0),
      ...feathers('base', [-70, -96], 152, 176, 3, 66, 22),
      ...feathers('accent', [-80, -92], 156, 172, 2, 46, 11),
      sub(lf('extra', -112, -78, -136, -70, 14, 0), 0.45),
    ),
    px(
      'body',
      'body',
      3,
      plume,
      el('base', -8, -96, 74, 66, -6),
      mk(el('second', 24, -58, 50, 34, -14)),
      sub(tuft('base', [-60, -40], [-76, -24], 3, 26), 0.45),
    ),
    px('wing', 'wingN', 4, plume, ...wing([-4, -126], [-96, -70], 44)),
    px(
      'head',
      'head',
      5,
      { surface: 'fur' },
      ci('base', 44, -160, 50),
      sub(tuft('base', [22, -200], [14, -228], 3, 30), 0.45),
      lw('M80 -152Q72 -142 60 -140', 0.7),
    ),
    px(
      'beak',
      'jaw',
      6,
      { surface: 'glossy' },
      pa('base', 'M84 -178C102 -176 118 -166 124 -156C110 -150 96 -148 84 -146Z'),
      lw('M88 -160Q104 -158 120 -156', 0.7),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [50, -170],
      [74, -172],
    ],
    size: 28,
    iris: 'accent',
  },
  head: [44, -160],
  mouth: [120, -156],
  center: [-8, -100],
  motion: motion('bob', 'swoop', 0.55, 0.04),
  anatomy: ['beak', 'wings', 'legs', 'claws', 'tail'],
  hook: 'a stubby wedge tail with violet sheen bands and teal tips on a round blue-black fledgling',
  k: 0.92,
  dx: 4,
});

const ticksentry = form({
  id: 'ticksentry',
  family,
  plan: 'avian',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'feet',
      'legFN',
      1,
      ca('base', 8, -76, 2, -10, 8, 7),
      ca('base', 32, -76, 34, -10, 8, 7),
      ...foot(2, -7, 28),
      ...foot(34, -7, 28),
    ),
    px(
      'tail',
      'tail1',
      2,
      sheen,
      lf('base', -22, -104, -128, -176, 34, 0),
      ...feathers('base', [-22, -104], 206, 220, 4, 150, 26, { shrink: 0.32 }),
      ...feathers('accent', [-40, -116], 208, 218, 3, 110, 13, { shrink: 0.3 }),
      sub(lf('extra', -132, -174, -152, -190, 18, 0), 0.45),
    ),
    px(
      'body',
      'body',
      3,
      plume,
      el('base', 20, -132, 54, 76, -18),
      mk(el('second', 44, -100, 34, 50, -18)),
      sub(tuft('base', [-10, -74], [-22, -56], 3, 26), 0.45),
    ),
    px(
      'wing',
      'wingN',
      4,
      { surface: 'fur', role: 'feature' },
      lf('base', 26, -176, -54, -88, 46, -8),
      ...feathers('accent', [-8, -128], 128, 140, 3, 76, 24, { shrink: 0.1 }),
      sub(lf('second', -4, -122, -50, -84, 16, -4), 0.45),
      mk(el('second', 20, -164, 32, 18, -48)),
    ),
    px(
      'head',
      'head',
      5,
      plume,
      ci('base', 52, -210, 36),
      lw('M82 -202Q74 -192 62 -192', 0.7),
    ),
    px(
      'beak',
      'jaw',
      6,
      { surface: 'glossy' },
      pa('base', 'M80 -228C102 -226 124 -216 136 -206C120 -200 100 -196 82 -196Z'),
      lw('M86 -210Q110 -208 132 -206', 0.7),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [56, -218],
      [76, -220],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [52, -210],
  mouth: [132, -206],
  center: [20, -132],
  motion: motion('bob', 'swoop', 0.4, 0.03),
  anatomy: ['beak', 'wings', 'legs', 'claws', 'tail'],
  hook: 'a long graduated wedge tail cocked up behind it, with violet sheen bands and teal tips',
  k: 0.81,
  dx: 8,
});

export default {
  provenance: provenance('content/families/tickeen/brief.ts', 'P14', 2),
  arts: [tickeen, ticksentry],
} satisfies FormArtModule;
