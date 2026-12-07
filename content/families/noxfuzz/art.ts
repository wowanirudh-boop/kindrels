import type { ArtPiece, EyeSpec, FormArtModule, Prim } from '../../../src/contracts/art';
import { aLeg, carapace, fangs, type XY } from '../../art/plans/arachnid';
import { ca, el, form, mk, motion, pa, pc, provenance, px, sub, tube, tuft } from '../../art/plans/kit';

const family = 'noxfuzz';
type S = 'base' | 'second' | 'accent' | 'extra';
/** Velvet purple, deep plum stripes and fangs, poison-green bristles, pink toe pads and leg rings. */
const palette = { base: '#8A3FA6', second: '#2E1838', accent: '#9EE34B', extra: '#F7B3D2' };
/** Basalt branch: basalt-dark plum, ash-lilac rings, ember orange, molten yellow glow. */
const cinder = { base: '#4A2C55', second: '#B9A3BE', accent: '#FF7A22', extra: '#FFD45A' };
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
    batch: 'T23c',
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

// Stage 1: a chubby fuzzy spiderling, mostly abdomen, on short stubby legs.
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
          [60, -58],
          [80, -88],
          [94, -60],
          [96, -22],
        ],
        7.5,
      ),
      ...farLeg(
        [
          [50, -58],
          [58, -94],
          [74, -62],
          [78, -26],
        ],
        7.5,
      ),
      ...farLeg(
        [
          [40, -58],
          [32, -94],
          [12, -64],
          [6, -28],
        ],
        7.5,
      ),
    ),
    px(
      'bristles',
      'tail1',
      2,
      { role: 'hook' },
      bristle('accent', [-14, -140], [-8, -172], 30),
      bristle('accent', [-52, -136], [-66, -166], 30),
      bristle('accent', [-82, -110], [-102, -126], 24),
    ),
    px(
      'abdomen',
      'tail1',
      3,
      { surface: 'fur', marking: STRIPES },
      el('base', -30, -86, 64, 58, -8),
      sub(tuft('base', [-80, -66], [-98, -56], 3, 20), 0.45),
    ),
    pc(
      'body',
      'body',
      4,
      ...carapace('base', 56, -60, 30, 22, -6),
      ...fangs('second', 'second', 76, -50, 0.75, 14),
    ),
    pc(
      'legs',
      'legBN',
      5,
      ...hairyLeg(
        [
          [24, -48],
          [2, -84],
          [-24, -48],
          [-34, -6],
        ],
        8.5,
        'extra',
        'extra',
        null,
      ),
      ...hairyLeg(
        [
          [38, -44],
          [36, -82],
          [18, -44],
          [12, -6],
        ],
        8.5,
        'extra',
        'extra',
        'base',
      ),
      ...hairyLeg(
        [
          [54, -42],
          [66, -80],
          [82, -44],
          [86, -6],
        ],
        8.5,
        'extra',
        'extra',
        'base',
      ),
      ...hairyLeg(
        [
          [64, -46],
          [88, -76],
          [100, -42],
          [102, -6],
        ],
        8.5,
        'extra',
        'extra',
        null,
      ),
    ),
    pc('head', 'head', 6, ...palp([78, -58], [94, -64], [100, -46], 6.5)),
  ],
  eyes: eyes([60, -74], [74, -72], 'round', 'accent'),
  head: [56, -66],
  mouth: [80, -40],
  center: [-20, -80],
  hook: 'three poison-green bristle tufts sprouting from a big fuzzy purple abdomen',
  attack: 'pounce',
  dx: 0,
});

