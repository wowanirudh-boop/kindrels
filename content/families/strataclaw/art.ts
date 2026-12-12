import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  dustKick,
  el,
  form,
  lf,
  limb,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  spadeClaws,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'strataclaw';
/** Rust-red fur, ochre strata, steel claws and slate bands, copper ore. */
const palette = { base: '#8E3B34', second: '#D6A24A', accent: '#AEB9C4', extra: '#D9773A' };
const fur = { surface: 'fur' } as const;

type XY = [number, number];
type S = 'base' | 'second' | 'accent' | 'extra';

/** The back line from rump over the shoulder hump to the neck; the rock crust follows it. */
const BACK: XY[] = [
  [-118, -80],
  [-100, -110],
  [-70, -136],
  [-34, -152],
  [6, -154],
  [40, -146],
  [66, -128],
  [80, -108],
];

const r1 = (v: number) => Math.round(v * 10) / 10;

/** A point `d` units inside the back line at point i (the inward normal points into the body). */
function inset(pts: XY[], i: number, d: number): XY {
  const a = pts[Math.max(0, i - 1)] as XY;
  const b = pts[Math.min(pts.length - 1, i + 1)] as XY;
  const [x, y] = pts[i] as XY;
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  // Back runs left to right, so the right-hand normal (into the body) is (-dy, dx) / len.
  return [r1(x - ((b[1] - a[1]) / len) * d), r1(y + ((b[0] - a[0]) / len) * d)];
}

/**
 * A band of hide between two depths below the back line, from point i0 to i1. With `jag`, the
 * lower edge breaks into teeth that bite `jag` units deeper between points, as rock giving way
 * to fur.
 */
function band(fill: S, d0: number, d1: number, i0 = 0, i1 = BACK.length - 1, jag = 0): Prim {
  const top: number[] = [];
  const bot: number[] = [];
  for (let i = i0; i <= i1; i++) {
    top.push(...inset(BACK, i, d0));
    if (jag && i > i0) {
      const a = inset(BACK, i - 1, d1 + jag);
      const b = inset(BACK, i, d1 + jag);
      bot.unshift(r1((a[0] + b[0]) / 2), r1((a[1] + b[1]) / 2));
    }
    const [x, y] = inset(BACK, i, d1);
    bot.unshift(x, y);
  }
  return po(fill, ...top, ...bot);
}

/** Stepped rock blocks standing along the spine: a low ridge of strata, (x, y, w, h) each. */
const ridge = (blocks: [number, number, number, number][]): Prim[] =>
  blocks.map(([x, y, w, h]) =>
    sub(
      po(
        'second',
        x - w / 2,
        y + 6,
        r1(x - w * 0.42),
        y - h,
        r1(x + w * 0.3),
        r1(y - h - 4),
        x + w / 2,
        y + 6,
      ),
      0.5,
    ),
  );

/**
 * The mother of the mines: a colossal rust-red badger-mole planted low and wide, one huge forepaw
 * thrust forward on bevelled steel spade claws, hind feet kicking ochre dust. Her own back hide
 * hardens into a crust of ochre and slate strata with a stepped rock ridge and copper ore along
 * the spine; the furred body, haunches and long star-tipped snout stay in full view below it.
 */
