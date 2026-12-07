import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ca, ci, el, form, lf, ln, lw, motion, pa, pc, provenance, px, sub } from '../../art/plans/kit';

const family = 'jinxnip';
/** Bone-pale lilac shell, dusk-violet joints and underside, spectral cyan wisps, ink-dark eyes. */
const palette = { base: '#DCD8EC', second: '#6E6488', accent: '#8FE8DA', extra: '#F6F4FB' };
type XY = [number, number];
type S = 'base' | 'second' | 'accent' | 'extra';
const R = (v: number) => Math.round(v);
/** Thickness floor so parts stay readable after the stage scale. */
const M = (v: number) => Math.max(14, R(v));

/** A tapering wisp from (x, y) along angle `a` (degrees) that curls by `turn`. */
function wisp(x: number, y: number, a: number, len: number, turn: number, w: number, fill: S = 'accent') {
  const A = (a * Math.PI) / 180;
  const T = (turn * Math.PI) / 180;
  const at = (d: number, ang: number, o: XY): XY => [o[0] + Math.cos(ang) * d, o[1] + Math.sin(ang) * d];
  const n = A + Math.PI / 2;
  const c1 = at(len * 0.45, A, [x, y]);
  const c2 = at(len * 0.4, A + T, c1);
  const tip = at(len * 0.34, A - T * 0.9, c2);
  const off = (p: XY, k: number) => `${R(p[0] + Math.cos(n) * k)} ${R(p[1] + Math.sin(n) * k)}`;
  return sub(
    pa(
      fill,
      `M${off([x, y], w)}C${off(c1, w * 0.85)} ${off(c2, w * 0.5)} ${off(tip, 0)}C${off(c2, -w * 0.4)} ${off(c1, -w * 1.1)} ${off([x, y], -w)}Z`,
    ),
    0.45,
  );
}

/**
 * Walking legs from the side: up from under the shell to a high knee, down to a pointed tiptoe.
 * `lift` raises the knee (the adult runs on tall stilts). Near legs get a violet knee band.
 */
function legs(cy: number, ry: number, spec: [number, number][], r: number, lift: number, near: boolean) {
  const out: Prim[] = [];
  for (const [x, reach] of spec) {
    const d = Math.sign(reach);
    const hip: XY = [x, R(cy + ry * 0.4)];
    const knee: XY = [R(x + reach * 0.55), R(cy - ry * 0.2 - lift)];
    const ankle: XY = [R(x + reach * 0.92), R((cy + ry) * 0.35)];
    const tip: XY = [R(x + reach * 1.02 + d * 3), -1];
    out.push(
      ca('base', ...hip, ...knee, r, R(r * 0.9)),
      sub(ca('base', ...knee, ...ankle, R(r * 0.9), R(r * 0.75)), 0.45),
      sub(lf('second', ...ankle, ...tip, R(r * 1.4), -d * 2), 0.45),
    );
    if (near) out.push(sub(ci('second', ...knee, R(r * 0.8)), 0.4));
  }
  return out;
}

/** A claw: a pale arm with a violet elbow, a boxy palm, a fixed and a hinged finger. */
function claw(sh: XY, elb: XY, p: XY, s: number, ang: number, gape = 1) {
  const a = (ang * Math.PI) / 180;
  const u: XY = [Math.cos(a), Math.sin(a)];
  const n: XY = [-u[1], u[0]];
  const at = (l: number, o: number): XY => [R(p[0] + u[0] * l + n[0] * o), R(p[1] + u[1] * l + n[1] * o)];
  return [
    ca('base', ...sh, ...elb, M(8 * s), M(8 * s)),
    sub(ca('base', ...elb, ...at(-14 * s, 0), M(8 * s), M(10 * s)), 0.45),
    sub(ci('second', ...elb, M(7 * s)), 0.4),
    lf('base', ...at(12 * s, 7 * s), ...at(58 * s, 4 * s), M(17 * s), 3),
    sub(lf('second', ...at(44 * s, 5 * s), ...at(58 * s, 4 * s), 14, 0), 0.4),
    lf('base', ...at(12 * s, -8 * s), ...at(46 * s, -24 * s * gape), M(15 * s), -6),
    sub(el('base', ...at(2 * s, 0), R(22 * s), R(16 * s), ang), 0.5),
    lw(`M${at(-6 * s, 11 * s).join(' ')}Q${at(4 * s, 0).join(' ')} ${at(-6 * s, -11 * s).join(' ')}`, 0.6),
  ];
}

/** The square ghost-crab shell from the side: a boxy dome, a groove, and the violet mouth frame. */
function shell(cy: number, rx: number, ry: number): Prim[] {
  const t = R(cy - ry);
  const b = R(cy + ry);
  return [
    pa(
      'base',
      `M${-rx} ${R(cy + ry * 0.3)}C${-rx} ${t} ${R(-rx * 0.6)} ${t} 0 ${t}C${R(rx * 0.6)} ${t} ${rx} ${t} ${rx} ${R(cy - ry * 0.1)}L${R(rx * 0.92)} ${b}L${R(-rx * 0.9)} ${b}Z`,
    ),
    lw(`M${R(-rx * 0.55)} ${R(cy - ry * 0.35)}Q0 ${R(cy)} ${R(rx * 0.55)} ${R(cy - ry * 0.35)}`, 0.6),
    sub(el('second', R(rx * 0.78), R(cy + ry * 0.45), R(rx * 0.16), R(ry * 0.38), 0), 0.45),
    ln(`M${R(rx * 0.72)} ${R(cy + ry * 0.3)}L${R(rx * 0.86)} ${R(cy + ry * 0.6)}`),
  ];
}

