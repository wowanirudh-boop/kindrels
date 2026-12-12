import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  claws,
  el,
  form,
  lf,
  lw,
  motion,
  muzzle,
  pa,
  po,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'algiloth';
type XY = [number, number];
const R = (v: number) => Math.round(v);
/** Frosted ice-white fur, slate skin, glacier-cyan ice plates, deep slate claws. */
const palette = { base: '#CFE3EC', second: '#5C6F80', accent: '#5CC8E6', extra: '#2F3B4A' };
const fur = { surface: 'fur' } as const;

/** A hexagonal glacier plate with a facet seam, as a sub-part. */
const plate = (cx: number, cy: number, r: number, tilt = 0): Prim[] => {
  const pts: number[] = [];
  for (let i = 0; i < 6; i++) {
    const a = ((i * 60 + tilt) * Math.PI) / 180;
    pts.push(R(cx + r * Math.cos(a)), R(cy + r * 0.88 * Math.sin(a)));
  }
  return [
    sub(po('accent', ...pts), 0.55),
    lw(`M${R(cx - r * 0.45)} ${R(cy - r * 0.35)}L${R(cx + r * 0.1)} ${R(cy - r * 0.55)}`, 0.6),
  ];
};

/** A pointed icicle hanging from a fur fringe. */
const icicle = (x: number, y: number, len: number, w = 12) =>
  sub(po('accent', R(x - w / 2), y, R(x + w / 2), y, R(x + 1), y + len), 0.45);

/**
 * Three huge, slim hooked claws from a hand at (x, y): each a tapering curve `len` long pointing
 * `angle` degrees and bending by `hook` (a fraction of its length), roots `spread` apart.
 */
const hooks = (x: number, y: number, angle: number, len: number, hook: number, spread: XY): Prim[] =>
  [0, 1, 2].map((k) => {
    const bx = x + spread[0] * k;
    const by = y + spread[1] * k;
    const a = (angle * Math.PI) / 180;
    const [ux, uy, nx, ny] = [Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a)];
    const l = len * (1 - 0.12 * k);
    const P = (u: number, v: number) => `${R(bx + ux * u + nx * v)} ${R(by + uy * u + ny * v)}`;
    const w = 7;
    return sub(
      pa(
        'extra',
        `M${P(0, -w)}Q${P(l * 0.7, -w + l * hook * 0.2)} ${P(l, l * hook)}Q${P(l * 0.55, w + l * hook * 0.35)} ${P(0, w)}Z`,
      ),
      0.4,
    );
  });

const algiloth = form({
  id: 'algiloth',
  family,
  plan: 'heavy',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    // Far arm resting knuckle-down: shaggy upper arm, slate forearm, knuckle pad, claws curled back.
    px(
      'armF',
      'armF',
      1,
      fur,
      ca('base', 30, -158, 58, -104, 19, 17),
      sub(ca('second', 58, -104, 70, -30, 16, 14), 0.5),
      sub(el('second', 76, -14, 20, 13), 0.5),
      ...hooks(86, -22, 30, 26, 0.4, [-10, 2]),
    ),
    // A thick tail propped on the ground behind like a tripod leg.
    px(
      'tail',
      'tail1',
      2,
      fur,
      pa(
        'base',
        tube([
          [-52, -70, 30],
          [-82, -40, 24],
          [-102, -16, 18],
          [-114, -12, 12],
        ]),
      ),
      sub(tuft('base', [-80, -58], [-100, -74], 4, 34, false), 0.45),
    ),
    // Pear-shaped body sitting back on wide hips, slimmer upper chest leaning forward.
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.08 } },
      pa(
        'base',
        'M10 -214Q44 -206 46 -168Q50 -130 60 -96Q70 -52 44 -30Q-6 -14 -56 -26Q-96 -42 -94 -92Q-90 -142 -54 -174Q-24 -206 10 -214Z',
      ),
      sub(tuft('base', [-88, -80], [-112, -90], 4, 40, false), 0.45),
      sub(tuft('base', [-60, -168], [-84, -170], 3, 30, false), 0.45),
      lw('M-40 -130Q-30 -112 -38 -96', 0.7),
      lw('M0 -170Q10 -154 2 -138', 0.7),
      lw('M28 -112Q38 -96 30 -80', 0.7),
    ),
    // Glacier plates along the spine (hook).
    px(
      'plates',
      'crest',
      2,
      { role: 'hook', surface: 'gel' },
      ...plate(-92, -112, 20, 30),
      ...plate(-76, -150, 22, 18),
      ...plate(-48, -186, 22, 8),
      ...plate(-12, -212, 19, -4),
    ),
    // Big haunch and a flat hind foot with blunt claws.
    px(
      'legs',
      'legFN',
      4,
      fur,
      sub(el('base', -14, -58, 50, 38, -8), 0.55),
      sub(tuft('base', [-36, -26], [-44, -4], 4, 44, false), 0.45),
      sub(el('second', 22, -12, 34, 12), 0.5),
      lw('M42 -22L44 -4', 0.7),
      lw('M30 -23L31 -3', 0.7),
      ...claws(
        'extra',
        [
          [54, -14],
          [46, -10],
        ],
        14,
        10,
        0.3,
      ),
    ),
    // Icicle fringe along the belly line.
    px(
      'fringe',
      'body',
      5,
      { role: 'feature', surface: 'gel' },
      icicle(50, -92, 22),
      icicle(40, -66, 20, 11),
      icicle(28, -46, 16, 11),
    ),
    // Small head on a forward neck: short blunt snout, slate mask band round the eyes.
    px(
      'head',
      'head',
      6,
      fur,
      ca('base', 26, -190, 56, -196, 22, 20),
      el('base', 66, -200, 28, 23, 6),
      sub(tuft('base', [44, -214], [30, -232], 3, 24, false), 0.45),
      sub(lf('second', 46, -208, 92, -200, 12, 2), 0.45),
      ...muzzle('second', 88, -186, 14, 12, { nose: 'extra', rot: 16 }),
      sub(el('second', 46, -218, 8, 7, -30), 0.45),
    ),
    // Near arm raised, hooking: shaggy upper arm with a frost fringe, slate forearm, three huge claws.
    px(
      'armN',
      'armN',
      7,
      { ...fur, role: 'feature' },
      ca('base', 22, -162, 66, -130, 22, 19),
      sub(tuft('base', [40, -134], [36, -104], 4, 36, false), 0.45),
      sub(ca('second', 66, -130, 96, -150, 17, 14), 0.5),
      sub(el('second', 100, -150, 15, 13, -30), 0.5),
      icicle(64, -112, 18, 11),
      ...hooks(110, -152, 60, 44, 0.45, [-12, 6]),
    ),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [66, -206],
      [80, -204],
    ],
    size: 20,
    lid: 0.15,
  },
  head: [66, -200],
  mouth: [94, -180],
  center: [-20, -110],
  k: 0.94,
  dx: -6,
  dy: -2,
  motion: motion('breathe', 'slam', 0.28, 0.02),
  anatomy: ['legs', 'jaws', 'claws', 'tail'],
  hook: 'a row of hexagonal glacier plates along the spine of a huge frosted ground sloth sitting back on its tail',
});

export default {
  provenance: provenance('content/families/algiloth/brief.ts', 'p16', 1),
  arts: growingStages([algiloth], ['greenveil', 3, 0.944, 3, 0, 'm'], ['algispore', 14, 1, 7, 0, 'xs']),
} satisfies FormArtModule;
