import type { ArtPiece, EyeSpec, FormArtModule, Prim } from '../../../src/contracts/art';
import { aLeg, carapace, fangs, type XY } from '../../art/plans/arachnid';
import {
  ca,
  el,
  form,
  lf,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  strata,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'noxfuzz';
type S = 'base' | 'second' | 'accent' | 'extra';
/** Velvet purple, deep plum stripes and fangs, poison-green bristles, pink toe pads and leg rings. */
const palette = { base: '#8A3FA6', second: '#2E1838', accent: '#9EE34B', extra: '#F7B3D2' };
/** Basalt branch: the same violet a shade darker, basalt-ash crust, ember orange, molten yellow glow. */
const cinder = { base: '#7C3896', second: '#2C1C26', accent: '#FF7A22', extra: '#FFD45A' };
const rd = Math.round;

/**
 * A thick hairy tarantula leg: bent capsules, a pale ring below the knee, a toe pad, and on the
 * near side a tuft of hair standing off the femur.
 */
function hairyLeg(pts: XY[], r: number, ring: S, toe: S, hair: S | null): Prim[] {
  const out = aLeg('base', pts, r, { claw: toe });
  const [k, j] = [pts[1], pts[2]] as [XY, XY];
  const at = (u: number): [number, number] => [rd(k[0] + (j[0] - k[0]) * u), rd(k[1] + (j[1] - k[1]) * u)];
  const rr = Math.max(5.6, r * 0.88 + 0.8);
  // A short pale ring just below the knee.
  out.splice(2, 0, sub(ca(ring, ...at(0.12), ...at(0.26), rr, rr * 0.95), 0.45));
  if (hair) {
    const [a, b] = pts as [XY, XY];
    const m: XY = [rd((a[0] + b[0]) / 2), rd((a[1] + b[1]) / 2)];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    let nx = (b[1] - a[1]) / d;
    let ny = -(b[0] - a[0]) / d;
    if (ny > 0) [nx, ny] = [-nx, -ny];
    out.push(sub(tuft(hair, m, [rd(m[0] + nx * 16), rd(m[1] + ny * 16)], 3, r * 2.2), 0.45));
  }
  return out;
}
const farLeg = (pts: XY[], r: number) => aLeg('base', pts, r);

/** A pedipalp: a short, thick feeler with a dark tip. */
const palp = (a: XY, b: XY, c: XY, r: number): Prim[] => [
  ca('base', a[0], a[1], b[0], b[1], r, r),
  sub(ca('base', b[0], b[1], c[0], c[1], r, r * 0.85), 0.45),
];

/** A bristle tuft on the abdomen (the urticating hairs). */
const bristle = (fill: S, b: XY, t: XY, spread: number, soft = true) => tuft(fill, b, t, 3, spread, soft);

const STRIPES = { kind: 'stripes', fill: 'second', n: 3, size: 0.12, angle: -20 } as const;

interface Nox {
  id: string;
  cls: 'xs' | 's' | 'm';
  pal: typeof palette;
  pieces: ArtPiece[];
  eyes: EyeSpec;
  head: XY;
  mouth: XY;
  center: XY;
  hook: string;
  attack: 'pounce' | 'slam';
  anatomy?: ('legs' | 'jaws')[];
  dx?: number;
}
const nox = (o: Nox) =>
  form({
    id: o.id,
    family,
    plan: 'arachnid',
    cls: o.cls,
    palette: o.pal,
    surface: 'fur',
    batch: 'ART2-C',
    pieces: o.pieces,
    eyes: o.eyes,
    head: o.head,
    mouth: o.mouth,
    center: o.center,
    motion: motion('breathe', o.attack, 0.55, 0.03),
    anatomy: o.anatomy ?? ['legs', 'jaws'],
    hook: o.hook,
    dx: o.dx ?? 0,
  });

const eyes = (a: XY, b: XY, style: EyeSpec['style'], iris: S): EyeSpec => ({
  style,
  at: [a, b],
  size: 20,
  iris,
});

/**
 * The urticating hair patch: a green pad on the top rear of the abdomen (clipped to it) with
 * bristle tufts standing out of it, `len` long, fanned between the given tips.
 */
const patch = (fill: S, c: XY, rx: number, ry: number, tilt: number): Prim =>
  mk(el(fill, c[0], c[1], rx, ry, tilt));

/** A crown spike: one long pointed bristle from `b` to `t`, `w` wide. */
const spike = (fill: S, b: XY, t: XY, w: number, first = false): Prim =>
  first ? lf(fill, b[0], b[1], t[0], t[1], w, 0) : sub(lf(fill, b[0], b[1], t[0], t[1], w, 0), 0.45);

// Stage 1: a chubby fuzzy spiderling, mostly a round abdomen with three small green tufts.
const noxfuzz = nox({
  id: 'noxfuzz',
  cls: 'xs',
  pal: palette,
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...farLeg(
        [
          [58, -58],
          [80, -86],
          [94, -58],
          [96, -22],
        ],
        8,
      ),
      ...farLeg(
        [
          [40, -60],
          [30, -92],
          [10, -62],
          [4, -26],
        ],
        8,
      ),
    ),
    px(
      'bristles',
      'tail1',
      2,
      { role: 'hook' },
      bristle('accent', [-20, -138], [-16, -164], 28),
      bristle('accent', [-54, -132], [-68, -156], 26),
      bristle('accent', [-82, -108], [-102, -122], 22),
    ),
    px(
      'abdomen',
      'tail1',
      3,
      { surface: 'fur', marking: STRIPES },
      el('base', -30, -84, 64, 58, -8),
      sub(tuft('base', [-80, -64], [-98, -54], 3, 20), 0.45),
      sub(tuft('base', [-60, -40], [-76, -24], 3, 20), 0.45),
    ),
    pc(
      'body',
      'body',
      4,
      ...carapace('base', 54, -58, 30, 24, -6),
      ...fangs('second', 'second', 74, -46, 0.75, 14),
    ),
    pc(
      'legs',
      'legBN',
      5,
      ...hairyLeg(
        [
          [24, -46],
          [4, -76],
          [-20, -44],
          [-28, -6],
        ],
        9,
        'extra',
        'extra',
        'base',
      ),
      ...hairyLeg(
        [
          [40, -42],
          [40, -76],
          [24, -42],
          [20, -6],
        ],
        9,
        'extra',
        'extra',
        null,
      ),
      ...hairyLeg(
        [
          [58, -40],
          [72, -74],
          [88, -42],
          [92, -6],
        ],
        9,
        'extra',
        'extra',
        'base',
      ),
    ),
    pc('head', 'head', 6, ...palp([76, -56], [92, -62], [98, -44], 6.5)),
  ],
  eyes: { ...eyes([58, -72], [74, -70], 'round', 'accent'), size: 24 },
  head: [58, -64],
  mouth: [78, -36],
  center: [-20, -80],
  hook: 'a round fuzzy purple spiderling with three small poison-green bristle tufts on its big abdomen',
  attack: 'pounce',
  dx: 0,
});

