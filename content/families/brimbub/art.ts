import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ca, ci, el, form, lw, motion, pa, pc, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'brimbub';
const batch = 'T23d';
/** Sulphur-gold skin, cream belly and glands, flame-red crest, violet fume bubbles and irises. */
const palette = {
  base: '#EDB82E',
  second: '#FFF6D6',
  accent: '#E2552B',
  extra: '#8E4FB0',
};
type XY = [number, number];
const r = (v: number) => Math.round(v * 10) / 10;

/**
 * A sprawling newt leg: upper limb from `hip` out to the elbow or knee, forearm down to the foot,
 * and splayed round-tipped toes fanning forward (`dir` 1) or back (-1).
 */
function leg(hip: XY, knee: XY, foot: XY, t: number, dir: 1 | -1, tr = 5.5): Prim[] {
  const [fx, fy] = foot;
  const fill = 'base';
  const toe = (dx: number, dy: number) =>
    sub(ca(fill, fx, fy, r(fx + (dx * tr) / 5.5), r(fy + dy), tr, tr), 0.45);
  return [
    ca(fill, hip[0], hip[1], knee[0], knee[1], t, r(t * 0.85)),
    ca(fill, knee[0], knee[1], fx, fy, r(t * 0.85), r(t * 0.7)),
    toe(dir * 16, 0),
    toe(dir * 11, 3),
    toe(dir * -4, 3),
  ];
}

/**
 * The breeding crest: a skin fin along the back whose free edge rises into teardrop flame tips.
 * `pts` are [x, y, h] along the back line; the fin's root runs 12 units under it.
 */
function crest(pts: [number, number, number][], lean: number): string {
  const P = (x: number, y: number) => `${r(x)} ${r(y)}`;
  const [x0, y0] = pts[0] as [number, number, number];
  let d = `M${P(x0, y0 + 12)}L${P(x0, y0)}`;
  for (let i = 0; i < pts.length; i++) {
    const [x, y, h] = pts[i] as [number, number, number];
    const n = pts[i + 1];
    d += `Q${P(x + lean * 0.2 + 4, y - h * 0.5)} ${P(x - lean, y - h)}`;
    d += n
      ? `Q${P(x - 6, y - h * 0.35)} ${P((x + n[0]) / 2, (y + n[1]) / 2 - 4)}`
      : `Q${P(x - 10, y - h * 0.3)} ${P(x - 14, y)}`;
  }
  const [xl, yl] = pts[pts.length - 1] as [number, number, number];
  return `${d}L${P(xl - 14, yl + 12)}Z`;
}

/** A violet sulphur bubble with a pale glint. */
const bubble = (x: number, y: number, rad: number): Prim[] => [
  ci('extra', x, y, rad),
  sub(ci('second', r(x - rad * 0.35), r(y - rad * 0.35), r(Math.max(7, rad * 0.32))), 0.4),
];

/** A glossy cream skin gland (warty newt skin). */
const gland = (x: number, y: number, rx: number, ry = rx * 0.8) => sub(el('second', x, y, rx, r(ry)), 0.4);

