import type { FormArtModule, PaletteSlot } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  feathers,
  form,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

const family = 'rushpip';
/** Sky blue, cream throat, navy primaries, gold bill and feet. */
const palette = { base: '#6BA8DC', second: '#F2EEE2', accent: '#2E4170', extra: '#E3B341' };
/** Rushdiver: a deeper water blue, foam white, deep navy, aqua fins. */
const fallPal = { base: '#3F8DCF', second: '#EAF5F7', accent: '#1F3F6E', extra: '#7ED6E0' };
const down = { surface: 'fur' } as const;
type XY = [number, number];
const r = Math.round;

/**
 * A scythe wing from root R to tip T: a crescent bowed `b` units to the left of R→T (negative bows
 * right), `w` wide at the root; navy primaries over the outer half with feather seams, and a
 * covert sub-part at the root.
 */
function scythe(R: XY, T: XY, w: number, b: number, fill: PaletteSlot = 'base', tip: PaletteSlot = 'accent') {
  const dx = T[0] - R[0];
  const dy = T[1] - R[1];
  const L = Math.hypot(dx, dy);
  const nx = dy / L;
  const ny = -dx / L;
  const at = (t: number, o: number) => {
    const bow = b * 4 * t * (1 - t);
    return `${r(R[0] + dx * t + nx * (bow + o))} ${r(R[1] + dy * t + ny * (bow + o))}`;
  };
  const h = (t: number) => Math.max(6, (w / 2) * (1 - t ** 1.4) * (1 - 0.25 * t));
  const edge = (t0: number, t1: number, s = 1) => {
    const lead: string[] = [];
    const trail: string[] = [];
    for (let i = 0; i <= 8; i++) {
      const t = t0 + ((t1 - t0) * i) / 8;
      lead.push(at(t, h(t) * s));
      trail.unshift(at(t, -h(t)));
    }
    return `M${lead.join('L')}L${at(Math.min(1, t1 + 0.04), 0)}L${trail.join('L')}Z`;
  };
  const pt = (t: number, o: number): XY => {
    const bow = b * 4 * t * (1 - t);
    return [r(R[0] + dx * t + nx * (bow + o)), r(R[1] + dy * t + ny * (bow + o))];
  };
  const prim = (t0: number, t1: number, o: number, s: number) => {
    const [x0, y0] = pt(t0, 0);
    const [x1, y1] = pt(t1, -h(t1) * o);
    return sub(
      lf(tip, x0, y0, x1, y1, Math.max(12, r(h((t0 + t1) / 2) * 2 * s)), r(-b * 0.5 * (t1 - t0))),
      0.45,
    );
  };
  return [
    pa(fill, edge(0, 0.97)),
    prim(0.34, 1.02, 0, 1.05),
    prim(0.42, 0.9, 1, 0.95),
    prim(0.5, 0.78, 1.1, 0.95),
    sub(pa(fill, edge(0, 0.5, 0.95)), 0.5),
    lw(`M${at(0.2, -h(0.2) * 0.2)}L${at(0.26, -h(0.26))}`, 0.7),
    lw(`M${at(0.36, -h(0.36) * 0.2)}L${at(0.42, -h(0.42))}`, 0.7),
  ];
}

/** A forked tail: two long feathers from the root, splayed `spread` degrees about angle `a`. */
const fork = (R: XY, a: number, spread: number, len: number, w: number, fill: PaletteSlot = 'base') =>
  feathers(fill, R, a - spread / 2, a + spread / 2, 2, len, w, { line: 0.5 });

/** Tiny clinging feet: a gold pad with two hooked claws. */
const foot = (x: number, y: number) => [
  sub(el('extra', x, y, 13, 8), 0.5),
  ...claws('extra', [[x + 8, y + 2]], 11, 60, 0.4),
];

/** A small gold bill with a wide gape running back under the eye. */
const bill = (x: number, y: number, s: number, fill: PaletteSlot = 'extra') => [
  po(fill, x, y - s * 0.5, x + s * 1.3, y + s * 0.05, x, y + s * 0.45),
  lw(`M${x + s * 1.1} ${y + 2}L${x - s * 0.9} ${y + s * 0.3}`, 0.8),
];

