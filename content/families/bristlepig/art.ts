import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  el,
  form,
  lf,
  limb,
  ln,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'bristlepig';
/** Mauve-grey hide, dark bristles and trotters, ivory tusks, pink snout disc. */
const palette = { base: '#A88F96', second: '#4E3F55', accent: '#F4EAD6', extra: '#E6A2A6' };
const fur = { surface: 'fur' } as const;
const r = Math.round;
type XY = [number, number];

/** A short thick leg on a dark cloven trotter. */
const leg = (hip: XY, knee: XY, ankle: XY, thigh: number, shin: number) =>
  limb({ hip, knee, ankle, thigh, shin, fill: 'base', foot: 'hoof', footFill: 'second' });

/** A bristle crest: `n` stiff spikes along the back from (x0, y0) to (x1, y1), each `h` tall. */
function crest(x0: number, y0: number, x1: number, y1: number, n: number, h: number, arch = 0) {
  const pt = (t: number, up: number): string => {
    const x = x0 + (x1 - x0) * t;
    const y = y0 + (y1 - y0) * t - Math.sin(Math.PI * t) * arch - up;
    return `${r(x)} ${r(y)}`;
  };
  let d = `M${pt(0, -6)}`;
  for (let i = 0; i < n; i++) {
    const t0 = i / n;
    const t1 = (i + 1) / n;
    const k = 0.6 + 0.4 * Math.sin(Math.PI * (t0 + t1) * 0.5);
    d += `L${pt(t0 + (t1 - t0) * 0.3, h * k)}L${pt(t1, h * 0.18)}`;
  }
  d += `L${pt(1, -6)}Z`;
  return pa('second', d);
}

/** A tusk: an ivory hook from the root (x, y), rising `h` and curling back `back` towards the brow. */
function tusk(x: number, y: number, h: number, back: number, w: number) {
  const P = (u: number, v: number) => `${r(u)} ${r(v)}`;
  return sub(
    pa(
      'accent',
      `M${P(x + w / 2, y)}C${P(x + w * 0.7, y - h * 0.6)} ${P(x + w * 0.2, y - h * 1.02)} ${P(x - back * 0.45, y - h)}Q${P(x - back * 0.98, y - h * 0.98)} ${P(x - back, y - h * 0.66)}Q${P(x - back * 0.72, y - h * 0.8)} ${P(x - back * 0.42, y - h * 0.8)}C${P(x - w * 0.15, y - h * 0.8)} ${P(x - w * 0.5, y - h * 0.5)} ${P(x - w / 2, y)}Z`,
    ),
    0.5,
  );
}

/**
 * A swept-back bristle mane: spikes along a quadratic spine (p0, ctrl, p2), tallest at `peak`
 * (0..1 along the spine), each tip leaning back by `lean` of its height.
 */
function mane(p0: XY, c: XY, p2: XY, n: number, h: number, peak: number, lean: number) {
  const at = (t: number): XY => [
    (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * c[0] + t * t * p2[0],
    (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * c[1] + t * t * p2[1],
  ];
  const tan = (t: number): XY => {
    const dx = 2 * (1 - t) * (c[0] - p0[0]) + 2 * t * (p2[0] - c[0]);
    const dy = 2 * (1 - t) * (c[1] - p0[1]) + 2 * t * (p2[1] - c[1]);
    const l = Math.hypot(dx, dy) || 1;
    return [dx / l, dy / l];
  };
  // Height profile: rises to the peak, then falls away.
  const prof = (t: number) =>
    t < peak
      ? Math.sin((Math.PI / 2) * (t / peak))
      : Math.cos((Math.PI / 2) * ((t - peak) / (1 - peak))) * 0.8 + 0.2;
  const off = (t: number, up: number, back: number) => {
    const [x, y] = at(t);
    const [tx, ty] = tan(t);
    // The spine runs from front to back, so the outward normal is (ty, -tx) rotated to point up.
    const nx = ty;
    const ny = -tx;
    const s = ny < 0 ? 1 : -1;
    return `${r(x + nx * up * s + tx * back)} ${r(y + ny * up * s + ty * back)}`;
  };
  let d = `M${off(0, -8, 0)}`;
  for (let i = 0; i < n; i++) {
    const t0 = i / n;
    const t1 = (i + 1) / n;
    const tm = t0 + (t1 - t0) * 0.45;
    const hh = h * (0.25 + 0.75 * prof(tm));
    d += `L${off(tm, hh, hh * lean)}L${off(t1, hh * 0.22, 0)}`;
  }
  d += `L${off(1, -8, 0)}Z`;
  return pa('second', d);
}

/** Pale piglet stripes running along the back (clipped to the body). */
const stripes = (rows: [number, number, number, number][]) =>
  rows.map(([x0, x1, y, arch]) =>
    mk(
      pa(
        'accent',
        `M${x0} ${y}Q${r((x0 + x1) / 2)} ${y - arch} ${x1} ${y - 4}L${x1} ${y + 8}Q${r((x0 + x1) / 2)} ${y - arch + 24} ${x0} ${y + 12}Z`,
      ),
    ),
  );

const bristlepig = form({
  id: 'bristlepig',
  family,
  batch: 'P01',
  plan: 'heavy',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([20, -40], [24, -24], [22, -10], 12, 10),
      ...leg([-56, -42], [-60, -24], [-56, -10], 14, 10),
    ),
    pc(
      'tail',
      'tail1',
      2,
      pa(
        'base',
        tube([
          [-62, -90, 5],
          [-78, -100, 4],
          [-86, -88, 3.5],
          [-78, -80, 3],
          [-72, -88, 2.5],
        ]),
      ),
    ),
    px('crest', 'crest', 2, fur, crest(-50, -112, 26, -118, 6, 12, 12)),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'extra', depth: 0.22 } },
      el('base', -8, -70, 62, 52),
      ...stripes([
        [-64, 34, -100, 40],
        [-72, 44, -74, 32],
      ]),
      lw('M30 -60Q40 -42 36 -28', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([38, -40], [42, -24], [40, -10], 13, 10),
      ...leg([-38, -44], [-44, -24], [-38, -10], 15, 10),
    ),
    pc('earF', 'earF', 5, lf('base', 62, -126, 78, -150, 16, 4)),
    px(
      'head',
      'head',
      6,
      fur,
      ci('base', 54, -100, 34),
      ca('base', 78, -102, 106, -114, 17, 13),
      sub(el('extra', 109, -116, 7, 14, -22), 0.5),
      lw('M110 -122L108 -112', 0.6),
      ln('M84 -86Q94 -86 100 -94'),
    ),
    px('tusks', 'jaw', 7, { surface: 'glossy', role: 'hook' }, tusk(94, -118, 42, 20, 12)),
    pc('ear', 'earN', 8, lf('base', 46, -124, 40, -158, 22, 6), mk(lf('extra', 46, -128, 42, -152, 13, 5))),
  ],
  eyes: {
    style: 'round',
    at: [
      [56, -104],
      [74, -106],
    ],
    size: 22,
  },
  head: [60, -102],
  mouth: [96, -92],
  center: [-8, -70],
  motion: motion('breathe', 'slam', 0.5, 0.035),
  anatomy: ['legs', 'jaws', 'tail'],
  hook: 'two small ivory tusk curls breaking up through a raised piglet snout',
});

