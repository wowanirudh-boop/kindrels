import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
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
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'tickeen';
/** Blue-black plumage, white belly and shoulder patches, violet sheen, teal-green tail sheen. */
const palette = { base: '#2E2B45', second: '#F4F2F6', accent: '#9A6AD0', extra: '#3FA39A' };
const plume = { surface: 'fur' } as const;
const batch = 'art2-d';
type XY = [number, number];

/** The wedge tail (the hook): graduated black feathers, each with a violet sheen vane and a teal tip. */
const sheen: PieceOpts = { surface: 'glossy', role: 'hook' };

/** A perching foot: three forward toes and a hind toe, dark, with small claws. */
const foot = (x: number, y: number, s: number) => [
  ca('base', x - s * 0.4, y, x + s, y + 1, 7, 7),
  sub(ca('base', x, y - 1, x + s * 0.8, y - 5, 7, 7), 0.45),
];

/** A folded wing: covert leaf, layered primaries with violet sheen, a round white shoulder patch. */
const wing = (root: XY, tip: XY, w: number) => {
  const a = (Math.atan2(tip[1] - root[1], tip[0] - root[0]) * 180) / Math.PI;
  const len = Math.hypot(tip[0] - root[0], tip[1] - root[1]);
  const mx = root[0] + (tip[0] - root[0]) * 0.42;
  const my = root[1] + (tip[1] - root[1]) * 0.42;
  return [
    lf(
      'base',
      root[0],
      root[1],
      root[0] + (tip[0] - root[0]) * 0.78,
      root[1] + (tip[1] - root[1]) * 0.78,
      w,
      -6,
    ),
    ...feathers('accent', [mx, my], a - 8, a + 8, 3, len * 0.62, w * 0.46),
    mk(el('second', root[0] - 2, root[1] + w * 0.15, w * 0.62, w * 0.42, a)),
  ];
};

/** Bare teal skin round each eye (as on the blue-skinned magpies), so the dark eyes read on black. */
const rings = (at: XY[], rr: number) => at.map(([x, y]) => mk(el('extra', x, y + 1, rr * 0.86, rr)));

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
      ci('base', 42, -162, 56),
      sub(tuft('base', [18, -208], [10, -234], 3, 32), 0.45),
      ...rings(
        [
          [50, -172],
          [76, -174],
        ],
        19,
      ),
      lw('M84 -150Q74 -140 62 -138', 0.7),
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
      [50, -172],
      [76, -174],
    ],
    size: 30,
    iris: 'accent',
  },
  head: [44, -160],
  mouth: [120, -156],
  center: [-8, -100],
  motion: motion('bob', 'swoop', 0.55, 0.04),
  anatomy: ['beak', 'wings', 'legs', 'claws', 'tail'],
  hook: 'a stubby wedge tail with violet sheen bands and teal tips on a round blue-black fledgling',
  batch,
  k: 0.92,
  dx: 4,
});

/**
 * Ticksentry: a tall, lean adult in its alarm display, upright on long legs. The long wedge tail
 * is cocked up and fanned behind it, longer than the body; the near wing is flicked half open to
 * flash its white primaries; a smaller head on a longer neck carries a long beak.
 */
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
      ca('base', 6, -96, 0, -10, 8, 7),
      ca('base', 34, -96, 36, -10, 8, 7),
      ...foot(0, -7, 28),
      ...foot(36, -7, 28),
    ),
    px(
      'tail',
      'tail1',
      2,
      sheen,
      ...feathers('base', [-14, -128], 200, 236, 5, 160, 30, { shrink: 0.3 }),
      ...feathers('accent', [-34, -138], 204, 230, 3, 110, 14, { shrink: 0.25 }),
      sub(lf('extra', -156, -180, -178, -189, 18, 0), 0.45),
      sub(lf('extra', -74, -216, -84, -236, 18, 0), 0.45),
    ),
    px(
      'body',
      'body',
      3,
      plume,
      el('base', 20, -146, 52, 72, -14),
      mk(el('second', 42, -114, 30, 46, -14)),
      sub(tuft('base', [0, -92], [-8, -76], 3, 24), 0.45),
    ),
    px(
      'wing',
      'wingN',
      4,
      { surface: 'fur', role: 'feature' },
      lf('base', 30, -184, -40, -118, 44, -8),
      ...feathers('second', [-10, -140], 142, 186, 4, 92, 24, { shrink: 0.2 }),
      ...feathers('base', [-10, -140], 150, 178, 3, 62, 18, { shrink: 0.1 }),
      mk(el('second', 22, -170, 28, 16, -42)),
    ),
    px(
      'head',
      'head',
      5,
      plume,
      ca('base', 40, -192, 54, -218, 20, 18),
      ci('base', 58, -226, 32),
      ...rings(
        [
          [62, -234],
          [80, -236],
        ],
        15,
      ),
      lw('M88 -218Q80 -208 68 -208', 0.7),
    ),
    px(
      'beak',
      'jaw',
      6,
      { surface: 'glossy' },
      pa('base', 'M84 -244C106 -242 130 -232 144 -222C126 -216 104 -212 86 -212Z'),
      lw('M90 -226Q114 -224 140 -222', 0.7),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [62, -234],
      [80, -236],
    ],
    size: 25,
    iris: 'accent',
  },
  head: [58, -226],
  mouth: [140, -222],
  center: [22, -146],
  motion: motion('bob', 'swoop', 0.4, 0.03),
  anatomy: ['beak', 'wings', 'legs', 'claws', 'tail'],
  hook: 'a long graduated wedge tail cocked up and fanned behind it, with violet sheen bands and teal tips',
  batch,
  k: 0.74,
  dx: 18,
});

export default {
  provenance: provenance('content/families/tickeen/brief.ts', batch, 2),
  arts: growingStages([tickeen, ticksentry], ['tickcry', 4, 0.95, 1, -1, 'm']),
} satisfies FormArtModule;
