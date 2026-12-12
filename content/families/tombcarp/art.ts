import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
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

/** A drooping barbel from the lip corner: a thick tapering whisker curling down. */
const barbel = (x: number, y: number, dx: number, dy: number, w: number) =>
  sub(lf('accent', x, y, x + dx, y + dy, w, dx > 0 ? 8 : -8), 0.5);

const tombcarp = form({
  id: 'tombcarp',
  family: 'tombcarp',
  plan: 'swimmer',
  cls: 'm',
  batch: 'art2-d',
  k: 0.72,
  dx: 18,
  dy: 2,
  palette: { base: '#B9C3E6', second: '#F4F1FA', accent: '#6B4FA0', extra: '#3C3F6E' },
  pieces: [
    pc(
      'veilF',
      'wingF',
      1,
      ...veil(
        [2, -98],
        [20, -94],
        [
          [-40, -66],
          [-12, -56],
        ],
        0.3,
      ),
    ),
    px(
      'tail',
      'tail2',
      1,
      { role: 'hook' },
      // Ghost cue: the veil tail frays into three broad lobes curling like smoke, tips fading pale.
      pa(
        'base',
        'M-78 -156Q-106 -200 -150 -206Q-176 -206 -178 -190Q-160 -196 -150 -184Q-136 -166 -140 -150Q-170 -146 -192 -130Q-196 -112 -178 -112Q-160 -116 -142 -104Q-140 -80 -156 -60Q-168 -48 -186 -54Q-160 -64 -164 -74Q-116 -60 -78 -90Z',
      ),
      mk(el('second', -170, -128, 34, 84)),
      lw('M-80 -140Q-110 -164 -140 -182', 0.8),
      lw('M-80 -124Q-120 -126 -160 -130', 0.8),
      lw('M-80 -106Q-110 -92 -138 -72', 0.8),
    ),
    pc(
      'dorsal',
      'crest',
      2,
      ...veil(
        [40, -160],
        [-46, -146],
        [
          [8, -212],
          [-30, -214],
          [-64, -192],
        ],
        0.3,
        [-50, -206, 40, 22],
      ),
    ),
    px(
      'body',
      'body',
      3,
      { surface: 'glossy', belly: { fill: 'second', depth: 0.3 } },
      wispTrail('base', [-80, -112], [6, -84], 70, { angle: 120, lobes: 2, curl: 0.6 }),
      pa(
        'base',
        'M108 -120C108 -156 74 -172 20 -172C-30 -170 -66 -146 -90 -122C-66 -98 -30 -78 20 -78C74 -78 108 -88 108 -120Z',
      ),
      ...shingles('base', -6, -124, 56, 30, 2, 3, 34),
      // The dark hood: crown, eye mask and nape in the darkest slot, tapering back along the spine,
      // so the head reads at 48 px against the pale body.
      mk(
        pa(
          'extra',
          'M124 -128Q116 -172 62 -178Q4 -178 -44 -164Q-4 -156 34 -146Q52 -128 72 -122Q100 -118 124 -128Z',
        ),
      ),
      lw('M60 -164Q48 -130 60 -92', 1.2),
      hemBand('second', -100, 40, -96, 40, { n: 3, h: 7 }),
    ),
    pc(
      'mouth',
      'head',
      5,
      barbel(106, -106, 16, 46, 16),
      barbel(96, -104, -8, 42, 15),
      sub(pa('base', 'M100 -132Q126 -136 132 -120Q134 -104 116 -100Q102 -100 100 -112Z'), 0.5),
      lw('M132 -116Q122 -112 110 -116', 1),
    ),
    px(
      'lantern',
      'head',
      6,
      { surface: 'gel', role: 'feature' },
      el('second', 76, -92, 30, 12, -6),
      lw('M54 -90Q76 -84 100 -96', 0.7),
    ),
    pc(
      'fin',
      'wingN',
      7,
      ...veil(
        [16, -104],
        [36, -98],
        [
          [-40, -78],
          [-30, -52],
          [0, -56],
        ],
        0.3,
      ),
    ),
  ],
  eyes: hollowEyes({
    style: 'glow',
    at: [
      [80, -144],
      [100, -146],
    ],
    size: 32,
    iris: 'accent',
  }),
  head: [84, -130],
  mouth: [118, -114],
  center: [0, -124],
  motion: motion('swim', 'lunge', 0.3, 0.04),
  anatomy: ['fins', 'tail', 'noLegs', 'floating'],
  hook: 'a huge tattered veil tail fraying into wisps, trailing behind a floating dark-hooded ghost carp',
});

export default {
  provenance: provenance('content/families/tombcarp/brief.ts', 'art2-d', 1),
  arts: growingStages([tombcarp], ['cryptfin', 0, 1, 4, 30, 'm'], ['tombfry', 4, 1, 4, 30, 'xs']),
} satisfies FormArtModule;
