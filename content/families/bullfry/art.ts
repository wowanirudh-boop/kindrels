import type { ArtPiece, FormArtModule, Prim } from '../../../src/contracts/art';
import { el, feathers, form, lf, lw, motion, pa, pc, provenance, px, sub } from '../../art/plans/kit';

const family = 'bullfry';
/** Silver-blue body, a pale belly, gold fins and irises, navy back bars. */
const palette = { base: '#5BA6C9', second: '#EEF4F2', accent: '#FFC857', extra: '#23324D' };
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/**
 * Scale rows: staggered rows of separate scale edges, each a small arc bulging towards the tail,
 * one interior line per row (each scale is its own subpath).
 */
const scales = (rows: [number, number, number][], n: number, r: number) =>
  rows.map(([x0, x1, y], j) => {
    const step = (x1 - x0) / (n - 1);
    let d = '';
    for (let i = 0; i < n; i++) {
      const x = x0 + i * step + (j % 2 ? step / 2 : 0);
      if (x > x1) continue;
      d += `M${r1(x)} ${r1(y - r)}Q${r1(x - r * 0.9)} ${y} ${r1(x)} ${r1(y + r)}`;
    }
    return lw(d, 0.55);
  });

/** Fin rays: straight lines from a root towards each tip. */
const rays = (root: XY, tips: XY[], w = 0.55) =>
  tips.map(([x, y]) => lw(`M${root[0]} ${root[1]}L${x} ${y}`, w));

/** Bars: navy stripes tapering down from the back. */
const bars = (n: number, area: [number, number, number, number]) =>
  ({ kind: 'stripes', fill: 'extra', n, size: 0.13, angle: -8, area }) as const;

/** A forked, rayed tail fan from the peduncle (x, y) back to x - len. */
function tailFan(x: number, y: number, len: number, h: number): Prim[] {
  const t = x - len;
  return [
    pa('base', `M${x} ${y - 8}L${t} ${y - h}Q${t + len * 0.3} ${y} ${t} ${y + h}L${x} ${y + 8}Z`),
    sub(
      pa(
        'accent',
        `M${t + 2} ${y - h + 4}Q${t + len * 0.22} ${y - h * 0.5} ${t + len * 0.26} ${y - 4}L${t + len * 0.12} ${y - 4}Q${t + 6} ${y - h * 0.5} ${t + 2} ${y - h + 4}Z`,
      ),
      0.4,
    ),
    ...rays(
      [x, y],
      [
        [t + 8, y - h + 8],
        [t + len * 0.3, y],
        [t + 8, y + h - 8],
      ],
    ),
  ];
}

/**
 * A pectoral fin rooted under the gill cover: a narrow fleshy base and a fan of overlapping rayed
 * lobes sweeping back past the gill seam, each lobe with a seam where it overlaps the next.
 */
function pectoral(x: number, y: number, len: number, w: number): Prim[] {
  return [
    lf('accent', x, y, x - len * 0.9, y + 6, w * 0.9, 2),
    ...feathers('accent', [x, y], 196, 160, 4, len, w * 0.7, { shrink: 0.18, line: 0.4 }),
  ];
}

/** A small pelvic fin under the belly. */
const pelvic = (x: number, y: number, s: number) =>
  pc(
    'pelvic',
    'wingN',
    2.5,
    pa('accent', `M${x} ${y}L${x - s * 1.6} ${y + s * 1.1}L${x - s * 0.5} ${y + s * 0.4}Z`),
    lw(`M${x - 2} ${y + 2}L${x - s * 1.3} ${y + s * 0.9}`, 0.5),
  );

const bullfry = form({
  id: 'bullfry',
  family,
  plan: 'swimmer',
  batch: 'P01',
  cls: 'xs',
  palette,
  surface: 'glossy',
  pieces: [
    pc('tail', 'tail2', 1, ...tailFan(-52, -76, 50, 44)),
    pc(
      'dorsal',
      'crest',
      2,
      pa('base', 'M8 -126Q-22 -164 -50 -120Z'),
      ...rays(
        [-18, -120],
        [
          [-16, -136],
          [-32, -128],
        ],
      ),
    ),
    pelvic(4, -26, 14),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.36 }, marking: bars(3, [0.12, 0, 0.78, 0.72]) },
      el('base', -6, -76, 58, 60),
      ...scales(
        [
          [-44, 8, -102],
          [-52, 8, -80],
        ],
        4,
        8,
      ),
      lw('M-58 -78Q-20 -66 14 -68', 0.6),
    ),
    px(
      'head',
      'head',
      4,
      { role: 'hook', belly: { fill: 'second', depth: 0.3 } },
      pa('base', 'M10 -118C50 -128 92 -116 106 -94L90 -84C74 -66 48 -50 20 -42C4 -66 2 -98 10 -118Z'),
      sub(pa('second', 'M26 -46C58 -50 94 -68 114 -102L106 -104L90 -86C74 -70 50 -60 28 -58Z'), 0.5),
      lw('M18 -114Q2 -80 20 -44', 0.9),
      lw('M30 -108Q20 -88 28 -64', 0.6),
    ),
    px('fin', 'wingN', 3.6, { role: 'feature' }, ...pectoral(24, -66, 58, 26)),
  ],
  eyes: {
    style: 'wide',
    at: [
      [56, -98],
      [76, -100],
    ],
    size: 30,
    iris: 'accent',
  },
  head: [44, -84],
  mouth: [104, -92],
  center: [-10, -72],
  dy: 8,
  motion: motion('swim', 'lunge', 0.5, 0.03),
  anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
  hook: 'a jutting upturned spout jaw under a huge eye',
});

