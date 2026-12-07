import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  limb,
  lw,
  motion,
  pc,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'asterfist';
/** Indigo-plum velvet, pale lavender chest and star dots, pink star nose and palms, cream claws. */
const palette = { base: '#4A3F7A', second: '#C9BEE8', accent: '#F08CB0', extra: '#F2E6CF' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/** The star nose: a ring of fleshy pink rays round a central disc, facing forward. */
function star(cx: number, cy: number, rays: number, len: number, w: number) {
  const out = [];
  for (let i = 0; i < rays; i++) {
    const a = ((i + 0.5) / rays) * Math.PI * 2;
    // The ring is seen a little from the side: squash it horizontally.
    const ex = cx + Math.cos(a) * len * 0.5;
    const ey = cy + Math.sin(a) * len;
    out.push(
      ca('accent', r1(cx + (ex - cx) * 0.3), r1(cy + (ey - cy) * 0.3), r1(ex), r1(ey), w / 2, w * 0.45),
    );
  }
  out.push(sub(el('accent', cx, cy, r1(len * 0.3), r1(len * 0.46)), 0.5));
  out.push(lw(`M${r1(cx + 2)} ${r1(cy - len * 0.2)}L${r1(cx + 2)} ${r1(cy - len * 0.05)}`, 0.9));
  out.push(lw(`M${r1(cx + 2)} ${r1(cy + len * 0.05)}L${r1(cx + 2)} ${r1(cy + len * 0.2)}`, 0.9));
  return out;
}

/**
 * A spade hand: a broad furred paddle turned palm-out with a pink palm pad, a wrist seam and
 * five long cream digging claws fanning from the front edge (`a` is the claw direction).
 */
function spade(cx: number, cy: number, rx: number, ry: number, rot: number, a: number) {
  const rad = (rot * Math.PI) / 180;
  const along = (t: number, off: number): XY => [
    r1(cx + Math.cos(rad) * rx * t - Math.sin(rad) * ry * off),
    r1(cy + Math.sin(rad) * rx * t + Math.cos(rad) * ry * off),
  ];
  const offs = [-0.76, -0.38, 0, 0.38, 0.76];
  return [
    ...offs.map(
      (o) => claws('extra', [along(0.8 - Math.abs(o) * 0.25, o)], r1(rx * 0.8), a + o * 40, 0.3)[0] as Prim,
    ),
    el('base', cx, cy, rx, ry, rot),
    sub(el('accent', ...along(0.1, 0.05), r1(rx * 0.62), r1(ry * 0.66), rot), 0.45),
    lw(`M${along(-0.7, -0.7).join(' ')}Q${along(-0.95, 0).join(' ')} ${along(-0.7, 0.7).join(' ')}`, 0.7),
  ];
}

const asterfist = form({
  id: 'asterfist',
  family,
  plan: 'biped',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'armF',
      'armF',
      1,
      fur,
      ca('base', -20, -140, -52, -146, 18, 16),
      ...spade(-66, -156, 24, 28, -110, -100),
    ),
    pc('tail', 'tail1', 2, ca('base', -50, -52, -70, -40, 12, 10)),
    pc(
      'legF',
      'legBN',
      3,
      ...limb({
        hip: [-28, -70],
        knee: [-34, -42],
        ankle: [-36, -18],
        thigh: 24,
        shin: 16,
        fill: 'base',
        foot: 'paw',
        footLen: 48,
        claws: 'extra',
      }),
    ),
    px(
      'body',
      'body',
      4,
      {
        ...fur,
        belly: { fill: 'second', depth: 0.4 },
        marking: { kind: 'spots', fill: 'second', n: 12, size: 0.045, seed: 4, area: [0, 0, 0.6, 0.6] },
      },
      el('base', -6, -104, 60, 72, -8),
    ),
    pc(
      'legN',
      'legFN',
      5,
      ...limb({
        hip: [14, -68],
        knee: [22, -40],
        ankle: [20, -18],
        thigh: 26,
        shin: 17,
        fill: 'base',
        foot: 'paw',
        footLen: 52,
        claws: 'extra',
      }),
    ),
    px(
      'head',
      'head',
      6,
      {
        ...fur,
        marking: { kind: 'spots', fill: 'second', n: 5, size: 0.05, seed: 2, area: [0, 0, 0.4, 0.45] },
      },
      ci('base', 22, -180, 44),
      ca('base', 42, -176, 90, -170, 20, 15),
      sub(el('second', 62, -160, 22, 9, -6), 0.45),
      sub(tuft('base', [10, -158], [2, -136], 3, 26), 0.5),
      lw('M60 -160Q72 -157 86 -161', 0.8),
    ),
    px(
      'fists',
      'armN',
      8,
      { ...fur, role: 'feature' },
      ca('base', 18, -124, 56, -104, 22, 18),
      ...spade(82, -98, 28, 32, -50, -20),
    ),
    px('nose', 'head', 9, { role: 'hook', surface: 'gel' }, ...star(100, -170, 11, 32, 12.6)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [38, -196],
      [58, -196],
    ],
    size: 19,
  },
  head: [26, -180],
  mouth: [80, -160],
  center: [-6, -104],
  motion: motion('bob', 'strike', 0.5, 0.03),
  anatomy: ['legs', 'hands', 'claws', 'tail'],
  hook: 'a pink 22-ray star nose on a velvet mole stood up to box',
  k: 0.98,
  dx: -2,
});

export default {
  provenance: provenance('content/families/asterfist/brief.ts', 'p16', 1),
  arts: [asterfist],
} satisfies FormArtModule;
