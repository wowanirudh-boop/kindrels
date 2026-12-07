import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ca, el, form, lf, lw, motion, pa, po, provenance, px, sub } from '../../art/plans/kit';

const family = 'jadebud';
/** Jade stems, dark rib grooves and roots, pale moon-gold star areoles and bloom, a gold heart. */
const palette = { base: '#6FA36A', second: '#3E6A45', accent: '#FFF0B0', extra: '#F2B23A' };
const skin = { surface: 'glossy' } as const;
const mo = motion('sway', 'strike', 0.35, 0.03);
const r = Math.round;
type S = 'base' | 'second' | 'accent' | 'extra';
type XY = [number, number];

/** A star of `n` radial points (outer radius ro, inner ri) as a sub-part. */
function star(fill: S, x: number, y: number, ro: number, ri: number, n = 4, rot = -Math.PI / 2) {
  const p: number[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = rot + (Math.PI * i) / n;
    const d = i % 2 ? ri : ro;
    p.push(r(x + Math.cos(a) * d), r(y + Math.sin(a) * d));
  }
  return sub(po(fill, ...p), 0.4);
}

/** Areole spine stars at each point (alternating 4 and 6 points). */
const areoles = (ro: number, ...at: XY[]) =>
  at.map(([x, y], i) => star('accent', x, y, ro, ro * 0.34, i % 2 ? 6 : 4, i % 2 ? 0 : -Math.PI / 2));

/** Rib grooves over an upright ellipse (cx, cy, rx, ry): `n` curved lines from top to bottom. */
const ribs = (cx: number, cy: number, rx: number, ry: number, n: number, w = 0.6) =>
  Array.from({ length: n }, (_, i) => {
    const u = -0.75 + (1.5 * (i + 0.5)) / n;
    const x = cx + u * rx;
    const h = ry * Math.sqrt(1 - u * u) * 0.92;
    return lw(`M${r(x - u * 6)} ${r(cy - h)}Q${r(x + u * rx * 0.18)} ${cy} ${r(x - u * 6)} ${r(cy + h)}`, w);
  });

/** A root leg: a woody shin with a fine knee seam and three splayed rootlet toes. */
const rootLeg = (hip: XY, knee: XY, foot: number, t: number): Prim[] => [
  ca('second', hip[0], hip[1], knee[0], knee[1], t, t * 0.85),
  sub(ca('second', knee[0], knee[1], foot, -10, t * 0.85, t * 0.65), 0.45),
  sub(lf('second', foot, -11, foot + t * 2.2, -6, 13, 2), 0.45),
  sub(lf('second', foot, -11, foot - t * 1.8, -6, 13, -2), 0.45),
];

/** A cactus arm: an elbow out from the stem, then a ribbed upright segment with a star tip. */
const cArm = (a: XY, b: XY, c: XY, t: number): Prim[] => [
  ca('base', a[0], a[1], b[0], b[1], t, t * 0.95),
  sub(ca('base', b[0], b[1], c[0], c[1], t * 0.95, t * 0.85), 0.5),
  lw(`M${b[0]} ${r(b[1] - t * 0.3)}L${c[0]} ${r(c[1] + t * 0.4)}`, 0.55),
];

/** A closed bud with two dark sepals. */
const bud = (x: number, y: number, h: number): Prim[] => [
  lf('accent', x, y, x + 3, y - h, h * 0.55, 3),
  sub(lf('second', x, y + 2, x - h * 0.45, y - h * 0.5, h * 0.32, -3), 0.45),
  sub(lf('second', x, y + 2, x + h * 0.5, y - h * 0.45, h * 0.32, 3), 0.45),
];

const jadebud = form({
  id: 'jadebud',
  family,
  plan: 'plant',
  cls: 'xs',
  palette,
  surface: 'glossy',
  pieces: [
    px('armF', 'armF', 1, skin, ...cArm([-24, -90], [-58, -94], [-62, -124], 13)),
    px('roots', 'body', 1.5, { surface: 'matte' }, ...rootLeg([-14, -56], [-26, -30], -24, 11), ...rootLeg([16, -56], [28, -30], 30, 11)),
    px('body', 'body', 2, skin, ca('base', 2, -54, 2, -104, 30, 32), ...ribs(2, -78, 30, 34, 2)),
    px('armN', 'armN', 3, skin, ...cArm([28, -86], [62, -90], [66, -120], 13)),
    px('head', 'head', 4, skin, ...bud(10, -212, 34), el('base', 12, -160, 66, 56), ...ribs(12, -160, 66, 56, 4), lw('M50 -130Q58 -124 66 -130', 0.8)),
    px(
      'spines',
      'head',
      5,
      { role: 'hook' },
      ...areoles(13, [-38, -202], [-64, -164], [58, -204], [66, -130], [-62, -132], [-30, -76]),
      ...areoles(9, [-22, -168], [-4, -196], [-40, -134], [22, -64]),
    ),
  ],
  eyes: { style: 'round', at: [[38, -160], [64, -158]], size: 32 },
  head: [12, -160],
  mouth: [58, -130],
  center: [0, -100],
  motion: mo,
  anatomy: ['roots', 'legs'],
  hook: 'a ribbed jade cactus creature studded with glowing star-point areoles',
});

export default {
  provenance: provenance('content/families/jadebud/brief.ts', 'P06', 1),
  arts: [jadebud],
} satisfies FormArtModule;