// Stage 2: threat pose. The front of the body lifts, the first legs rear high, fangs show.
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
          [50, -104],
          [60, -170],
          [86, -198],
          [98, -180],
        ],
        7.5,
      ),
      ...farLeg(
        [
          [44, -98],
          [72, -140],
          [94, -124],
          [100, -98],
        ],
        7.5,
      ),
      ...farLeg(
        [
          [28, -90],
          [10, -132],
          [-12, -82],
          [-16, -26],
        ],
        7.5,
      ),
      ...farLeg(
        [
          [20, -88],
          [-22, -124],
          [-56, -82],
          [-68, -26],
        ],
        7.5,
      ),
    ),
    px(
      'bristles',
      'tail1',
      2,
      { role: 'hook' },
      bristle('accent', [-6, -112], [6, -144], 26),
      bristle('accent', [-40, -122], [-44, -158], 30),
      bristle('accent', [-76, -110], [-94, -140], 28),
      bristle('accent', [-90, -84], [-110, -94], 22),
    ),
    px(
      'abdomen',
      'tail1',
      3,
      { surface: 'fur', marking: { ...STRIPES, n: 4, angle: -10 } },
      el('base', -42, -74, 56, 46, 12),
    ),
    pc(
      'body',
      'body',
      4,
      ...carapace('base', 38, -98, 32, 24, -26),
      ...fangs('second', 'second', 64, -84, 0.85, 20),
    ),
    pc(
      'legs',
      'legBN',
      5,
      ...hairyLeg(
        [
          [14, -82],
          [-28, -116],
          [-62, -64],
          [-74, -6],
        ],
        8.5,
        'extra',
        'extra',
        'base',
      ),
      ...hairyLeg(
        [
          [26, -84],
          [16, -126],
          [-4, -66],
          [-8, -6],
        ],
        8.5,
        'extra',
        'extra',
        'base',
      ),
      ...hairyLeg(
        [
          [48, -84],
          [80, -124],
          [102, -98],
          [108, -68],
        ],
        8.5,
        'extra',
        'extra',
        null,
      ),
      ...hairyLeg(
        [
          [56, -94],
          [72, -166],
          [98, -194],
          [108, -170],
        ],
        8.5,
        'extra',
        'extra',
        null,
      ),
    ),
    pc('head', 'head', 6, ...palp([62, -96], [84, -102], [92, -80], 6.5)),
  ],
  eyes: eyes([42, -114], [56, -120], 'round', 'accent'),
  head: [40, -104],
  mouth: [70, -64],
  center: [-30, -80],
  hook: 'four green bristle tufts along the abdomen; the front legs reared high in warning',
  attack: 'pounce',
  dx: -2,
});

// Stage 3: the hair flick. Abdomen turned up and back, the hind legs kicking a cloud of bristles;
// a green mane over the carapace, fangs bared.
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
          [58, -62],
          [80, -100],
          [94, -62],
          [96, -22],
        ],
        8,
      ),
      ...farLeg(
        [
          [48, -66],
          [58, -110],
          [78, -70],
          [82, -26],
        ],
        8,
      ),
      ...farLeg(
        [
          [30, -72],
          [16, -116],
          [-4, -74],
          [-10, -28],
        ],
        8,
      ),
      ...farLeg(
        [
          [18, -80],
          [-18, -150],
          [-58, -176],
          [-84, -200],
        ],
        8,
      ),
    ),
    px(
      'cloud',
      'tail2',
      2,
      { role: 'hook' },
      bristle('accent', [-84, -170], [-108, -214], 34),
      bristle('accent', [-94, -150], [-122, -168], 30),
      bristle('accent', [-62, -178], [-62, -226], 32),
    ),
    px(
      'abdomen',
      'tail1',
      3,
      { surface: 'fur', marking: { ...STRIPES, n: 4, angle: -50 } },
      el('base', -46, -128, 54, 44, 40),
    ),
    pc(
      'body',
      'body',
      4,
      ...carapace('base', 44, -72, 36, 26, 6),
      ...fangs('second', 'second', 76, -58, 1, 24),
    ),
    px(
      'mane',
      'crest',
      5,
      { role: 'feature' },
      bristle('accent', [24, -92], [8, -124], 30),
      bristle('accent', [48, -96], [50, -128], 26),
    ),
    pc(
      'legs',
      'legBN',
      6,
      // The hind leg kicked up and back, flicking hairs off the abdomen.
      ...hairyLeg(
        [
          [14, -70],
          [-34, -112],
          [-80, -96],
          [-106, -134],
        ],
        9,
        'extra',
        'extra',
        null,
      ),
      ...hairyLeg(
        [
          [30, -62],
          [12, -112],
          [-14, -56],
          [-20, -6],
        ],
        9,
        'extra',
        'extra',
        'base',
      ),
      ...hairyLeg(
        [
          [50, -56],
          [64, -104],
          [88, -56],
          [94, -6],
        ],
        9,
        'extra',
        'extra',
        'base',
      ),
      ...hairyLeg(
        [
          [62, -58],
          [88, -94],
          [100, -52],
          [102, -6],
        ],
        9,
        'extra',
        'extra',
        null,
      ),
    ),
    pc('head', 'head', 7, ...palp([70, -68], [94, -74], [102, -52], 7)),
  ],
  eyes: { ...eyes([50, -86], [64, -84], 'stern', 'accent'), size: 21 },
  head: [46, -78],
  mouth: [80, -30],
  center: [-30, -110],
  hook: 'abdomen turned up while the hind legs kick a cloud of green bristles off it',
  attack: 'slam',
  dx: 0,
});

