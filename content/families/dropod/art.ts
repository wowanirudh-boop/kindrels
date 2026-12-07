import type { FormArtModule } from '../../../src/contracts/art';
import { ca, el, form, lf, ln, mk, motion, pa, pc, provenance, rr } from '../../art/plans/kit';

const family = 'dropod';
const palette = { base: '#4FA04A', second: '#CDEB8B', accent: '#2A9BC4', extra: '#8A5A3A' };

/** An upside-down teardrop pod: round top at yTop, pointed bottom at yTip. */
function pod(yTop: number, yTip: number, w: number): string {
  const h = yTip - yTop;
  return `M0 ${yTop}C${w} ${yTop} ${w * 1.25} ${yTop + h * 0.42} ${w * 0.72} ${yTop + h * 0.74}C${w * 0.45} ${yTop + h * 0.92} ${w * 0.18} ${yTip} 0 ${yTip}C${-w * 0.18} ${yTip} ${-w * 0.45} ${yTop + h * 0.92} ${-w * 0.72} ${yTop + h * 0.74}C${-w * 1.25} ${yTop + h * 0.42} ${-w} ${yTop} 0 ${yTop}Z`;
}

/** An arching root from the body (x1, y1) to the ground at x2. */
const root = (x1: number, y1: number, x2: number, w: number, bend: number) =>
  lf('extra', x1, y1, x2, -2, w, bend);

const dropod = form({
  id: 'dropod',
  family,
  plan: 'plant',
  cls: 'xs',
  palette,
  pieces: [
    pc(
      'leaves',
      'crest',
      1,
      lf('second', 2, -176, 36, -234, 32, 10),
      lf('second', -4, -176, -48, -208, 24, -6),
    ),
    pc('roots', 'legFN', 1, ca('extra', -22, -36, -46, -6, 9, 6), ca('extra', 22, -36, 46, -6, 9, 6)),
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
    pc('rootsF', 'legBF', 1, root(-8, -112, -50, 14, 12), root(8, -112, 50, 14, -12)),
    pc(
      'leaves',
      'crest',
      1,
      lf('second', 4, -216, 62, -240, 32, 10),
      lf('second', -4, -216, -58, -236, 26, -8),
    ),
    pc(
      'body',
      'body',
      2,
      pa('base', pod(-228, -92, 50)),
      mk(rr('accent', 0, -104, 130, 30, 4)),
      ln('M10 -138Q19 -131 28 -138'),
    ),
    pc('roots', 'legFN', 3, root(-18, -106, -92, 18, 30), root(18, -106, 92, 18, -30)),
  ],
  eyes: {
    style: 'round',
    at: [
      [0, -170],
      [28, -172],
    ],
    size: 26,
  },
  head: [10, -170],
  mouth: [20, -136],
  center: [0, -150],
  motion: motion('sway', 'strike', 0.4, 0.03),
  anatomy: ['roots', 'legs'],
  hook: 'the pod lifted high on arching stilt roots, wet to the waterline',
});

const mangrovern = form({
  id: 'mangrovern',
  family,
  plan: 'plant',
  cls: 'l',
  palette,
  pieces: [
    pc('rootsF', 'legBF', 1, root(-10, -84, -56, 16, 14), root(10, -84, 56, 16, -14)),
    pc(
      'canopy',
      'crest',
      1,
      lf('second', -6, -160, -118, -196, 58, -14),
      lf('second', 6, -160, 118, -198, 58, 14),
      lf('second', 0, -166, 4, -240, 60, 0),
    ),
    pc(
      'body',
      'body',
      2,
      el('base', 0, -126, 54, 64),
      mk(rr('accent', 0, -76, 130, 34, 4)),
      ln('M14 -104Q24 -96 36 -104'),
    ),
    pc(
      'roots',
      'legFN',
      3,
      root(-26, -82, -118, 20, 40),
      root(26, -82, 118, 20, -40),
      root(0, -70, 0, 18, 0),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [4, -138],
      [34, -140],
    ],
    size: 24,
  },
  head: [14, -136],
  mouth: [26, -102],
  center: [0, -126],
  motion: motion('sway', 'slam', 0.3, 0.03),
  anatomy: ['roots', 'legs'],
  hook: 'a walking mangrove: a leafy canopy over a cage of stilt roots',
});

export default {
  provenance: provenance('content/families/dropod/brief.ts'),
  arts: [dropod, stiltsprout, mangrovern],
} satisfies FormArtModule;
