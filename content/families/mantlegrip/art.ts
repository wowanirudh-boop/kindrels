import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  form,
  limb,
  lw,
  motion,
  pa,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'mantlegrip';
/** Basalt charcoal hide, ash-grey pads and rosettes, lava orange seams, yellow molten core. */
const palette = { base: '#3D3740', second: '#B3A39C', accent: '#FF7A1F', extra: '#FFD04A' };
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/** A basalt osteoderm: a low hexagonal plate with a stepped top seam, over the molten hide. */
function hex(x: number, y: number, r: number, rot = 0, step = false) {
  const pts: number[] = [];
  for (let i = 0; i < 6; i++) {
    const a = ((rot + 30 + i * 60) * Math.PI) / 180;
    pts.push(r1(x + Math.cos(a) * r), r1(y + Math.sin(a) * r * 0.9));
  }
  const out = [sub(po('base', ...pts), 0.55)];
  if (step)
    out.push(lw(`M${r1(x - r * 0.6)} ${r1(y - r * 0.2)}L${r1(x + r * 0.6)} ${r1(y - r * 0.35)}`, 0.6));
  return out;
}

/** Plates in rows along the body axis from a to b, `n` per row, rows offset along the normal. */
function plates(a: XY, b: XY, n: number, offs: number[], r: number) {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const l = Math.hypot(dx, dy);
  const [nx, ny] = [dy / l, -dx / l];
  const rot = (Math.atan2(dy, dx) * 180) / Math.PI;
  return offs.flatMap((o, row) =>
    Array.from({ length: n - (row % 2) - (row === 0 ? 2 : 0) }, (_, i) => {
      const t = (i + (row % 2 ? 0.5 : 0) + 0.25) / n;
      return hex(r1(a[0] + dx * t + nx * o), r1(a[1] + dy * t + ny * o), r, rot);
    }).flat(),
  );
}

/** A sprawling hind leg: haunch, shin and a long clawed sole. */
const hind = (hip: XY, knee: XY, ankle: XY, t: number) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.66,
    fill: 'base',
    foot: 'sole',
    footLen: t * 2.4,
    toes: 2,
    claws: 'second',
  });

const mantlegrip = form({
  id: 'mantlegrip',
  legacyOffset: true,
  family,
  plan: 'saurian',
  cls: 'xl',
  palette,
  surface: 'matte',
  pieces: [
    px(
      'tail',
      'tail1',
      1,
      {},
      pa(
        'base',
        tube([
          [-50, -44, 26],
          [-96, -24, 19],
          [-140, -14, 13],
          [-176, -12, 8],
        ]),
      ),
    ),
    px('legF', 'legBF', 2, {}, ...hind([-62, -54], [-84, -38], [-76, -14], 24)),
    px(
      'armF',
      'legFF',
      2,
      {},
      ca('base', 54, -108, 66, -60, 19, 17),
      ca('base', 66, -60, 82, -18, 17, 15),
      ...claws(
        'second',
        [
          [96, -12],
          [88, -6],
        ],
        15,
        10,
        0.3,
      ),
    ),
    px(
      'body',
      'body',
      3,
      { role: 'hook', surface: 'glossy' },
      pa(
        'accent',
        'M-78 -34C-72 -74 -30 -98 10 -116C42 -132 62 -152 88 -144C106 -136 104 -106 86 -92C62 -72 30 -54 0 -40C-28 -28 -64 -18 -78 -34Z',
      ),
      sub(
        pa(
          'extra',
          'M-60 -40C-40 -60 0 -80 30 -96C50 -106 70 -118 84 -116C70 -96 40 -76 6 -58C-20 -46 -44 -36 -60 -40Z',
        ),
        0.3,
      ),
      ...plates([-70, -34], [112, -150], 6, [-14, 9, 32], 12.5),
    ),
    px(
      'leg',
      'legBN',
      4,
      {},
      ...hind([-40, -50], [-10, -36], [-24, -14], 26),
      ...hex(-34, -58, 12, 20),
      ...hex(-12, -42, 10, 30),
    ),
    px(
      'head',
      'head',
      5,
      { surface: 'glossy' },
      ca('base', 70, -136, 112, -160, 24, 18),
      pa(
        'base',
        'M98 -178C114 -206 148 -202 166 -172C172 -168 170 -162 162 -162C140 -162 118 -160 102 -156Z',
      ),
      sub(pa('extra', 'M106 -160C128 -162 150 -164 168 -166C158 -148 130 -140 108 -146Z'), 0.35),
      sub(
        pa(
          'base',
          'M102 -152C124 -150 150 -152 168 -158C164 -140 140 -132 118 -134C106 -136 100 -144 102 -152Z',
        ),
        0.5,
      ),
      sub(pa('accent', 'M164 -160L182 -158L174 -163L184 -170L170 -165Z'), 0.4),
    ),
    px(
      'arm',
      'legFN',
      6,
      {},
      ca('base', 68, -104, 100, -80, 23, 20),
      sub(ca('base', 100, -80, 132, -106, 21, 18), 0.5),
      sub(ci('second', 78, -100, 11), 0.4),
      lw('M78 -100c3 0 3 -4 0 -4s-6 3 -6 4s4 7 9 6', 1),
      ...claws(
        'second',
        [
          [140, -120],
          [146, -112],
          [148, -102],
          [146, -92],
        ],
        18,
        -20,
        0.35,
      ),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [120, -174],
      [136, -176],
    ],
    size: 28,
    iris: 'extra',
    lid: 0.2,
  },
  head: [126, -172],
  mouth: [166, -160],
  center: [0, -80],
  motion: motion('breathe', 'lunge', 0.3, 0.02),
  anatomy: ['legs', 'tail', 'jaws', 'claws', 'hands'],
  hook: 'molten seams glowing between low stepped basalt plates across the back and flanks',
  batch: 'P09',
  k: 0.66,
  dx: -4,
});

export default {
  provenance: provenance('content/families/mantlegrip/brief.ts', 'P09', 1),
  arts: [mantlegrip],
} satisfies FormArtModule;