/** Glowing fissures across the basalt abdomen. */
const cracks = (pts: [number, number, number][][]): Prim[] => pts.map((p) => mk(pa('extra', tube(p))));

// Branch: low, wide and heavy; legs splayed flat, ember cracks, ember-tipped tufts.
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
          [66, -54],
          [92, -80],
          [108, -56],
          [112, -24],
        ],
        8.5,
      ),
      ...farLeg(
        [
          [50, -56],
          [62, -86],
          [86, -62],
          [92, -28],
        ],
        8.5,
      ),
      ...farLeg(
        [
          [30, -56],
          [8, -86],
          [-20, -62],
          [-28, -28],
        ],
        8.5,
      ),
    ),
    px(
      'embers',
      'tail1',
      2,
      { role: 'hook' },
      bristle('accent', [-8, -110], [0, -150], 28, false),
      bristle('accent', [-46, -118], [-50, -160], 32, false),
      bristle('accent', [-84, -104], [-104, -140], 28, false),
    ),
    px(
      'abdomen',
      'tail1',
      3,
      { surface: 'fur' },
      el('base', -34, -66, 60, 44, -4),
      ...cracks([
        [
          [-88, -98, 6],
          [-74, -80, 6],
          [-80, -62, 6],
          [-64, -44, 5.8],
        ],
        [
          [-40, -108, 6],
          [-30, -88, 6],
          [-40, -70, 6],
          [-24, -48, 5.8],
        ],
      ]),
    ),
    pc(
      'body',
      'body',
      4,
      ...carapace('base', 54, -56, 36, 24, -2),
      ...fangs('second', 'accent', 80, -44, 0.85, 16),
    ),
    pc(
      'legs',
      'legBN',
      5,
      ...hairyLeg(
        [
          [14, -46],
          [-30, -76],
          [-72, -40],
          [-94, -6],
        ],
        9.5,
        'second',
        'accent',
        null,
      ),
      ...hairyLeg(
        [
          [30, -42],
          [6, -76],
          [-28, -40],
          [-46, -6],
        ],
        9.5,
        'second',
        'accent',
        'base',
      ),
      ...hairyLeg(
        [
          [54, -40],
          [72, -76],
          [100, -40],
          [110, -6],
        ],
        9.5,
        'second',
        'accent',
        'base',
      ),
      ...hairyLeg(
        [
          [70, -44],
          [98, -68],
          [110, -38],
          [112, -6],
        ],
        9.5,
        'second',
        'accent',
        null,
      ),
    ),
    pc('head', 'head', 6, ...palp([76, -54], [96, -58], [102, -38], 7)),
  ],
  eyes: eyes([58, -70], [72, -68], 'stern', 'extra'),
  head: [56, -62],
  mouth: [84, -26],
  center: [-30, -70],
  hook: 'ember-tipped bristle tufts and glowing cracks on a heavy basalt abdomen',
  attack: 'slam',
  dx: -6,
});

export default {
  provenance: provenance('content/families/noxfuzz/brief.ts', 'T23c', 2),
  arts: [noxfuzz, noxbristle, noxdread, noxcinder],
} satisfies FormArtModule;
