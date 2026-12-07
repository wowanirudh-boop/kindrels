import type { FormArtModule } from '../../../src/contracts/art';
import { el, form, lf, lw, mk, motion, pa, pc, provenance, px, shingles, sub } from '../../art/plans/kit';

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
    out.push(lw(`M${r(m[0])} ${r(m[1])}L${r(m[0] + (x - m[0]) * 0.72)} ${r(m[1] + (y - m[1]) * 0.72)}`, 0.6));
  return out;
};

const tombcarp = form({
  id: 'tombcarp',
  family: 'tombcarp',
  plan: 'swimmer',
  cls: 'm',
  batch: 'P14',
  k: 0.7,
  dx: 32,
  dy: -4,
  palette: { base: '#B9C3E6', second: '#F4F1FA', accent: '#6B4FA0', extra: '#3C3F6E' },
  pieces: [
    pc(
      'veilF',
      'wingF',
      1,
      ...veil(
        [20, -96],
        [40, -92],
        [
          [-24, -58],
          [-6, -46],
          [14, -40],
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
          [-150, -186],
          [-196, -164],
          [-212, -122],
          [-200, -82],
          [-164, -52],
        ],
        0.28,
        [-190, -120, 40, 80],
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
      pa(
        'base',
        'M110 -122C110 -158 74 -172 20 -170C-30 -168 -66 -142 -92 -122C-66 -102 -30 -76 20 -76C74 -76 110 -88 110 -122Z',
      ),
      ...shingles('base', -6, -126, 62, 38, 4, 5, 26),
      lw('M70 -160Q56 -124 70 -88', 0.9),
      lw('M-86 -122L-60 -122', 0.6),
    ),
    pc(
      'mouth',
      'head',
      4,
      sub(el('base', 110, -114, 13, 12), 0.5),
      lw('M122 -114L106 -112', 0.7),
      sub(lf('accent', 108, -106, 126, -62, 15, 8), 0.45),
      sub(lf('accent', 100, -104, 90, -58, 15, -8), 0.45),
    ),
    px(
      'lantern',
      'head',
      5,
      { surface: 'gel', role: 'feature' },
      el('second', 60, -94, 18, 14),
      sub(lf('accent', 60, -82, 62, -108, 15, 2), 0.4),
    ),
    pc(
      'fin',
      'wingN',
      6,
      ...veil(
        [30, -100],
        [48, -94],
        [
          [-14, -56],
          [6, -38],
          [28, -34],
        ],
        0.3,
      ),
      ...veil(
        [-34, -86],
        [-16, -82],
        [
          [-70, -46],
          [-50, -34],
        ],
        0.3,
      ),
    ),
  ],
  eyes: {
    style: 'glow',
    at: [
      [78, -136],
      [96, -138],
    ],
    size: 27,
    iris: 'accent',
  },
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
