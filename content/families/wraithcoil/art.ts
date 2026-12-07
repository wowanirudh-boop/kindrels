import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ci, el, form, lf, lw, mk, motion, pa, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'wraithcoil';
const palette = { base: '#B08CC0', second: '#EEE6F6', accent: '#4A2E64', extra: '#8FE3D6' };
type P = [number, number, number];
const r = Math.round;

/** Shell geometry: centre and the radii of the outer whorl, the inner whorls and the navel. */
const C: [number, number] = [-34, -148];
const R = [92, 62, 38, 18];

/** A rib across a whorl band at angle `a` (degrees, 0 = right, 90 = down), bowed forward. */
function rib(a: number, r0: number, r1: number, dx = 0, dy = 0): Prim {
  const t = (a * Math.PI) / 180;
  const p = (rr: number, da = 0) => {
    const u = t + (da * Math.PI) / 180;
    return `${r(C[0] + dx + Math.cos(u) * rr)} ${r(C[1] + dy + Math.sin(u) * rr)}`;
  };
  return lw(`M${p(r0 + 2)}Q${p((r0 + r1) / 2, 7)} ${p(r1 - 3)}`, 0.7);
}

/** A trailing tentacle: a tapering tube whose tip frays into a pale glowing wisp. */
function tentacle(pts: P[], w: number): Prim[] {
  const e = pts[pts.length - 1] as P;
  const q = pts[pts.length - 2] as P;
  const ex = e[0] + (e[0] - q[0]) * 1.1;
  const ey = e[1] + (e[1] - q[1]) * 1.1;
  return [pa('second', tube(pts)), sub(lf('extra', e[0], e[1], r(ex), r(ey), w, 5), 0.45)];
}

const wraithcoil = form({
  id: 'wraithcoil',
  family,
  plan: 'tentacled',
  cls: 'xl',
  palette,
  pieces: [
    px(
      'armsF',
      'armF',
      1,
      { surface: 'gel' },
      ...tentacle(
        [
          [44, -112, 10],
          [80, -86, 9],
          [86, -54, 8],
          [70, -28, 6],
        ],
        13,
      ),
      ...tentacle(
        [
          [60, -108, 10],
          [98, -96, 9],
          [110, -66, 7],
          [102, -42, 6],
        ],
        13,
      ),
    ),
    px(
      'shell',
      'body',
      2,
      { surface: 'glossy', role: 'hook' },
      ci('base', C[0], C[1], R[0] as number),
      sub(ci('base', C[0] + 12, C[1] + 10, R[1] as number), 0.55),
      sub(ci('base', C[0] + 2, C[1] + 2, R[2] as number), 0.55),
      sub(ci('base', C[0] + 7, C[1] + 5, R[3] as number), 0.55),
      mk(ci('accent', C[0] + 7, C[1] + 5, 13)),
      ...[170, 196, 222, 248, 274, 300, 326, 352, 18, 44].map((a) =>
        rib(a, R[1] as number, R[0] as number, 6, 5),
      ),
      ...[140, 185, 230, 275, 320, 5, 50].map((a) => rib(a, R[2] as number, R[1] as number, 6, 6)),
    ),
    px(
      'hood',
      'head',
      3,
      { surface: 'matte', role: 'feature' },
      pa('accent', 'M30 -214Q88 -212 104 -160Q108 -130 92 -114Q72 -150 34 -150Q42 -184 30 -214Z'),
      lw('M44 -200Q80 -192 94 -150', 0.6),
    ),
    px(
      'face',
      'head',
      4,
      { surface: 'gel' },
      el('second', 64, -126, 38, 30, -10),
      lw('M52 -104Q72 -96 92 -108', 0.7),
    ),
    px(
      'arms',
      'armN',
      5,
      { surface: 'gel', role: 'feature' },
      ...tentacle(
        [
          [34, -110, 12],
          [12, -74, 11],
          [-22, -58, 10],
          [-60, -44, 9],
          [-94, -32, 7],
          [-116, -16, 6],
        ],
        14,
      ),
      ...tentacle(
        [
          [48, -102, 12],
          [36, -66, 11],
          [6, -42, 9],
          [-32, -28, 8],
          [-62, -14, 6],
        ],
        14,
      ),
      ...tentacle(
        [
          [68, -102, 11],
          [76, -68, 10],
          [58, -38, 8],
          [30, -16, 7],
        ],
        13,
      ),
    ),
  ],
  eyes: {
    style: 'glow',
    at: [[72, -132]],
    size: 30,
    iris: 'extra',
  },
  head: [64, -128],
  mouth: [72, -100],
  center: [-30, -148],
  k: 0.9,
  dx: 4,
  dy: -10,
  motion: motion('hover', 'strike', 0.25, 0.03),
  anatomy: ['tentacles', 'noLegs', 'shell', 'floating'],
  hook: 'a great ribbed spiral shell, pale spectral lilac with a dusky glow at its heart, drifting over trailing tentacles that fade into wisps',
});

export default {
  provenance: provenance('content/families/wraithcoil/brief.ts', 'p15', 1),
  arts: [wraithcoil],
} satisfies FormArtModule;
