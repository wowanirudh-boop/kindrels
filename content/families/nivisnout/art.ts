import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  claws,
  el,
  form,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

type XY = [number, number];
const family = 'nivisnout';
/** Pale ice-cyan shell and snout, frost blue-grey legs and antennae, white rime, violet tips. */
const palette = {
  base: '#BFE8F0',
  second: '#5F79A3',
  accent: '#F4FCFF',
  extra: '#7A6CC8',
};
const r = (v: number) => Math.round(v * 10) / 10;

/** A rime crystal: a hexagonal facet grown out of the wing case, with a facet seam. */
const hex = (x: number, y: number, s: number, tilt = 0): Prim[] => {
  const pts: number[] = [];
  for (let i = 0; i < 6; i++) {
    const a = ((i * 60 + 30 + tilt) * Math.PI) / 180;
    pts.push(r(x + Math.cos(a) * s), r(y + Math.sin(a) * s * 1.25));
  }
  return [sub(po('accent', ...pts), 0.45), lw(`M${x} ${r(y - s * 1.1)}L${x} ${r(y + s * 1.1)}`, 0.5)];
};

/** An icicle hanging from the wing-case rim. */
const icicle = (x: number, y: number, l: number, lean = 0) =>
  sub(
    pa(
      'accent',
      `M${x - 7} ${y}Q${x + lean * 0.5} ${y + l * 0.6} ${x + lean} ${y + l}Q${x + 3} ${y + l * 0.5} ${x + 7} ${y}Z`,
    ),
    0.45,
  );

/**
 * A short, chunky weevil leg: a club femur swelling to the knee, a stout tibia down to the ground,
 * a padded tarsus lying flat and a violet claw. `d` is the way the leg splays (1 forward).
 */
function leg(hip: XY, d: 1 | -1, near = true): Prim[] {
  const knee: XY = [hip[0] + d * 20, hip[1] + 8];
  const foot: XY = [hip[0] + d * 26, -10];
  return [
    ca('second', hip[0], hip[1], knee[0], knee[1], 9, 12),
    sub(ca('second', knee[0], knee[1], foot[0], foot[1], 9, 7), 0.45),
    ...(near ? [sub(ci('second', knee[0], knee[1], 9), 0.45)] : []),
    sub(el('second', foot[0] + d * 9, -7.5, 14, 6.5, 0), 0.45),
    ...claws('extra', [[foot[0] + d * 20, -6]], 9, d === 1 ? 10 : 170, d * 0.4),
  ];
}

const nivisnout = form({
  id: 'nivisnout',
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
      ...leg([36, -46], 1, false),
      ...leg([-4, -40], 1, false),
      ...leg([-44, -40], -1, false),
    ),
    px(
      'shell',
      'body',
      3,
      { surface: 'glossy' },
      // The domed wing cases, with the elytral seam and striae running back along them.
      el('base', -18, -86, 64, 54, 4),
      lw('M40 -66Q-20 -28 -80 -70', 0.8),
      lw('M36 -100Q-14 -138 -74 -108', 0.6),
      lw('M42 -82Q-12 -112 -80 -88', 0.6),
      // Frost bloom: a white rime cap over the crown of the dome.
      sub(pa('accent', 'M-70 -112Q-34 -150 14 -128Q-4 -114 -26 -116Q-50 -112 -70 -112Z'), 0.4),
    ),
    px(
      'rime',
      'crest',
      4,
      { role: 'hook', surface: 'glossy' },
      ...hex(-42, -138, 12, 8),
      ...hex(-16, -146, 15, -4),
      ...hex(10, -132, 10, 14),
      icicle(-80, -76, 24, -3),
      icicle(-66, -50, 20, -1),
      icicle(-46, -38, 14, 0),
    ),
    pc(
      'thorax',
      'body',
      5,
      // The pronotum: a rounded collar between the wing cases and the head.
      el('base', 46, -72, 26, 30, 12),
      lw('M30 -96Q24 -72 32 -48', 0.6),
    ),
    px(
      'head',
      'head',
      6,
      { role: 'hook' },
      // The long, thick rostrum curving forward and down from the head to violet mandibles.
      pa(
        'base',
        tube([
          [84, -72, 14],
          [106, -64, 12],
          [120, -46, 10],
          [126, -28, 8.5],
          [127, -16, 8],
        ]),
      ),
      lw('M100 -58Q116 -48 120 -26', 0.5),
      // The round head capsule the eyes sit on.
      ci('base', 78, -74, 22),
      ...claws(
        'extra',
        [
          [123, -14],
          [131, -14],
        ],
        10,
        80,
        0.35,
      ),
    ),
    pc(
      'antenna',
      'earN',
      7,
      // Elbowed antenna from mid-rostrum: a long scape forward along the snout, then a bent club.
      ca('second', 106, -62, 134, -66, 5.5, 5.5),
      sub(ca('second', 134, -66, 146, -88, 5.5, 5.5), 0.45),
      sub(el('extra', 149, -95, 6.5, 9, 20), 0.45),
      lw('M144 -96L154 -93', 0.4),
    ),
    pc('legs', 'legFN', 8, ...leg([42, -44], 1), ...leg([4, -38], 1), ...leg([-34, -38], -1)),
  ],
  eyes: {
    style: 'compound',
    at: [
      [78, -78],
      [92, -76],
    ],
    size: 20,
    iris: 'extra',
  },
  head: [80, -74],
  mouth: [127, -14],
  center: [-18, -86],
  k: 0.92,
  dx: -26,
  motion: motion('bob', 'strike', 0.45, 0.03),
  anatomy: ['legs', 'jaws', 'shell'],
  hook: 'a long down-curved snout with elbowed antennae, on a domed weevil crusted with rime crystals',
  batch: 'ART2-C',
});

export default {
  provenance: provenance('content/families/nivisnout/brief.ts', 'ART2-C', 2),
  arts: growingStages([nivisnout], ['frostsnoot', 18, 0.865, 17, 0, 's'], ['nivipig', 1, 0.9703, 5, 0, 'xs']),
} satisfies FormArtModule;