const rushpip = form({
  id: 'rushpip',
  family,
  plan: 'avian',
  cls: 's',
  palette,
  pieces: [
    pc('wingFar', 'body', 1, ...scythe([-6, -118], [-118, -150], 36, 10)),
    pc('tail', 'tail1', 2, ...fork([-50, -64], 168, 40, 62, 20)),
    pc('feet', 'legFN', 2, ca('base', 2, -36, 0, -14, 9, 8), ...foot(6, -13), ...foot(36, -13)),
    px(
      'body',
      'body',
      3,
      down,
      el('base', -6, -78, 64, 50, -14),
      mk(el('second', 34, -70, 30, 40, -16)),
      lw('M44 -40Q30 -30 14 -30', 0.7),
    ),
    px(
      'head',
      'head',
      4,
      down,
      el('base', 50, -118, 44, 38, -6),
      mk(el('second', 74, -98, 22, 16, -10)),
      mk(lf('accent', 58, -124, 18, -130, 12, -2)),
      lw('M22 -146Q46 -156 74 -148', 0.7),
      ...bill(90, -116, 16),
    ),
    px('wing', 'wingN', 5, { ...down, role: 'hook' }, ...scythe([4, -104], [-124, -104], 42, 16)),
  ],
  eyes: {
    style: 'round',
    at: [
      [62, -126],
      [80, -128],
    ],
    size: 24,
  },
  head: [50, -118],
  mouth: [100, -114],
  center: [-6, -78],
  motion: motion('bob', 'swoop', 0.6, 0.04),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'long folded scythe wings crossing far past a short forked tail',
});

/** Rushwing and Rushdiver share the slim flying body; k and dx place it per stage. */
const rushwing = form({
  id: 'rushwing',
  family,
  plan: 'avian',
  cls: 'm',
  palette,
  pieces: [
    pc('wingFar', 'body', 1, ...scythe([0, -130], [-70, -226], 62, 24)),
    pc('tail', 'tail1', 2, ...fork([-62, -114], 172, 40, 58, 28)),
    pc('feet', 'legFN', 2, ...foot(4, -86)),
    px(
      'body',
      'body',
      3,
      down,
      pa('base', 'M-76 -114C-44 -150 40 -160 88 -142C106 -110 64 -76 8 -74C-34 -74 -62 -92 -76 -114Z'),
      mk(el('second', 40, -98, 44, 22, -6)),
      lw('M-28 -100Q0 -92 26 -94', 0.7),
    ),
    px(
      'head',
      'head',
      4,
      down,
      el('base', 86, -136, 40, 32, -8),
      mk(el('second', 104, -118, 18, 12, -10)),
      mk(lf('accent', 90, -138, 54, -146, 12, -2)),
      lw('M60 -154Q84 -164 106 -156', 0.7),
      ...bill(116, -132, 14),
    ),
    px('wing', 'wingN', 5, { ...down, role: 'hook' }, ...scythe([14, -116], [-90, -28], 62, -32)),
  ],
  eyes: {
    style: 'round',
    at: [
      [94, -140],
      [108, -142],
    ],
    size: 20,
  },
  head: [84, -134],
  mouth: [124, -130],
  center: [0, -112],
  motion: motion('hover', 'swoop', 0.6, 0.04),
  anatomy: ['beak', 'wings', 'legs', 'floating'],
  hook: 'scythe wings mid-beat, one raised and one swept down, and a long forked tail',
  k: 0.9,
  dx: -2,
});