const bristletusk = form({
  id: 'bristletusk',
  family,
  batch: 'P01',
  plan: 'heavy',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([40, -86], [28, -48], [10, -18], 20, 13),
      ...leg([-58, -96], [-46, -54], [-56, -18], 22, 13),
    ),
    pc(
      'tail',
      'tail1',
      2,
      ca('base', -104, -110, -114, -150, 8, 7),
      sub(tuft('second', [-114, -148], [-116, -172], 3, 14), 0.45),
    ),
    px('crest', 'crest', 2, fur, mane([104, -110], [36, -180], [-86, -132], 11, 62, 0.3, 0.5)),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'extra', depth: 0.14 } },
      pa(
        'base',
        'M100 -96C92 -142 50 -160 10 -154C-40 -148 -88 -136 -110 -116C-128 -96 -120 -66 -92 -60C-50 -52 20 -50 62 -56C90 -62 104 -76 100 -96Z',
      ),
      lw('M44 -150Q30 -110 42 -64', 0.8),
      lw('M-16 -142Q-4 -110 -14 -78', 0.6),
      lw('M-2 -140Q8 -112 0 -84', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([66, -84], [92, -50], [104, -18], 21, 14),
      ...leg([-80, -100], [-98, -58], [-124, -22], 24, 14),
    ),
    pc('earF', 'earF', 5, lf('base', 110, -108, 80, -130, 15, -3)),
    px(
      'head',
      'head',
      6,
      fur,
      el('base', 120, -84, 40, 34, 30),
      ca('base', 136, -70, 166, -34, 22, 16),
      sub(el('extra', 169, -30, 9, 18, -38), 0.5),
      lw('M164 -38L174 -24', 0.6),
      ln('M140 -40Q146 -32 156 -28'),
      lw('M102 -108Q120 -100 130 -88', 0.6),
      lw('M92 -62Q100 -84 96 -104', 0.6),
    ),
    px(
      'tusks',
      'jaw',
      7,
      { surface: 'glossy', role: 'hook' },
      tusk(150, -62, 104, 52, 18),
      tusk(160, -32, 62, 30, 14),
      lw('M134 -162Q142 -158 146 -162', 0.6),
    ),
    pc(
      'ear',
      'earN',
      8,
      lf('base', 104, -110, 70, -122, 18, -4),
      mk(lf('extra', 100, -111, 76, -120, 14, -3)),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [114, -94],
      [132, -90],
    ],
    size: 25,
    iris: 'second',
  },
  head: [124, -84],
  mouth: [152, -34],
  center: [-10, -104],
  motion: motion('breathe', 'slam', 0.3, 0.025),
  anatomy: ['legs', 'jaws', 'tail'],
  hook: 'ivory tusks curling up through a lowered snout and back over the brow, with a lower pair sweeping up from the jaw',
  k: 0.74,
  dx: -20,
});

export default {
  provenance: provenance('content/families/bristlepig/brief.ts', 'P01', 2),
  arts: growingStages([bristlepig, bristletusk], ['bristlehog', 2, 1, -15, 0, 'm']),
} satisfies FormArtModule;
