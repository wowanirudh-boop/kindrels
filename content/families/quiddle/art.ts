import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  feathers,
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
  tuft,
} from '../../art/plans/kit';

const family = 'quiddle';
/** Cream-white down, eider-black flank and cap, a pale sea-green nape, an olive bill and feet. */
const palette = { base: '#EDE6D6', second: '#33313A', accent: '#A8D8A4', extra: '#B8A766' };
const down = { surface: 'fur' } as const;
type XY = [number, number];

/** A webbed foot on the ground: two toe tips joined by a scalloped web, with toe seams. */
const foot = (x: number, w: number): Prim[] => [
  sub(pa('extra', `M${x - 6} 0Q${x - 4} -11 ${x + 6} -12L${x + w} -10Q${x + w - 6} -5 ${x + w + 3} 0Z`), 0.5),
  lw(`M${x + 4} -9L${x + w - 2} -8`, 0.6),
  lw(`M${x + 4} -6L${x + w * 0.7} -2`, 0.6),
];

/** A short shank and a webbed foot. */
const leg = (x: number, top: number, w: number, r = 7): Prim[] => [
  ca('extra', x, top, x + 2, -8, r, r * 0.8),
  ...foot(x, w),
];

/**
 * The eider head: a round crown whose forehead slopes straight down the bill (no stop), the bill a
 * long flat wedge in the extra slot with feathered lobes running onto it and a nail at the tip.
 */
const bill = (x: number, y: number, s: number): Prim[] => {
  const P = (dx: number, dy: number) => `${Math.round(x + dx * s)} ${Math.round(y + dy * s)}`;
  return [
    pa(
      'extra',
      `M${P(0, -14)}C${P(20, -8)} ${P(40, 0)} ${P(50, 6)}C${P(54, 10)} ${P(50, 15)} ${P(42, 14)}L${P(0, 12)}Z`,
    ),
    sub(el('extra', x + 46 * s, y + 9 * s, 7.5 * s, 7 * s), 0.4),
    ln(`M${P(48, 12)}Q${P(24, 9)} ${P(2, 6)}`),
  ];
};

const quiddle = form({
  id: 'quiddle',
  family,
  plan: 'avian',
  cls: 'xs',
  palette,
  pieces: [
    pc('feet', 'legFN', 1, ...leg(-40, -40, 34), ...leg(4, -40, 34)),
    px('tail', 'tail1', 2, down, tuft('base', [-78, -86], [-108, -104], 3, 26)),
    px(
      'body',
      'body',
      3,
      down,
      el('base', -16, -74, 72, 60),
      sub(tuft('base', [42, -66], [58, -44], 3, 26), 0.45),
    ),
    px(
      'wing',
      'wingN',
      4,
      down,
      lf('base', -4, -98, -56, -60, 36, -6),
      sub(tuft('base', [-44, -70], [-64, -56], 3, 20), 0.45),
    ),
    px(
      'head',
      'head',
      5,
      down,
      ci('base', 30, -148, 54),
      sub(tuft('base', [10, -196], [-4, -214], 2, 18), 0.45),
      sub(tuft('base', [-14, -128], [-30, -112], 3, 24), 0.45),
      mk(el('second', 22, -188, 42, 22, -10)),
    ),
    px('bill', 'jaw', 6, { surface: 'glossy', role: 'hook' }, ...bill(74, -138, 0.96)),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [42, -152],
      [64, -154],
    ],
    size: 30,
    iris: 'second',
  },
  head: [30, -148],
  mouth: [120, -130],
  center: [-16, -74],
  motion: motion('bob', 'swoop', 0.6, 0.04),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a long flat wedge bill sloping straight off the forehead, on a fluffy down duckling',
});

/** The adult eider head: a sloping profile, a black cap above the eye and a sea-green nape. */
const eiderHead = (dx: number, dy: number): Prim[] => {
  const T = (d: string) => {
    let i = 0;
    return d.replace(/-?\d+/g, (m) => String(Number(m) + (i++ % 2 === 0 ? dx : dy)));
  };
  return [
    pa(
      'base',
      T(
        'M44 -100C28 -128 34 -176 68 -184C92 -190 108 -176 114 -162L120 -148L80 -122C72 -108 60 -98 44 -100Z',
      ),
    ),
    mk(pa('second', T('M40 -150C40 -180 70 -196 96 -186L118 -152C98 -164 68 -166 40 -150Z'))),
    mk(pa('accent', T('M36 -148C46 -156 58 -154 64 -144C66 -130 58 -116 46 -108C36 -120 32 -134 36 -148Z'))),
  ];
};

