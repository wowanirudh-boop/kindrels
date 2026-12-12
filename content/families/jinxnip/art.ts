import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  el,
  form,
  hollowEyes,
  lf,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

const family = 'jinxnip';
/** Bone-pale lilac shell and legs, dusk-violet joints and tips, pale ghost-green eyes, bone-white knobs. */
const palette = { base: '#D9D2E8', second: '#62587E', accent: '#BFE6DE', extra: '#F6F3FA' };
type XY = [number, number];
const R = Math.round;

/**
 * A thick spider-crab walking leg: a heavy femur rising to a knee high above the shell, a tibia
 * dropping steeply to the ankle, then a dark tapering dactyl to the tip on the ground; violet
 * rings mark knee and ankle.
 */
function leg(h: XY, k: XY, f: XY, r: number): Prim[] {
  const d = Math.sign(f[0] - h[0]) || 1;
  const a: XY = [R(k[0] + (f[0] - k[0]) * 0.7), R(k[1] + (f[1] - k[1]) * 0.66)];
  const tip: XY = [f[0] + d * 4, -1];
  return [
    ca('base', ...h, ...k, r * 1.2, r),
    sub(ca('base', ...k, ...a, r * 0.95, Math.max(6, r * 0.75)), 0.45),
    sub(lf('second', ...a, ...tip, Math.max(12, r * 1.3), d * 3), 0.45),
    sub(ci('second', ...k, Math.max(6, r * 0.7)), 0.4),
    sub(ci('second', ...a, Math.max(6, r * 0.6)), 0.4),
  ];
}

/**
 * A crab cheliped: upper arm and forearm, a swollen pale palm and two violet fingers (the fixed
 * finger below, the moving finger above), opening along angle `a` from the wrist.
 */
function cheliped(sh: XY, el0: XY, wr: XY, s: number, a: number, gape = 1): Prim[] {
  const t = (a * Math.PI) / 180;
  const u: XY = [Math.cos(t), Math.sin(t)];
  const at = (f: number, g: number): XY => [
    R(wr[0] + (u[0] * f - u[1] * g) * s),
    R(wr[1] + (u[1] * f + u[0] * g) * s),
  ];
  return [
    ca('base', ...sh, ...el0, 10 * s, 9 * s),
    sub(ca('base', ...el0, ...wr, 9 * s, 8 * s), 0.45),
    sub(ci('second', ...el0, Math.max(6, 7 * s)), 0.4),
    sub(lf('second', ...at(24, -7), ...at(56, -9 - 8 * gape), Math.max(12, 12 * s), 4), 0.45),
    sub(lf('second', ...at(24, 7), ...at(58, 4), Math.max(12, 12 * s), -3), 0.45),
    sub(el('base', ...at(16, 0), 22 * s, 14 * s, a), 0.5),
    lw(`M${at(6, -6).join(' ')}Q${at(18, -2).join(' ')} ${at(28, 6).join(' ')}`, 0.5),
  ];
}

/**
 * The wide, flat spider-crab shell, tilted by `rot` about (cx, cy): a broad low dome, a short
 * forked rostrum at the front, a violet underside band, bone-white tubercles, and (adult) a row
 * of tall rim spines.
 */
function shell(cx: number, cy: number, s: number, rot: number, spines: boolean): Prim[] {
  const t = (rot * Math.PI) / 180;
  const Q = (x: number, y: number): XY => [
    R(cx + x * s * Math.cos(t) - y * s * Math.sin(t)),
    R(cy + x * s * Math.sin(t) + y * s * Math.cos(t)),
  ];
  const P = (x: number, y: number) => Q(x, y).join(' ');
  const out: Prim[] = [];
  if (spines)
    for (const [x, w, h] of [
      [-56, 20, 34],
      [10, 20, 38],
      [36, 16, 28],
    ] as const)
      out.push(po('base', ...Q(x - w / 2, -30), ...Q(x + 2, -30 - h), ...Q(x + w / 2, -28)));
  out.push(
    pa(
      'base',
      `M${P(-82, 6)}C${P(-90, -34)} ${P(-46, -50)} ${P(0, -50)}C${P(40, -50)} ${P(68, -40)} ${P(74, -24)}L${P(94, -32)}L${P(86, -14)}L${P(98, -8)}L${P(74, -2)}C${P(60, 22)} ${P(-52, 28)} ${P(-82, 6)}Z`,
    ),
    sub(el('second', ...Q(-6, 12), 62 * s, 11 * s, rot), 0.4),
    // The face: a violet mouth plate under the rostrum.
    sub(el('second', ...Q(62, 4), 11 * s, 9 * s, rot), 0.4),
    lw(`M${P(56, 4)}L${P(68, 4)}`, 0.5),
    ...(
      [
        [-48, -22, 8],
        [-20, -30, 8],
        [10, -28, 7],
        [-34, -4, 6.5],
      ] as const
    ).map(([x, y, r]) => sub(ci('extra', ...Q(x, y), Math.max(5.5, r * s)), 0.4)),
    lw(`M${P(-60, -12)}Q${P(-6, -20)} ${P(44, -12)}`, 0.5),
  );
  return out;
}