// Stage 2: the hair flick. The abdomen tips up and back, a big green urticating hair patch with
// long tufts on its rear, and a hind leg raised to brush hairs off it.
const noxbristle = nox({
  id: 'noxbristle',
  cls: 's',
  pal: palette,
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...farLeg(
        [
          [56, -50],
          [78, -82],
          [92, -52],
          [94, -20],
        ],
        8,
      ),
      ...farLeg(
        [
          [30, -60],
          [14, -100],
          [-14, -64],
          [-26, -24],
        ],
        8,
      ),
    ),
    px(
      'bristles',
      'tail2',
      2,
      { role: 'hook' },
      bristle('accent', [-40, -176], [-40, -214], 30),
      bristle('accent', [-70, -164], [-92, -196], 32),
      bristle('accent', [-90, -136], [-118, -150], 28),
    ),
    px(
      'abdomen',
      'tail1',
      3,
      { surface: 'fur' },
      el('base', -44, -128, 56, 46, -44),
      patch('accent', [-72, -166], 38, 26, -44),
    ),
    pc(
      'body',
      'body',
      4,
      ...carapace('base', 46, -52, 34, 26, 4),
      ...fangs('second', 'second', 70, -38, 0.85, 16),
    ),
    pc(
      'legs',
      'legBN',
      5,
      // The hind leg raised up and back to flick the hairs off the patch.
      ...hairyLeg(
        [
          [8, -62],
          [-24, -92],
          [-62, -80],
          [-100, -112],
        ],
        9,
        'extra',
        'extra',
        null,
      ),
      ...hairyLeg(
        [
          [24, -48],
          [8, -92],
          [-22, -50],
          [-34, -6],
        ],
        9,
        'extra',
        'extra',
        'base',
      ),
      ...hairyLeg(
        [
          [48, -40],
          [64, -78],
          [84, -42],
          [88, -6],
        ],
        9,
        'extra',
        'extra',
        'base',
      ),
      ...hairyLeg(
        [
          [62, -42],
          [88, -70],
          [102, -40],
          [104, -6],
        ],
        9,
        'extra',
        'extra',
        null,
      ),
    ),
    pc('head', 'head', 6, ...palp([68, -50], [90, -56], [98, -36], 6.5)),
  ],
  eyes: { ...eyes([50, -68], [64, -66], 'round', 'accent'), size: 22 },
  head: [50, -60],
  mouth: [74, -24],
  center: [-30, -100],
  hook: 'abdomen tipped up to show a big green hair patch with long bristle tufts, a hind leg raised to flick them',
  attack: 'pounce',
  dx: -2,
});

