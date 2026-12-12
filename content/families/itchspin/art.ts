import type { ArtPiece, FormArtModule, Prim } from '../../../src/contracts/art';
import { aLeg, type XY } from '../../art/plans/arachnid';
import { growingStages } from '../../art/plans/growth';
import { ca, ci, el, form, lw, mk, motion, pa, pc, provenance, px, sub, tuft } from '../../art/plans/kit';

const family = 'itchspin';
/** Velvet red body, cream bristle tufts and silk, dark plum-brown mouthparts, lilac irritant puffs. */
const palette = { base: '#C8343A', second: '#F3E3C6', accent: '#3E1A22', extra: '#B884E6' };
const r1 = (v: number) => Math.round(v);

/** Pulls leg pieces in towards x = 0 (positions only, radii kept), so the form fits the canvas. */
function legsX(pieces: ArtPiece[], kx: number): ArtPiece[] {
  return pieces.map((p) =>
    p.id.startsWith('legs')
      ? {
          ...p,
          prims: p.prims.map((q) => {
            if (typeof q.d === 'string') return q;
            const d = [...q.d];
            if (q.k === 'capsule') {
              d[0] = r1((d[0] as number) * kx);
              d[2] = r1((d[2] as number) * kx);
            } else d[0] = r1((d[0] as number) * kx);
            return { ...q, d };
          }),
        }
      : p,
  );
}

/** A cream bristle tuft with a lilac irritant puff drifting off its tip. */
const bristle = (base: XY, tip: XY, spread: number): Prim => tuft('second', base, tip, 3, spread);
const puff = (x: number, y: number, r: number): Prim => sub(ci('extra', x, y, r), 0.4);

/**
 * The mite's mouthparts: a small dark snout (the gnathosoma) at the front of the round body, with
 * two short palps hanging under it. No waist: the body is one fused round.
 */
function snout(x: number, y: number, s: number, tilt = 0): Prim[] {
  const t = (tilt * Math.PI) / 180;
  const P = (u: number, v: number): XY => [
    r1(x + u * Math.cos(t) - v * Math.sin(t)),
    r1(y + u * Math.sin(t) + v * Math.cos(t)),
  ];
  const [a, b] = P(4 * s, 10 * s);
  const [c, d] = P(14 * s, 22 * s);
  const [e, f] = P(16 * s, 4 * s);
  const [g, h] = P(28 * s, 14 * s);
  return [
    el('accent', x, y, 20 * s, 15 * s, tilt),
    sub(ca('accent', a, b, c, d, 6.5 * s, 5.5 * s), 0.45),
    sub(ca('accent', e, f, g, h, 6.5 * s, 5.5 * s), 0.45),
  ];
}

/**
 * The piercing stylet: a cream spike jutting from the snout along `deg`, `len` long, with two pairs
 * of back-swept barbs, the mite's stinging mouthpart.
 */
function stylet(x: number, y: number, len: number, deg: number): Prim {
  const t = (deg * Math.PI) / 180;
  const P = (u: number, v: number) =>
    `${r1(x + u * Math.cos(t) - v * Math.sin(t))} ${r1(y + u * Math.sin(t) + v * Math.cos(t))}`;
  const L = len;
  return pa(
    'second',
    `M${P(0, -7)}L${P(L * 0.36, -6)}L${P(L * 0.26, -12)}L${P(L * 0.6, -5.5)}L${P(L * 0.52, -11)}L${P(L, 0)}L${P(L * 0.52, 11)}L${P(L * 0.6, 5.5)}L${P(L * 0.26, 12)}L${P(L * 0.36, 6)}L${P(0, 7)}Z`,
  );
}

/** Velvet creases: two soft interior arcs on the plush body. */
const creases = (x: number, y: number, rx: number, ry: number): Prim[] => [
  lw(
    `M${r1(x - rx * 0.7)} ${r1(y - ry * 0.35)}Q${r1(x - rx * 0.2)} ${r1(y - ry * 0.05)} ${r1(x + rx * 0.35)} ${r1(y - ry * 0.45)}`,
    0.5,
  ),
  lw(
    `M${r1(x - rx * 0.55)} ${r1(y + ry * 0.25)}Q${r1(x)} ${r1(y + ry * 0.5)} ${r1(x + rx * 0.55)} ${r1(y + ry * 0.2)}`,
    0.5,
  ),
];

