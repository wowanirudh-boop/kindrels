import type { FormArtModule } from '../../../src/contracts/art';
import { ca, el, form, lf, ln, mk, motion, pa, pc, provenance, px } from '../../art/plans/kit';

const family = 'dropod';
const leafy = { surface: 'glossy' } as const;
const palette = { base: '#4FA04A', second: '#CDEB8B', accent: '#2A9BC4', extra: '#8A5A3A' };

/** An upside-down teardrop pod: round top at yTop, pointed bottom at yTip. */
function pod(yTop: number, yTip: number, w: number): string {
  const h = yTip - yTop;
  return `M0 ${yTop}C${w} ${yTop} ${w * 1.25} ${yTop + h * 0.42} ${w * 0.72} ${yTop + h * 0.74}C${w * 0.45} ${yTop + h * 0.92} ${w * 0.18} ${yTip} 0 ${yTip}C${-w * 0.18} ${yTip} ${-w * 0.45} ${yTop + h * 0.92} ${-w * 0.72} ${yTop + h * 0.74}C${-w * 1.25} ${yTop + h * 0.42} ${-w} ${yTop} 0 ${yTop}Z`;
}

/** A woody root: thick where it leaves the body (x1, y1), tapering to a foot on the ground at x2, bowed by `bend`. */
function root(x1: number, y1: number, x2: number, w1: number, w2: number, bend: number) {
  const y2 = -2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const l = Math.hypot(dx, dy) || 1;
  const nx = -dy / l;
  const ny = dx / l;
  const cx = (x1 + x2) / 2 + nx * bend;
  const cy = (y1 + y2) / 2 + ny * bend;
  const r = (v: number) => Math.round(v);
  return pa(
    'extra',
    `M${r(x1 + (nx * w1) / 2)} ${r(y1 + (ny * w1) / 2)}Q${r(cx + (nx * (w1 + w2)) / 4)} ${r(cy + (ny * (w1 + w2)) / 4)} ${r(x2 + (nx * w2) / 2)} ${y2}L${r(x2 - (nx * w2) / 2)} ${y2}Q${r(cx - (nx * (w1 + w2)) / 4)} ${r(cy - (ny * (w1 + w2)) / 4)} ${r(x1 - (nx * w1) / 2)} ${r(y1 - (ny * w1) / 2)}Z`,
  );
}

const dropod = form({
  id: 'dropod',
  family,
  plan: 'plant',
  cls: 'xs',
  palette,
  pieces: [
    px(
      'leaves',
      'crest',
      1,
      { ...leafy, role: 'feature' },
      lf('second', 2, -176, 36, -234, 32, 10),
      lf('second', -4, -176, -48, -208, 24, -6),
    ),
    px(
      'roots',
      'legFN',
      1,
      { role: 'hook' },
      ca('extra', -22, -36, -46, -6, 9, 6),
      ca('extra', 22, -36, 46, -6, 9, 6),
    ),
    pc(
      'body',
      'body',
      2,
      pa('base', pod(-188, -10, 58)),
      mk(el('extra', 0, -16, 30, 28)),
      ln('M12 -88Q22 -80 32 -88'),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [0, -118],
      [32, -120],
    ],
    size: 34,
  },
  head: [10, -120],
  mouth: [24, -86],
  center: [0, -100],
  motion: motion('sway', 'strike', 0.5, 0.04),
  anatomy: ['roots', 'legs'],
  hook: 'a pointed seed pod with two leaves, standing on root nubs',
});

const stiltsprout = form({
  id: 'stiltsprout',
  family,
  plan: 'plant',
  cls: 'm',
  palette,
  pieces: [
    px('rootsF', 'legBF', 1, { role: 'hook' }, root(4, -112, 10, 26, 12, 4)),
    px(
      'leaves',
      'crest',
      1,
      leafy,
      lf('second', 4, -216, 62, -240, 32, 10),
      lf('second', -4, -216, -58, -236, 26, -8),
    ),
    px(
      'body',
      'body',
      2,
      { belly: { fill: 'accent', depth: 0.16 } },
      pa('base', pod(-228, -96, 50)),
      ln('M10 -142Q19 -135 28 -142'),
    ),
    px(
      'roots',
      'legFN',
      3,
      { role: 'hook' },
      root(-14, -110, -42, 30, 14, 8),
      root(20, -110, 50, 30, 14, -8),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [0, -174],
      [28, -176],
    ],
    size: 26,
  },
  head: [10, -174],
  mouth: [20, -140],
  center: [0, -150],
  motion: motion('sway', 'strike', 0.4, 0.03),
  anatomy: ['roots', 'legs'],
  hook: 'the pod lifted high on three straight stilt roots, wet to the waterline',
});

const mangrovern = form({
  id: 'mangrovern',
  family,
  plan: 'plant',
  cls: 'l',
  palette,
  pieces: [
    px(
      'rootsF',
      'legBF',
      1,
      { role: 'hook' },
      root(-18, -76, -70, 32, 16, 16),
      root(20, -76, 76, 32, 16, -16),
    ),
    px(
      'canopy',
      'crest',
      1,
      { ...leafy, role: 'feature' },
      lf('second', -14, -138, -132, -150, 50, -12),
      lf('second', 14, -138, 132, -152, 50, 12),
      lf('second', -6, -150, -66, -214, 50, -8),
      lf('second', 6, -150, 66, -216, 50, 8),
    ),
    px(
      'body',
      'body',
      2,
      { belly: { fill: 'accent', depth: 0.26 } },
      el('base', 0, -112, 76, 52),
      ln('M18 -98Q28 -91 40 -98'),
    ),
    px(
      'roots',
      'legFN',
      3,
      { role: 'hook' },
      root(-44, -78, -132, 40, 18, 38),
      root(2, -66, -18, 26, 12, 6),
      root(46, -78, 134, 40, 18, -40),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [-2, -124],
      [30, -126],
    ],
    size: 24,
  },
  head: [14, -124],
  mouth: [28, -98],
  center: [0, -112],
  k: 0.85,
  motion: motion('sway', 'slam', 0.3, 0.03),
  anatomy: ['roots', 'legs'],
  hook: 'a walking mangrove: a broad low trunk under a spreading leaf crown, on a wide fan of arching roots',
});

export default {
  provenance: provenance('content/families/dropod/brief.ts'),
  arts: [dropod, stiltsprout, mangrovern],
} satisfies FormArtModule;