const rushgale = form({
  id: 'rushgale',
  family,
  plan: 'avian',
  cls: 'l',
  palette,
  pieces: [
    pc('wingFar', 'body', 1, ...scythe([4, -120], [-36, -250], 46, 26)),
    pc('tail', 'tail1', 2, ...fork([-50, -62], 158, 34, 84, 20)),
    pc('feet', 'legFN', 2, ...foot(-6, -38)),
    px(
      'body',
      'body',
      3,
      down,
      pa('base', 'M-60 -56C-46 -100 10 -150 58 -160C78 -136 56 -88 14 -56C-14 -38 -44 -40 -60 -56Z'),
      mk(el('second', 30, -100, 22, 44, 50)),
      lw('M-20 -60Q0 -70 14 -90', 0.7),
    ),
    px(
      'crest',
      'head',
      4,
      { ...down, role: 'feature' },
      ...feathers('base', [52, -192], 196, 214, 3, 58, 18, { line: 0.5, shrink: 0.2 }),
    ),
    px(
      'head',
      'head',
      5,
      down,
      el('base', 66, -170, 36, 30, -30),
      mk(el('second', 84, -148, 18, 14, -30)),
      mk(lf('accent', 72, -178, 38, -190, 11, -2)),
      lw('M46 -196Q72 -206 92 -190', 0.7),
      ...bill(98, -176, 15),
    ),
    px('wing', 'wingN', 6, { ...down, role: 'hook' }, ...scythe([8, -112], [-118, -214], 50, 30)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [76, -180],
      [90, -184],
    ],
    size: 20,
  },
  head: [66, -170],
  mouth: [110, -170],
  center: [0, -110],
  motion: motion('hover', 'swoop', 0.5, 0.035),
  anatomy: ['beak', 'wings', 'legs', 'floating'],
  hook: 'huge scythe wings raised in a crescent V and swept-back gale crest plumes',
  k: 0.94,
  dx: 2,
});

/** A finned paddle tail: two lobes with fin rays and aqua webbing at the root. */
const finTail = (R: XY) => [
  lf('base', R[0], R[1], R[0] - 40, R[1] - 70, 36, 10),
  lf('base', R[0], R[1], R[0] - 74, R[1] - 34, 36, -10),
  sub(el('extra', R[0] - 10, R[1] - 12, 18, 14, 40), 0.5),
  lw(`M${R[0] - 12} ${R[1] - 22}L${R[0] - 32} ${R[1] - 54}`, 0.6),
  lw(`M${R[0] - 22} ${R[1] - 14}L${R[0] - 58} ${R[1] - 30}`, 0.6),
];

const rushdiver = form({
  id: 'rushdiver',
  family,
  plan: 'avian',
  cls: 'l',
  palette: fallPal,
  pieces: [
    pc('wingFar', 'body', 1, ...scythe([-4, -150], [-44, -244], 62, -22)),
    pc('tail', 'tail1', 2, ...finTail([-62, -176])),
    px(
      'body',
      'body',
      3,
      down,
      pa(
        'base',
        'M-74 -182C-50 -204 0 -186 44 -140C76 -106 84 -70 62 -58C36 -44 -2 -82 -40 -120C-66 -146 -84 -168 -74 -182Z',
      ),
      mk(el('second', 26, -92, 20, 44, -44)),
      lw('M-34 -160Q-8 -134 14 -114', 0.7),
    ),
    pc('feet', 'legFN', 4, ...foot(-24, -126)),
    px(
      'head',
      'head',
      5,
      down,
      el('base', 72, -64, 42, 36, 46),
      mk(el('second', 66, -38, 20, 20, 46)),
      mk(lf('accent', 70, -72, 44, -98, 13, 2)),
      lw('M38 -88Q66 -110 98 -88', 0.7),
      po('accent', 90, -50, 124, -14, 76, -30),
      lw('M114 -22L86 -48', 0.8),
    ),
    px('wing', 'wingN', 6, { ...down, role: 'hook' }, ...scythe([24, -118], [-118, -84], 64, -26)),
    pc('spray', 'body', 7, sub(ci('extra', 122, -14, 10), 0.4), sub(ci('extra', 102, -8, 7), 0.4)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [74, -70],
      [88, -62],
    ],
    size: 22,
  },
  head: [72, -64],
  mouth: [112, -26],
  center: [0, -120],
  motion: motion('hover', 'swoop', 0.6, 0.04),
  anatomy: ['beak', 'wings', 'legs', 'fins', 'floating'],
  hook: 'scythe wings swept back like an arrowhead as it plunges head first, a finned paddle tail',
  k: 0.88,
  dx: -2,
});

export default {
  provenance: provenance('content/families/rushpip/brief.ts', 'P12', 1),
  arts: [rushpip, rushwing, rushgale, rushdiver],
} satisfies FormArtModule;
