import type { FormArtModule, PaletteSlot, Prim } from '../../../src/contracts/art';
import {
  ca,
  form,
  jointLeg,
  lf,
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

const family = 'cuspecter';
/** Fog silver-lavender, dusk lavender, steel, pale wisp. */
const palette = { base: '#CBC3E0', second: '#6F6690', accent: '#93A8BE', extra: '#F3F0FA' };

type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/**
 * A steel blade segment from a to b, `w` wide, with serrated teeth along one edge (side +1 or -1
 * of the a→b direction) and a bevel seam along its length.
 */
function blade(a: XY, b: XY, w: number, teeth: number, side: 1 | -1): Prim[] {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l = Math.hypot(dx, dy);
  const ux = dx / l;
  const uy = dy / l;
  const nx = -uy * side;
  const ny = ux * side;
  const at = (t: number, o: number): XY => [r1(a[0] + dx * t + nx * o), r1(a[1] + dy * t + ny * o)];
  const d: number[] = [];
  // back edge (straight), tip, then the serrated edge back to the base
  d.push(...at(0, -w * 0.5), ...at(0.86, -w * 0.42), ...at(1, 0));
  for (let i = teeth; i >= 0; i--) {
    const t = 0.12 + (0.78 * i) / teeth;
    d.push(...at(t, w * 0.5));
    if (i > 0) d.push(...at(t - 0.39 / teeth, w * 0.5 + 7));
  }
  const s0 = at(0.08, -w * 0.08);
  const s1 = at(0.86, -w * 0.08);
  return [sub(po('accent', ...d), 0.55), lw(`M${s0[0]} ${s0[1]}L${s1[0]} ${s1[1]}`, 0.7)];
}

/** A wisp: a long tapering leaf curling away at its end. */
const wisp = (
  x: number,
  y: number,
  tx: number,
  ty: number,
  w: number,
  bend: number,
  fill: PaletteSlot = 'base',
) => sub(lf(fill, x, y, tx, ty, w, bend), 0.45);

/** A walking leg with a leafy lobe on the femur. */
const leg = (
  fill: PaletteSlot,
  pts: XY[],
  r: number,
  lobe: [number, number, number, number, number],
): Prim[] => [...jointLeg(fill, pts, r), sub(lf(fill, ...lobe, 4), 0.45)];

const cuspecter = form({
  id: 'cuspecter',
  family,
  plan: 'mantid',
  surface: 'chitin',
  cls: 'm',
  palette,
  batch: 'P02',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...leg(
        'second',
        [
          [-4, -84],
          [-46, -102],
          [-60, -16],
          [-70, -6],
        ],
        5.5,
        [-10, -90, -38, -102, 13],
      ),
      ...leg(
        'second',
        [
          [10, -86],
          [52, -104],
          [70, -16],
          [82, -6],
        ],
        5.5,
        [16, -94, 44, -106, 12],
      ),
    ),
    pc('armF', 'armF', 2, ca('second', 20, -150, 30, -116, 8, 7), ...blade([30, -116], [70, -154], 15, 4, 1)),
    px(
      'abdomen',
      'tail1',
      3,
      { marking: { kind: 'bands', fill: 'second', n: 4, size: 0.09, angle: 70 } },
      pa(
        'base',
        tube([
          [-10, -84, 16],
          [-42, -94, 21],
          [-66, -116, 19],
          [-74, -144, 14],
          [-64, -164, 9],
        ]),
      ),
      sub(lf('base', -30, -84, -58, -66, 20, 4), 0.45),
      sub(lf('base', -58, -102, -92, -96, 18, 4), 0.45),
      sub(lf('base', -72, -132, -100, -140, 16, -4), 0.45),
      wisp(-62, -166, -96, -184, 14, -10, 'extra'),
      wisp(-60, -170, -70, -214, 12, 10, 'extra'),
      lw('M-44 -82Q-56 -96 -60 -112', 0.6),
    ),
    pc(
      'wings',
      'wingF',
      4,
      lf('second', -2, -100, -58, -124, 24, -4),
      lw('M-6 -102L-48 -120', 0.6),
      lw('M-22 -106L-36 -122', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg(
        'base',
        [
          [-12, -80],
          [-70, -98],
          [-86, -16],
          [-98, -6],
        ],
        6,
        [-20, -86, -60, -102, 14],
      ),
      ...leg(
        'base',
        [
          [4, -82],
          [40, -98],
          [52, -16],
          [64, -6],
        ],
        6,
        [10, -90, 34, -102, 13],
      ),
    ),
    px(
      'body',
      'body',
      6,
      { belly: { fill: 'extra', depth: 0.3 } },
      ca('base', -2, -84, 30, -164, 15, 10),
      sub(lf('base', 2, -112, 30, -160, 20, 5), 0.45),
      lw('M4 -100L20 -144', 0.6),
    ),
    pc(
      'head',
      'head',
      7,
      lf('second', 30, -190, 12, -238, 24, -8),
      lw('M28 -194Q20 -216 16 -230', 0.6),
      po('base', 2, -186, 72, -196, 48, -146),
      sub(ca('second', 48, -156, 56, -144, 6, 5), 0.45),
      lw('M24 -178L48 -156', 0.6),
    ),
    px(
      'arm',
      'armN',
      8,
      { role: 'hook' },
      ca('base', 26, -152, 40, -112, 10, 9),
      ...blade([40, -112], [90, -156], 21, 5, 1),
      ...blade([92, -150], [86, -94], 14, 4, -1),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [14, -186],
      [58, -194],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [36, -178],
  mouth: [46, -152],
  center: [-14, -110],
  dx: 4,
  motion: motion('sway', 'strike', 0.4, 0.025),
  anatomy: ['legs', 'claws', 'jaws', 'wings'],
  hook: 'serrated steel-blade raptorial forelegs held folded and ready',
});

export default {
  provenance: provenance('content/families/cuspecter/brief.ts', 'P02', 1),
  arts: [cuspecter],
} satisfies FormArtModule;
