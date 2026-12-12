import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ca, ci, el, form, jointLeg, lw, motion, pc, po, provenance, px, sub } from '../../art/plans/kit';

const family = 'rimspark';
/** Slate-blue stone, charcoal magnetite, yellow spark, pale slate legs and underside. */
const palette = { base: '#5E7FA6', second: '#B4C6DC', accent: '#FFD84A', extra: '#3A3F4E' };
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
    spikes.push(po('extra', ...P(u - 0.1, -0.4, u, -0.66, u + 0.1, -0.4)));
  }
  return [
    ...spikes,
    po(
      'extra',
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
    sub(po('extra', ...P(0.42, -0.5, 1.04, -0.46, 1.24, -0.3, 1.16, -0.1, 0.5, -0.06)), 0.5),
    sub(po('extra', ...P(0.5, 0.08, 1.14, 0.14, 1.26, 0.3, 1.1, 0.46, 0.42, 0.48)), 0.5),
    lw(`M${L(-0.28, -0.5).join(' ')}L${L(0.02, -0.02).join(' ')}L${L(-0.3, 0.48).join(' ')}`, 0.7),
    lw(`M${L(0.02, -0.02).join(' ')}L${L(0.44, 0).join(' ')}`, 0.6),
    sub(ci('second', ...(L(0.46, -0.3) as [number, number]), r1(Math.max(8, s * 0.15))), 0.45),
    sub(spark(sp[0] as number, sp[1] as number, s * 0.3), 0.4),
  ];
}

/** A walking leg: jointed segments through hip, knee, ankle and a pointed tip. */
const leg = (fill: 'base' | 'second', pts: XY[], r: number) => jointLeg(fill, pts, r);

/** A short stone spike on the carapace rim. */
const spike = (x: number, y: number, ang: number, l = 16) => {
  const a = (ang * Math.PI) / 180;
  const [c, n] = [Math.cos(a), Math.sin(a)];
  return sub(
    po('base', r1(x - n * 9), r1(y + c * 9), r1(x + c * l), r1(y + n * l), r1(x + n * 9), r1(y - c * 9)),
    0.45,
  );
};

const rimspark = form({
  id: 'rimspark',
  family,
  plan: 'crustacean',
  surface: 'stone',
  cls: 'm',
  palette,
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...leg(
        'base',
        [
          [-58, -78],
          [-100, -124],
          [-118, -62],
          [-122, -8],
        ],
        10,
      ),
      ...leg(
        'base',
        [
          [50, -72],
          [88, -110],
          [104, -54],
          [106, -8],
        ],
        10,
      ),
    ),
    px(
      'clawF',
      'armF',
      2,
      { surface: 'metal' },
      ca('base', 58, -66, 92, -58, 12, 11),
      ...blockClaw(116, -60, 38, -6, 0),
    ),
    px(
      'body',
      'body',
      3,
      { ...stone, belly: { fill: 'second', depth: 0.14 } },
      ...[
        [-84, -112, -150],
        [-52, -146, -120],
        [-4, -162, -92],
        [42, -156, -66],
      ].map(([x, y, a]) => spike(x as number, y as number, a as number)),
      po(
        'base',
        -98,
        -62,
        -92,
        -104,
        -64,
        -140,
        -22,
        -162,
        26,
        -162,
        64,
        -142,
        92,
        -108,
        100,
        -74,
        84,
        -52,
        -82,
        -50,
      ),
      sub(po('base', -30, -152, 22, -154, 40, -118, -8, -104, -44, -118), 0.5),
      sub(po('base', -84, -100, -58, -132, -38, -116, -50, -82, -80, -74), 0.5),
      sub(po('base', 30, -114, 50, -146, 84, -104, 70, -82), 0.5),
      lw('M-8 -104L-14 -62', 0.7),
      lw('M40 -118L46 -64', 0.6),
      sub(el('second', 86, -110, 14, 17), 0.45),
      lw('M80 -122L79 -98', 0.6),
      lw('M90 -124L91 -98', 0.6),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...leg(
        'second',
        [
          [-72, -66],
          [-114, -100],
          [-134, -50],
          [-140, -8],
        ],
        10.5,
      ),
      ...leg(
        'second',
        [
          [-44, -58],
          [-80, -90],
          [-94, -44],
          [-98, -8],
        ],
        10.5,
      ),
      ...leg(
        'second',
        [
          [-12, -54],
          [-38, -82],
          [-48, -40],
          [-50, -8],
        ],
        10.5,
      ),
      ...leg(
        'second',
        [
          [36, -54],
          [62, -84],
          [72, -42],
          [70, -8],
        ],
        10.5,
      ),
    ),
    px(
      'claw',
      'armN',
      5,
      { surface: 'metal', role: 'hook' },
      ca('base', 84, -58, 118, -86, 14, 13),
      sub(ca('base', 118, -86, 118, -126, 13, 12), 0.45),
      ...blockClaw(120, -166, 48, -62, 2),
    ),
    px('head', 'head', 6, stone, ca('base', 50, -150, 46, -184, 8, 8), ca('base', 74, -140, 78, -174, 8, 8)),
  ],
  eyes: {
    style: 'round',
    at: [
      [44, -192],
      [80, -182],
    ],
    size: 31,
    iris: 'accent',
  },
  head: [62, -170],
  mouth: [86, -106],
  center: [0, -100],
  k: 0.73,
  dx: -8,
  motion: motion('breathe', 'strike', 0.5, 0.03),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'two blocky magnetite claws, the near one raised high with a yellow spark between its pincer tips',
});

export default {
  provenance: provenance('content/families/rimspark/brief.ts', 'P12', 1),
  arts: growingStages([rimspark], ['flashrim', 18, 0.9707, 1, 0, 'm'], ['rimvolt', 4, 1, -3, 0, 'xs']),
} satisfies FormArtModule;