// Stage 3: the threat pose. Reared up on the hind legs, the front legs raised high over a crown
// of long green bristles on the carapace, fangs bared; the hair patch spread over the abdomen.
const noxdread = nox({
  id: 'noxdread',
  cls: 'm',
  pal: palette,
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...farLeg(
        [
          [42, -126],
          [50, -186],
          [80, -214],
          [96, -196],
        ],
        8.5,
      ),
      ...farLeg(
        [
          [16, -84],
          [-10, -124],
          [-34, -80],
          [-40, -26],
        ],
        8,
      ),
    ),
    px(
      'bristles',
      'tail2',
      2,
      { role: 'feature' },
      bristle('accent', [-64, -108], [-82, -142], 30),
      bristle('accent', [-90, -88], [-110, -104], 26),
    ),
    px(
      'abdomen',
      'tail1',
      3,
      { surface: 'fur' },
      el('base', -48, -70, 58, 48, 10),
      patch('accent', [-82, -98], 36, 26, 10),
    ),
    px(
      'crown',
      'crest',
      4,
      { role: 'hook' },
      spike('accent', [10, -116], [-28, -166], 16, true),
      spike('accent', [18, -124], [-4, -184], 16),
      spike('accent', [28, -128], [24, -196], 16),
      spike('accent', [38, -126], [52, -186], 15),
    ),
    pc(
      'body',
      'body',
      5,
      ...carapace('base', 34, -102, 38, 28, -30),
      ...fangs('second', 'second', 64, -88, 1, 22),
    ),
    pc(
      'legs',
      'legBN',
      6,
      ...hairyLeg(
        [
          [4, -76],
          [-34, -112],
          [-70, -62],
          [-82, -6],
        ],
        9.5,
        'extra',
        'extra',
        'base',
      ),
      ...hairyLeg(
        [
          [20, -80],
          [10, -122],
          [-8, -60],
          [-12, -6],
        ],
        9.5,
        'extra',
        'extra',
        'base',
      ),
      ...hairyLeg(
        [
          [44, -84],
          [70, -104],
          [80, -50],
          [86, -6],
        ],
        9.5,
        'extra',
        'extra',
        null,
      ),
      ...hairyLeg(
        [
          [54, -112],
          [74, -170],
          [102, -196],
          [112, -174],
        ],
        9.5,
        'extra',
        'extra',
        null,
      ),
    ),
    pc('head', 'head', 7, ...palp([60, -100], [86, -104], [94, -82], 7)),
  ],
  eyes: { ...eyes([38, -116], [54, -112], 'stern', 'accent'), size: 22 },
  head: [42, -106],
  mouth: [72, -62],
  center: [-30, -90],
  hook: 'reared up in threat, front legs raised high over a crown of long poison-green bristles',
  attack: 'slam',
  dx: -2,
});

