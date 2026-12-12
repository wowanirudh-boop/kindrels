import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  claws,
  el,
  form,
  limb,
  ln,
  lw,
  mk,
  motion,
  muzzle,
  pa,
  pc,
  provenance,
  px,
  rayFrill,
  scarBrow,
  sub,
  tuft,
  wraps,
} from '../../art/plans/kit';

const family = 'maulbruin';
/** Near-black fur, a tan muzzle, the gold crescent (light cue), ivory claws. */
const palette = { base: '#3A2F3A', second: '#D8B98E', accent: '#F2B630', extra: '#EFE6D2' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/** A forearm from the elbow to a paw with long curved ivory climbing claws pointing along `ang`. */
const forearm = (e: XY, p: XY, r: number, ang: number, bound = 2) => {
  const a = (ang * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  const tip = (k: number, side: number): XY => [
    r1(p[0] + c * r * k - s * side * r),
    r1(p[1] + s * r * k + c * side * r),
  ];
  return [
    ca('base', e[0], e[1], p[0], p[1], r, r * 0.9),
    // Fighting cue: the forearm bound in broad ivory wraps up to the paw.
    ...wraps('extra', e, p, r, { n: bound, from: 0.35, to: 0.75, band: Math.max(12, r * 0.62) }),
    sub(el('base', p[0] + c * r * 0.3, p[1] + s * r * 0.3, r * 1.05, r * 0.85, ang), 0.5),
    lw(`M${tip(0.9, -0.4)[0]} ${tip(0.9, -0.4)[1]}L${tip(0.3, -0.3)[0]} ${tip(0.3, -0.3)[1]}`, 0.7),
    ...claws('extra', [tip(0.95, -0.55), tip(1.1, 0), tip(0.95, 0.55)], r * 1.05, ang + 20, 0.4),
  ];
};

/** Head: round ears, a skull, a tan muzzle with a dark nose, a pale brow patch. */
const head = (x: number, y: number, r: number) => [
  ci('base', r1(x - r * 0.55), r1(y - r * 0.85), r1(r * 0.34)),
  sub(ci('second', r1(x - r * 0.55), r1(y - r * 0.85), r1(r * 0.18)), 0.4),
  ci('base', r1(x + r * 0.2), r1(y - r * 0.98), r1(r * 0.32)),
  ci('base', x, y, r),
  ...muzzle('second', r1(x + r * 0.82), r1(y + r * 0.32), r1(r * 0.6), r1(r * 0.42), {
    nose: 'base',
    rot: 6,
  }),
  sub(tuft('base', [x - r * 0.7, y + r * 0.5], [x - r * 1.1, y + r * 0.9], 3, r * 0.6), 0.4),
];

/**
 * The chest blaze: a deep chest bulging forward, carrying a gold U-shaped crescent (opening up)
 * with sharp light rays bursting from its rim, all one fur marking clipped to the chest.
 */
const chest = (
  x: number,
  y: number,
  rx: number,
  ry: number,
  R: number,
  th: number,
  rays: number,
  len: number,
  soft = false,
) => {
  const cx = x - rx * 0.05;
  const cy = y - ry * 0.25;
  const P = (a: number, r: number, sy = 0.9) =>
    `${r1(cx + Math.cos((a * Math.PI) / 180) * r)} ${r1(cy + Math.sin((a * Math.PI) / 180) * r * sy)}`;
  let d = `M${P(-14, R)}`;
  // Soft: a scalloped fur edge along the bottom of the blaze instead of a straight rim.
  for (let i = 1; i <= 8; i++)
    d += soft
      ? `Q${P(-14 + (208 * (i - 0.5)) / 8, R + 7)} ${P(-14 + (208 * i) / 8, R)}`
      : `L${P(-14 + (208 * i) / 8, R)}`;
  for (let i = 8; i >= 0; i--) d += `L${P(-8 + (196 * i) / 8, R - th, 0.75)}`;
  d += 'Z';
  for (let i = 0; i < rays; i++) {
    const a = -10 + (200 * i) / (rays - 1);
    if (soft) {
      // Short, rounded glow rays only from the rising horns of the blaze, none along its lower edge.
      if (a > 25 && a < 155) continue;
      const l = R + len * 0.55;
      d += `M${P(a - 8, R - 2)}Q${P(a, l + 6)} ${P(a + 8, R - 2)}Z`;
      continue;
    }
    const l = R + (i % 2 ? len * 0.6 : len);
    d += `M${P(a - 7, R - 2)}L${P(a, l)}L${P(a + 7, R - 2)}Z`;
  }
  return [
    el('base', x, y, rx, ry, -8),
    mk(pa('accent', d)),
    lw(
      `M${r1(x + rx * 0.2)} ${r1(y + ry * 0.92)}Q${r1(x + rx * 0.7)} ${r1(y + ry * 0.6)} ${r1(x + rx * 0.96)} ${r1(y + ry * 0.1)}`,
      0.6,
    ),
  ];
};

/**
 * A walking foreleg (stage 1): shoulder, a forearm bound in one ivory wrap, a flat paw on the
 * ground and long ivory climbing claws reaching forward.
 */
const foreleg = (sh: XY, p: XY, r: number) => [
  ca('base', sh[0], sh[1], p[0], p[1] - r * 0.4, r * 1.15, r),
  ...wraps('extra', sh, p, r, { n: 1, from: 0.55, to: 0.55, band: Math.max(11, r * 0.7) }),
  sub(el('base', p[0] + r * 0.45, p[1] - r * 0.55, r * 1.25, r * 0.6), 0.5),
  ...claws(
    'extra',
    [
      [p[0] + r * 1.4, p[1] - r * 0.9],
      [p[0] + r * 1.2, p[1] - r * 0.4],
    ],
    r * 1.2,
    10,
    0.4,
  ),
];

/** Stage 1: a cub padding along on all fours, head up, the small gold crescent on its chest. */
const maulbruin = form({
  id: 'maulbruin',
  family,
  batch: 'ART2-C',
  plan: 'biped',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legF',
      'legBN',
      1,
      ...limb({
        hip: [-62, -64],
        knee: [-52, -36],
        ankle: [-64, -14],
        thigh: 20,
        shin: 13,
        fill: 'base',
        foot: 'paw',
        footLen: 36,
        claws: 'extra',
      }),
    ),
    px('armF', 'armF', 1, fur, ...foreleg([22, -76], [26, -12], 13)),
    px(
      'body',
      'body',
      2,
      fur,
      el('base', -14, -76, 68, 42, -6),
      sub(tuft('base', [-76, -84], [-94, -92], 3, 18), 0.4),
      lw('M-30 -112Q0 -122 26 -110', 0.6),
    ),
    pc(
      'leg',
      'legFN',
      3,
      ...limb({
        hip: [-40, -60],
        knee: [-24, -34],
        ankle: [-36, -14],
        thigh: 22,
        shin: 14,
        fill: 'base',
        foot: 'paw',
        footLen: 40,
        claws: 'extra',
      }),
    ),
    px('arm', 'armN', 4, fur, ...foreleg([42, -78], [46, -12], 14)),
    px('chest', 'body', 5, { ...fur, role: 'hook' }, ...chest(66, -84, 26, 36, 24, 10, 5, 11)),
    px('head', 'head', 6, fur, ...head(88, -128, 34), ...scarBrow('second', [110, -138], 14)),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [92, -138],
      [110, -138],
    ],
    size: 19,
    iris: 'accent',
  },
  head: [88, -128],
  mouth: [124, -114],
  center: [-10, -76],
  k: 0.95,
  dx: -4,
  motion: motion('sway', 'strike', 0.5, 0.03),
  anatomy: ['legs', 'hands', 'claws'],
  hook: 'a black bear cub on all fours with a glowing golden chest crescent throwing short rays',
});

