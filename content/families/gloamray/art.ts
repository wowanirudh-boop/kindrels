import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  form,
  lf,
  ln,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'gloamray';
const palette = { base: '#9FD8CC', second: '#2F5A5C', accent: '#A68AF0', extra: '#EFE6D2' };
const gel = { surface: 'gel' } as const;
type P = [number, number];
const r = Math.round;

/** A fossil spine: a bone bar from `a` to `b` with vertebra seams every `step` units. */
const spine = (a: P, b: P, t: number, step: number) => {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = Math.floor(len / step);
  const out = [sub(ca('extra', a[0], a[1], b[0], b[1], t, Math.max(6.5, t * 0.8)), 0.45)];
  for (let i = 1; i < n; i++) {
    const x = r(a[0] + ((b[0] - a[0]) * i) / n);
    const y = r(a[1] + ((b[1] - a[1]) * i) / n);
    out.push(lw(`M${x} ${y - t + 1}L${x + 1} ${y + t - 1}`, 0.6));
  }
  return out;
};

/** Raised cartilage ridges: fin rays from the root to each tip, as sub-parts in the body colour. */
const ribs = (root: P, tips: P[], t: number) =>
  tips.map(([x, y]) => sub(ca('base', root[0], root[1], x, y, t, 6), 0.4));

/** A whip tail with a chain of fossil vertebrae and a violet wisp at the tip. */
const tail = (pts: [number, number, number][], beads: number, rad: number) => {
  const out = [pa('second', tube(pts))];
  const n = pts.length - 1;
  for (let i = 0; i < beads; i++) {
    const t = (i + 0.5) / beads;
    const j = Math.min(n - 1, Math.floor(t * n));
    const f = t * n - j;
    const a = pts[j] as [number, number, number];
    const b = pts[j + 1] as [number, number, number];
    out.push(sub(ci('extra', r(a[0] + (b[0] - a[0]) * f), r(a[1] + (b[1] - a[1]) * f), rad), 0.4));
  }
  const [x, y] = pts[n] as [number, number, number];
  out.push(lf('accent', x + 2, y, x - 26, y + 10, 14, -6));
  return out;
};

const gloamray = form({
  id: 'gloamray',
  family,
  plan: 'ray',
  cls: 's',
  palette,
  surface: 'gel',
  pieces: [
    pc(
      'wingF',
      'wingF',
      1,
      pa('base', 'M24 -132Q-10 -180 -70 -196Q-92 -196 -84 -176Q-66 -146 -50 -122Z'),
      lw('M10 -134Q-30 -168 -74 -186', 0.6),
    ),
    pc(
      'tail',
      'tail1',
      2,
      ...tail(
        [
          [-56, -110, 10],
          [-90, -96, 7],
          [-110, -66, 6],
        ],
        3,
        6,
      ),
    ),
    px(
      'body',
      'body',
      3,
      { ...gel, role: 'hook', belly: { fill: 'second', depth: 0.34 } },
      pa('base', 'M-68 -110Q-30 -150 40 -146Q100 -140 128 -114Q100 -92 40 -86Q-30 -82 -68 -110Z'),
      ...ribs(
        [30, -120],
        [
          [0, -142],
          [60, -140],
        ],
        7,
      ),
      ...spine([80, -120], [-52, -112], 6.5, 20),
    ),
    px(
      'wing',
      'wingN',
      4,
      { ...gel, role: 'hook' },
      pa('base', 'M44 -104Q10 -54 -76 -26Q-56 -66 -56 -104Z'),
      ...ribs(
        [20, -102],
        [
          [-60, -38],
          [-48, -74],
          [-6, -56],
        ],
        7,
      ),
    ),
    px(
      'head',
      'head',
      5,
      gel,
      sub(el('base', 104, -124, 22, 15, -8), 0.45),
      ln('M100 -100Q112 -98 122 -106'),
      lf('accent', -78, -34, -112, -22, 14, 6),
    ),
  ],
  eyes: {
    style: 'glow',
    at: [
      [96, -128],
      [112, -122],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [100, -120],
  mouth: [124, -108],
  center: [10, -110],
  k: 0.88,
  motion: motion('hover', 'swoop', 0.4, 0.04),
  anatomy: ['fins', 'tail', 'floating'],
  hook: 'a pale see-through skate showing its fossil spine, bone fin rays and a vertebrae-chain tail',
  batch: 'P05',
});

const gloamtide = form({
  id: 'gloamtide',
  family,
  plan: 'ray',
  cls: 'l',
  palette,
  surface: 'gel',
  pieces: [
    pc(
      'wingF',
      'wingF',
      1,
      pa(
        'base',
        'M40 -150Q-10 -214 -96 -236Q-86 -210 -96 -200Q-74 -192 -80 -172Q-62 -168 -60 -146Q-44 -144 -30 -136Z',
      ),
      lw('M26 -152Q-26 -196 -84 -222', 0.6),
    ),
    pc(
      'tail',
      'tail1',
      2,
      ...tail(
        [
          [-60, -128, 12],
          [-96, -124, 9],
          [-120, -104, 7],
          [-126, -76, 6],
        ],
        6,
        6,
      ),
    ),
    px(
      'body',
      'body',
      3,
      { ...gel, belly: { fill: 'second', depth: 0.34 } },
      pa('base', 'M-76 -128Q-30 -172 50 -168Q112 -160 132 -134Q108 -110 50 -104Q-30 -100 -76 -128Z'),
      mk(pa('accent', 'M-64 -138Q20 -154 100 -146Q20 -122 -64 -124Z')),
      ...ribs(
        [36, -140],
        [
          [4, -164],
          [68, -162],
        ],
        7.5,
      ),
    ),
    px('spine', 'crest', 4, { ...gel, role: 'hook' }, ...spine([86, -140], [-60, -130], 8, 20)),
    px(
      'wing',
      'wingN',
      5,
      { ...gel, role: 'hook' },
      pa(
        'base',
        'M54 -120Q14 -56 -60 -18Q-58 -34 -74 -30Q-66 -50 -84 -52Q-70 -76 -80 -86Q-62 -100 -66 -122Z',
      ),
      ...ribs(
        [30, -120],
        [
          [-52, -30],
          [-66, -62],
          [-62, -100],
          [6, -62],
        ],
        7.5,
      ),
    ),
    px(
      'head',
      'head',
      6,
      gel,
      sub(el('base', 106, -144, 24, 16, -8), 0.45),
      ln('M104 -116Q118 -114 128 -122'),
      lf('accent', -60, -18, -100, -4, 14, 6),
      lf('accent', -96, -236, -122, -226, 14, -6),
    ),
  ],
  eyes: {
    style: 'glow',
    at: [
      [98, -148],
      [114, -142],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [104, -140],
  mouth: [128, -128],
  center: [10, -130],
  k: 0.84,
  motion: motion('hover', 'swoop', 0.3, 0.035),
  anatomy: ['fins', 'tail', 'floating'],
  hook: 'a vast ghost skate with a glowing fossil spine, bone fin rays and drifting, tattered fin edges',
  batch: 'P05',
});

export default {
  provenance: provenance('content/families/gloamray/brief.ts', 'P05', 1),
  arts: [gloamray, gloamtide],
} satisfies FormArtModule;
