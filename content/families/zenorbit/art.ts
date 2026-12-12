import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  claws,
  earLeaf,
  el,
  form,
  lf,
  lw,
  mk,
  motion,
  muzzle,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'zenorbit';
/** Violet-blue fur with pale gold star dots, lavender-cream belly and ear linings, deep indigo pads. */
const palette = { base: '#5B4B9A', second: '#E9E1F4', accent: '#F4E39A', extra: '#2E2552' };
const fur = { surface: 'fur' } as const;
const rd = (v: number) => Math.round(v * 10) / 10;

/** Half of a tilted elliptical hoop of width `w`, from angle a0 to a1 (degrees), as one closed band. */
function band(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  rot: number,
  w: number,
  a0: number,
  a1: number,
): string {
  const r = (rot * Math.PI) / 180;
  const P = (x: number, y: number) =>
    `${rd(cx + x * Math.cos(r) - y * Math.sin(r))} ${rd(cy + x * Math.sin(r) + y * Math.cos(r))}`;
  const out: string[] = [];
  const inn: string[] = [];
  for (let i = 0; i <= 12; i++) {
    const t = ((a0 + ((a1 - a0) * i) / 12) * Math.PI) / 180;
    out.push(P(rx * Math.cos(t), ry * Math.sin(t)));
    inn.unshift(P((rx - w) * Math.cos(t), (ry - w) * Math.sin(t)));
  }
  return `M${out.join('L')}L${inn.join('L')}Z`;
}

/** The orbit tuft: the tail tip's fur grows into a tilted hoop, a pale gold star at its centre. */
const orbit = (cx: number, cy: number, rx: number, ry: number, rot: number): Prim[] => [
  pa('second', band(cx, cy, rx, ry, rot, 10.5, 172, 368)),
  sub(pa('second', band(cx, cy, rx, ry, rot, 10.5, -8, 188)), 0.45),
  ...[150, 250, 330].map((deg) => {
    const t = (deg * Math.PI) / 180;
    const r = (rot * Math.PI) / 180;
    const x = rx * 0.92 * Math.cos(t);
    const y = ry * 0.92 * Math.sin(t);
    const bx = cx + x * Math.cos(r) - y * Math.sin(r);
    const by = cy + x * Math.sin(r) + y * Math.cos(r);
    return sub(
      tuft('second', [rd(bx), rd(by)], [rd(bx + (bx - cx) * 0.5), rd(by + (by - cy) * 0.7)], 3, 20),
      0.4,
    );
  }),
  sub(
    po(
      'accent',
      cx,
      cy - 12,
      cx + 3,
      cy - 3,
      cx + 12,
      cy,
      cx + 3,
      cy + 3,
      cx,
      cy + 12,
      cx - 3,
      cy + 3,
      cx - 12,
      cy,
      cx - 3,
      cy - 3,
    ),
    0.4,
  ),
];

const zenorbit = form({
  id: 'zenorbit',
  family,
  batch: 'p16',
  plan: 'hopper',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      el('base', -6, -52, 30, 22, -34),
      ca('base', -18, -34, -6, -12, 9, 7),
      sub(lf('second', -16, -8, 50, -8, 14), 0.5),
    ),
    px(
      'tail',
      'tail1',
      1,
      { ...fur, role: 'hook' },
      pa(
        'base',
        tube([
          [-34, -40, 7],
          [-76, -30, 6.5],
          [-108, -58, 6],
          [-108, -108, 5.5],
          [-90, -142, 5.5],
        ]),
      ),
      ...orbit(-80, -176, 42, 25, -24),
    ),
    pc('earF', 'earF', 2, ...earLeaf('base', 'second', [44, -146], [66, -222], 46, 6)),
    px(
      'body',
      'body',
      3,
      {
        ...fur,
        belly: { fill: 'second', depth: 0.34 },
        marking: { kind: 'spots', fill: 'accent', n: 7, size: 0.05, seed: 5, area: [0, 0, 0.85, 0.6] },
      },
      el('base', -6, -74, 42, 50, -22),
      sub(tuft('second', [24, -96], [36, -70], 3, 22), 0.4),
    ),
    pc(
      'legs',
      'legBN',
      4,
      el('base', -18, -50, 36, 26, -30),
      ca('base', -30, -30, -14, -12, 10, 8),
      sub(lf('second', -26, -8, 52, -8, 16), 0.5),
      lw('M38 -14L42 -4', 0.6),
      lw('M28 -15L31 -4', 0.6),
      lw('M-36 -60Q-20 -40 -2 -44', 0.6),
    ),
    pc(
      'arm',
      'legFN',
      5,
      ca('base', 26, -82, 36, -60, 7, 6),
      ...claws(
        'second',
        [
          [36, -56],
          [32, -54],
        ],
        11,
        80,
        0.3,
      ),
    ),
    px(
      'head',
      'head',
      6,
      fur,
      el('base', 40, -118, 38, 32, -6),
      mk(el('second', 54, -100, 24, 13)),
      ...muzzle('second', 72, -110, 13, 10, { nose: 'extra' }),
      sub(tuft('base', [12, -110], [-2, -96], 3, 22), 0.45),
    ),
    px(
      'ear',
      'earN',
      7,
      { ...fur, role: 'feature' },
      ...earLeaf('base', 'second', [26, -142], [0, -226], 50, -8),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [44, -128],
      [64, -130],
    ],
    size: 26,
    iris: 'extra',
  },
  head: [40, -118],
  mouth: [80, -104],
  center: [-6, -74],
  motion: motion('breathe', 'pounce', 0.6, 0.035),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a very long tail ending in a hoop of fur like an orbit around a pale star',
  k: 1,
});

export default {
  provenance: provenance('content/families/zenorbit/brief.ts', 'p16', 1),
  arts: growingStages([zenorbit], ['orbitail', 4, 0.9958, 17, 0, 's'], ['zenpip', 2, 1, 17, 0, 'xs']),
} satisfies FormArtModule;