const quidwaddle = form({
  id: 'quidwaddle',
  family,
  plan: 'avian',
  cls: 's',
  palette,
  pieces: [
    pc('feet', 'legFN', 1, ...leg(-38, -40, 38, 9), ...leg(14, -40, 38, 9)),
    pc('tail', 'tail1', 2, ...feathers('second', [-96, -96], 196, 222, 3, 32, 18)),
    px(
      'body',
      'body',
      3,
      { ...down, belly: { fill: 'second', depth: 0.46 } },
      pa(
        'base',
        'M-112 -84C-106 -122 -50 -132 10 -128C62 -124 92 -104 94 -76C96 -44 60 -28 0 -28C-62 -28 -112 -48 -112 -84Z',
      ),
    ),
    px(
      'wing',
      'wingN',
      4,
      down,
      lf('base', 18, -112, -88, -90, 34, -8),
      ...feathers('base', [-36, -100], 162, 180, 3, 64, 20),
    ),
    px('head', 'head', 5, down, ...eiderHead(0, 0)),
    px('bill', 'jaw', 6, { surface: 'glossy', role: 'hook' }, ...bill(116, -156, 1)),
  ],
  eyes: {
    style: 'oval',
    at: [
      [84, -156],
      [100, -158],
    ],
    size: 25,
    iris: 'second',
  },
  head: [76, -156],
  mouth: [160, -142],
  center: [-8, -80],
  motion: motion('bob', 'swoop', 0.45, 0.03),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'the eider wedge: a long flat bill running straight down a sloping forehead',
  k: 0.76,
  dx: -16,
});

/**
 * A raised, spread wing: long black flight feathers (primaries fanning past the tip, secondaries
 * trailing from the back edge) under a broad cream blade of coverts with one covert seam.
 */
const spread = (sh: XY, tip: XY, w: number, len: number): Prim[] => {
  const at = (t: number): XY => [sh[0] + (tip[0] - sh[0]) * t, sh[1] + (tip[1] - sh[1]) * t];
  const a = (Math.atan2(tip[1] - sh[1], tip[0] - sh[0]) * 180) / Math.PI;
  return [
    ...feathers('second', at(0.7), a - 22, a + 18, 5, len, 15, { shrink: 0.28, bend: 3 }),
    ...feathers('second', at(0.35), a - 66, a - 36, 3, len * 0.66, 15, { shrink: 0.1, bend: 3 }),
    lf('base', sh[0], sh[1], tip[0], tip[1], w, -12),
    lw(`M${at(0.18).join(' ')}Q${at(0.5)[0] - 12} ${at(0.5)[1] + 10} ${at(0.84).join(' ')}`, 0.6),
  ];
};

/** A ring of thick down: an ellipse with a scalloped (fluffy) edge all round. */
function fluff(cx: number, cy: number, rx: number, ry: number, n: number, bump: number, rot = 0): string {
  const r = (rot * Math.PI) / 180;
  const at = (t: number, k: number): string => {
    const x = Math.cos(t) * rx * k;
    const y = Math.sin(t) * ry * k;
    return `${Math.round(cx + x * Math.cos(r) - y * Math.sin(r))} ${Math.round(cy + x * Math.sin(r) + y * Math.cos(r))}`;
  };
  let d = `M${at(0, 1)}`;
  for (let i = 0; i < n; i++) {
    const t0 = (i / n) * Math.PI * 2;
    const t1 = ((i + 1) / n) * Math.PI * 2;
    d += `Q${at((t0 + t1) / 2, 1 + bump)} ${at(t1, 1)}`;
  }
  return `${d}Z`;
}

const quidstorm = form({
  id: 'quidstorm',
  family,
  plan: 'avian',
  cls: 'l',
  palette,
  pieces: [
    px('wingF', 'wingF', 1, down, ...spread([14, -140], [4, -196], 38, 78)),
    pc('feet', 'legFN', 2, ...leg(-34, -50, 42, 10), ...leg(22, -50, 42, 10)),
    pc('tail', 'tail1', 2, ...feathers('second', [-96, -84], 188, 214, 3, 44, 20)),
    px(
      'body',
      'body',
      3,
      { ...down, belly: { fill: 'second', depth: 0.44 } },
      pa(
        'base',
        'M-104 -76C-100 -128 -46 -150 10 -150C62 -150 96 -118 96 -80C96 -44 60 -26 0 -26C-62 -26 -106 -40 -104 -76Z',
      ),
    ),
    px('wingN', 'wingN', 4, down, ...spread([-30, -118], [-74, -176], 52, 92)),
    px('head', 'head', 6, down, ...eiderHead(-4, -52)),
    px(
      'ruff',
      'crest',
      5,
      { ...down, role: 'feature' },
      pa('base', fluff(42, -138, 54, 30, 12, 0.26, -32)),
      lw('M10 -128Q40 -118 76 -138', 0.6),
    ),
    px('bill', 'jaw', 7, { surface: 'glossy', role: 'hook' }, ...bill(112, -208, 1.04)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [80, -208],
      [96, -210],
    ],
    size: 24,
    iris: 'second',
  },
  head: [72, -208],
  mouth: [160, -194],
  center: [-4, -88],
  motion: motion('bob', 'swoop', 0.35, 0.03),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'the eider wedge bill, now on a storm duck with a thick down ruff and layered wings spread',
  k: 0.78,
  dx: -14,
});

export default {
  provenance: provenance('content/families/quiddle/brief.ts', 'P07', 1),
  arts: [quiddle, quidwaddle, quidstorm],
} satisfies FormArtModule;