interface Crab {
  id: string;
  cls: 'xs' | 'm';
  cy: number;
  rx: number;
  ry: number;
  lift: number;
  far: [number, number][];
  near: [number, number][];
  leg: number;
  clawF: Parameters<typeof claw>;
  clawN: Parameters<typeof claw>;
  /** Eye stalk height above the shell; stylet horn length on the eye tips. */
  stalk: number;
  horn: number;
  wisps: Parameters<typeof wisp>[];
  eye: number;
  k: number;
  dx?: number;
  hook: string;
  attack: 'strike' | 'slam';
}

function crab(c: Crab) {
  const { cy, rx, ry } = c;
  const e1: XY = [R(rx * 0.42), R(cy - ry - c.stalk)];
  const e2: XY = [R(rx * 0.74), R(cy - ry - c.stalk * 0.82)];
  const stalk = (base: XY, top: XY, w: number) => [
    ca('base', ...base, ...top, w, w),
    sub(el('second', top[0], top[1] + 2, R(w * 1.35), R(w * 1.7), 0), 0.45),
    ...(c.horn
      ? [lf('second', top[0], top[1] - w, R(top[0] - c.horn * 0.2), R(top[1] - w - c.horn), 15, 2)]
      : []),
  ];
  return form({
    id: c.id,
    family,
    plan: 'crustacean',
    cls: c.cls,
    palette,
    batch: 'P06',
    surface: 'chitin',
    pieces: [
      px('wisps', 'tail1', 4.5, { role: 'hook', surface: 'gel' }, ...c.wisps.map((w) => wisp(...w))),
      pc('legsF', 'legBF', 1, ...legs(cy, ry, c.far, c.leg, c.lift, false)),
      pc('clawF', 'armF', 2, ...claw(...c.clawF)),
      px(
        'body',
        'body',
        4,
        { surface: 'chitin', belly: { fill: 'second', depth: 0.3 } },
        ...shell(cy, rx, ry),
      ),
      pc('legs', 'legBN', 5, ...legs(cy, ry, c.near, c.leg, c.lift, true)),
      pc(
        'head',
        'head',
        6,
        ...stalk([R(rx * 0.42), R(cy - ry * 0.7)], e1, 9),
        ...stalk([R(rx * 0.72), R(cy - ry * 0.6)], e2, 9),
      ),
      pc('claw', 'armN', 7, ...claw(...c.clawN)),
    ],
    eyes: { style: 'round', at: [e1, e2], size: c.eye, iris: 'accent' },
    head: [R(rx * 0.6), R(cy - ry - c.stalk * 0.5)],
    mouth: [R(rx * 0.9), R(cy + ry * 0.3)],
    center: [0, cy],
    motion: motion('breathe', c.attack, 0.55, 0.03),
    anatomy: ['claws', 'legs', 'shell'],
    hook: c.hook,
    k: c.k,
    dx: c.dx ?? 0,
  });
}

const jinxnip = crab({
  id: 'jinxnip',
  cls: 'xs',
  cy: -54,
  rx: 56,
  ry: 32,
  lift: 6,
  far: [
    [-26, -38],
    [-6, -30],
    [18, 28],
  ],
  near: [
    [-36, -44],
    [-14, -36],
    [10, 32],
  ],
  leg: 10,
  clawF: [[36, -46], [54, -38], [66, -52], 0.7, -40, 0.5],
  clawN: [[42, -38], [58, -24], [74, -32], 0.8, -30, 0.6],
  stalk: 42,
  horn: 0,
  wisps: [
    [-14, -84, 226, 96, 50, 10],
    [-36, -76, 204, 90, -50, 10],
  ],
  eye: 21,
  k: 1,
  hook: 'tall black eye stalks on a pale square shell that trails two cyan wisps',
  attack: 'strike',
});

const jinxstilt = crab({
  id: 'jinxstilt',
  cls: 'm',
  cy: -136,
  rx: 72,
  ry: 44,
  lift: 30,
  far: [
    [-34, -60],
    [-10, -48],
    [22, 46],
  ],
  near: [
    [-46, -76],
    [-20, -58],
    [14, 60],
  ],
  leg: 14,
  clawF: [[42, -122], [74, -116], [92, -132], 0.9, -24, 0.6],
  clawN: [[50, -134], [90, -154], [110, -184], 1.3, -48, 0.7],
  stalk: 46,
  horn: 30,
  wisps: [
    [-4, -178, 236, 120, 50, 13],
    [-26, -174, 214, 124, -50, 13],
    [-50, -164, 192, 110, 50, 13],
  ],
  eye: 26,
  k: 0.74,
  dx: 0,
  hook: 'raised on stilt legs with horned eye stalks; a veil of cyan wisps streams from its shell',
  attack: 'slam',
});

export default {
  provenance: provenance('content/families/jinxnip/brief.ts', 'P06', 2),
  arts: [jinxnip, jinxstilt],
} satisfies FormArtModule;
