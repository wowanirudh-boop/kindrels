import type { FormArtModule, Prim } from '../../../src/contracts/art';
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
  second: '#6E87AE',
  accent: '#F4FCFF',
  extra: '#7A6CC8',
};
const r = (v: number) => Math.round(v * 10) / 10;

/** A rime crystal: a hexagonal facet grown on the shell, with a facet seam. */
const hex = (x: number, y: number, s: number, tilt = 0): Prim => {
  const pts: number[] = [];
  for (let i = 0; i < 6; i++) {
    const a = ((i * 60 + 30 + tilt) * Math.PI) / 180;
    pts.push(r(x + Math.cos(a) * s), r(y + Math.sin(a) * s * 1.2));
  }
  return sub(po('accent', ...pts), 0.45);
};

/** An icicle hanging from the wing-case rim. */
const icicle = (x: number, y: number, l: number, lean = 0) =>
  sub(
    pa(
      'accent',
      `M${x - 6} ${y}Q${x + lean * 0.5} ${y + l * 0.6} ${x + lean} ${y + l}Q${x + 3} ${y + l * 0.5} ${x + 6} ${y}Z`,
    ),
    0.45,
  );

/**
 * A short weevil leg: a club-shaped femur swelling towards the knee, a stout tibia down to the
 * ground, a segmented tarsus lying along the ground and a violet claw.
 */
function leg(hip: XY, knee: XY, foot: XY, near = true): Prim[] {
  const d = foot[0] >= knee[0] ? 1 : -1;
  const t: XY = [foot[0] + d * 14, -6];
  return [
    ca('second', hip[0], hip[1], knee[0], knee[1], 5.5, 8.5),
    sub(ca('second', knee[0], knee[1], foot[0], foot[1], 6, 5), 0.45),
    ...(near ? [sub(ci('second', knee[0], knee[1], 7), 0.45)] : []),
    sub(ca('second', foot[0], foot[1], t[0], t[1], 6, 5), 0.45),
    ...(near ? [lw(`M${foot[0] + d * 8} -12L${foot[0] + d * 8} -1`, 0.5)] : []),
    ...claws('extra', [[t[0] + d * 3, -6]], 10, d === 1 ? 10 : 170, d * 0.4),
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
      ...leg([24, -46], [44, -62], [56, -6], false),
      ...leg([-16, -40], [-6, -58], [-4, -6], false),
      ...leg([-50, -42], [-70, -60], [-74, -6], false),
    ),
    px(
      'shell',
      'body',
      3,
      { surface: 'glossy' },
      el('base', -22, -84, 66, 52, 6),
      // The elytral rim along the lower edge, and striae running back along the dome.
      lw('M40 -60Q-20 -22 -84 -64', 0.8),
      lw('M38 -90Q-10 -128 -78 -100', 0.6),
      lw('M42 -76Q-8 -102 -86 -80', 0.6),
      lw('M30 -110Q-4 -142 -60 -128', 0.5),
    ),
    px(
      'rime',
      'crest',
      4,
      { role: 'hook', surface: 'glossy' },
      hex(-46, -140, 10, 8),
      hex(-24, -146, 13, -4),
      hex(-68, -126, 9, 14),
      icicle(-86, -78, 20, -3),
      icicle(-72, -50, 16, -1),
    ),
    pc(
      'thorax',
      'body',
      5,
      el('base', 46, -76, 22, 27, 14),
      lw('M34 -100Q28 -76 36 -54', 0.7),
      sub(el('accent', 50, -90, 7, 5, -30), 0.4),
    ),
    px(
      'head',
      'head',
      6,
      { role: 'hook' },
      // The long rostrum curving forward and down to violet mandibles near the ground.
      pa(
        'base',
        tube([
          [64, -84, 7.5],
          [88, -78, 6],
          [106, -62, 5.5],
          [118, -42, 5],
          [123, -22, 5],
        ]),
      ),
      ci('base', 66, -80, 15),
      ...claws(
        'extra',
        [
          [120, -20],
          [126, -20],
        ],
        10,
        84,
        0.35,
      ),
    ),
    pc(
      'antenna',
      'earN',
      7,
      // Elbowed antenna: a scape along the snout to the elbow, then a funicle bent up to a club.
      ca('second', 98, -70, 110, -98, 5, 5),
      sub(ca('second', 110, -98, 120, -110, 5.5, 5), 0.45),
      sub(el('extra', 126, -114, 7, 11, 50), 0.45),
    ),
    pc(
      'legs',
      'legFN',
      8,
      ...leg([30, -44], [50, -60], [66, -6]),
      ...leg([-2, -36], [12, -56], [18, -6]),
      ...leg([-34, -38], [-58, -58], [-68, -6]),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [64, -86],
      [76, -86],
    ],
    size: 18,
    iris: 'extra',
  },
  head: [66, -80],
  mouth: [123, -22],
  center: [-28, -84],
  dx: -10,
  motion: motion('bob', 'strike', 0.45, 0.03),
  anatomy: ['legs', 'jaws', 'shell'],
  hook: 'a long down-curved snout with elbowed antennae, on a domed weevil crusted with rime crystals',
  batch: 'T23d',
});

export default {
  provenance: provenance('content/families/nivisnout/brief.ts', 'T23d', 2),
  arts: [nivisnout],
} satisfies FormArtModule;
