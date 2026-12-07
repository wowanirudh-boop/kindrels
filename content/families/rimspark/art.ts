import type { FormArtModule } from '../../../src/contracts/art';
import { ca, el, form, lw, motion, po, provenance, px, sub } from '../../art/plans/kit';

const family = 'rimspark';
/** Slate-blue stone, charcoal magnetite, yellow spark, pale underside. */
const palette = { base: '#5E7FA6', second: '#3A3F4E', accent: '#FFD84A', extra: '#E4DCC8' };
const stone = { surface: 'stone' } as const;
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/** A yellow four-point spark. */
const spark = (x: number, y: number, r: number) =>
  po(
    'accent',
    x,
    y - r,
    x + r * 0.28,
    y - r * 0.28,
    x + r,
    y,
    x + r * 0.28,
    y + r * 0.28,
    x,
    y + r,
    x - r * 0.28,
    y + r * 0.28,
    x - r,
    y,
    x - r * 0.28,
    y - r * 0.28,
  );

/**
 * A magnetite block claw at (cx, cy), size s, pointing at `ang` degrees: a faceted palm, a fixed
 * lower finger, an upper dactyl, iron-filing spikes on the back and a spark in the gap.
 */
function blockClaw(cx: number, cy: number, s: number, ang: number, filings = 3) {
  const a = (ang * Math.PI) / 180;
  const c = Math.cos(a);
  const n = Math.sin(a);
  const L = (u: number, v: number): number[] => [r1(cx + (c * u - n * v) * s), r1(cy + (n * u + c * v) * s)];
  const P = (...uv: number[]) => {
    const out: number[] = [];
    for (let i = 0; i < uv.length; i += 2) out.push(...L(uv[i] as number, uv[i + 1] as number));
    return out;
  };
  const sp = L(1.34, 0.02);
  const spikes = [];
  for (let i = 0; i < filings; i++) {
    const u = -0.3 + i * 0.32;
    spikes.push(po('second', ...P(u - 0.1, -0.4, u, -0.66, u + 0.1, -0.4)));
  }
  return [
    ...spikes,
    po(
      'second',
      ...P(
        -0.56,
        -0.34,
        -0.38,
        -0.52,
        0.42,
        -0.52,
        0.58,
        -0.34,
        0.58,
        0.34,
        0.42,
        0.5,
        -0.38,
        0.5,
        -0.56,
        0.32,
      ),
    ),
    sub(po('second', ...P(0.42, -0.5, 1.04, -0.46, 1.24, -0.3, 1.16, -0.1, 0.5, -0.06)), 0.5),
    sub(po('second', ...P(0.5, 0.08, 1.14, 0.14, 1.26, 0.3, 1.1, 0.46, 0.42, 0.48)), 0.5),
    lw(`M${L(-0.28, -0.5).join(' ')}L${L(0.02, -0.02).join(' ')}L${L(-0.3, 0.48).join(' ')}`, 0.7),
    lw(`M${L(0.02, -0.02).join(' ')}L${L(0.44, 0).join(' ')}`, 0.6),
    sub(spark(sp[0] as number, sp[1] as number, s * 0.3), 0.4),
  ];
}

/** A crab walking leg: a thick upper segment, a seam at each joint and a pointed dactyl. */
const leg = (fill: 'base' | 'second', [a, b, c, d]: [XY, XY, XY, XY], r: number) => [
  ca(fill, a[0], a[1], b[0], b[1], r, r * 0.9),
  sub(ca(fill, b[0], b[1], c[0], c[1], r * 0.9, r * 0.75), 0.45),
  sub(ca(fill, c[0], c[1], d[0], d[1], r * 0.72, 7), 0.45),
];

const rimspark = form({
  id: 'rimspark',
  family,
  plan: 'crustacean',
  surface: 'stone',
  cls: 'm',
  palette,
  pieces: [
    px(
      'legsF',
      'legBF',
      1,
      stone,
      ...leg(
        'second',
        [
          [-30, -84],
          [-74, -118],
          [-96, -60],
          [-104, -8],
        ],
        10,
      ),
      ...leg(
        'second',
        [
          [30, -80],
          [62, -108],
          [78, -56],
          [82, -8],
        ],
        10,
      ),
    ),
    px(
      'clawF',
      'armF',
      2,
      { surface: 'metal' },
      ca('second', 40, -74, 76, -64, 12, 11),
      ...blockClaw(104, -62, 42, -6, 0),
    ),
    px(
      'body',
      'body',
      3,
      { ...stone, belly: { fill: 'extra', depth: 0.24 } },
      po(
        'base',
        -98,
        -70,
        -86,
        -110,
        -44,
        -136,
        4,
        -142,
        50,
        -134,
        82,
        -112,
        94,
        -84,
        82,
        -58,
        40,
        -46,
        -44,
        -46,
        -84,
        -54,
      ),
      sub(po('base', -80, -104, -42, -130, -10, -116, -48, -94), 0.5),
      sub(po('base', -4, -122, 34, -136, 64, -112, 24, -102), 0.5),
      sub(po('base', -56, -86, -14, -108, 22, -94, -16, -76), 0.5),
      lw('M64 -108L88 -84', 0.7),
      lw('M26 -96L60 -78', 0.6),
      sub(el('extra', 66, -58, 16, 10, -10), 0.45),
      lw('M58 -62L60 -50', 0.6),
      lw('M70 -64L72 -52', 0.6),
      sub(po('base', -60, -120, -50, -146, -34, -128), 0.45),
      sub(po('base', -20, -136, -4, -160, 12, -138), 0.45),
    ),
    px(
      'legs',
      'legBN',
      4,
      stone,
      ...leg(
        'base',
        [
          [-56, -66],
          [-106, -96],
          [-122, -44],
          [-130, -8],
        ],
        11,
      ),
      ...leg(
        'base',
        [
          [-22, -58],
          [-58, -84],
          [-70, -38],
          [-74, -8],
        ],
        11,
      ),
      ...leg(
        'base',
        [
          [22, -56],
          [44, -80],
          [50, -36],
          [46, -8],
        ],
        11,
      ),
    ),
    px(
      'claw',
      'armN',
      5,
      { surface: 'metal', role: 'hook' },
      ca('base', 54, -100, 80, -120, 13, 12),
      ...blockClaw(100, -152, 58, -42, 2),
    ),
    px(
      'head',
      'head',
      6,
      stone,
      ca('base', 24, -130, 20, -158, 8, 8),
      ca('base', 50, -128, 52, -156, 8, 8),
      lw('M70 -62L76 -50', 0.6),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [20, -164],
      [52, -162],
    ],
    size: 29,
    iris: 'accent',
  },
  head: [38, -140],
  mouth: [64, -54],
  center: [0, -90],
  k: 0.76,
  dx: -10,
  motion: motion('breathe', 'strike', 0.5, 0.03),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'two blocky magnetite claws, the near one raised high with a yellow spark between its pincer tips',
});

export default {
  provenance: provenance('content/families/rimspark/brief.ts', 'P12', 1),
  arts: [rimspark],
} satisfies FormArtModule;