/** Basalt crust bands across the abdomen and molten cracks between them. */
const cracks = (pts: [number, number, number][][]): Prim[] => pts.map((p) => mk(pa('extra', tube(p))));

/** An ember tuft: an orange bristle tuft with a molten-yellow core. */
const ember = (b: XY, t: XY, spread: number): Prim[] => [
  bristle('accent', b, t, spread, false),
  sub(
    tuft(
      'extra',
      b,
      [rd(b[0] + (t[0] - b[0]) * 0.6), rd(b[1] + (t[1] - b[1]) * 0.6)],
      3,
      spread * 0.6,
      false,
    ),
    0.4,
  ),
];

// Branch: low, wide and heavy on legs splayed flat; the same violet fur crusted with basalt ash,
// ember-tipped tufts, a glowing patch and molten cracks on the abdomen, ember toes.
const noxcinder = nox({
  id: 'noxcinder',
  cls: 'm',
  pal: cinder,
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...farLeg(
        [
          [66, -50],
          [94, -74],
          [112, -50],
          [118, -22],
        ],
        8.5,
      ),
      ...farLeg(
        [
          [30, -54],
          [6, -82],
          [-22, -58],
          [-30, -24],
        ],
        8.5,
      ),
    ),
    px(
      'embers',
      'tail1',
      2,
      { role: 'hook' },
      ...ember([-10, -100], [-2, -140], 28),
      ...ember([-46, -106], [-52, -150], 32),
      ...ember([-82, -92], [-108, -124], 28),
    ),
    px(
      'abdomen',
      'tail1',
      3,
      { surface: 'fur' },
      el('base', -36, -60, 64, 44, -4),
      ...strata('second', -100, 30, [-92, -50], 12, 5),
      patch('extra', [-50, -80], 22, 10, -4),
      ...cracks([
        [
          [-82, -76, 5.4],
          [-70, -64, 5.4],
          [-78, -50, 5.4],
        ],
        [
          [-24, -74, 5.4],
          [-14, -60, 5.4],
          [-22, -44, 5.4],
        ],
      ]),
    ),
    pc(
      'body',
      'body',
      4,
      ...carapace('base', 54, -52, 36, 24, -2, 'second'),
      ...fangs('second', 'accent', 80, -40, 0.85, 16),
    ),
    pc(
      'legs',
      'legBN',
      5,
      ...hairyLeg(
        [
          [14, -42],
          [-30, -70],
          [-74, -36],
          [-96, -6],
        ],
        9.5,
        'accent',
        'accent',
        null,
      ),
      ...hairyLeg(
        [
          [32, -38],
          [8, -70],
          [-26, -36],
          [-42, -6],
        ],
        9.5,
        'accent',
        'accent',
        'base',
      ),
      ...hairyLeg(
        [
          [56, -36],
          [74, -70],
          [102, -36],
          [112, -6],
        ],
        9.5,
        'accent',
        'accent',
        'base',
      ),
    ),
    pc('head', 'head', 6, ...palp([76, -50], [96, -54], [104, -34], 7)),
  ],
  eyes: eyes([58, -66], [72, -64], 'stern', 'extra'),
  head: [56, -58],
  mouth: [84, -22],
  center: [-30, -66],
  hook: 'low and wide on flat-splayed legs, violet fur crusted with basalt ash, ember-tipped tufts and glowing cracks',
  attack: 'slam',
  dx: 0,
});

export default {
  provenance: provenance('content/families/noxfuzz/brief.ts', 'ART2-C', 2),
  arts: [noxfuzz, noxbristle, noxdread, noxcinder],
} satisfies FormArtModule;
