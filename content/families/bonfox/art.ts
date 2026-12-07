import type { FormArtModule } from '../../../src/contracts/art';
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
/** Rust fur, cream cheeks, ember-gold finger bones, charcoal-plum membranes. */
const palette = { base: '#C2502F', second: '#F7DDBF', accent: '#FFB23E', extra: '#4A2633' };
const fur = { surface: 'fur' } as const;
const r = Math.round;
type XY = [number, number];

/**
 * A membrane wing: the arm from shoulder `s` over elbow `e` to wrist `w`, finger bones from the
 * wrist to each tip, the charcoal membrane between them with a scalloped trailing edge that runs
 * back to the flank at `back`, and a thumb claw at the wrist.
 */
function wing(
  s: XY,
  e: XY,
  w: XY,
  tips: XY[],
  back: XY,
  arm: number,
  finger: number,
  thumb: number,
  glow = true,
) {
  const P = (p: XY) => `${r(p[0])} ${r(p[1])}`;
  const pull = (a: XY, b: XY, k: number): XY => {
    const m: XY = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    return [m[0] + (w[0] - m[0]) * k, m[1] + (w[1] - m[1]) * k];
  };
  const first = tips[0] as XY;
  let d = `M${P(s)}L${P(e)}L${P(w)}L${P(first)}`;
  for (let i = 1; i < tips.length; i++)
    d += `Q${P(pull(tips[i - 1] as XY, tips[i] as XY, 0.3))} ${P(tips[i] as XY)}`;
  const last = tips[tips.length - 1] as XY;
  d += `Q${P(pull(last, back, 0.25))} ${P(back)}Z`;
  return [
    pa('extra', d),
    ...tips.map((t) => sub(ca(glow ? 'accent' : 'extra', w[0], w[1], t[0], t[1], finger, finger), 0.45)),
    ca(glow ? 'base' : 'extra', s[0], s[1], e[0], e[1], arm, arm * 0.85),
    sub(ca(glow ? 'base' : 'extra', e[0], e[1], w[0], w[1], arm * 0.85, Math.max(5.3, arm * 0.7)), 0.45),
    ...claws('second', [w], 13, thumb, 0.3),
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
        [24, -118],
        [14, -160],
        [36, -200],
        [
          [16, -244],
          [-40, -238],
          [-62, -196],
        ],
        [-10, -130],
        6.4,
        5.3,
        40,
        false,
      ),
    ),
    pc('earF', 'earF', 2, lf('base', 48, -140, 36, -178, 22, 3)),
    pc(
      'legs',
      'legBN',
      2,
      ca('base', -40, -90, -78, -74, 10, 8),
      ...claws(
        'extra',
        [
          [-80, -76],
          [-80, -68],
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
      el('base', -4, -98, 50, 32, 8),
      mk(el('second', 22, -90, 26, 18, 8)),
      sub(tuft('base', [-46, -96], [-62, -96], 3, 22), 0.45),
    ),
    px(
      'head',
      'head',
      4,
      fur,
      ci('base', 56, -118, 31),
      ca('base', 70, -112, 100, -102, 15, 10),
      sub(el('second', 72, -104, 18, 11, 12), 0.45),
      sub(el('extra', 102, -104, 7, 6.5), 0.4),
      ln('M98 -96Q90 -92 80 -94'),
      sub(tuft('base', [36, -104], [24, -94], 3, 20), 0.45),
    ),
    pc(
      'ear',
      'earN',
      5,
      lf('base', 62, -140, 72, -182, 24, -2),
      mk(lf('second', 63, -146, 71, -176, 13, -2)),
    ),
    px(
      'wing',
      'wingN',
      6,
      { surface: 'matte', role: 'hook' },
      ...wing(
        [6, -112],
        [-22, -152],
        [4, -196],
        [
          [-34, -242],
          [-100, -214],
          [-114, -154],
        ],
        [-42, -108],
        6.6,
        5.3,
        30,
      ),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [58, -124],
      [76, -122],
    ],
    size: 22,
    iris: 'extra',
  },
  head: [60, -118],
  mouth: [96, -96],
  center: [-4, -110],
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
        [10, -134],
        [2, -178],
        [28, -212],
        [
          [4, -236],
          [-50, -232],
          [-80, -198],
        ],
        [-20, -140],
        6.4,
        5.3,
        40,
        false,
      ),
    ),
    pc('earF', 'earF', 2, lf('base', 54, -150, 44, -184, 20, 3)),
    pc(
      'legs',
      'legBN',
      2,
      ca('base', -58, -104, -98, -94, 11, 8),
      ...claws(
        'extra',
        [
          [-100, -96],
          [-100, -88],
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
      el('base', -16, -116, 64, 32, 4),
      mk(el('second', 20, -104, 30, 16, 4)),
      sub(tuft('base', [-70, -116], [-90, -118], 3, 24), 0.45),
    ),
    px(
      'mane',
      'crest',
      4,
      { surface: 'fur', role: 'feature' },
      sub(tuft('base', [30, -120], [-6, -166], 5, 56), 0.5),
      sub(tuft('accent', [34, -124], [6, -158], 4, 42), 0.45),
      sub(tuft('accent', [38, -110], [28, -80], 3, 30), 0.45),
    ),
    px(
      'head',
      'head',
      5,
      fur,
      ci('base', 58, -132, 30),
      ca('base', 72, -126, 106, -114, 16, 10),
      sub(el('second', 76, -117, 20, 11, 12), 0.45),
      sub(el('extra', 108, -116, 7, 6.5), 0.4),
      ln('M104 -108Q94 -104 84 -106'),
    ),
    pc(
      'ear',
      'earN',
      6,
      lf('base', 64, -154, 72, -194, 24, -2),
      mk(lf('second', 65, -160, 71, -188, 13, -2)),
    ),
    px(
      'wing',
      'wingN',
      7,
      { surface: 'matte', role: 'hook' },
      ...wing(
        [-2, -124],
        [-40, -150],
        [-62, -180],
        [
          [-112, -204],
          [-114, -146],
          [-96, -100],
        ],
        [-52, -108],
        6.8,
        5.4,
        150,
      ),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [58, -140],
      [78, -138],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [62, -132],
  mouth: [100, -108],
  center: [-16, -120],
  motion: motion('hover', 'swoop', 0.45, 0.04),
  anatomy: ['wings', 'jaws', 'floating', 'claws'],
  hook: 'charcoal wings spread wide in a glide, strutted with glowing ember finger bones, under a flame-coloured mane',
});

export default {
  provenance: provenance('content/families/bonfox/brief.ts', 'P01', 1),
  arts: [bonfox, bonflare],
} satisfies FormArtModule;
