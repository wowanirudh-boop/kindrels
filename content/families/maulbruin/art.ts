import type { FormArtModule } from '../../../src/contracts/art';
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

const maulbruin = form({
  id: 'maulbruin',
  family,
  batch: 'P09',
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
        hip: [-18, -56],
        knee: [-24, -32],
        ankle: [-26, -14],
        thigh: 20,
        shin: 14,
        fill: 'base',
        foot: 'paw',
        footLen: 42,
        claws: 'extra',
      }),
    ),
    px(
      'armF',
      'armF',
      1,
      fur,
      ca('base', -16, -130, -36, -150, 15, 14),
      ...forearm([-36, -150], [-30, -186], 14, -80),
    ),
    px('body', 'body', 2, fur, el('base', -6, -94, 44, 58, -4), lw('M-36 -130Q-46 -96 -34 -62', 0.7)),
    pc(
      'leg',
      'legFN',
      3,
      ...limb({
        hip: [16, -56],
        knee: [20, -32],
        ankle: [22, -14],
        thigh: 22,
        shin: 15,
        fill: 'base',
        foot: 'paw',
        footLen: 46,
        claws: 'extra',
      }),
    ),
    px('chest', 'body', 4, { ...fur, role: 'hook' }, ...chest(20, -112, 42, 40, 34, 13, 7, 14)),
    px('head', 'head', 5, fur, ...head(18, -176, 40), ...scarBrow('second', [44, -188], 14)),
    px(
      'arm',
      'armN',
      6,
      fur,
      // Guard: the near paw raised to the chin, elbow tucked low.
      ca('base', 40, -104, 62, -86, 15, 14),
      ...forearm([62, -86], [80, -118], 14, -55),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [22, -188],
      [44, -188],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [18, -176],
  mouth: [60, -160],
  center: [0, -96],
  motion: motion('sway', 'strike', 0.5, 0.03),
  anatomy: ['legs', 'hands', 'claws'],
  hook: 'a black bear cub with a glowing golden chest crescent throwing short rays',
});

const maulshine = form({
  id: 'maulshine',
  family,
  batch: 'P09',
  plan: 'biped',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legF',
      'legBN',
      1,
      ...limb({
        hip: [-26, -78],
        knee: [-46, -46],
        ankle: [-56, -16],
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
      ca('base', -40, -160, -66, -126, 22, 20),
      ...forearm([-66, -126], [-58, -192], 20, -85, 1),
    ),
    px(
      'body',
      'body',
      2,
      fur,
      el('base', -6, -122, 54, 80, 10),
      lw('M-46 -164Q-58 -124 -44 -82', 0.7),
      sub(tuft('base', [-40, -186], [-64, -170], 4, 30), 0.4),
    ),
    pc(
      'leg',
      'legFN',
      3,
      ...limb({
        hip: [18, -76],
        knee: [36, -46],
        ankle: [42, -16],
        thigh: 28,
        shin: 19,
        fill: 'base',
        foot: 'paw',
        footLen: 54,
        claws: 'extra',
      }),
    ),
    px('sunburst', 'body', 4, { ...fur, role: 'hook' }, ...chest(20, -144, 58, 58, 52, 19, 13, 26, true)),
    px(
      'head',
      'head',
      5,
      fur,
      ...head(26, -204, 36),
      ln('M6 -228Q20 -236 36 -232'),
      ...scarBrow('second', [50, -216], 16),
    ),
    px(
      'arm',
      'armN',
      6,
      fur,
      // Guard: a long jab held out level with the chin, bound to the elbow.
      ca('base', 44, -118, 84, -100, 24, 22),
      ...forearm([84, -100], [100, -158], 22, -66),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [30, -216],
      [50, -216],
    ],
    size: 21,
    iris: 'accent',
  },
  head: [26, -204],
  mouth: [64, -190],
  center: [-4, -124],
  motion: motion('sway', 'slam', 0.4, 0.03),
  anatomy: ['legs', 'hands', 'claws'],
  k: 0.9,
  dx: -6,
  hook: 'a sunburst of golden rays blazing from the chest of an upright black bear brawler',
});

export default {
  provenance: provenance('content/families/maulbruin/brief.ts', 'P09', 1),
  arts: [maulbruin, maulshine],
} satisfies FormArtModule;
