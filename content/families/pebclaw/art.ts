import type { FormArtModule } from '../../../src/contracts/art';
import { ca, ci, el, form, jointLeg, lf, lw, motion, pa, pc, po, provenance, px, sub } from '../../art/plans/kit';

const family = 'pebclaw';
/** Granite grey shell, sand underside and joints, black crusher tips, pale barnacle knobs. */
const palette = { base: '#8C8F96', second: '#D8C6A2', accent: '#24252B', extra: '#EEE7D4' };
const stone = { surface: 'stone' } as const;
type XY = [number, number];

/** Walking legs: each [hip, knee, foot]; a fine joint seam and a dark tarsal tip. */
const legs = (list: XY[][], r: number) =>
  list.flatMap((p) => jointLeg('base', p, r, { knees: true, hook: 'accent' }));

/**
 * A crusher claw: arm from the shoulder `s` to the wrist `w`, a faceted palm centred at `p`
 * (size `z`, tilt `a` degrees), a fixed finger and a hinged finger, both black-tipped,
 * with molar knobs between them.
 */
function crusher(s: XY, w: XY, p: XY, z: number, a: number, gape = 1) {
  const t = (a * Math.PI) / 180;
  const c = Math.cos(t);
  const n = Math.sin(t);
  const L = (u: number, v: number): XY => [Math.round(p[0] + c * u * z - n * v * z), Math.round(p[1] + n * u * z + c * v * z)];
  const fl = (u0: number, v0: number, u1: number, v1: number, wd: number, b: number, f: 'base' | 'accent') => {
    const [x0, y0] = L(u0, v0);
    const [x1, y1] = L(u1, v1);
    return lf(f, x0, y0, x1, y1, Math.max(14, Math.round(wd * z)), b);
  };
  const palm = [L(-1, -0.7), L(0.3, -0.85), L(0.95, -0.4), L(1, 0.5), L(0.2, 0.85), L(-0.9, 0.6)].flat();
  return [
    ...jointLeg('base', [s, w], Math.max(8, z * 0.36), { knees: true }),
    fl(0.6, 0.35, 2.05, 0.3, 0.55, -4, 'base'),
    sub(fl(1.4, 0.32, 2.1, 0.26, 0.36, -3, 'accent'), 0.45),
    fl(0.5, -0.45, 2.0, -0.35 - 0.25 * gape, 0.6, 5, 'base'),
    sub(fl(1.35, -0.42 - 0.18 * gape, 2.05, -0.36 - 0.25 * gape, 0.38, 4, 'accent'), 0.45),
    po('base', ...palm),
    sub(ci('second', ...L(0.95, -0.02), Math.max(7, Math.round(z * 0.16))), 0.4),
    lw(`M${L(-0.5, -0.75).join(' ')}L${L(0, 0).join(' ')}L${L(-0.3, 0.72).join(' ')}M${L(0, 0).join(' ')}L${L(0.95, -0.4).join(' ')}`, 0.7),
  ];
}

/** Barnacle knobs: small pale cones with a dark pore. */
const barnacles = (pts: [number, number, number][]) =>
  pts.map(([x, y, q]) => sub(po('extra', x - q, y + q * 0.5, x - q * 0.5, y - q, x + q * 0.5, y - q, x + q, y + q * 0.5), 0.45));

const L1: XY[][] = [
  [[-62, -88], [-98, -118], [-128, -7]],
  [[-68, -78], [-116, -98], [-146, -7]],
  [[-58, -66], [-100, -74], [-108, -7]],
];
const R1: XY[][] = L1.map((l) => l.map(([x, y]) => [-x, y] as XY));

/* Stage 1: a stone crab with a faceted granite carapace and one oversized crusher claw. */
const pebclaw = form({
  id: 'pebclaw',
  family,
  plan: 'crustacean',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: [
    pc('legsF', 'legBF', 1, ...legs(L1, 8.5)),
    pc('legs', 'legBN', 1, ...legs(R1, 8.5)),
    pc('clawF', 'armF', 2, ...crusher([-54, -96], [-72, -122], [-84, -138], 17, -150, 1)),
    pc('eyes', 'head', 3, ca('base', 4, -116, 0, -146, 7, 7), ca('base', 30, -114, 36, -144, 7, 7)),
    px(
      'body',
      'body',
      4,
      { ...stone, belly: { fill: 'second', depth: 0.28 } },
      po('base', -88, -84, -66, -120, -20, -134, 34, -132, 72, -118, 90, -86, 58, -58, -60, -56),
      lw('M-66 -120L-26 -100L34 -132M-26 -100L-8 -58M-26 -100L-88 -84M-26 -100L48 -94L72 -118M48 -94L58 -58', 0.7),
      ...barnacles([
        [-42, -118, 10],
        [-12, -126, 8],
        [56, -114, 9],
      ]),
      sub(po('second', 6, -80, 34, -82, 30, -62, 10, -62), 0.45),
    ),
    px('claw', 'armN', 6, { ...stone, role: 'hook' }, ...crusher([56, -94], [76, -124], [98, -150], 36, -30, 1.1)),
  ],
  eyes: { style: 'bead', at: [[0, -150], [36, -148]], size: 24 },
  head: [18, -120],
  mouth: [22, -70],
  center: [0, -92],
  motion: motion('breathe', 'strike', 0.5, 0.03),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'one oversized crusher claw with black-tipped fingers, raised beside a faceted granite carapace',
  k: 0.73,
});

export default {
  provenance: provenance('content/families/pebclaw/brief.ts', 'pilot-b', 1),
  arts: [pebclaw],
} satisfies FormArtModule;
