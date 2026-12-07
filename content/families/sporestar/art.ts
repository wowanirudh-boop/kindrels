import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { el, form, lf, lw, motion, pa, pc, provenance, px, sub, tuft } from '../../art/plans/kit';

type P = [number, number];
const family = 'sporestar';
const palette = { base: '#B98A4E', second: '#EFDDBC', accent: '#6E9B3A', extra: '#5E3D26' };
const rd = (v: number) => Math.round(v);

/** A tapering arched blade from base a to tip t, `w` wide at the base, bulging by `k` towards +n. */
const blade = (f: 'base' | 'second', a: P, t: P, w: number, k: number, end = 1): Prim => {
  const tt: P = [a[0] + (t[0] - a[0]) * end, a[1] + (t[1] - a[1]) * end];
  const l = Math.hypot(t[0] - a[0], t[1] - a[1]);
  const o = t[0] < a[0] ? -1 : 1;
  const [nx, ny] = [(o * (t[1] - a[1])) / l, (-o * (t[0] - a[0])) / l];
  const mx = (a[0] + tt[0]) / 2;
  const my = (a[1] + tt[1]) / 2;
  const h = w / 2;
  const tip = end < 1 ? `L${rd(tt[0] - nx * h * 0.5)} ${rd(tt[1] - ny * h * 0.5)}` : '';
  return pa(
    f,
    `M${rd(a[0] + nx * h)} ${rd(a[1] + ny * h)}Q${rd(mx + nx * (h + k))} ${rd(my + ny * (h + k))} ${rd(tt[0])} ${rd(tt[1])}${tip}Q${rd(mx + nx * (k * 0.5 - h * 0.6))} ${rd(my + ny * (k * 0.5 - h * 0.6))} ${rd(a[0] - nx * h)} ${rd(a[1] - ny * h)}Z`,
  );
};

/**
 * One split ray (a leg): a thick ochre blade arching from the cup to a point on the ground, its
 * pale inner layer cracked into plates along the upper half.
 */
const ray = (a: P, t: P, w: number, k: number, inner = true): Prim[] => {
  const out: Prim[] = [blade('base', a, t, w, k)];
  if (inner) {
    out.push(sub(blade('second', a, t, w * 0.62, k + w * 0.12, 0.7), 0.4));
    for (const f of [0.34, 0.52]) {
      const c: P = [a[0] + (t[0] - a[0]) * f, a[1] + (t[1] - a[1]) * f];
      const l = Math.hypot(t[0] - a[0], t[1] - a[1]);
      const o = t[0] < a[0] ? -1 : 1;
      const [nx, ny] = [(o * (t[1] - a[1])) / l, (-o * (t[0] - a[0])) / l];
      out.push(
        lw(
          `M${rd(c[0] + nx * (k * 0.4 - w * 0.06))} ${rd(c[1] + ny * (k * 0.4 - w * 0.06))}l${rd(nx * w * 0.22)} ${rd(ny * w * 0.22)}`,
          0.55,
        ),
      );
    }
  }
  return out;
};

const rays = (d: number[], inner: boolean): Prim[] => {
  const out: Prim[] = [];
  for (let i = 0; i < d.length; i += 6)
    out.push(
      ...ray([d[i], d[i + 1]] as P, [d[i + 2], d[i + 3]] as P, d[i + 4] as number, d[i + 5] as number, inner),
    );
  return out;
};

/** The spore sac: a papery puffball with a pleated collar line, a beaked pore with a fringed mouth. */
const sac = (x: number, y: number, rx: number, ry: number): Prim[] => [
  el('base', x, y, rx, ry),
  lw(
    `M${rd(x - rx * 0.55)} ${rd(y - ry * 0.6)}Q${rd(x - rx * 0.2)} ${rd(y - ry * 0.95)} ${rd(x + rx * 0.1)} ${rd(y - ry * 0.98)}`,
    0.5,
  ),
];

/** The pore: a pointed beak ringed by a darker zone, with a pale fringed mouth (it puffs spores in motion). */
const pore = (x: number, y: number, s: number): Prim[] => [
  lf('base', x, y + 10 * s, x + 2 * s, y - 24 * s, 30 * s, 2),
  sub(tuft('second', [x + 1 * s, y - 16 * s], [x + 2 * s, y - 30 * s], 4, 18 * s), 0.4),
];