/* Itchspin: a tiny plush red velvet mite, one round body, short splayed legs, bristle tufts. */
const itchspin = form({
  id: 'itchspin',
  family,
  plan: 'arachnid',
  cls: 'xs',
  palette,
  surface: 'fur',
  pieces: legsX(
    [
      pc(
        'legsF',
        'legBF',
        1,
        ...aLeg(
          'base',
          [
            [40, -66],
            [86, -96],
            [112, -66],
            [122, -36],
          ],
          6,
        ),
        ...aLeg(
          'base',
          [
            [22, -64],
            [52, -92],
            [76, -60],
            [80, -32],
          ],
          6,
        ),
        ...aLeg(
          'base',
          [
            [-30, -64],
            [-62, -90],
            [-84, -60],
            [-88, -34],
          ],
          6,
        ),
        ...aLeg(
          'base',
          [
            [-48, -66],
            [-92, -92],
            [-114, -62],
            [-120, -36],
          ],
          6,
        ),
      ),
      px(
        'body',
        'body',
        3,
        { belly: { fill: 'accent', depth: 0.16 } },
        el('base', -6, -92, 78, 70, -4),
        ...creases(-6, -92, 78, 70),
      ),
      pc('snout', 'head', 3, ...snout(72, -64, 1, 20)),
      pc('stylet', 'head', 6, stylet(86, -60, 36, 14)),
      px(
        'bristles',
        'crest',
        4,
        { role: 'hook' },
        bristle([-60, -140], [-84, -178], 30),
        bristle([-14, -156], [-16, -196], 32),
        bristle([34, -144], [52, -180], 28),
        puff(-92, -190, 8),
        puff(60, -192, 7),
      ),
      pc(
        'legsN',
        'legBN',
        5,
        ...aLeg(
          'base',
          [
            [44, -48],
            [96, -76],
            [118, -40],
            [124, -6],
          ],
          7.5,
          { band: 'second' },
        ),
        ...aLeg(
          'base',
          [
            [18, -38],
            [56, -62],
            [72, -30],
            [74, -6],
          ],
          7.5,
          { band: 'second' },
        ),
        ...aLeg(
          'base',
          [
            [-30, -38],
            [-66, -62],
            [-80, -30],
            [-80, -6],
          ],
          7.5,
          { band: 'second' },
        ),
        ...aLeg(
          'base',
          [
            [-56, -46],
            [-102, -72],
            [-118, -38],
            [-122, -6],
          ],
          7.5,
          { band: 'second' },
        ),
      ),
    ],
    0.86,
  ),
  eyes: {
    style: 'bead',
    at: [
      [44, -98],
      [60, -88],
    ],
    size: 18,
  },
  head: [62, -90],
  mouth: [96, -52],
  center: [-6, -92],
  motion: motion('breathe', 'pounce', 0.6, 0.03),
  anatomy: ['legs', 'jaws', 'stinger'],
  hook: 'one round plush velvet-red body with no waist, cream bristle tufts puffing lilac irritant dust',
});

/**
 * The silk tent: a pale draped dome with scalloped hems hanging to the ground and a few folds; the
 * mite sits on its crown.
 */
function tent(): Prim[] {
  return [
    pa(
      'second',
      'M-116 -2Q-102 -16 -98 -48Q-88 -112 0 -124Q88 -112 98 -48Q102 -16 116 -2Q92 -12 72 -2Q50 -14 26 -2Q0 -12 -26 -2Q-50 -14 -72 -2Q-92 -12 -116 -2Z',
    ),
    lw('M-60 -104Q-80 -54 -88 -10', 0.5),
    lw('M-22 -120Q-30 -60 -34 -10', 0.5),
    lw('M22 -120Q30 -60 34 -10', 0.5),
    lw('M60 -104Q80 -54 88 -10', 0.5),
    lw('M-96 -28Q0 -54 96 -28', 0.45),
    lw('M-92 -52Q0 -82 92 -52', 0.45),
  ];
}

