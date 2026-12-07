import type { FormArtModule, PaletteSlot, Prim } from '../../../src/contracts/art';
import {
  ca,
  claws,
  el,
  form,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

type P = [number, number];
const family = 'spindot';
const palette = { base: '#2F3470', second: '#CFC8F0', accent: '#FFE9A8', extra: '#8F78D8' };
const r1 = (v: number) => Math.round(v);
const pairs = (d: number[]): P[] => d.flatMap((v, i) => (i % 2 ? [] : [[v, d[i + 1] as number] as P]));

/** A jointed spider leg: tapering segments, each knee wrapped in a lilac band (near legs). */
const leg = (d: number[], r: number, band = true): Prim[] => {
  const pts = pairs(d);
  const out: Prim[] = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [a, b] = [pts[i] as P, pts[i + 1] as P];
    const ra = Math.max(6.4, r - i * 0.5);
    out.push(sub(ca('base', a[0], a[1], b[0], b[1], ra, Math.max(6.4, ra - 0.4)), i ? 0.45 : 0.6));
    if (band && i) {
      const t = 0.32;
      out.push(
        sub(ca('second', a[0], a[1], a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, ra + 0.6, ra), 0.45),
      );
    }
  }
  return out;
};

/** Far legs: one smooth tube each, unbanded, in shadow. */
const farLeg = (d: number[], r: number) => pa('base', tube(pairs(d).map(([x, y]) => [x, y, r])));

/** Constellation lines: straight bars 10 units wide between star points, one path. */
const bars = (pts: P[], links: number[]) => {
  let d = '';
  for (let k = 0; k < links.length; k += 2) {
    const [a, b] = [pts[links[k] as number] as P, pts[links[k + 1] as number] as P];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [nx, ny] = [(-(b[1] - a[1]) / l) * 6.5, ((b[0] - a[0]) / l) * 6.5];
    d += `M${r1(a[0] + nx)} ${r1(a[1] + ny)}L${r1(b[0] + nx)} ${r1(b[1] + ny)}L${r1(b[0] - nx)} ${r1(b[1] - ny)}L${r1(a[0] - nx)} ${r1(a[1] - ny)}Z`;
  }
  return mk(pa('second', d));
};

/** Four-point sparkle stars, one path. */
const stars = (pts: P[], r: number) =>
  pa(
    'accent',
    pts
      .map(([x, y]) => {
        const q = r * 0.24;
        return `M${x} ${y - r}Q${r1(x + q)} ${r1(y - q)} ${x + r} ${y}Q${r1(x + q)} ${r1(y + q)} ${x} ${y + r}Q${r1(x - q)} ${r1(y + q)} ${x - r} ${y}Q${r1(x - q)} ${r1(y - q)} ${x} ${y - r}Z`;
      })
      .join(''),
  );

/** Abdomen: a raised oval with two shoulder tubercles, spinnerets, a belly seam and a constellation. */
const abdomen = (
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  h: number,
  sp: number[],
  links: number[],
) => [
  lf('base', cx + rx * 0.42, cy - ry * 0.7, cx + rx * 0.5, cy - ry - h, 22 + h * 0.3, -3),
  el('base', cx, cy, rx, ry, -16),
  sub(lf('base', cx + rx * 0.12, cy - ry * 0.78, cx + rx * 0.16, cy - ry - h * 0.85, 22 + h * 0.3, -3), 0.5),
  sub(el('extra', cx - rx * 0.97, cy + ry * 0.36, 14, 11, -30), 0.5),
  lw(
    `M${r1(cx - rx * 0.8)} ${r1(cy + ry * 0.66)}Q${r1(cx)} ${r1(cy + ry * 1.08)} ${r1(cx + rx * 0.8)} ${r1(cy + ry * 0.5)}`,
    0.7,
  ),
  bars(pairs(sp), links),
  mk(stars(pairs(sp), 13)),
];

/** Front body with a head bump, a groove, fangs and a palp. */
const front = (x: number, y: number, s: number): Prim[] => [
  el('base', x, y, 36 * s, 26 * s, -8),
  sub(el('base', x + 24 * s, y - 12 * s, 22 * s, 20 * s), 0.5),
  lw(
    `M${r1(x - 26 * s)} ${r1(y - 12 * s)}Q${r1(x - 4 * s)} ${r1(y - 2 * s)} ${r1(x + 6 * s)} ${r1(y - 24 * s)}`,
    0.6,
  ),
  sub(ca('base', x + 20 * s, y + 10 * s, x + 50 * s, y + 18 * s, 7, 7), 0.5),
  sub(ca('extra', x + 32 * s, y + 8 * s, x + 40 * s, y + 26 * s, 8 * s, 6.5), 0.5),
  ...claws('second', [[x + 40 * s, y + 28 * s]], 12, 115, -0.45),
];

