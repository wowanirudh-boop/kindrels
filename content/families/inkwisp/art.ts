import type { FormArtModule, PaletteSlot } from '../../../src/contracts/art';
import {
  ca,
  el,
  form,
  lf,
  lw,
  motion,
  pa,
  pc,
  provenance,
  px,
  shingles,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'inkwisp';
const batch = 'p04';
/** Lavender ink-grey, pale mist belly, indigo ink strokes, spirit cyan. */
const palette = { base: '#8E86B8', second: '#E6E4F2', accent: '#2E2A4F', extra: '#6FE3D6' };
const r = Math.round;
type XY = [number, number];

/** A fin: a leaf with rays and a spirit-cyan edge. */
function fin(a: XY, b: XY, w: number, bend: number, rays = 2) {
  const out = [lf('base', a[0], a[1], b[0], b[1], w, bend)];
  const tip: XY = [a[0] + (b[0] - a[0]) * 0.72, a[1] + (b[1] - a[1]) * 0.72];
  out.push(sub(lf('extra', r(tip[0]), r(tip[1]), b[0], b[1], r(w * 0.55), bend * 0.5), 0.4));
  for (let i = 0; i < rays; i++) {
    const s = rays === 1 ? 0 : (i / (rays - 1) - 0.5) * 0.5;
    const e: XY = [
      a[0] + (b[0] - a[0]) * 0.6 - (b[1] - a[1]) * s,
      a[1] + (b[1] - a[1]) * 0.6 + (b[0] - a[0]) * s,
    ];
    out.push(
      lw(`M${r(a[0] + (b[0] - a[0]) * 0.12)} ${r(a[1] + (b[1] - a[1]) * 0.12)}L${r(e[0])} ${r(e[1])}`, 0.6),
    );
  }
  return out;
}

/** A carp head: skull, a gill cover seam, round lips and two barbels. */
function carpHead(x: number, y: number, s: number, barbel: number) {
  return [
    el('base', x, y, r(44 * s), r(38 * s), -6),
    sub(el('second', r(x + 38 * s), r(y + 14 * s), r(11 * s), r(10 * s), -10), 0.5),
    lw(`M${r(x + 48 * s)} ${r(y + 15 * s)}L${r(x + 34 * s)} ${r(y + 17 * s)}`, 0.8),
    lw(`M${r(x - 16 * s)} ${r(y - 32 * s)}Q${r(x - 34 * s)} ${r(y)} ${r(x - 14 * s)} ${r(y + 34 * s)}`, 1),
    pa(
      'base',
      tube([
        [r(x + 36 * s), r(y + 20 * s), 6],
        [r(x + 22 * s), r(y + 22 * s + barbel * 0.4), 5.5],
        [r(x + 2 * s - barbel * 0.4), r(y + 20 * s + barbel * 0.7), 5.5],
      ]),
    ),
  ];
}

const inkwisp = form({
  id: 'inkwisp',
  family,
  batch,
  plan: 'floater',
  cls: 's',
  palette,
  surface: 'glossy',
  pieces: [
    pc('finF', 'armF', 1, ...fin([40, -100], [56, -62], 24, -4, 1)),
    px(
      'mist',
      'tail1',
      2,
      { surface: 'gel', role: 'hook' },
      pa(
        'base',
        tube([
          [-20, -150, 22],
          [-50, -160, 15],
          [-80, -172, 11],
          [-98, -190, 8],
          [-90, -208, 6],
          [-74, -204, 6],
          [-76, -190, 5.5],
        ]),
      ),
      pa(
        'second',
        tube([
          [-28, -128, 16],
          [-60, -128, 11],
          [-90, -132, 8],
          [-108, -120, 6],
          [-100, -104, 5.5],
          [-88, -112, 5.5],
        ]),
      ),
      pa(
        'base',
        tube([
          [-20, -108, 20],
          [-52, -104, 14],
          [-80, -98, 10],
          [-100, -84, 7],
          [-98, -66, 6],
          [-84, -66, 5.5],
        ]),
      ),
    ),
    px(
      'dorsal',
      'crest',
      3,
      {},
      pa('accent', 'M52 -176C30 -206 -4 -210 -26 -196L-16 -190L-28 -180C-6 -180 18 -176 36 -168Z'),
      lw('M28 -184L6 -196', 0.6),
    ),
    px(
      'body',
      'body',
      4,
      { belly: { fill: 'second', depth: 0.36 } },
      pa(
        'base',
        'M100 -126C98 -162 64 -184 22 -184C-10 -184 -34 -166 -44 -140C-42 -118 -30 -100 -8 -94C26 -84 84 -90 100 -126Z',
      ),
      ...shingles('base', 26, -138, 46, 36, 4, 5, 14),
    ),
    px('head', 'head', 5, {}, ...carpHead(78, -134, 0.9, 30)),
    px('fin', 'armN', 6, {}, ...fin([28, -100], [58, -52], 30, 6, 2)),
  ],
  eyes: {
    style: 'glow',
    at: [
      [80, -146],
      [100, -148],
    ],
    size: 22,
    iris: 'extra',
  },
  head: [78, -134],
  mouth: [116, -120],
  center: [10, -130],
  motion: motion('hover', 'swoop', 0.4, 0.04),
  anatomy: ['floating', 'noLegs', 'fins'],
  hook: 'a short carp spirit whose tail dissolves into three ink-mist curls',
});

const inkwraith = form({
  id: 'inkwraith',
  family,
  batch,
  plan: 'floater',
  cls: 'm',
  palette,
  surface: 'glossy',
  pieces: [
    pc('finF', 'armF', 1, ...fin([58, -150], [78, -104], 28, -6, 1)),
    px(
      'mist',
      'tail1',
      2,
      { surface: 'gel', role: 'hook' },
      pa(
        'base',
        tube([
          [-20, -112, 24],
          [-56, -104, 18],
          [-88, -116, 13],
          [-106, -150, 10],
          [-96, -184, 8],
          [-66, -194, 7],
          [-48, -176, 6],
          [-58, -160, 5.5],
          [-72, -166, 5.5],
        ]),
      ),
      pa(
        'second',
        tube([
          [-30, -100, 14],
          [-70, -84, 10],
          [-104, -78, 7],
          [-120, -90, 6],
          [-112, -104, 5.5],
        ]),
      ),
    ),
    px(
      'dorsal',
      'crest',
      3,
      { role: 'feature' },
      pa(
        'accent',
        'M76 -206C48 -250 0 -246 -34 -216L-20 -210L-36 -198L-20 -196L-26 -184C4 -190 30 -200 56 -200Z',
      ),
      lw('M40 -214L14 -222', 0.6),
    ),
    px(
      'body',
      'body',
      4,
      { belly: { fill: 'second', depth: 0.34 } },
      pa(
        'base',
        tube([
          [100, -176, 32],
          [62, -178, 38],
          [20, -158, 36],
          [-10, -128, 28],
          [-24, -112, 22],
        ]),
      ),
      ...shingles('base', 34, -164, 52, 26, 3, 6, 14),
    ),
    px('veil', 'wingN', 5, {}, ...fin([12, -136], [-30, -52], 40, 12, 2)),
    px('head', 'head', 6, {}, ...carpHead(100, -178, 0.84, 64)),
    px('fin', 'armN', 7, {}, ...fin([60, -150], [98, -98], 32, 6, 2)),
  ],
  eyes: {
    style: 'glow',
    at: [
      [100, -190],
      [120, -192],
    ],
    size: 22,
    iris: 'extra',
  },
  head: [100, -178],
  mouth: [132, -166],
  center: [20, -150],
  motion: motion('hover', 'swoop', 0.3, 0.04),
  anatomy: ['floating', 'noLegs', 'fins'],
  hook: 'a long ghost carp whose tail winds into a big ink-mist spiral',
  k: 0.88,
  dx: 2,
});

export default {
  provenance: provenance('content/families/inkwisp/brief.ts', 'p04', 1),
  arts: [inkwisp, inkwraith],
} satisfies FormArtModule;
