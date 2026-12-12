import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  el,
  feathers,
  form,
  lf,
  lw,
  motion,
  pa,
  pc,
  provenance,
  px,
  scaleRows,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'pangroll';
/** Hammered pewter plumage, pale silver breast and ruff, brass comb and throat sacs, gunmetal bars. */
const palette = { base: '#7E8A9A', second: '#DCE1E7', accent: '#D6A43C', extra: '#3B4350' };
const metal = { surface: 'metal' } as const;
type XY = [number, number];
const r = (v: number) => Math.round(v * 10) / 10;

/** A feathered grouse leg: a pale feathered shank and two pewter toes splayed on the ground. */
const leg = (x: number, top: number, w: number, toe: number): Prim[] => [
  ca('second', x, top, x + 2, -12, w, r(w * 0.85)),
  sub(ca('base', x, -8, x + toe, -7, 6.5, 6), 0.45),
  sub(ca('base', x + 2, -9, x - toe * 0.5, -7, 6.5, 6), 0.45),
];

/** A short hooked gunmetal beak at `at`, `s` long. */
const beak = ([x, y]: XY, s: number): Prim =>
  sub(
    pa(
      'extra',
      `M${x} ${r(y - s * 0.45)}Q${r(x + s * 0.8)} ${r(y - s * 0.5)} ${r(x + s)} ${r(y + s * 0.15)}Q${r(x + s * 0.6)} ${r(y + s * 0.1)} ${x} ${r(y + s * 0.4)}Z`,
    ),
    0.45,
  );

/** The brass eye comb: a bare wattle arching over the eye. */
const comb = ([x, y]: XY, w: number): Prim =>
  sub(lf('accent', r(x - w * 0.55), r(y + 2), r(x + w * 0.55), r(y - 2), r(Math.max(12, w * 0.46)), 4), 0.4);

/** Gunmetal tips on a few flight feathers. */
function tips(root: XY, a0: number, a1: number, n: number, len: number, w: number): Prim[] {
  const out: Prim[] = [];
  for (let i = 0; i < n; i++) {
    const a = ((a0 + ((a1 - a0) * i) / Math.max(1, n - 1)) * Math.PI) / 180;
    const P = (f: number) => [r(root[0] + Math.cos(a) * len * f), r(root[1] + Math.sin(a) * len * f)];
    const [x0, y0] = P(0.66) as XY;
    const [x1, y1] = P(1.02) as XY;
    out.push(sub(lf('extra', x0, y0, x1, y1, w), 0.4));
  }
  return out;
}

const pangroll = form({
  id: 'pangroll',
  family,
  plan: 'round',
  cls: 's',
  palette,
  surface: 'metal',
  pieces: [
    pc('legs', 'legFN', 1, ...leg(-20, -40, 9, 22), ...leg(18, -40, 9, 22)),
    px(
      'tail',
      'tail1',
      2,
      metal,
      ...feathers('base', [-62, -96], 168, 214, 4, 52, 20),
      ...tips([-62, -96], 168, 214, 4, 52, 14),
    ),
    px(
      'body',
      'body',
      3,
      { ...metal, role: 'hook', belly: { fill: 'second', depth: 0.34 } },
      el('base', -6, -84, 76, 64),
      ...scaleRows('base', -6, -84, 76, 64, 4, 20, { span: [0.12, 0.78], rim: 2 }),
    ),
    px(
      'wing',
      'wingN',
      4,
      metal,
      lf('base', 8, -104, -66, -66, 46, -8),
      sub(lf('extra', -40, -76, -72, -64, 22, -4), 0.45),
      lw('M-4 -98Q-26 -86 -44 -76', 0.6),
    ),
    px(
      'head',
      'head',
      5,
      metal,
      ci('base', 52, -132, 38),
      sub(tuft('base', [34, -164], [22, -186], 3, 26), 0.45),
      sub(tuft('extra', [30, -108], [22, -88], 3, 26), 0.45),
      comb([58, -152], 24),
    ),
    px('beak', 'jaw', 6, {}, beak([84, -136], 22)),
  ],
  eyes: {
    style: 'round',
    at: [
      [56, -138],
      [76, -140],
    ],
    size: 24,
    iris: 'extra',
  },
  head: [52, -132],
  mouth: [104, -134],
  center: [-6, -84],
  k: 0.98,
  motion: motion('bob', 'pounce', 0.5, 0.04),
  anatomy: ['legs', 'beak', 'wings', 'tail'],
  hook: 'a round puffed grouse chick in hammered pewter scale-feathers, a small brass comb over the eye',
  batch: 'P11',
});

const pangyron = form({
  id: 'pangyron',
  family,
  plan: 'round',
  cls: 'm',
  palette,
  surface: 'metal',
  pieces: [
    px(
      'tail',
      'tail1',
      1,
      { ...metal, role: 'hook' },
      ...feathers('base', [-36, -104], 150, 262, 9, 122, 24),
      ...tips([-36, -104], 156, 256, 5, 122, 14),
    ),
    pc('legs', 'legFN', 3, ...leg(-12, -70, 11, 26), ...leg(26, -70, 11, 26)),
    px(
      'body',
      'body',
      4,
      { ...metal, belly: { fill: 'second', depth: 0.3 } },
      el('base', 4, -112, 54, 78, -14),
      ...scaleRows('base', 4, -112, 54, 78, 4, 20, { span: [0.1, 0.7], rim: 2 }),
    ),
    px(
      'wing',
      'wingN',
      5,
      { ...metal, role: 'feature' },
      ...feathers('base', [-2, -140], 112, 158, 5, 104, 24),
      ...tips([-2, -140], 118, 152, 3, 104, 14),
      lf('base', 6, -150, -30, -96, 44, -6),
    ),
    px(
      'sacs',
      'body',
      5,
      { surface: 'glossy', role: 'feature' },
      el('second', 44, -134, 30, 46, -10),
      sub(tuft('second', [30, -170], [74, -176], 4, 36), 0.45),
      sub(tuft('second', [34, -96], [74, -84], 4, 34), 0.45),
      sub(el('accent', 54, -132, 20, 24, -10), 0.5),
      sub(el('accent', 70, -134, 22, 27, -10), 0.5),
    ),
    px(
      'head',
      'head',
      7,
      metal,
      el('base', 38, -206, 30, 28, -10),
      ca('base', 26, -186, 40, -166, 18, 16),
      sub(tuft('base', [24, -228], [2, -252], 3, 26), 0.45),
      comb([42, -226], 26),
    ),
    px('beak', 'jaw', 8, {}, beak([64, -210], 22)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [42, -212],
      [60, -214],
    ],
    size: 22,
    iris: 'extra',
  },
  head: [38, -206],
  mouth: [86, -208],
  center: [0, -112],
  k: 0.9,
  dx: 26,
  motion: motion('bob', 'slam', 0.55, 0.05),
  anatomy: ['legs', 'beak', 'wings', 'tail'],
  hook: 'a spiky fanned steel tail behind an upright drumming grouse with inflated brass throat sacs',
  batch: 'P11',
});

export default {
  provenance: provenance('content/families/pangroll/brief.ts', 'P11', 2),
  arts: growingStages([pangroll, pangyron], ['pangcurl', 4, 0.9662, 4, 0, 'm']),
} satisfies FormArtModule;
