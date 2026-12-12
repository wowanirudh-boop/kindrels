import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  claws,
  el,
  form,
  lf,
  ln,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'bonfox';
/** Rust fur, cream cheeks and chest, ember-gold finger bones, charcoal-plum membranes. */
const palette = { base: '#C2502F', second: '#F7DDBF', accent: '#FFB23E', extra: '#4A2633' };
const fur = { surface: 'fur' } as const;
const r = Math.round;
type XY = [number, number];

/**
 * A membrane wing: the arm from shoulder `s` over elbow `e` to wrist `w` runs inside the leading
 * edge (the membrane stands `arm + 3` units proud of it), finger bones run from the wrist and stop
 * just short of each tip, so every bone ends at the membrane edge, and the trailing edge scallops
 * between the fingertips back to the flank at `back`. A thumb claw sits at the wrist. A far wing
 * (`glow` false) draws its bones in the membrane colour, as seams.
 */
function wing(s: XY, e: XY, w: XY, tips: XY[], back: XY, arm: number, thumb: number, glow = true) {
  const P = (p: XY) => `${r(p[0])} ${r(p[1])}`;
  const all = [...tips, back];
  const c: XY = [
    all.reduce((a, p) => a + p[0], 0) / all.length,
    all.reduce((a, p) => a + p[1], 0) / all.length,
  ];
  const out = (p: XY, by: number): XY => {
    const dx = p[0] - c[0];
    const dy = p[1] - c[1];
    const l = Math.hypot(dx, dy) || 1;
    return [p[0] + (dx / l) * by, p[1] + (dy / l) * by];
  };
  const pull = (a: XY, b: XY, k: number): XY => {
    const m: XY = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    return [m[0] + (w[0] - m[0]) * k, m[1] + (w[1] - m[1]) * k];
  };
  const first = tips[0] as XY;
  let d = `M${P(out(s, arm + 3))}L${P(out(e, arm + 3))}L${P(out(w, arm + 3))}L${P(first)}`;
  for (let i = 1; i < tips.length; i++)
    d += `Q${P(pull(tips[i - 1] as XY, tips[i] as XY, 0.32))} ${P(tips[i] as XY)}`;
  const last = tips[tips.length - 1] as XY;
  d += `Q${P(pull(last, back, 0.25))} ${P(back)}Z`;
  const bone = glow ? 'accent' : 'extra';
  const armFill = glow ? 'base' : 'extra';
  const short = (t: XY): XY => {
    const l = Math.hypot(t[0] - w[0], t[1] - w[1]);
    const k = (l - 9) / l;
    return [w[0] + (t[0] - w[0]) * k, w[1] + (t[1] - w[1]) * k];
  };
  return [
    pa('extra', d),
    ...tips.map((t) => {
      const [x, y] = short(t);
      return sub(ca(bone, w[0], w[1], r(x), r(y), 5.1, 5.1), 0.35);
    }),
    sub(ca(armFill, s[0], s[1], e[0], e[1], arm, arm * 0.85), 0.45),
    sub(ca(armFill, e[0], e[1], w[0], w[1], arm * 0.85, Math.max(5.3, arm * 0.7)), 0.45),
    ...claws('second', [out(w, arm)], 13, thumb, 0.3),
  ];
}

