import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ca, el, form, lf, lw, motion, pa, pc, po, provenance, px, sub, tuft } from '../../art/plans/kit';

const family = 'zoltpillar';
/** Amber-gold silky hair, dark umber crest, head and legs, electric-yellow tips, violet spines. */
const palette = {
  base: '#E3A23C',
  second: '#4B2A26',
  accent: '#FFEE55',
  extra: '#8C46C0',
};
const rd = (v: number) => Math.round(v * 10) / 10;
type XY = [number, number];

/** A spark snapping off a hair tip: a short zigzag with mitred corners, tapering from w0 to w1. */
function zig(pts: XY[], w0: number, w1: number): Prim {
  const L: number[] = [];
  const R: number[] = [];
  const n = pts.length;
  pts.forEach(([x, y], i) => {
    const [ax, ay] = pts[Math.max(0, i - 1)] as XY;
    const [bx, by] = pts[Math.min(n - 1, i + 1)] as XY;
    const l = Math.hypot(bx - ax, by - ay) || 1;
    const w = (w0 + ((w1 - w0) * i) / (n - 1)) / 2;
    L.push(rd(x - ((by - ay) / l) * w), rd(y + ((bx - ax) / l) * w));
    R.unshift(rd(x + ((by - ay) / l) * w), rd(y - ((bx - ax) / l) * w));
  });
  return sub(po('accent', ...L, ...R), 0.4);
}

/** A crest lock: a long swept dark hair lock with an electric-yellow tip. */
function lock(b: XY, t: XY, s: number): Prim[] {
  const at = (f: number): XY => [rd(b[0] + (t[0] - b[0]) * f), rd(b[1] + (t[1] - b[1]) * f)];
  return [
    sub(lf('second', b[0], b[1], t[0], t[1], s, -4), 0.45),
    sub(tuft('accent', at(0.68), at(1.06), 3, rd(s * 0.55)), 0.4),
  ];
}

/** A stubby dark proleg peeking under the fringe. */
const proleg = (x: number) => ca('second', x, -20, x - 2, -7, 8, 7);

/**
 * A long flannel-moth caterpillar reared up at the front as it strikes: the rear half crawls low
 * on stubby prolegs, the front rises in a curve to a big glossy umber head; the amber coat sweeps
 * back into a trailing tail tuft, a dark crest of locks stands along the ridge with crackling
 * yellow tips, and violet venom spines poke out at the rear.
 */
const zoltpillar = form({
  id: 'zoltpillar',
  family,
  batch: 'art2-d',
  plan: 'myriapod',
  cls: 's',
  palette,
  pieces: [
    px('legsF', 'legBF', 1, { surface: 'matte' }, proleg(-98), proleg(-62), proleg(-26)),
    px(
      'tailTuft',
      'tail1',
      2,
      { surface: 'fur' },
      tuft('base', [-116, -34], [-170, -60], 4, 40),
      sub(tuft('second', [-122, -42], [-164, -62], 3, 16), 0.4),
    ),
    px(
      'spines',
      'tail1',
      3,
      { surface: 'glossy', role: 'feature' },
      lf('extra', -96, -60, -150, -110, 16, 2),
      lf('extra', -104, -38, -162, -40, 16, 0),
      lf('extra', -106, -16, -156, -2, 16, -2),
    ),
    px(
      'coat',
      'body',
      4,
      { surface: 'fur' },
      // The coat: low and long behind, rising in a curve to the reared front.
      pa(
        'base',
        'M86 -112C92 -150 70 -170 46 -162C20 -152 10 -110 -14 -86C-44 -70 -88 -66 -120 -50C-130 -40 -128 -24 -116 -16Q-106 -6 -92 -12Q-78 -2 -64 -12Q-50 -2 -36 -12Q-22 -2 -8 -12Q6 -4 18 -16Q40 -26 58 -50Q74 -76 86 -112Z',
      ),
      // Hair fringe hanging from the reared chest and along the low flank.
      sub(tuft('base', [60, -60], [74, -26], 3, 26), 0.45),
      sub(tuft('base', [-20, -30], [-24, -6], 4, 44), 0.45),
      sub(tuft('base', [-84, -30], [-88, -6], 4, 40), 0.45),
      // Swept hair partings running back down the flank.
      lw('M48 -128Q36 -96 20 -56', 0.7),
      lw('M10 -100Q-6 -72 -20 -34', 0.7),
      lw('M-36 -80Q-50 -58 -60 -28', 0.7),
      lw('M-78 -68Q-90 -50 -96 -26', 0.7),
    ),
    pc(
      'legs',
      'legFN',
      5,
      // Two small true legs folded under the reared chest.
      ca('second', 46, -50, 58, -36, 8, 7.5),
      ca('second', 30, -40, 40, -26, 8, 7.5),
    ),
    px(
      'crest',
      'crest',
      6,
      { surface: 'fur', role: 'hook' },
      ...lock([-70, -70], [-130, -84], 28),
      ...lock([-40, -82], [-108, -110], 30),
      ...lock([-8, -98], [-74, -134], 32),
      ...lock([22, -126], [-40, -164], 34),
      ...lock([48, -158], [-2, -200], 34),
      zig(
        [
          [-10, -200],
          [-24, -210],
          [-12, -220],
          [-28, -234],
        ],
        16,
        14,
      ),
      zig(
        [
          [-86, -128],
          [-102, -134],
          [-96, -146],
          [-114, -154],
        ],
        16,
        14,
      ),
    ),
    px(
      'head',
      'head',
      7,
      { surface: 'glossy' },
      // A big glossy head capsule held up at the front, with mandibles below.
      el('second', 104, -134, 36, 33, 10),
      sub(el('second', 130, -106, 13, 11, 30), 0.45),
      lw('M124 -100Q132 -96 138 -102', 0.7),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [94, -140],
      [120, -136],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [104, -134],
  mouth: [130, -102],
  center: [-20, -60],
  k: 0.75,
  dx: 12,
  motion: motion('slither', 'strike', 0.55, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a long amber-haired caterpillar reared at the front under a big glossy umber head, its dark ridge crest crackling with electric-yellow tips',
});

export default {
  provenance: provenance('content/families/zoltpillar/brief.ts', 'art2-d', 4),
  arts: growingStages([zoltpillar], ['sparkpost', 3, 1, -1, -1, 's'], ['zoltink', 0, 1, -1, -9, 'xs']),
} satisfies FormArtModule;