/* Itchweaver: a spider-mite matriarch sitting on top of its silk tent; the silhouette is a dome. */
const itchweaver = form({
  id: 'itchweaver',
  family,
  plan: 'arachnid',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: legsX(
    [
      px('tent', 'tail1', 1, { role: 'hook', surface: 'matte' }, ...tent()),
      pc(
        'brood',
        'tail1',
        1,
        sub(el('base', -60, -40, 16, 12, -8), 0.45),
        sub(el('base', 0, -28, 16, 12, 4), 0.45),
        sub(el('base', 64, -46, 15, 11, 10), 0.45),
        sub(el('base', -28, -74, 14, 10, 0), 0.45),
        sub(el('base', 30, -86, 14, 10, 0), 0.45),
      ),
      pc(
        'legsF',
        'legBF',
        2,
        ...aLeg(
          'base',
          [
            [34, -146],
            [80, -168],
            [104, -128],
            [112, -92],
          ],
          6,
        ),
        ...aLeg(
          'base',
          [
            [-44, -146],
            [-90, -166],
            [-112, -124],
            [-116, -88],
          ],
          6,
        ),
      ),
      px(
        'body',
        'body',
        3,
        { belly: { fill: 'accent', depth: 0.14 } },
        el('base', -4, -162, 78, 50, -4),
        mk(el('accent', -44, -160, 17, 14, -10)),
        mk(el('accent', 24, -164, 15, 13, 0)),
        lw('M-60 -186Q-4 -200 52 -190', 0.5),
      ),
      pc(
        'bristles',
        'crest',
        4,
        bristle([-44, -202], [-60, -230], 26),
        bristle([10, -208], [16, -236], 26),
        puff(40, -230, 7),
      ),
      pc('snout', 'head', 3, ...snout(74, -142, 0.95, 20)),
      pc('stylet', 'head', 6, stylet(87, -138, 30, 14)),
      pc(
        'legsN',
        'legBN',
        5,
        ...aLeg(
          'base',
          [
            [40, -136],
            [90, -150],
            [108, -116],
            [104, -78],
          ],
          7.5,
          { band: 'second' },
        ),
        ...aLeg(
          'base',
          [
            [16, -126],
            [50, -138],
            [62, -104],
            [56, -90],
          ],
          7.5,
          { band: 'second' },
        ),
        ...aLeg(
          'base',
          [
            [-30, -126],
            [-66, -138],
            [-78, -106],
            [-72, -90],
          ],
          7.5,
          { band: 'second' },
        ),
        ...aLeg(
          'base',
          [
            [-58, -136],
            [-102, -148],
            [-118, -114],
            [-114, -76],
          ],
          7.5,
          { band: 'second' },
        ),
      ),
    ],
    0.9,
  ),
  eyes: {
    style: 'bead',
    at: [
      [46, -170],
      [60, -160],
    ],
    size: 18,
  },
  head: [58, -152],
  mouth: [90, -120],
  center: [0, -110],
  motion: motion('breathe', 'pounce', 0.45, 0.025),
  anatomy: ['legs', 'jaws', 'stinger'],
  hook: 'a red spider-mite matriarch with two dark side blotches, sitting on top of a pale draped silk tent',
});

/* Itchpounce: a big plush velvet mite rearing up, front legs raised to quest, a fluffy crest. */
const itchpounce = form({
  id: 'itchpounce',
  family,
  plan: 'arachnid',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: legsX(
    [
      pc(
        'legsF',
        'legBF',
        1,
        ...aLeg(
          'base',
          [
            [30, -130],
            [52, -186],
            [86, -214],
            [104, -200],
          ],
          6,
        ),
        ...aLeg(
          'base',
          [
            [-10, -70],
            [-20, -100],
            [-44, -66],
            [-48, -30],
          ],
          6,
        ),
        ...aLeg(
          'base',
          [
            [-50, -60],
            [-92, -86],
            [-112, -56],
            [-118, -28],
          ],
          6,
        ),
      ),
      px(
        'body',
        'body',
        3,
        { belly: { fill: 'accent', depth: 0.16 } },
        el('base', -22, -96, 82, 64, -34),
        ...creases(-22, -96, 70, 56),
      ),
      pc('snout', 'head', 3, ...snout(54, -148, 1.05, -30)),
      pc('stylet', 'head', 6, stylet(70, -150, 36, 12)),
      px(
        'bristles',
        'crest',
        4,
        { role: 'hook' },
        bristle([-6, -150], [-10, -200], 40),
        bristle([-52, -128], [-80, -168], 36),
        bristle([-82, -86], [-122, -104], 30),
        puff(-24, -212, 8),
        puff(-98, -176, 7),
      ),
      pc(
        'legsN',
        'legBN',
        5,
        ...aLeg(
          'base',
          [
            [38, -112],
            [78, -158],
            [112, -168],
            [120, -142],
          ],
          8,
          { band: 'second' },
        ),
        ...aLeg(
          'base',
          [
            [20, -66],
            [58, -84],
            [72, -46],
            [76, -6],
          ],
          8,
          { band: 'second' },
        ),
        ...aLeg(
          'base',
          [
            [-24, -46],
            [-48, -76],
            [-66, -40],
            [-70, -6],
          ],
          8,
          { band: 'second' },
        ),
        ...aLeg(
          'base',
          [
            [-64, -48],
            [-108, -64],
            [-122, -32],
            [-122, -6],
          ],
          8,
          { band: 'second' },
        ),
      ),
    ],
    0.88,
  ),
  eyes: {
    style: 'bead',
    at: [
      [26, -146],
      [38, -134],
    ],
    size: 20,
  },
  head: [36, -138],
  mouth: [70, -142],
  center: [-22, -96],
  motion: motion('bob', 'pounce', 0.6, 0.035),
  anatomy: ['legs', 'jaws', 'stinger'],
  hook: 'a big plush velvet mite rearing with front legs raised, a fluffy cream bristle crest puffing lilac dust',
});

export default {
  provenance: provenance('content/families/itchspin/brief.ts', 'T23c', 2),
  arts: growingStages([itchspin, itchweaver, itchpounce], ['itchwhirl', 3, 0.9706, -5, 0, 'm']),
} satisfies FormArtModule;
