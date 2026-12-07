import type { FormArtModule } from '../../../src/contracts/art';
import {
  el,
  form,
  hemBand,
  hollowEyes,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  shingles,
  sub,
  wispTrail,
} from '../../art/plans/kit';

type XY = [number, number];
const r = Math.round;

/**
 * A tattered veil fin from its root (a, b) out to wisp tips along its trailing edge; the edge
 * between tips is scalloped back towards the root by `cut`. A fin ray runs to every tip; `pale`
 * marks the trailing part in the pale slot, as the fin fades.
 */
const veil = (a: XY, b: XY, tips: XY[], cut = 0.25, pale?: [number, number, number, number]) => {
  const m: XY = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const t0 = tips[0] as XY;
  let d = `M${a[0]} ${a[1]}Q${r((a[0] + t0[0]) / 2)} ${r(Math.min(a[1], t0[1]) - 8)} ${t0[0]} ${t0[1]}`;
  for (let i = 1; i < tips.length; i++) {
    const p = tips[i - 1] as XY;
    const q = tips[i] as XY;
    const nx = (p[0] + q[0]) / 2;
    const ny = (p[1] + q[1]) / 2;
    d += `Q${r(nx + (m[0] - nx) * cut)} ${r(ny + (m[1] - ny) * cut)} ${q[0]} ${q[1]}`;
  }
  const out = [pa('base', `${d}Q${r((b[0] + (tips.at(-1) as XY)[0]) / 2)} ${r(b[1] + 4)} ${b[0]} ${b[1]}Z`)];
  if (pale) out.push(mk(el('second', ...pale)));
  for (const [x, y] of tips)
    out.push(
      lw(
        `M${r(m[0])} ${r(m[1])}Q${r(m[0] + (x - m[0]) * 0.45)} ${r(m[1] + (y - m[1]) * 0.45 + 10)} ${r(m[0] + (x - m[0]) * 0.75)} ${r(m[1] + (y - m[1]) * 0.75)}`,
        0.6,
      ),
    );
  return out;
};

const tombcarp = form({
  id: 'tombcarp',
  family: 'tombcarp',
  plan: 'swimmer',
  cls: 'm',
  batch: 'P14',
  k: 0.66,
  dx: 36,
  dy: -4,
  palette: { base: '#B9C3E6', second: '#F4F1FA', accent: '#6B4FA0', extra: '#3C3F6E' },
  pieces: [
    pc(
      'veilF',
      'wingF',
      1,
      ...veil(
        [6, -100],
        [24, -96],
        [
          [-50, -84],
          [-48, -64],
          [-24, -62],
        ],
        0.3,
      ),
    ),
    px(
      'tail',
      'tail2',
      1,
      { role: 'hook' },
      ...veil(
        [-80, -138],
        [-80, -106],
        [
          [-140, -178],
          [-190, -164],
          [-222, -124],
          [-214, -76],
          [-180, -40],
          [-136, -30],
        ],
        0.24,
        [-196, -110, 44, 90],
      ),
    ),
    pc(
      'dorsal',
      'crest',
      2,
      ...veil(
        [44, -160],
        [-44, -146],
        [
          [6, -210],
          [-36, -214],
          [-80, -196],
          [-100, -164],
        ],
        0.3,
        [-50, -206, 60, 24],
      ),
    ),
    px(
      'body',
      'body',
      3,
      { surface: 'glossy', belly: { fill: 'second', depth: 0.3 } },
      // Ghost cue: the rear belly frays into broad trailing wisps, and the wisps fade to a pale hem.
      wispTrail('base', [-96, -118], [4, -84], 118, { angle: 102, lobes: 3, curl: 0.8 }),
      pa(
        'base',
        'M110 -122C110 -158 74 -172 20 -170C-30 -168 -66 -142 -92 -122C-66 -102 -30 -76 20 -76C74 -76 110 -88 110 -122Z',
      ),
      ...shingles('base', -10, -126, 60, 38, 3, 4, 34),
      hemBand('second', -190, 30, -46, 70, { n: 3, h: 8 }),
      lw('M70 -160Q56 -124 70 -88', 0.9),
      lw('M-86 -122L-60 -122', 0.6),
    ),
    pc(
      'mouth',
      'head',
      4,
      sub(lf('base', 104, -104, 128, -54, 16, 12), 0.45),
      sub(lf('base', 96, -102, 92, -58, 16, -10), 0.45),
      sub(pa('base', 'M94 -130Q122 -134 128 -118Q130 -102 112 -98Q98 -98 94 -110Z'), 0.5),
      lw('M128 -114Q118 -110 106 -114', 1),
    ),
    px(
      'lantern',
      'head',
      5,
      { surface: 'gel', role: 'feature' },
      el('second', 70, -96, 18, 14),
      sub(lf('accent', 70, -84, 72, -110, 16, 2), 0.4),
    ),
    pc(
      'fin',
      'wingN',
      6,
      ...veil(
        [14, -104],
        [32, -98],
        [
          [-44, -82],
          [-40, -60],
          [-14, -58],
          [4, -66],
        ],
        0.3,
      ),
      ...veil(
        [-34, -88],
        [-16, -84],
        [
          [-112, -70],
          [-112, -44],
          [-86, -46],
          [-62, -58],
        ],
        0.3,
      ),
    ),
  ],
  eyes: hollowEyes({
    style: 'glow',
    at: [
      [78, -136],
      [96, -138],
    ],
    size: 28,
    iris: 'accent',
  }),
  head: [80, -128],
  mouth: [112, -112],
  center: [0, -122],
  motion: motion('swim', 'lunge', 0.3, 0.04),
  anatomy: ['fins', 'tail', 'noLegs', 'floating'],
  hook: 'a huge tattered veil tail with fin rays, trailing behind a floating ghost carp',
});

export default {
  provenance: provenance('content/families/tombcarp/brief.ts', 'P14', 1),
  arts: [tombcarp],
} satisfies FormArtModule;