const brimbub = form({
  id: 'brimbub',
  family,
  plan: 'saurian',
  cls: 'xs',
  surface: 'glossy',
  palette,
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([34, -42], [52, -34], [58, -9], 10, 1, 6),
      ...leg([-40, -42], [-62, -34], [-58, -9], 11, -1, 6),
    ),
    px(
      'crest',
      'crest',
      2,
      { role: 'hook' },
      pa(
        'accent',
        crest(
          [
            [40, -70, 26],
            [14, -76, 36],
            [-14, -76, 40],
            [-42, -70, 36],
            [-70, -58, 28],
            [-98, -50, 20],
          ],
          10,
        ),
      ),
      sub(
        pa(
          'second',
          crest(
            [
              [14, -70, 22],
              [-14, -70, 26],
              [-42, -64, 22],
            ],
            6,
          ),
        ),
        0.4,
      ),
    ),
    pc(
      'tail',
      'tail1',
      2,
      pa(
        'base',
        tube([
          [-48, -40, 20],
          [-86, -34, 15],
          [-118, -38, 11],
          [-138, -56, 7],
        ]),
      ),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.32 } },
      el('base', -6, -44, 62, 28, -3),
      gland(-30, -56, 8),
      gland(-4, -60, 7.5),
      gland(-52, -48, 7.5),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([26, -36], [44, -26], [48, -9], 11, 1, 6),
      ...leg([-36, -34], [-54, -24], [-48, -9], 12, -1, 6),
    ),
    px(
      'head',
      'head',
      5,
      {},
      ca('base', 36, -50, 58, -60, 22, 20),
      el('base', 76, -66, 36, 26, -8),
      gland(56, -78, 12, 8),
      lw('M108 -58Q92 -50 72 -54', 0.8),
    ),
    px(
      'fumes',
      'crest',
      6,
      { role: 'feature' },
      ...bubble(-26, -104, 13),
      ...bubble(-56, -94, 9),
      ...bubble(2, -98, 8),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [84, -78],
      [100, -80],
    ],
    size: 20,
    iris: 'extra',
  },
  head: [76, -66],
  mouth: [106, -58],
  center: [-6, -44],
  k: 0.9,
  dx: 14,
  motion: motion('breathe', 'lunge', 0.5, 0.03),
  anatomy: ['legs', 'tail'],
  hook: 'a sulphur-gold newt with a flame-edged breeding crest along its back and violet bubbles rising off it',
  batch,
});

const brimboil = form({
  id: 'brimboil',
  family,
  plan: 'saurian',
  cls: 'm',
  surface: 'glossy',
  palette,
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([60, -88], [86, -58], [98, -10], 13, 1, 7),
      ...leg([-44, -50], [-74, -40], [-70, -10], 14, -1, 7),
    ),
    px(
      'crest',
      'crest',
      2,
      { role: 'hook' },
      pa(
        'accent',
        crest(
          [
            [64, -128, 40],
            [34, -116, 54],
            [2, -98, 60],
            [-30, -80, 54],
            [-62, -62, 42],
          ],
          14,
        ),
      ),
      sub(
        pa(
          'second',
          crest(
            [
              [32, -106, 30],
              [0, -88, 34],
              [-30, -70, 30],
            ],
            9,
          ),
        ),
        0.4,
      ),
    ),
    pc(
      'tail',
      'tail1',
      2,
      pa(
        'base',
        tube([
          [-46, -54, 24],
          [-92, -30, 18],
          [-136, -30, 13],
          [-160, -56, 9],
          [-150, -88, 7],
        ]),
      ),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.34 } },
      el('base', 8, -78, 72, 32, -20),
      gland(-20, -76, 9),
      gland(10, -92, 9),
      gland(-44, -60, 9),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([48, -92], [62, -56], [70, -10], 14, 1, 7),
      ...leg([-34, -44], [-60, -30], [-52, -10], 15, -1, 7),
    ),
    px(
      'head',
      'head',
      5,
      {},
      ca('base', 54, -102, 80, -118, 26, 24),
      el('base', 108, -128, 42, 28, -6),
      gland(86, -146, 13, 9),
      lw('M148 -122Q130 -110 104 -112', 0.9),
    ),
    px(
      'fumes',
      'crest',
      1,
      { role: 'feature' },
      ...bubble(-50, -116, 16),
      ...bubble(-84, -92, 12),
      ...bubble(20, -164, 12),
      ...bubble(-14, -158, 10),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [118, -142],
      [138, -144],
    ],
    size: 25,
    iris: 'extra',
  },
  head: [108, -128],
  mouth: [146, -122],
  center: [8, -78],
  k: 0.74,
  dx: 2,
  motion: motion('breathe', 'lunge', 0.45, 0.035),
  anatomy: ['legs', 'tail'],
  hook: 'reared up on straight forelegs, its flame crest blazing along the whole back and violet bubbles boiling off it',
  batch,
});

export default {
  provenance: provenance('content/families/brimbub/brief.ts', 'T23d', 4),
  arts: growingStages([brimbub, brimboil], ['brimfoam', 0, 1, 0, 0, 'm']),
} satisfies FormArtModule;