const strataclaw = form({
  id: 'strataclaw',
  family,
  plan: 'heavy',
  cls: 'colossal',
  palette,
  surface: 'fur',
  batch: 'art2-d',
  pieces: [
    pc('dust', 'root', 0, ...dustKick('second', [-110, -3], 20, -1, 2)),
    px(
      'legsF',
      'legFF',
      1,
      fur,
      ...limb({
        hip: [-92, -66],
        knee: [-100, -38],
        ankle: [-98, -16],
        thigh: 22,
        shin: 16,
        fill: 'base',
        claws: 'accent',
      }),
      ...limb({
        hip: [40, -100],
        knee: [58, -60],
        ankle: [66, -16],
        thigh: 24,
        shin: 18,
        fill: 'base',
        footLen: 40,
        claws: 'accent',
      }),
    ),
    px('tail', 'tail1', 2, fur, sub(tuft('base', [-116, -58], [-138, -72], 3, 22), 0.5)),
    px(
      'body',
      'body',
      3,
      fur,
      pa(
        'base',
        'M-124 -16C-132 -50 -120 -88 -98 -112C-72 -140 -30 -158 6 -156C40 -154 66 -138 80 -112C92 -88 96 -60 92 -30Q0 -8 -124 -16Z',
      ),
      lw('M-60 -96Q-50 -86 -40 -96', 0.7),
      lw('M10 -100Q20 -90 30 -100', 0.7),
    ),
    px(
      'strata',
      'body',
      4,
      { surface: 'stone', role: 'hook' },
      // The back hide hardening into rock: an ochre crust with a slate seam and a stepped ridge.
      band('second', -4, 26, 0, BACK.length - 1, 18),
      ...ridge([
        [-74, -136, 34, 16],
        [-36, -152, 38, 24],
        [4, -154, 36, 18],
        [40, -146, 30, 12],
      ]),
      sub(band('accent', 6, 20, 1, 6), 0.45),
      sub(po('extra', -16, -150, -6, -150, -10, -132, 2, -120, -8, -118, -18, -132), 0.4),
      sub(po('extra', 44, -140, 54, -136, 46, -122, 56, -112, 46, -112, 36, -124), 0.4),
    ),
    px(
      'ore',
      'body',
      5,
      { surface: 'metal', role: 'feature' },
      // A cluster of copper ore crystals breaking out of the ridge: one tall, two short.
      po('extra', -30, -166, -42, -186, -32, -192, -20, -168),
      po('extra', -10, -170, -12, -210, 2, -214, 6, -170),
      po('extra', 14, -168, 26, -190, 34, -184, 24, -164),
    ),
    px(
      'legs',
      'legFN',
      6,
      fur,
      ...limb({
        hip: [-70, -70],
        knee: [-82, -38],
        ankle: [-72, -16],
        thigh: 26,
        shin: 18,
        fill: 'base',
        toes: 3,
        claws: 'accent',
      }),
      ...limb({
        hip: [58, -104],
        knee: [92, -66],
        ankle: [108, -28],
        thigh: 30,
        shin: 22,
        fill: 'base',
        foot: 'none',
      }),
      sub(el('base', 116, -24, 22, 16, 10), 0.5),
    ),
    px(
      'claws',
      'legFN',
      9,
      { surface: 'metal', role: 'feature' },
      ...spadeClaws('accent', [128, -40], 54, { n: 3, angle: 26, spread: 26 }),
    ),
    px(
      'head',
      'head',
      8,
      fur,
      el('base', 100, -98, 32, 28, -10),
      ca('base', 112, -94, 156, -70, 16, 10),
      mk(lf('second', 154, -72, 84, -118, 15, -3)),
      sub(el('extra', 160, -68, 10, 9), 0.4),
      sub(el('base', 82, -120, 10, 9), 0.5),
      lw('M154 -60Q138 -58 120 -70', 0.7),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [104, -106],
      [117, -101],
    ],
    size: 25,
  },
  head: [100, -98],
  mouth: [146, -64],
  center: [-14, -86],
  motion: motion('breathe', 'slam', 0.25, 0.02),
  anatomy: ['legs', 'jaws', 'claws', 'tail'],
  hook: 'a colossal rust-red badger-mole whose back hide hardens into an ochre and slate rock crust with a stepped ridge and copper ore, one forepaw thrust out on steel spade claws',
  k: 0.72,
  dx: -10,
});

export default {
  provenance: provenance('content/families/strataclaw/brief.ts', 'art2-d', 1),
  arts: growingStages([strataclaw], ['ledgeclaw', 2, 1, -1, 0, 'm'], ['stratapip', 14, 0.9983, -1, 0, 'xs']),
} satisfies FormArtModule;
