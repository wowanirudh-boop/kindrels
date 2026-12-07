import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ci, el, form, lf, lw, motion, pa, pc, po, provenance, px, sub, tuft } from '../../art/plans/kit';

type P = [number, number];
const family = 'sporestar';
const palette = { base: '#B98A4E', second: '#EFDDBC', accent: '#6E9B3A', extra: '#5E3D26' };
const rd = (v: number) => Math.round(v);

/**
 * One split ray (a leg): an ochre outer layer with the pale inner layer showing along its top,
 * and a crack seam. Rays bend down from the collar and stand on their tips.
 */
const ray = (a: P, t: P, w: number, bend: number, inner = true): Prim[] => {
  const out: Prim[] = [lf('base', a[0], a[1], t[0], t[1], w, bend)];
  if (inner) {
    const m: P = [a[0] + (t[0] - a[0]) * 0.1, a[1] + (t[1] - a[1]) * 0.1 - w * 0.18];
    out.push(sub(lf('second', m[0], m[1], t[0], t[1] - 2, w * 0.58, bend * 0.9), 0.4));
    const c: P = [a[0] + (t[0] - a[0]) * 0.55, a[1] + (t[1] - a[1]) * 0.55];
    out.push(lw(`M${rd(c[0] - bend * 0.3)} ${rd(c[1] - w * 0.1)}L${rd(c[0] + (t[0] - a[0]) * 0.14)} ${rd(c[1] + (t[1] - a[1]) * 0.14)}`, 0.6));
  }
  return out;
};

const rays = (d: number[], inner: boolean): Prim[] => {
  const out: Prim[] = [];
  for (let i = 0; i < d.length; i += 6)
    out.push(...ray([d[i], d[i + 1]] as P, [d[i + 2], d[i + 3]] as P, d[i + 4] as number, d[i + 5] as number, inner));
  return out;
};

/** The spore sac: a papery puffball with a pleated collar line, a beaked pore with a fringed mouth. */
const sac = (x: number, y: number, rx: number, ry: number): Prim[] => [
  el('base', x, y, rx, ry),
  sub(el('second', x + rx * 0.3, y + ry * 0.42, rx * 0.5, ry * 0.36, -10), 0.4),
  lw(`M${rd(x - rx * 0.92)} ${rd(y + ry * 0.3)}Q${rd(x)} ${rd(y + ry * 0.7)} ${rd(x + rx * 0.9)} ${rd(y + ry * 0.36)}`, 0.6),
  lw(`M${rd(x - rx * 0.55)} ${rd(y - ry * 0.6)}Q${rd(x - rx * 0.2)} ${rd(y - ry * 0.95)} ${rd(x + rx * 0.1)} ${rd(y - ry * 0.98)}`, 0.5),
];

/** The pore: a beaked cone with a fringed mouth puffing a cloud of spores. */
const pore = (x: number, y: number, s: number, puff: number[]): Prim[] => [
  po('base', x - 16 * s, y + 6 * s, x - 2 * s, y - 26 * s, x + 4 * s, y - 26 * s, x + 18 * s, y + 6 * s),
  sub(tuft('extra', [x + 1 * s, y - 20 * s], [x + 1 * s, y - 34 * s], 3, 16 * s), 0.4),
  ...puff.flatMap((_, i) => (i % 3 ? [] : [sub(ci('second', puff[i] as number, puff[i + 1] as number, puff[i + 2] as number), 0.45)])),
];

const sporestar = form({
  id: 'sporestar',
  family,
  plan: 'fungus',
  cls: 'xs',
  palette,
  pieces: [
    pc('raysF', 'legBF', 1, ...rays([16, -88, 58, -6, 26, -12, -16, -88, -56, -6, 26, 12, 0, -90, -12, -6, 24, 6], false)),
    px('collar', 'root', 2, {}, el('base', 0, -86, 62, 18), lw('M-50 -80Q0 -70 52 -80', 0.6)),
    px(
      'sac',
      'body',
      3,
      { surface: 'matte', marking: { kind: 'dapples', fill: 'second', n: 5, size: 0.1, seed: 3, area: [0, 0, 1, 0.6] } },
      ...sac(0, -124, 52, 44),
    ),
    px('pore', 'crest', 4, { role: 'feature' }, ...pore(4, -164, 1, [10, -204, 11, 26, -212, 9, -2, -216, 8])),
    px('rays', 'legFN', 5, { role: 'hook' }, ...rays([34, -84, 98, -4, 32, -16, -34, -84, -96, -4, 32, 16, 8, -78, 30, -4, 30, -6], true)),
  ],
  eyes: { style: 'round', at: [[20, -126], [40, -124]], size: 22, iris: 'extra' },
  head: [24, -122],
  mouth: [36, -106],
  center: [0, -110],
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

const loamstar = form({
  id: 'loamstar',
  family,
  plan: 'fungus',
  cls: 's',
  palette,
  pieces: [
    pc(
      'raysF',
      'legBF',
      1,
      ...rays([22, -104, 74, -8, 26, -12, -22, -104, -72, -8, 26, 12, -4, -106, -26, -8, 24, 6, 44, -102, 118, -36, 24, -14], false),
    ),
    px(
      'collar',
      'root',
      2,
      {},
      el('base', 0, -102, 70, 20),
      sub(tuft('accent', [-46, -112], [-56, -132], 4, 34), 0.4),
      sub(tuft('accent', [8, -118], [6, -140], 4, 36), 0.4),
      sub(tuft('accent', [54, -112], [64, -130], 3, 28), 0.4),
    ),
    px(
      'sac',
      'body',
      3,
      { surface: 'matte', marking: { kind: 'dapples', fill: 'second', n: 7, size: 0.09, seed: 5, area: [0, 0, 1, 0.6] } },
      ...sac(0, -144, 56, 48),
    ),
    px('pore', 'crest', 4, { role: 'feature' }, ...pore(4, -188, 1.2, [12, -236, 12, 30, -246, 10, -6, -246, 9])),
    px(
      'rays',
      'legFN',
      5,
      { role: 'hook' },
      ...rays([36, -100, 104, -10, 32, -16, -36, -100, -104, -10, 32, 16, 10, -94, 58, -40, 30, -10, -12, -94, -26, -10, 28, 4], true),
    ),
    px('lumps', 'tail1', 6, { role: 'feature' }, ...lump(104, 22, 18), ...lump(-104, 22, 18), ...lump(-26, 18, 14)),
  ],
  eyes: { style: 'round', at: [[22, -146], [44, -144]], size: 23, iris: 'extra' },
  head: [26, -142],
  mouth: [40, -124],
  center: [0, -130],
  motion: motion('bob', 'slam', 0.4, 0.03),
  anatomy: ['legs'],
  hook: 'more split rays, one lifted mid-stride; a mossy rim and soil mounds at its feet; a bigger spore puff',
  batch: 'pilot-b',
});

export default {
  provenance: provenance('content/families/sporestar/brief.ts', 'pilot-b', 1),
  arts: [sporestar, loamstar],
} satisfies FormArtModule;
