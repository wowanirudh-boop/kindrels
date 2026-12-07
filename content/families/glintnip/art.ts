import type { FormArtModule } from '../../../src/contracts/art';
import { ca, ci, el, form, lf, ln, lw, motion, pa, pc, po, provenance, px, sub } from '../../art/plans/kit';

const family = 'glintnip';
/** Steel blue-silver shell, navy legs and underside, aqua joints and claw tips, white salt crust. */
const palette = { base: '#8EA7BF', second: '#27385E', accent: '#3FD2C8', extra: '#F3F5EF' };
const shell = { surface: 'chitin', belly: { fill: 'second', depth: 0.34 } } as const;
type XY = [number, number];
const R = (v: number) => Math.round(v);

/**
 * Walking legs seen from the side: each arches up from under the shell to a knee, then down to a
 * pointed tip; front legs reach forward, rear legs back. Near legs get an aqua knee joint.
 */
function legs(cy: number, ry: number, spec: [number, number][], r: number, near: boolean) {
  const out = [];
  for (const [x, reach] of spec) {
    const d = Math.sign(reach);
    const hip: XY = [x, R(cy + ry * 0.45)];
    const knee: XY = [R(x + reach * 0.5), R(cy - ry * 0.15)];
    const ankle: XY = [R(x + reach * 0.95), R((cy + ry * 0.4) / 2)];
    const tip: XY = [R(x + reach * 1.08 + d * 4), -1];
    out.push(
      ca('second', ...hip, ...knee, r, R(r * 0.9)),
      sub(ca('second', ...knee, ...ankle, R(r * 0.9), R(r * 0.8)), 0.45),
      sub(lf('second', ...ankle, ...tip, R(r * 1.5), -d * 3), 0.45),
    );
    if (near) out.push(sub(ci('accent', ...knee, R(r * 0.85)), 0.4));
  }
  return out;
}

/** A claw: navy arm with an aqua elbow joint, a steel palm, a fixed and a hinged finger, an aqua tip. */
function claw(sh: XY, elb: XY, p: XY, s: number, ang: number, gape = 1) {
  const a = (ang * Math.PI) / 180;
  const u: XY = [Math.cos(a), Math.sin(a)];
  const n: XY = [-u[1], u[0]];
  const at = (l: number, o: number): XY => [R(p[0] + u[0] * l + n[0] * o), R(p[1] + u[1] * l + n[1] * o)];
  return [
    ca('second', ...sh, ...elb, R(9 * s), R(8 * s)),
    sub(ca('second', ...elb, ...at(-16 * s, 0), R(9 * s), R(10 * s)), 0.45),
    sub(ci('accent', ...elb, R(8 * s)), 0.4),
    lf('base', ...at(14 * s, 7 * s), ...at(64 * s, 3 * s), R(19 * s), 3),
    sub(lf('accent', ...at(48 * s, 5 * s), ...at(64 * s, 3 * s), 14, 0), 0.4),
    lf('base', ...at(14 * s, -8 * s), ...at(50 * s, -26 * s * gape), R(17 * s), -6),
    sub(el('base', ...at(2 * s, 0), R(23 * s), R(16 * s), ang), 0.5),
    lw(`M${at(-6 * s, 12 * s).join(' ')}Q${at(4 * s, 0).join(' ')} ${at(-6 * s, -12 * s).join(' ')}`, 0.6),
  ];
}

/**
 * The mirror crest: curved shield plates overlapping from the rear of the shell, fanned between
 * angles a0 and a1, each polished steel with a bright salt-white highlight streak.
 */
function crest(root: XY, a0: number, a1: number, n: number, len: number, w: number) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0 : i / (n - 1);
    const a = ((a0 + (a1 - a0) * t) * Math.PI) / 180;
    const l = len * (0.8 + 0.2 * Math.sin(Math.PI * t));
    const x = root[0] + i * 6;
    const tip: XY = [R(x + Math.cos(a) * l), R(root[1] + Math.sin(a) * l)];
    out.push(
      sub(lf('base', x, root[1], ...tip, w, 5), 0.5),
      sub(
        lf(
          'extra',
          R(x + Math.cos(a) * l * 0.3 - 3),
          R(root[1] + Math.sin(a) * l * 0.3),
          ...tip,
          R(Math.max(14, w * 0.55)),
          3,
        ),
        0.35,
      ),
    );
  }
  return out;
}

/** The carapace from the side: a domed oval, a salt crust along its front rim, mouthparts, short eye stalks. */
function shellParts(cy: number, rx: number, ry: number, rot: number) {
  const fx = R(rx * 0.86);
  return [
    el('base', 0, cy, rx, ry, rot),
    lw(
      `M${R(-rx * 0.5)} ${R(cy - ry * 0.3)}Q${R(rx * 0.1)} ${R(cy - ry * 0.05)} ${R(rx * 0.5)} ${R(cy + ry * 0.05)}`,
      0.6,
    ),
    sub(
      po(
        'second',
        fx - 6,
        R(cy + ry * 0.05),
        fx + 14,
        R(cy + ry * 0.1),
        fx + 12,
        R(cy + ry * 0.5),
        fx - 8,
        R(cy + ry * 0.55),
      ),
      0.45,
    ),
    ln(`M${fx - 2} ${R(cy + ry * 0.2)}L${fx + 8} ${R(cy + ry * 0.45)}`),
  ];
}

