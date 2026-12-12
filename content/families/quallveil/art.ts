import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ci, el, form, lw, motion, pa, pc, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'quallveil';
/** Violet-magenta bell, pale pink frills, acid-lime sense-knobs and stinging beads, teal floats. */
const palette = { base: '#9A4FB0', second: '#F2D3EE', accent: '#D4F25A', extra: '#7ED8CF' };

const r1 = (v: number) => Math.round(v * 10) / 10;

/** A lobed bell: a dome whose rim hangs in `n` rounded lobes between x0 (front) and x1 (back). */
function bell(x0: number, x1: number, rim: number, top: number, n: number, drop: number): string {
  const mid = (x0 + x1) / 2;
  let d = `M${x1} ${rim}C${x1 - 4} ${top + 40} ${mid - 50} ${top} ${mid} ${top}C${mid + 50} ${top} ${x0 + 4} ${top + 40} ${x0} ${rim}`;
  const w = (x0 - x1) / n;
  for (let i = 0; i < n; i++) {
    const a = x0 - w * i;
    const b = a - w;
    d += `C${r1(a)} ${rim + drop} ${r1(b)} ${rim + drop} ${r1(b)} ${rim}`;
  }
  return `${d}Z`;
}

/** A frilled curtain: a band from x0 to x1 below `y`, its hem ruffled in `n` scallops. */
function curtain(x0: number, x1: number, y: number, hem: number, n: number): string {
  let d = `M${x0} ${y}L${x1} ${y}L${x1 + 6} ${hem}`;
  const w = (x0 - x1 - 12) / n;
  for (let i = 0; i < n; i++) {
    const a = x1 + 6 + w * i;
    const dy = i % 2 ? 10 : -6;
    d += `Q${r1(a + w / 2)} ${hem + 16 + dy} ${r1(a + w)} ${hem + (i % 2 ? 0 : 4)}`;
  }
  return `${d}Z`;
}

/** A trailing tentacle: a long tapering curve that sweeps back as the bell drifts forward. */
type P = [number, number, number];
const path = (x: number, y: number, len: number, back: number, r: number): [P, P, P, P] => [
  [x, y, r],
  [x - back * 0.08, y + len * 0.34, r * 0.94],
  [x - back * 0.42, y + len * 0.7, r * 0.86],
  [x - back, y + len, r * 0.72],
];
const tent = (fill: 'base' | 'second', x: number, y: number, len: number, back: number, r: number) => {
  const p = path(x, y, len, back, r);
  const [ex, ey, er] = p[3];
  return [pa(fill, tube(p)), ci(fill, ex, ey, er)];
};
/** Stinging beads: a battery of knobs along a tentacle. */
const beads = (x: number, y: number, len: number, back: number) => {
  const [, p1, p2, p3] = path(x, y, len, back, 0);
  const at = (t: number) => {
    const [a, b] = t < 0.7 ? [p1, p2] : [p2, p3];
    const u = t < 0.7 ? (t - 0.34) / 0.36 : (t - 0.7) / 0.3;
    return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u] as const;
  };
  return [0.62, 0.8].map((t) => sub(ci('accent', ...at(t), 7), 0.4));
};

const quallveil = form({
  id: 'quallveil',
  family,
  plan: 'tentacled',
  cls: 'l',
  palette,
  pieces: [
    px(
      'floats',
      'crest',
      0,
      { surface: 'gel', role: 'hook' },
      ci('extra', -10, -268, 21),
      ci('extra', -44, -262, 19),
      ci('extra', -74, -244, 16),
      ci('extra', -96, -220, 14),
      ci('extra', 22, -262, 15),
      lw('M-94 -226Q-64 -262 -10 -282', 0.6),
    ),
    pc(
      'armsF',
      'armF',
      1,
      ...tent('base', -88, -164, 100, 70, 9),
      ...tent('base', -52, -160, 156, 104, 9),
      ...tent('base', -14, -160, 172, 116, 9),
      ...tent('base', 24, -160, 150, 112, 9),
      ...tent('base', 62, -160, 120, 100, 9),
    ),
    px('inner', 'body', 2, { surface: 'matte' }, el('base', -6, -158, 92, 22)),
    px(
      'veil',
      'tail1',
      3,
      { surface: 'gel', role: 'feature' },
      pa('second', curtain(40, -62, -158, -64, 7)),
      sub(pa('second', curtain(54, -86, -166, -130, 9)), 0.45),
      lw('M-36 -150Q-48 -110 -40 -70', 0.6),
      lw('M-10 -150Q-20 -110 -10 -66', 0.6),
      lw('M16 -150Q8 -110 18 -70', 0.6),
    ),
    px(
      'armsN',
      'armN',
      4,
      { surface: 'gel' },
      ...tent('second', -72, -150, 128, 92, 9),
      ...tent('second', 42, -150, 160, 124, 9),
      ...tent('second', 82, -156, 120, 106, 9),
      ...beads(-72, -150, 128, 92),
      ...beads(42, -150, 160, 124),
      ...beads(82, -156, 120, 106),
    ),
    px(
      'bell',
      'head',
      5,
      { surface: 'gel' },
      pa('base', bell(96, -110, -170, -256, 7, 34)),
      lw('M-30 -252Q-70 -220 -82 -170', 0.7),
      lw('M-12 -256Q-34 -210 -52 -168', 0.7),
      lw('M6 -256Q4 -210 -22 -168', 0.7),
      lw('M26 -252Q40 -210 10 -168', 0.7),
      lw('M46 -244Q72 -210 40 -168', 0.7),
      lw('M66 -230Q92 -200 68 -168', 0.7),
      { ...ci('accent', -96, -158, 6.5), noOutline: true },
      { ...ci('accent', -66, -150, 6.5), noOutline: true },
      { ...ci('accent', -36, -150, 6.5), noOutline: true },
      { ...ci('accent', -6, -150, 6.5), noOutline: true },
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [56, -146],
      [82, -148],
    ],
    size: 28,
    iris: 'extra',
  },
  head: [60, -150],
  mouth: [-10, -110],
  center: [-8, -190],
  motion: motion('sway', 'strike', 0.3, 0.035),
  anatomy: ['tentacles', 'noLegs', 'floating', 'stinger'],
  hook: 'a lobed violet bell crowned by a cluster of teal floats, trailing tiers of stinging tentacles',
  k: 0.77,
  dx: 10,
  dy: -14,
});

export default {
  provenance: provenance('content/families/quallveil/brief.ts', 'P07', 1),
  arts: growingStages([quallveil], ['rainveil', 5, 0.844, 15, -1, 'm'], ['quallip', 2, 0.9577, 17, -1, 'xs']),
} satisfies FormArtModule;