/** Short, thick dusk-violet eye stalks at the front of the shell. */
const stalks = (a: XY, b: XY, h: number): Prim[] => [
  ca('second', ...a, a[0] + 2, a[1] - h, 8, 7),
  ca('second', ...b, b[0] + 4, b[1] - h + 2, 8, 7),
];

/**
 * Ghost: a pale wisp of will-o-the-wisp light rising from the rear of the shell, two tongues that
 * sway back and curl at the tips, with a faint ghost-green core. Base at (bx, by), `h` tall.
 */
function wisp(bx: number, by: number, h: number, lean = 0): Prim[] {
  const k = h / 92;
  const P = (x: number, y: number) => `${R(bx + (x + (lean * -y) / 92) * k)} ${R(by + y * k)}`;
  const body = `M${P(20, 0)}C${P(28, -24)} ${P(4, -36)} ${P(12, -56)}C${P(16, -72)} ${P(6, -88)} ${P(-16, -94)}C${P(-6, -82)} ${P(-6, -72)} ${P(-14, -64)}C${P(-22, -58)} ${P(-24, -50)} ${P(-18, -40)}C${P(-32, -44)} ${P(-40, -54)} ${P(-46, -64)}C${P(-48, -44)} ${P(-36, -30)} ${P(-24, -18)}C${P(-30, -10)} ${P(-24, -2)} ${P(-20, 0)}Z`;
  const core = `M${P(10, 4)}C${P(14, -16)} ${P(0, -26)} ${P(2, -44)}C${P(-8, -36)} ${P(-14, -24)} ${P(-12, -12)}C${P(-16, -4)} ${P(-12, 2)} ${P(-10, 4)}Z`;
  return [
    pa('base', body),
    sub(pa('accent', core), 0.4),
    lw(`M${P(4, -10)}Q${P(-2, -40)} ${P(-10, -62)}`, 0.5),
  ];
}

const jinxnip = form({
  id: 'jinxnip',
  family,
  plan: 'crustacean',
  cls: 'xs',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...leg([-50, -62], [-86, -126], [-104, -2], 9.5),
      ...leg([34, -64], [66, -130], [80, -2], 9.5),
    ),
    pc('clawF', 'armF', 2, ...cheliped([60, -52], [84, -46], [98, -58], 0.75, -26, 0.7)),
    px('body', 'body', 3, { surface: 'chitin', role: 'hook' }, ...shell(-2, -60, 1, -2, false)),
    px('veil', 'tail1', 2.5, { role: 'feature', surface: 'gel' }, ...wisp(-18, -104, 74, -12)),
    pc(
      'legs',
      'legBN',
      4,
      ...leg([-58, -46], [-98, -120], [-120, -2], 12),
      ...leg([22, -44], [70, -122], [94, -2], 12),
    ),
    pc('eyes', 'head', 6, ...stalks([50, -96], [64, -94], 12)),
    pc('claw', 'armN', 5, ...cheliped([56, -40], [82, -26], [104, -36], 0.9, -14, 0.8)),
  ],
  eyes: hollowEyes(
    {
      style: 'glow',
      at: [
        [52, -112],
        [68, -108],
      ],
      size: 26,
    },
    'accent',
  ),
  head: [60, -100],
  mouth: [66, -52],
  center: [0, -62],
  motion: motion('breathe', 'strike', 0.55, 0.03),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'a wide flat pale spider-crab shell slung low between four thick legs whose knees rise high above it, its rear fading into curling wisps',
  batch: 'T23d',
  k: 0.84,
  dx: -12,
});

const jinxstilt = form({
  id: 'jinxstilt',
  family,
  plan: 'crustacean',
  cls: 'm',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...leg([-54, -96], [-96, -180], [-118, -2], 11),
      ...leg([40, -104], [84, -186], [106, -2], 11),
    ),
    pc('clawF', 'armF', 2, ...cheliped([40, -118], [44, -168], [62, -206], 1.05, -80, 1)),
    px('body', 'body', 3, { surface: 'chitin', role: 'hook' }, ...shell(-8, -100, 1.1, -12, true)),
    px('veil', 'tail1', 3.5, { role: 'feature', surface: 'gel' }, ...wisp(-34, -146, 118, -22)),
    pc(
      'legs',
      'legBN',
      4,
      ...leg([-66, -84], [-118, -170], [-146, -2], 13),
      ...leg([24, -80], [96, -168], [136, -2], 13),
    ),
    pc('eyes', 'head', 6, ...stalks([50, -142], [64, -140], 14)),
    pc('claw', 'armN', 5, ...cheliped([62, -104], [100, -140], [116, -184], 1.15, -66, 1)),
  ],
  eyes: hollowEyes(
    {
      style: 'glow',
      at: [
        [52, -160],
        [68, -156],
      ],
      size: 26,
    },
    'accent',
  ),
  head: [60, -146],
  mouth: [72, -96],
  center: [-10, -104],
  motion: motion('breathe', 'slam', 0.55, 0.03),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'a pale spider crab reared high on wide-spread stilt legs, a crown of rim spines on its tilted shell, both heavy claws raised and gaping, the shell rear fading into long wisps',
  batch: 'T23d',
  k: 0.79,
});

export default {
  provenance: provenance('content/families/jinxnip/brief.ts', 'T23d', 4),
  arts: growingStages([jinxnip, jinxstilt], ['jinxjaw', 3, 1, -1, 0, 'm']),
} satisfies FormArtModule;
