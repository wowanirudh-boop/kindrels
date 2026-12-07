import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ci, el, form, lf, lw, mk, motion, pa, pc, po, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'conduray';
/** Electric gold hide, a pale underside, cyan organ glow and sparks, bronze marbling. */
const palette = { base: '#E2B23A', second: '#FFF2CF', accent: '#3FD3EC', extra: '#8A5A1E' };
type XY = [number, number];
const r = Math.round;

/**
 * The disc frame: a round torpedo disc seen from above and in front while it glides, so the circle
 * foreshortens to an ellipse (rx × ry) tilted `rot` degrees nose-up. u runs nose-ward along the
 * midline, v to the near side (both -1..1 of the disc radius).
 */
const CX = 20;
const CY = -112;
const RX = 92;
const RY = 60;
const ROT = -10;
const D = (u: number, v: number): XY => {
  const a = (ROT * Math.PI) / 180;
  const x = u * RX;
  const y = v * RY;
  return [r(CX + x * Math.cos(a) - y * Math.sin(a)), r(CY + x * Math.sin(a) + y * Math.cos(a))];
};
const P = (u: number, v: number) => D(u, v).join(' ');

/** A zigzag spark: a polyline with mitred joins, half-width tapering from w0 to w1. */
function spark(pts: XY[], w0: number, w1: number): Prim {
  const left: number[] = [];
  const right: XY[] = [];
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const [x, y] = pts[i] as XY;
    const [ax, ay] = pts[Math.max(0, i - 1)] as XY;
    const [bx, by] = pts[Math.min(n - 1, i + 1)] as XY;
    const l = Math.hypot(bx - ax, by - ay) || 1;
    const w = (w0 + ((w1 - w0) * i) / (n - 1)) / 2;
    const nx = (-(by - ay) / l) * w;
    const ny = ((bx - ax) / l) * w;
    left.push(r(x + nx), r(y + ny));
    right.unshift([r(x - nx), r(y - ny)]);
  }
  return po('accent', ...left, ...right.flat());
}

/**
 * A kidney-shaped electric organ beside the head, in disc coordinates: centre (u, v), length `a`
 * along the midline, width `b` across, notch towards the midline (s = -1 far side, 1 near side).
 * A pale glowing plate, a cyan core and a zigzag of organ columns.
 */
function organ(u: number, v: number, a: number, b: number, s: number): Prim[] {
  const K = (du: number, dv: number) => P(u + du * a, v + dv * b * s);
  const plate = `M${K(-1, 0)}C${K(-1, 1.2)} ${K(1, 1.2)} ${K(1, 0)}C${K(1, -0.9)} ${K(0.3, -0.9)} ${K(0, -0.35)}C${K(-0.3, -0.9)} ${K(-1, -0.9)} ${K(-1, 0)}Z`;
  const zig = [-0.7, -0.42, -0.14, 0.14, 0.42, 0.7].map((du, i) => D(u + du * a, v + (i % 2 ? 0.55 : 0.05) * b * s));
  return [mk(pa('second', plate)), mk(spark(zig, 10, 10))];
}

/** Short sparks crackling along the disc margin, clipped to the disc (they never float free). */
const edgeSparks = (list: [number, number][]) =>
  list.map(([t0, t1]) => {
    const pts: XY[] = [];
    for (let i = 0; i <= 4; i++) {
      const t = ((t0 + ((t1 - t0) * i) / 4) * Math.PI) / 180;
      const k = i % 2 ? 0.86 : 0.97;
      pts.push(D(Math.cos(t) * k, Math.sin(t) * k));
    }
    return mk(spark(pts, 8, 6));
  });

const DISC = `M${P(1, 0)}C${P(1, 0.56)} ${P(0.56, 1)} ${P(0, 1)}C${P(-0.56, 1)} ${P(-1, 0.56)} ${P(-1, 0)}C${P(-1, -0.56)} ${P(-0.56, -1)} ${P(0, -1)}C${P(0.56, -1)} ${P(1.02, -0.56)} ${P(1, 0)}Z`;

const conduray = form({
  id: 'conduray',
  family,
  plan: 'ray',
  cls: 'm',
  palette,
  surface: 'glossy',
  pieces: [
    pc('pelvicF', 'wingF', 1, lf('base', ...D(-0.82, -0.5), ...D(-1.34, -0.62), 26, -4), lw(`M${P(-0.88, -0.52)}L${P(-1.24, -0.6)}`, 0.5)),
    pc(
      'tail',
      'tail1',
      2,
      pa(
        'base',
        tube([
          [-56, -100, 24],
          [-84, -96, 19],
          [-104, -90, 14],
          [-118, -86, 11],
        ]),
      ),
      sub(lf('base', -70, -112, -88, -138, 20, 5), 0.45),
      lw('M-74 -116L-86 -132', 0.5),
      sub(lf('base', -96, -100, -110, -122, 16, 4), 0.45),
      sub(pa('base', 'M-112 -94C-124 -122 -142 -116 -134 -98C-142 -78 -126 -66 -112 -80Z'), 0.45),
      lw('M-118 -88L-134 -104', 0.5),
      lw('M-118 -86L-134 -80', 0.5),
    ),
    pc('rim', 'body', 3, pa('second', DISC.replace(/-?\d+ -?\d+/g, (m) => {
      const [x, y] = m.split(' ').map(Number) as XY;
      return `${x} ${y + 9}`;
    }))),
    px(
      'disc',
      'body',
      4,
      { surface: 'glossy' },
      pa('base', DISC),
      ...organ(0.42, -0.5, 0.3, 0.3, -1),
      ...organ(0.42, 0.42, 0.32, 0.34, 1),
      ...edgeSparks([
        [-40, 10],
        [30, 80],
        [200, 250],
      ]),
      ...[
        [-0.3, -0.2],
        [-0.55, 0.3],
        [0.0, 0.05],
        [-0.25, 0.6],
      ].map(([u, v]) => mk(ci('extra', ...D(u as number, v as number), 5))),
      lw(`M${P(-0.95, 0)}Q${P(0, -0.06)} ${P(0.62, 0)}`, 0.5),
      lw(`M${P(0.6, -0.22)}L${P(0.5, -0.22)}`, 0.8),
      lw(`M${P(0.6, 0.16)}L${P(0.5, 0.16)}`, 0.8),
    ),
    pc('pelvicN', 'wingN', 5, lf('base', ...D(-0.82, 0.62), ...D(-1.3, 0.92), 28, 4), lw(`M${P(-0.88, 0.66)}L${P(-1.22, 0.86)}`, 0.5)),
    px('head', 'head', 6, { surface: 'glossy' }, sub(el('base', ...D(0.72, -0.04), 22, 30, ROT), 0.45)),
  ],
  eyes: {
    style: 'round',
    at: [D(0.74, -0.22), D(0.76, 0.12)],
    size: 18,
    iris: 'accent',
  },
  head: D(0.72, 0),
  mouth: D(1, 0.1),
  center: [CX, CY],
  motion: motion('swim', 'swoop', 0.45, 0.04),
  anatomy: ['fins', 'tail', 'floating'],
  hook: 'twin kidney organs glowing cyan through a round golden disc, sparks crackling along its rim, a short paddle-finned tail',
  k: 0.96,
  dx: 2,
});

export default {
  provenance: provenance('content/families/conduray/brief.ts', 'T23d', 2),
  arts: [conduray],
} satisfies FormArtModule;