const spindot = form({
  id: 'spindot',
  family,
  plan: 'arachnid',
  cls: 's',
  surface: 'chitin',
  palette,
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      farLeg([54, -68, 100, -150, 128, -98, 136, -6], 6.4),
      farLeg([46, -64, 72, -158, 86, -88, 90, -6], 6.4),
      farLeg([34, -64, 10, -140, -20, -82, -34, -6], 6.4),
      farLeg([26, -62, -8, -114, -64, -68, -96, -6], 6.4),
    ),
    px(
      'abdomen',
      'tail1',
      2,
      { role: 'hook', surface: 'glossy' },
      ...abdomen(
        -60,
        -104,
        58,
        50,
        16,
        [-88, -106, -64, -128, -36, -114, -46, -86, -76, -76],
        [0, 1, 1, 2, 2, 3, 3, 4],
      ),
    ),
    pc('body', 'body', 9, ...front(36, -70, 1)),
    pc(
      'legsB',
      'legBN',
      4,
      ...leg([30, -58, -4, -134, -34, -76, -48, -6], 6.6),
      ...leg([22, -56, -24, -110, -80, -64, -112, -6], 6.6),
    ),
    pc(
      'legsN',
      'legFN',
      5,
      ...leg([50, -62, 90, -140, 122, -90, 132, -6], 6.6),
      ...leg([42, -58, 56, -150, 70, -80, 74, -6], 6.6),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [60, -86],
      [78, -84],
    ],
    size: 21,
  },
  head: [60, -82],
  mouth: [78, -54],
  center: [-10, -90],
  k: 0.88,
  dx: -8,
  motion: motion('breathe', 'pounce', 0.55, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a round raised abdomen with shoulder tubercles and a pale constellation',
  batch: 'pilot-b',
});

/** The silk orbit ring: half an ellipse band (front or back), tilted steeply like an orbit. */
const ring = (cx: number, cy: number, rx: number, ry: number, back: boolean, rot: number) => {
  const pts: [number, number, number][] = [];
  const [c, s] = [Math.cos(rot), Math.sin(rot)];
  for (let i = 0; i <= 12; i++) {
    const t = (i / 12) * Math.PI;
    const [x, y] = [Math.cos(t) * rx, (back ? -1 : 1) * Math.sin(t) * ry];
    pts.push([r1(cx + x * c - y * s), r1(cy + x * s + y * c), 6]);
  }
  return pa('second', tube(pts));
};

const RING = [-54, -114, 90, 32, -0.36] as const;

const spinorbit = form({
  id: 'spinorbit',
  family,
  plan: 'arachnid',
  cls: 'm',
  surface: 'chitin',
  palette,
  pieces: [
    px('ringB', 'crest', 0, { role: 'feature' }, ring(RING[0], RING[1], RING[2], RING[3], true, RING[4])),
    pc(
      'legsF',
      'legBF',
      1,
      farLeg([60, -84, 94, -168, 124, -178, 142, -158], 8),
      farLeg([50, -80, 86, -164, 112, -92, 120, -6], 8),
      farLeg([36, -78, 10, -154, -20, -90, -34, -6], 8),
      farLeg([28, -74, -10, -128, -64, -76, -96, -6], 8),
    ),
    px(
      'abdomen',
      'tail1',
      2,
      { role: 'hook', surface: 'glossy' },
      ...abdomen(
        -60,
        -116,
        64,
        56,
        34,
        [-98, -116, -78, -142, -46, -138, -24, -114, -46, -88, -80, -82, -66, -114],
        [0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 1, 6, 6, 4],
      ),
    ),
    px(
      'ringF',
      'crest',
      8,
      { role: 'feature' },
      ring(RING[0], RING[1], RING[2], RING[3], false, RING[4]),
      stars(pairs([-134, -84, 26, -150, -92, -80]), 16),
    ),
    pc('body', 'body', 9, ...front(40, -80, 1.1)),
    pc(
      'legsB',
      'legBN',
      5,
      ...leg([32, -70, -4, -146, -36, -82, -52, -6], 8),
      ...leg([24, -66, -26, -120, -84, -70, -116, -6], 8),
    ),
    pc(
      'legsN',
      'legFN',
      6,
      ...leg([56, -78, 74, -176, 110, -198, 132, -182], 8),
      ...leg([46, -72, 70, -158, 96, -86, 104, -6], 8),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [62, -96],
      [84, -94],
      [54, -112],
      [74, -114],
    ],
    size: 23,
  },
  head: [66, -92],
  mouth: [86, -60],
  center: [-12, -100],
  k: 0.8,
  dx: 4,
  motion: motion('breathe', 'pounce', 0.45, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'the constellation abdomen, now circled by a silk orbit ring with star beads',
  batch: 'pilot-b',
});

export default {
  provenance: provenance('content/families/spindot/brief.ts', 'pilot-b', 1),
  arts: [spindot, spinorbit],
} satisfies FormArtModule;
