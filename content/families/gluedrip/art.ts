import type { FormArtModule } from '../../../src/contracts/art';
import { ca, ci, el, form, lf, ln, lw, motion, pa, pc, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'gluedrip';
const palette = { base: '#A3243F', second: '#5E9A3C', accent: '#8E3FC4', extra: '#EEF6F4' };
type S = 'base' | 'second' | 'accent' | 'extra';
const r = Math.round;

/** A stalked tentacle-hair from (x, y) at `deg` (0 = right, 90 = up), `len` long, with a dew drop. */
const hair = (x: number, y: number, deg: number, len: number, drop: number, dew: S) => {
  const a = (deg * Math.PI) / 180;
  const tx = r(x + Math.cos(a) * len);
  const ty = r(y - Math.sin(a) * len);
  const out = [ca('base', x, y, tx, ty, 7, 6), ci(dew, tx, ty, drop)];
  if (dew === 'accent') out.push(sub(ci('extra', tx - drop * 0.3, ty - drop * 0.3, 6), 0.4));
  return out;
};

/** A leaf with its midrib (`inner` makes it a sub-part). */
const leaf = (f: S, x1: number, y1: number, x2: number, y2: number, w: number, bend = 0, inner = 0) => {
  const p = lf(f, x1, y1, x2, y2, w, bend);
  const mid = `M${x1} ${y1}Q${r((x1 + x2) / 2 + bend)} ${r((y1 + y2) / 2)} ${r(x1 + (x2 - x1) * 0.8)} ${r(y1 + (y2 - y1) * 0.8)}`;
  return [inner ? sub(p, inner) : p, lw(mid, 0.6)];
};

/** The rosette heart: a crimson bud with a leaf-lip mouth fold under the eyes. */
const heart = (x: number, y: number, rx: number, ry: number) => [
  el('base', x, y, rx, ry),
  ...leaf('base', x - rx * 0.9, y + ry * 0.2, x - rx * 0.1, y - ry * 0.95, rx * 0.55, -6, 0.45),
  sub(lf('base', x - rx * 0.1, y + ry * 0.5, x + rx * 1.05, y + ry * 0.42, ry * 0.5, 6), 0.45),
  ln(
    `M${r(x - rx * 0.02)} ${r(y + ry * 0.5)}Q${r(x + rx * 0.45)} ${r(y + ry * 0.72)} ${r(x + rx * 1.0)} ${r(y + ry * 0.4)}`,
  ),
];

const gluedrip = form({
  id: 'gluedrip',
  family,
  plan: 'blob',
  cls: 'xs',
  palette,
  surface: 'glossy',
  pieces: [
    pc(
      'under',
      'tail1',
      1,
      ...leaf('second', -20, -8, -114, -30, 44, 8),
      ...leaf('second', 20, -8, 110, -26, 40, -8),
      ...leaf('second', -6, -40, -14, -136, 40, -6),
    ),
    px(
      'hairsB',
      'crest',
      2,
      { role: 'hook' },
      ...hair(-80, -94, 140, 34, 11, 'extra'),
      ...hair(-48, -118, 110, 38, 11, 'extra'),
      ...hair(-12, -128, 88, 34, 11, 'extra'),
      ...hair(40, -120, 70, 36, 11, 'extra'),
      ...hair(70, -100, 40, 34, 11, 'extra'),
      ...hair(-104, -42, 160, 22, 10, 'extra'),
    ),
    px(
      'leaves',
      'body',
      3,
      {},
      ...leaf('base', -10, -30, -86, -110, 54, 10),
      ...leaf('base', 12, -30, 64, -116, 52, -10),
      ...leaf('base', -14, -12, -104, -40, 46, 6),
      ...leaf('base', 14, -12, 100, -36, 40, -6),
    ),
    px('heart', 'head', 4, {}, ...heart(14, -58, 56, 50)),
    px('hairsF', 'crest', 5, { role: 'hook' }, ...hair(94, -50, 20, 26, 10, 'extra')),
    pc(
      'hands',
      'armN',
      6,
      ...leaf('second', 44, -16, 98, -8, 24, -6),
      ...leaf('second', -26, -14, -74, -4, 22, 6),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [14, -70],
      [48, -70],
    ],
    size: 30,
    iris: 'accent',
  },
  head: [14, -58],
  mouth: [50, -36],
  center: [0, -50],
  k: 0.88,
  motion: motion('pulse', 'slam', 0.5, 0.04),
  anatomy: ['noLegs', 'hands', 'tentacles'],
  hook: 'a crimson leaf rosette bristling with stalked tentacle-hairs, each tipped with a sticky dew drop',
  batch: 'P05',
});

/** A sundew tentacle-leaf: a blade curling inward at the tip, through [x, y, half-width] points. */
const curl = (pts: [number, number, number][]) => {
  const m = pts.map(([x, y]) => `${x} ${y}`);
  return [pa('base', tube(pts)), lw(`M${m[0]}Q${m[1]} ${m[2]}`, 0.6)];
};

const gluemire = form({
  id: 'gluemire',
  family,
  plan: 'blob',
  cls: 'm',
  palette,
  surface: 'glossy',
  pieces: [
    pc(
      'under',
      'tail1',
      1,
      ...leaf('second', -30, -8, -122, -22, 46, 8),
      ...leaf('second', 30, -8, 118, -18, 42, -8),
    ),
    px(
      'curlB',
      'tail2',
      2,
      { role: 'hook' },
      ...hair(-104, -100, 170, 22, 11, 'accent'),
      ...hair(-98, -150, 150, 24, 11, 'accent'),
      ...hair(-66, -188, 110, 22, 11, 'accent'),
      ...hair(-24, -194, 60, 22, 11, 'accent'),
      ...curl([
        [-40, -50, 24],
        [-84, -108, 20],
        [-74, -162, 15],
        [-44, -182, 11],
        [-18, -172, 7],
        [-16, -150, 5],
      ]),
    ),
    px(
      'hairsB',
      'crest',
      3,
      { role: 'hook' },
      ...hair(8, -104, 96, 30, 11, 'accent'),
      ...hair(46, -100, 66, 30, 11, 'accent'),
      ...hair(78, -80, 40, 28, 11, 'accent'),
    ),
    px(
      'leaves',
      'body',
      4,
      {},
      ...leaf('base', 0, -30, -60, -96, 56, 8),
      ...leaf('base', 16, -30, 70, -98, 52, -10),
      ...leaf('base', -14, -12, -116, -36, 48, 6),
      ...leaf('base', 14, -12, 112, -32, 44, -6),
    ),
    px('heart', 'head', 5, {}, ...heart(18, -54, 58, 46)),
    px(
      'curlF',
      'armN',
      6,
      { role: 'feature' },
      ...hair(122, -62, 20, 14, 10, 'accent'),
      ...hair(126, -100, 50, 14, 10, 'accent'),
      ...hair(98, -122, 110, 18, 10, 'accent'),
      ...curl([
        [76, -30, 15],
        [114, -54, 12],
        [120, -96, 9],
        [100, -112, 6],
        [90, -96, 5],
      ]),
    ),
    pc('hands', 'armF', 7, ...leaf('second', -30, -12, -84, -2, 24, 6)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [18, -66],
      [54, -66],
    ],
    size: 28,
    iris: 'accent',
  },
  head: [18, -54],
  mouth: [54, -34],
  center: [0, -50],
  k: 0.84,
  dy: -4,
  motion: motion('pulse', 'slam', 0.4, 0.04),
  anatomy: ['noLegs', 'hands', 'tentacles'],
  hook: 'a crimson carnivorous mat with curling tentacle-leaves and stalked hairs beaded with toxic violet dew',
  batch: 'P05',
});

export default {
  provenance: provenance('content/families/gluedrip/brief.ts', 'P05', 1),
  arts: [gluedrip, gluemire],
} satisfies FormArtModule;