const sporestar = form({
  id: 'sporestar',
  family,
  plan: 'fungus',
  cls: 'xs',
  palette,
  pieces: [
    pc('raysF', 'legBF', 1, ...rays([18, -104, 64, -1, 34, 18, -18, -104, -60, -1, 34, 18], false)),
    px('cup', 'root', 2, {}, el('base', 0, -104, 56, 16), lw('M-46 -98Q0 -88 46 -98', 0.6)),
    px(
      'sac',
      'body',
      3,
      {
        surface: 'matte',
        marking: { kind: 'dapples', fill: 'second', n: 6, size: 0.09, seed: 3, area: [0, 0, 1, 0.6] },
      },
      ...sac(0, -138, 50, 42),
    ),
    px('pore', 'crest', 4, { role: 'feature' }, ...pore(4, -176, 1)),
    px(
      'rays',
      'legFN',
      5,
      { role: 'hook' },
      ...rays([36, -100, 98, -1, 46, 34, -36, -100, -96, -1, 46, 34, 4, -96, 12, -1, 54, 4], true),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [22, -142],
      [42, -140],
    ],
    size: 22,
    iris: 'extra',
  },
  head: [24, -140],
  mouth: [36, -122],
  center: [0, -120],
  motion: motion('bob', 'slam', 0.45, 0.03),
  anatomy: ['legs'],
  hook: 'a puffball sac standing on split star rays, its beaked pore puffing spores',
  batch: 'pilot-b',
});

/** A flat-bottomed soil lump with a moss cap. */
const lump = (x: number, w: number, h: number): Prim[] => [
  pa('extra', `M${x - w} 0Q${x - w * 0.9} ${-h} ${x} ${-h}Q${x + w * 0.9} ${-h} ${x + w} 0Z`),
  sub(tuft('accent', [x - 2, -h + 4], [x + 2, -h - 12], 3, w * 1.1), 0.4),
];

const sporegrove = form({
  id: 'sporegrove',
  family,
  plan: 'fungus',
  cls: 's',
  palette,
  pieces: [
    px('lumps', 'tail1', 0, { role: 'feature' }, ...lump(-6, 40, 24)),
    pc(
      'raysF',
      'legBF',
      1,
      ...rays([24, -114, 84, -1, 34, 20, -6, -116, -22, -1, 32, 8, -30, -114, -98, -36, 34, 22], false),
    ),
    px(
      'cup',
      'root',
      2,
      {},
      el('base', 4, -112, 62, 18, -6),
      sub(tuft('accent', [-42, -118], [-58, -144], 4, 40), 0.4),
      sub(tuft('accent', [10, -128], [8, -150], 4, 36), 0.4),
      sub(tuft('accent', [54, -122], [70, -144], 4, 36), 0.4),
    ),
    px(
      'sac',
      'body',
      3,
      {
        surface: 'matte',

        marking: { kind: 'dapples', fill: 'second', n: 8, size: 0.08, seed: 5, area: [0, 0, 1, 0.6] },
      },
      ...sac(8, -150, 54, 46),
    ),
    px('pore', 'crest', 4, { role: 'feature' }, ...pore(14, -194, 1.2)),
    px(
      'rays',
      'legFN',
      5,
      { role: 'hook' },
      ...rays(
        [
          40, -108, 116, -42, 44, 30, 16, -104, 52, -1, 50, 6, -18, -106, -52, -1, 48, 8, -42, -110, -112, -1,
          46, 34,
        ],
        true,
      ),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [32, -154],
      [54, -152],
    ],
    size: 23,
    iris: 'extra',
  },
  head: [34, -152],
  mouth: [46, -134],
  center: [0, -130],
  motion: motion('bob', 'slam', 0.4, 0.03),
  anatomy: ['legs'],
  hook: 'more split rays, one lifted mid-stride; a mossy rim and soil mounds at its feet; a bigger spore puff',
  batch: 'pilot-b',
});

export default {
  provenance: provenance('content/families/sporestar/brief.ts', 'pilot-b', 1),
  arts: [sporestar, sporegrove],
} satisfies FormArtModule;
