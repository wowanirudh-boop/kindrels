import type { FormArtModule } from '../../../src/contracts/art';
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
      ...leg([26, -58], [30, -34], [28, -16], 15, 11),
      ...leg([-74, -62], [-82, -36], [-76, -16], 17, 11),
    ),
    pc(
      'tail',
      'tail1',
      2,
      ca('base', -88, -96, -108, -110, 7, 6),
      sub(tuft('second', [-106, -108], [-120, -116], 3, 14), 0.45),
    ),
    px('crest', 'crest', 2, fur, crest(-84, -110, 46, -130, 7, 22, 26)),
    px(
      'body',
      'body',
      3,
      {
        ...fur,
        belly: { fill: 'extra', depth: 0.2 },
      },
      el('base', -18, -84, 76, 46, -4),
      ci('base', 26, -94, 40),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([44, -58], [48, -34], [46, -16], 16, 12),
      ...leg([-54, -64], [-62, -36], [-56, -16], 19, 12),
    ),
    pc('earF', 'earF', 5, lf('base', 66, -118, 64, -146, 18, 3)),
    px(
      'head',
      'head',
      6,
      fur,
      el('base', 70, -100, 32, 30, 18),
      ca('base', 86, -90, 124, -74, 18, 14),
      sub(el('extra', 127, -73, 8, 15, 20), 0.5),
      lw('M128 -80L128 -70', 0.6),
      ln('M106 -64Q114 -60 120 -64'),
      lw('M88 -108Q96 -98 104 -94', 0.6),
    ),
    px('tusks', 'jaw', 7, { surface: 'glossy', role: 'hook' }, tusk(110, -90, 62, 30, 17)),
    pc(
      'ear',
      'earN',
      8,
      lf('base', 58, -116, 44, -144, 20, -2),
      mk(lf('extra', 56, -120, 46, -138, 12.5, -2)),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [76, -110],
      [92, -108],
    ],
    size: 21,
  },
  head: [82, -100],
  mouth: [116, -62],
  center: [-14, -84],
  motion: motion('breathe', 'slam', 0.45, 0.03),
  anatomy: ['legs', 'jaws', 'tail'],
  hook: 'two small ivory tusk curls breaking up through a piglet snout',
  k: 0.88,
  dx: -6,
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
      ...leg([26, -70], [30, -40], [28, -16], 19, 14),
      ...leg([-80, -74], [-90, -42], [-82, -16], 21, 14),
    ),
    pc(
      'tail',
      'tail1',
      2,
      ca('base', -100, -116, -118, -132, 7, 6),
      sub(tuft('second', [-116, -130], [-128, -144], 3, 16), 0.45),
    ),
    px('crest', 'crest', 2, fur, crest(-98, -118, 60, -150, 9, 40, 44)),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'extra', depth: 0.16 } },
      el('base', -20, -98, 86, 56, -6),
      ci('base', 30, -114, 52),
      lw('M-70 -76Q-62 -100 -74 -122', 0.7),
      lw('M10 -76Q22 -90 18 -112', 0.7),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([48, -70], [54, -40], [50, -16], 20, 15),
      ...leg([-58, -76], [-68, -42], [-60, -16], 23, 15),
    ),
    pc('earF', 'earF', 5, lf('base', 70, -126, 70, -154, 18, 3)),
    px(
      'head',
      'head',
      6,
      fur,
      el('base', 80, -104, 36, 34, 22),
      ca('base', 96, -92, 128, -62, 21, 16),
      sub(el('extra', 130, -58, 9, 17, 30), 0.5),
      lw('M132 -66L130 -56', 0.6),
      ln('M108 -52Q116 -48 122 -52'),
      lw('M96 -114Q104 -102 110 -94', 0.6),
    ),
    px(
      'tusks',
      'jaw',
      7,
      { surface: 'glossy', role: 'hook' },
      tusk(116, -88, 98, 46, 19),
      tusk(112, -56, 48, 22, 15),
      lw('M110 -150Q116 -144 122 -146', 0.6),
    ),
    pc(
      'ear',
      'earN',
      8,
      lf('base', 62, -124, 46, -152, 20, -2),
      mk(lf('extra', 60, -128, 48, -146, 12.5, -2)),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [84, -114],
      [100, -112],
    ],
    size: 21,
    iris: 'second',
  },
  head: [90, -102],
  mouth: [118, -48],
  center: [-18, -98],
  motion: motion('breathe', 'slam', 0.3, 0.025),
  anatomy: ['legs', 'jaws', 'tail'],
  hook: 'ivory tusks curling up through the snout and back to the brow, with a lower pair sweeping up from the jaw',
  k: 0.86,
  dx: -6,
});

export default {
  provenance: provenance('content/families/bristlepig/brief.ts', 'P01', 1),
  arts: [bristlepig, bristletusk],
} satisfies FormArtModule;