/** A raised forearm: elbow to paw, one ivory wrap, the paw open with long claws spread upward. */
const raised = (e: XY, p: XY, r: number, ang: number) => forearm(e, p, r, ang, 1);

/**
 * Stage 2 rears up tall to slam down. New: the blaze has grown into a mane over the shoulders, a
 * ruff of dark fur standing up behind the head with every lock tipped in glowing gold, like a
 * sunrise behind a ridge.
 */
const maulshine = form({
  id: 'maulshine',
  family,
  batch: 'ART2-C',
  plan: 'biped',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'ruff',
      'body',
      0,
      { ...fur, role: 'hook' },
      rayFrill('accent', [8, -184], 50, 118, 172, 368, 7),
      sub(rayFrill('base', [8, -184], 50, 78, 172, 368, 7), 0.45),
    ),
    pc(
      'legF',
      'legBN',
      1,
      ...limb({
        hip: [-26, -78],
        knee: [-42, -46],
        ankle: [-50, -16],
        thigh: 26,
        shin: 18,
        fill: 'base',
        foot: 'paw',
        footLen: 50,
        claws: 'extra',
      }),
    ),
    px(
      'armF',
      'armF',
      1,
      fur,
      ca('base', -40, -156, -96, -180, 22, 20),
      ...raised([-96, -180], [-106, -232], 19, -110),
    ),
    px('body', 'body', 2, fur, el('base', -4, -124, 56, 82, 6), lw('M-46 -164Q-58 -124 -44 -82', 0.7)),
    pc(
      'leg',
      'legFN',
      3,
      ...limb({
        hip: [18, -76],
        knee: [34, -46],
        ankle: [38, -16],
        thigh: 28,
        shin: 19,
        fill: 'base',
        foot: 'paw',
        footLen: 54,
        claws: 'extra',
      }),
    ),
    px('sunburst', 'body', 4, { ...fur, role: 'feature' }, ...chest(18, -140, 58, 60, 52, 19, 13, 26, true)),
    px(
      'head',
      'head',
      5,
      fur,
      ...head(24, -214, 38),
      ln('M4 -240Q18 -248 34 -244'),
      ...scarBrow('second', [48, -226], 19),
    ),
    px(
      'arm',
      'armN',
      6,
      fur,
      ca('base', 44, -150, 106, -176, 23, 21),
      ...raised([106, -176], [120, -230], 21, -70),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [27, -226],
      [49, -226],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [24, -214],
  mouth: [64, -200],
  center: [-4, -126],
  motion: motion('sway', 'slam', 0.4, 0.03),
  anatomy: ['legs', 'hands', 'claws'],
  k: 0.78,
  dx: -2,
  hook: 'a rearing black bear, claws raised to slam, its chest sunburst grown into a gold-tipped mane over the shoulders',
});

export default {
  provenance: provenance('content/families/maulbruin/brief.ts', 'ART2-C', 1),
  arts: growingStages([maulbruin, maulshine], ['maulhide', 0, 1, -17, -1, 'm']),
} satisfies FormArtModule;