const stalks = (cy: number, rx: number, ry: number): ReturnType<typeof ca>[] => [
  ca('base', R(rx * 0.55), R(cy - ry * 0.8), R(rx * 0.53), R(cy - ry - 2), 7, 7),
  ca('base', R(rx * 0.78), R(cy - ry * 0.6), R(rx * 0.8), R(cy - ry * 0.85), 7, 7),
];
const eyeAt = (cy: number, rx: number, ry: number): XY[] => [
  [R(rx * 0.53), R(cy - ry - 6)],
  [R(rx * 0.81), R(cy - ry * 0.9 - 4)],
];

interface Crab {
  id: string;
  cls: 's' | 'm' | 'l';
  cy: number;
  rx: number;
  ry: number;
  rot: number;
  far: [number, number][];
  near: [number, number][];
  leg: number;
  clawF: Parameters<typeof claw>;
  clawN: Parameters<typeof claw>;
  crest: Parameters<typeof crest>;
  eye: number;
  k: number;
  dx?: number;
  hook: string;
  attack: 'strike' | 'slam';
}

function crab(c: Crab) {
  const { cy, rx, ry } = c;
  return form({
    id: c.id,
    family,
    plan: 'crustacean',
    cls: c.cls,
    palette,
    batch: 'P05',
    surface: 'chitin',
    pieces: [
      pc('legsF', 'legBF', 1, ...legs(cy, ry, c.far, c.leg - 1, false)),
      pc('clawF', 'armF', 2, ...claw(...c.clawF)),
      px('crest', 'crest', 3, { surface: 'metal', role: 'hook' }, ...crest(...c.crest)),
      px('body', 'body', 4, shell, ...shellParts(cy, rx, ry, c.rot)),
      pc('legs', 'legBN', 5, ...legs(cy, ry, c.near, c.leg, true)),
      pc('head', 'head', 6, ...stalks(cy, rx, ry)),
      pc('claw', 'armN', 7, ...claw(...c.clawN)),
    ],
    eyes: { style: 'round', at: eyeAt(cy, rx, ry), size: c.eye, iris: 'accent' },
    head: [R(rx * 0.65), R(cy - ry * 0.6)],
    mouth: [R(rx * 0.9), R(cy + ry * 0.3)],
    center: [0, cy],
    motion: motion('breathe', c.attack, 0.5, 0.03),
    anatomy: ['claws', 'legs', 'shell'],
    hook: c.hook,
    k: c.k,
    dx: c.dx ?? 0,
  });
}

const glintnip = crab({
  id: 'glintnip',
  cls: 's',
  cy: -56,
  rx: 62,
  ry: 32,
  rot: -4,
  far: [
    [-30, -38],
    [-6, -30],
    [22, 30],
  ],
  near: [
    [-40, -42],
    [-14, -34],
    [12, 34],
  ],
  leg: 8,
  clawF: [[40, -50], [60, -42], [72, -56], 0.7, -52, 0.5],
  clawN: [[46, -40], [64, -28], [80, -38], 0.8, -46, 0.5],
  crest: [[-46, -78], -150, -108, 3, 80, 24],
  eye: 20,
  k: 1,
  hook: 'a small crest of three curved mirror-steel plates at the rear of the shell',
  attack: 'strike',
});

const glintclaw = crab({
  id: 'glintclaw',
  cls: 'm',
  cy: -68,
  rx: 66,
  ry: 38,
  rot: -6,
  far: [
    [-30, -56],
    [-4, -46],
    [24, 44],
  ],
  near: [
    [-44, -62],
    [-14, -52],
    [16, 50],
  ],
  leg: 9,
  clawF: [[40, -54], [66, -50], [86, -64], 0.7, -30, 0.7],
  clawN: [[44, -74], [84, -110], [80, -168], 1.55, -100, 1],
  crest: [[-54, -88], -150, -96, 4, 66, 26],
  eye: 21,
  k: 0.88,
  hook: 'four taller mirror plates; one giant shear claw raised high',
  attack: 'strike',
});

const glintbastion = crab({
  id: 'glintbastion',
  cls: 'l',
  cy: -76,
  rx: 90,
  ry: 46,
  rot: 0,
  far: [
    [-44, -58],
    [-10, -52],
    [26, 50],
  ],
  near: [
    [-58, -62],
    [-24, -56],
    [14, 56],
  ],
  leg: 11,
  clawF: [[60, -84], [98, -100], [106, -142], 1.2, -86, 0.4],
  clawN: [[66, -60], [118, -76], [130, -124], 1.35, -92, 0.4],
  crest: [[-84, -104], -128, -76, 6, 96, 26],
  eye: 24,
  k: 0.76,
  dx: -8,
  hook: 'a rampart of six tall mirror plates; both great claws planted forward like gates',
  attack: 'slam',
});

export default {
  provenance: provenance('content/families/glintnip/brief.ts', 'P05', 1),
  arts: [glintnip, glintclaw, glintbastion],
} satisfies FormArtModule;