const bonfox = form({
  id: 'bonfox',
  family,
  batch: 'P01',
  plan: 'chiropter',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'wingF',
      'wingF',
      1,
      { surface: 'matte' },
      ...wing(
        [22, -128],
        [12, -166],
        [32, -200],
        [
          [14, -240],
          [-36, -236],
          [-58, -200],
        ],
        [-8, -138],
        6.6,
        40,
        false,
      ),
    ),
    pc('earF', 'earF', 2, lf('base', 46, -150, 30, -190, 22, 3)),
    pc(
      'legs',
      'legBN',
      2,
      ca('base', -44, -84, -84, -70, 10, 8),
      ...claws(
        'extra',
        [
          [-86, -72],
          [-86, -64],
        ],
        13,
        160,
        -0.3,
      ),
    ),
    px(
      'body',
      'body',
      3,
      fur,
      el('base', -2, -96, 56, 38, 8),
      mk(el('second', 28, -88, 28, 22, 8)),
      sub(tuft('base', [-50, -94], [-68, -94], 3, 24), 0.45),
    ),
    px(
      'wing',
      'wingN',
      4,
      { surface: 'matte', role: 'hook' },
      ...wing(
        [0, -116],
        [-28, -146],
        [-8, -184],
        [
          [-42, -228],
          [-100, -204],
          [-112, -150],
        ],
        [-48, -104],
        6.2,
        30,
      ),
    ),
    px('chest', 'body', 5, fur, sub(tuft('second', [36, -118], [42, -78], 4, 34), 0.45)),
    px(
      'head',
      'head',
      6,
      fur,
      ci('base', 58, -124, 36),
      ca('base', 76, -116, 112, -104, 17, 11),
      sub(el('second', 80, -107, 22, 12, 12), 0.45),
      sub(el('extra', 114, -106, 7.5, 7), 0.4),
      ln('M108 -97Q98 -93 88 -95'),
      sub(tuft('base', [30, -110], [16, -98], 3, 22), 0.45),
    ),
    pc(
      'ear',
      'earN',
      7,
      lf('base', 66, -152, 78, -196, 26, -2),
      mk(lf('second', 67, -158, 77, -190, 14, -2)),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [60, -130],
      [80, -128],
    ],
    size: 24,
    iris: 'extra',
  },
  head: [62, -124],
  mouth: [104, -96],
  center: [-2, -110],
  motion: motion('hover', 'swoop', 0.6, 0.05),
  anatomy: ['wings', 'jaws', 'floating', 'claws'],
  hook: 'charcoal wings raised in an upstroke, strutted with three glowing ember finger bones each',
});

const bonflare = form({
  id: 'bonflare',
  family,
  batch: 'P01',
  plan: 'chiropter',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'wingF',
      'wingF',
      1,
      { surface: 'matte' },
      ...wing(
        [12, -140],
        [2, -178],
        [22, -208],
        [
          [2, -244],
          [-48, -238],
          [-76, -204],
        ],
        [-22, -146],
        6.6,
        40,
        false,
      ),
    ),
    pc('earF', 'earF', 2, lf('base', 52, -160, 38, -198, 22, 3)),
    pc(
      'legs',
      'legBN',
      2,
      ca('base', -62, -104, -100, -92, 11, 8),
      ...claws(
        'extra',
        [
          [-102, -94],
          [-102, -86],
        ],
        14,
        165,
        -0.3,
      ),
    ),
    px(
      'body',
      'body',
      3,
      fur,
      el('base', -14, -118, 70, 38, 4),
      mk(el('second', 22, -106, 32, 18, 4)),
      sub(tuft('base', [-76, -118], [-96, -120], 3, 24), 0.45),
    ),
    px(
      'wing',
      'wingN',
      4,
      { surface: 'matte', role: 'hook' },
      ...wing(
        [-6, -128],
        [-40, -144],
        [-62, -168],
        [
          [-112, -198],
          [-116, -142],
          [-94, -100],
        ],
        [-52, -106],
        6.2,
        150,
      ),
    ),
    px(
      'mane',
      'crest',
      5,
      { surface: 'fur', role: 'feature' },
      sub(tuft('base', [32, -126], [-6, -174], 5, 58), 0.5),
      sub(tuft('accent', [36, -130], [8, -166], 4, 44), 0.45),
      sub(tuft('accent', [42, -112], [36, -76], 4, 40), 0.45),
    ),
    px(
      'head',
      'head',
      6,
      fur,
      ci('base', 62, -136, 34),
      ca('base', 78, -128, 112, -116, 17, 11),
      sub(el('second', 82, -119, 22, 12, 12), 0.45),
      sub(el('extra', 114, -118, 7.5, 7), 0.4),
      ln('M108 -109Q98 -105 88 -107'),
    ),
    pc(
      'ear',
      'earN',
      7,
      lf('base', 68, -162, 78, -204, 26, -2),
      mk(lf('second', 69, -168, 77, -198, 14, -2)),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [64, -144],
      [84, -142],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [66, -136],
  mouth: [104, -108],
  center: [-14, -124],
  motion: motion('hover', 'swoop', 0.45, 0.04),
  anatomy: ['wings', 'jaws', 'floating', 'claws'],
  hook: 'charcoal wings spread wide in a glide, strutted with glowing ember finger bones, under a flame-coloured mane',
});

export default {
  provenance: provenance('content/families/bonfox/brief.ts', 'P01', 1),
  arts: growingStages([bonfox, bonflare], ['bonvixen', 27, 1, -6, 55, 'm']),
} satisfies FormArtModule;