/**
 * Tilts a stage drawn level: every prim, piece marking and socket turns by `deg` degrees about
 * `pivot` (negative lifts the snout). Paths here use only absolute M, L, Q, C and Z commands.
 */
function tilt(deg: number, pivot: XY) {
  const a = (deg * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  const P = ([x, y]: XY): XY => {
    const dx = x - pivot[0];
    const dy = y - pivot[1];
    return [r1(pivot[0] + dx * c - dy * s), r1(pivot[1] + dx * s + dy * c)];
  };
  const prim = (p: Prim): Prim => {
    if (typeof p.d === 'string') {
      const nums = p.d.match(/-?(?:\d+\.?\d*|\.\d+)/g) ?? [];
      let i = 0;
      let x = 0;
      const d = p.d.replace(/-?(?:\d+\.?\d*|\.\d+)/g, () => {
        const k = i++;
        if (k % 2 === 0) {
          x = Number(nums[k]);
          const [nx] = P([x, Number(nums[k + 1])]);
          return String(nx);
        }
        return String(P([x, Number(nums[k])])[1]);
      });
      return { ...p, d };
    }
    const d = [...p.d];
    const pts = p.k === 'poly' ? d.length / 2 : p.k === 'capsule' || p.k === 'leaf' ? 2 : 1;
    for (let i = 0; i < pts; i++) {
      const [nx, ny] = P([d[2 * i] as number, d[2 * i + 1] as number]);
      d[2 * i] = nx;
      d[2 * i + 1] = ny;
    }
    if (p.k === 'ellipse') d[4] = ((d[4] as number | undefined) ?? 0) + deg;
    return { ...p, d };
  };
  return {
    P,
    piece: (pc0: ArtPiece): ArtPiece => ({
      ...pc0,
      prims: pc0.prims.map(prim),
      ...(pc0.marking ? { marking: { ...pc0.marking, angle: (pc0.marking.angle ?? 0) + deg } } : {}),
    }),
  };
}

/** Bullspout is drawn level, then tilted snout-up into its aiming pose. */
const aim = tilt(-24, [0, -74]);

const bullspout = form({
  id: 'bullspout',
  family,
  plan: 'swimmer',
  batch: 'P01',
  cls: 's',
  palette,
  surface: 'glossy',
  pieces: [
    pc('tail', 'tail2', 1, ...tailFan(-86, -74, 40, 40)),
    px(
      'dorsal',
      'crest',
      2,
      { role: 'feature' },
      pa('base', 'M-18 -104L-44 -140L-70 -134L-92 -84L-56 -94Z'),
      sub(lf('extra', -44, -134, -66, -128, 12, 0), 0.4),
      ...rays(
        [-38, -100],
        [
          [-44, -132],
          [-64, -126],
          [-82, -92],
        ],
      ),
    ),
    pc(
      'anal',
      'tail1',
      2,
      pa('base', 'M-18 -44L-44 -10L-70 -16L-92 -64L-56 -54Z'),
      sub(lf('extra', -46, -16, -66, -22, 12, 0), 0.4),
      ...rays(
        [-38, -48],
        [
          [-44, -16],
          [-64, -22],
        ],
      ),
    ),
    pelvic(8, -42, 14),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.42 }, marking: bars(4, [0.08, 0, 0.72, 0.62]) },
      pa(
        'base',
        'M84 -94C64 -108 30 -112 -20 -106C-60 -102 -84 -90 -96 -74C-84 -60 -60 -46 -20 -42C30 -38 64 -50 84 -64Z',
      ),
      ...scales(
        [
          [-62, 20, -94],
          [-68, 20, -78],
          [-58, 14, -62],
        ],
        6,
        7,
      ),
      lw('M-80 -74Q-30 -70 24 -76', 0.6),
    ),
    pc('mouth', 'head', 3.4, pa('extra', 'M44 -72L126 -104L144 -84L126 -70Z')),
    px(
      'jaw',
      'head',
      3.6,
      { surface: 'glossy' },
      pa('second', 'M30 -44C62 -42 106 -50 134 -66L146 -86L128 -74C102 -72 74 -72 46 -72Z'),
      lw('M48 -54Q90 -56 126 -70', 0.55),
    ),
    px(
      'head',
      'head',
      4,
      { role: 'hook', belly: { fill: 'second', depth: 0.3 } },
      pa('base', 'M18 -108C56 -120 100 -116 128 -106L122 -98C100 -92 72 -82 46 -72L36 -44C16 -62 10 -90 18 -108Z'),
      lw('M26 -104Q12 -76 34 -46', 0.9),
      lw('M38 -98Q28 -80 38 -62', 0.6),
    ),
    px('fin', 'wingN', 3.7, {}, ...pectoral(34, -70, 56, 24)),
  ].map(aim.piece),
  eyes: {
    style: 'keen',
    at: [aim.P([66, -94]), aim.P([84, -96])],
    size: 22,
    iris: 'accent',
  },
  head: aim.P([62, -84]),
  mouth: aim.P([128, -84]),
  center: aim.P([-6, -74]),
  k: 0.9,
  dx: 4,
  dy: -12,
  motion: motion('swim', 'lunge', 0.45, 0.03),
  anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
  hook: 'a gaping upturned spout jaw on a sleek archer body tilted up to aim',
});

