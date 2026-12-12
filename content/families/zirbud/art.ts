import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  el,
  form,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  scaleRows,
  sub,
} from '../../art/plans/kit';

const family = 'zirbud';
/** Deep pine green, bark brown, ice-crystal cyan, frost-pale face. */
const palette = { base: '#2F6B4F', second: '#8A5A36', accent: '#BFF0F8', extra: '#E8F4F0' };
const R = Math.round;
type XY = [number, number];

/** A hexagonal ice crystal centred at (x, y), with a facet seam. */
const crystal = (x: number, y: number, r: number): Prim[] => {
  const p: number[] = [];
  for (let i = 0; i < 6; i++)
    p.push(R(x + r * Math.cos((i * Math.PI) / 3)), R(y + r * 1.15 * Math.sin((i * Math.PI) / 3)));
  return [sub(po('accent', ...p), 0.45)];
};

/** A needle bundle from `root` pointing `deg` (0 right, -90 up): two needle leaves and a crystal tip. */
function bundle(root: XY, deg: number, len: number, w = 14): Prim[] {
  const a = (deg * Math.PI) / 180;
  const at = (d: number, l: number): XY => [
    R(root[0] + Math.cos(a + d) * l),
    R(root[1] + Math.sin(a + d) * l),
  ];
  const t = at(0, len);
  const t2 = at(0.22, len * 0.8);
  return [
    lf('base', root[0], root[1], ...t2, w * 0.85, 2),
    lf('base', root[0], root[1], ...t, w, -2),
    ...crystal(...at(0, len + 3), 8),
  ];
}

/** A needle shelf: a domed top and a serrated lower edge whose `n` tips hang crystals (only the two outer tips when `ends`). */
function tier(cx: number, y: number, hw: number, h: number, n: number, drop: number, ends = false): Prim[] {
  let d = `M${cx - hw} ${y}C${cx - hw * 0.7} ${y - h * 1.6} ${cx + hw * 0.7} ${y - h * 1.6} ${cx + hw} ${y}`;
  const tips: XY[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const x = cx - hw + ((i + 0.5) * 2 * hw) / n;
    const nx = cx - hw + (i * 2 * hw) / n;
    tips.push([R(x), y + drop]);
    d += `L${R(x)} ${y + drop}L${R(nx)} ${i === 0 ? y : y - h * 0.15}`;
  }
  return [
    pa('base', `${d}Z`),
    lw(`M${cx - hw * 0.6} ${y - h * 0.5}Q${cx} ${y - h * 0.9} ${cx + hw * 0.6} ${y - h * 0.5}`, 0.6),
    ...tips.filter((_, i) => !ends || i === 0 || i === n - 1).flatMap(([x, yy]) => crystal(x, yy + 5, 7.5)),
  ];
}

/** A root foot: three rootlet toes splayed on the ground. */
const rootlets = (x: number, s: number) => [
  sub(lf('second', x, -10, x + 26 * s, -4, 12, 2), 0.5),
  sub(lf('second', x, -10, x - 18 * s, -4, 12, -2), 0.5),
  sub(lf('second', x, -10, x + 6 * s, -2, 12), 0.5),
];

const zirbud = form({
  id: 'zirbud',
  family,
  batch: 'p16',
  plan: 'plant',
  cls: 'xs',
  palette,
  pieces: [
    pc('armF', 'armF', 1, ca('second', -30, -84, -54, -100, 6.5, 6), ...bundle([-52, -100], -150, 30, 13)),
    pc(
      'legs',
      'legFN',
      1,
      ca('second', -18, -44, -24, -12, 12, 10),
      ca('second', 18, -44, 22, -12, 12, 10),
      ...rootlets(-22, 1),
      ...rootlets(22, 1),
    ),
    px(
      'body',
      'body',
      2,
      { surface: 'chitin' },
      el('base', 0, -74, 42, 46),
      ...scaleRows('base', 0, -74, 42, 46, 4, 14, { to: 'down', span: [0.08, 0.92] }),
    ),
    px(
      'crown',
      'crest',
      3,
      { role: 'hook' },
      ...bundle([6, -178], -150, 46),
      ...bundle([8, -184], -118, 52),
      ...bundle([12, -186], -88, 56),
      ...bundle([16, -184], -58, 52),
      ...bundle([20, -178], -26, 46),
    ),
    px(
      'head',
      'head',
      4,
      { surface: 'matte' },
      ci('base', 12, -140, 48),
      mk(el('extra', 30, -126, 26, 20, -6)),
      lw('M40 -112Q48 -108 54 -114', 0.8),
    ),
    pc(
      'arm',
      'armN',
      5,
      ca('second', 30, -84, 58, -70, 7, 6),
      ...bundle([56, -72], -10, 32, 13),
      ...bundle([56, -72], 30, 28, 13),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [20, -142],
      [44, -144],
    ],
    size: 30,
  },
  head: [12, -140],
  mouth: [48, -112],
  center: [0, -90],
  motion: motion('sway', 'strike', 0.45, 0.03),
  anatomy: ['roots', 'legs', 'hands'],
  hook: 'a fan of five needle bundles on its head, each tipped with an ice crystal',
  k: 0.92,
});

const zircopine = form({
  id: 'zircopine',
  family,
  batch: 'p16',
  plan: 'plant',
  cls: 'l',
  palette,
  pieces: [
    pc('legF', 'legFF', 1, ca('second', -20, -64, -40, -14, 16, 13), ...rootlets(-42, -1)),
    pc(
      'armF',
      'armF',
      1,
      ca('second', -30, -118, -76, -98, 10, 8),
      ...bundle([-74, -98], 160, 34),
      ...bundle([-74, -98], 120, 30),
    ),
    px(
      'trunk',
      'body',
      2,
      { surface: 'stone' },
      pa('second', 'M-42 -40C-48 -90 -40 -132 -30 -162L36 -162C44 -132 50 -90 42 -40Z'),
      ...scaleRows('base', 4, -74, 26, 28, 3, 12, { to: 'down' }),
      lw('M-30 -60Q-36 -100 -24 -140', 0.7),
      lw('M32 -56Q38 -96 30 -128', 0.7),
      lw('M0 -104Q12 -98 24 -104', 0.9),
    ),
    px(
      'canopy',
      'crest',
      3,
      { role: 'hook' },
      ...tier(0, -164, 112, 22, 6, 24),
      ...tier(4, -200, 84, 20, 5, 22, true),
      ...tier(8, -232, 54, 18, 3, 18, true),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ca('second', 22, -60, 34, -14, 17, 14),
      sub(ci('second', 28, -40, 15), 0.5),
      ...rootlets(36, 1),
    ),
    pc(
      'arm',
      'armN',
      5,
      ca('second', 34, -116, 78, -98, 11, 9),
      sub(ca('second', 78, -98, 96, -120, 9, 8), 0.5),
      ...bundle([96, -120], -60, 32),
      ...bundle([96, -120], -10, 30),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [-6, -120],
      [20, -122],
    ],
    size: 24,
    lidFill: 'second',
  },
  head: [6, -118],
  mouth: [14, -102],
  center: [0, -110],
  motion: motion('sway', 'slam', 0.3, 0.025),
  anatomy: ['roots', 'legs', 'hands'],
  hook: 'three umbrella tiers of needles, every tip hung with an ice crystal',
  k: 0.92,
});

export default {
  provenance: provenance('content/families/zirbud/brief.ts', 'p16', 1),
  arts: growingStages([zirbud, zircopine], ['zirbloom', 4, 0.9601, -4, -1, 'm']),
} satisfies FormArtModule;