const bullarcher = form({
  id: 'bullarcher',
  family,
  plan: 'swimmer',
  batch: 'P01',
  cls: 'm',
  palette,
  surface: 'glossy',
  pieces: [
    pc('tail', 'tail2', 1, ...tailFan(-90, -86, 40, 46)),
    px(
      'dorsal',
      'crest',
      2,
      { role: 'feature' },
      pa(
        'base',
        'M2 -150L-6 -196L-20 -152L-30 -194L-40 -148L-56 -184L-62 -142L-76 -170L-80 -134C-110 -150 -140 -140 -172 -168C-166 -140 -136 -120 -100 -112L-60 -120Z',
      ),
      sub(lf2(-6, -192), 0.4),
      sub(lf2(-30, -190), 0.4),
      sub(lf2(-56, -180), 0.4),
      ...rays(
        [-80, -128],
        [
          [-120, -146],
          [-150, -160],
        ],
        0.5,
      ),
      ...rays(
        [-30, -140],
        [
          [-8, -186],
          [-30, -184],
          [-54, -174],
          [-74, -162],
        ],
        0.5,
      ),
    ),
    px(
      'anal',
      'tail1',
      2,
      { role: 'feature' },
      pa('base', 'M-20 -30C-60 -26 -120 -34 -166 -2C-148 -32 -122 -44 -98 -62L-60 -54Z'),
      ...rays(
        [-50, -40],
        [
          [-110, -16],
          [-148, -8],
        ],
        0.5,
      ),
    ),
    pc(
      'pelvic',
      'wingN',
      2.5,
      lf('accent', 14, -30, -12, 22, 13, 4),
      lw('M10 -24Q2 -2 -8 14', 0.5),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.34 }, marking: bars(5, [0.08, 0, 0.74, 0.62]) },
      pa(
        'base',
        'M64 -126C36 -158 -14 -162 -48 -142C-80 -124 -94 -104 -98 -86C-90 -60 -62 -28 -20 -24C24 -20 56 -40 70 -72Z',
      ),
      ...scales(
        [
          [-62, 14, -128],
          [-74, 14, -108],
          [-76, 14, -88],
          [-64, 6, -68],
          [-48, 0, -48],
        ],
        6,
        8,
      ),
      lw('M-84 -88Q-34 -82 20 -94', 0.6),
    ),
    px(
      'head',
      'head',
      4,
      { role: 'hook', belly: { fill: 'second', depth: 0.25 } },
      pa('base', 'M-4 -156C34 -168 80 -140 104 -110L92 -100C78 -84 52 -68 24 -58C2 -84 -10 -122 -4 -156Z'),
      sub(
        pa(
          'second',
          'M12 -70C10 -40 30 -20 62 -26C92 -34 112 -70 122 -120L112 -122L92 -102C76 -86 46 -76 12 -70Z',
        ),
        0.5,
      ),
      lw('M22 -58Q60 -56 98 -90', 0.7),
      lw('M26 -46Q66 -44 106 -82', 0.7),
      lw('M38 -34Q74 -36 110 -68', 0.7),
      lw('M4 -150Q-10 -106 14 -64', 0.9),
      lw('M18 -138Q6 -110 18 -84', 0.6),
    ),
    px('fin', 'wingN', 3.6, {}, ...pectoral(26, -84, 70, 30)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [58, -120],
      [76, -122],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [54, -104],
  mouth: [118, -118],
  center: [-10, -86],
  k: 0.78,
  dx: 12,
  dy: -18,
  motion: motion('swim', 'lunge', 0.4, 0.03),
  anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
  hook: 'a long jutting spout jaw over a ribbed throat pouch, behind a humped, spined nape',
});

/** A gold spine tip. */
function lf2(x: number, y: number): Prim {
  return pa('accent', `M${x - 5} ${y + 14}L${x} ${y - 2}L${x + 5} ${y + 14}Z`);
}

export default {
  provenance: provenance('content/families/bullfry/brief.ts', 'P01', 2),
  arts: [bullfry, bullspout, bullarcher],
} satisfies FormArtModule;
