import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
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
  tuft,
} from '../../art/plans/kit';

const family = 'cirrip';
/**
 * White body, vivid cerulean wings and streamers, a black crested cap, a scarlet-orange bill and
 * feet. The saturated blue and red keep it apart from the pale grey-blue gull lines at icon size.
 */
const palette = { base: '#F3F6FA', second: '#3D96DC', accent: '#1F2533', extra: '#F2452A' };
const down = { surface: 'fur' } as const;
const sleek = { surface: 'glossy' } as const;

/** A webbed foot: a fan of three toes from the ankle, with two toe seams. */
const foot = (x: number, y: number, w: number): Prim[] => [
  sub(po('extra', x - 4, y - 9, x + w, y - 4, x + w - 3, y + 5, x - w * 0.35, y + 5), 0.5),
  lw(`M${x + 2} ${y - 5}L${x + w * 0.62} ${y + 3}`, 0.6),
  lw(`M${x + 2} ${y - 6}L${x + w * 0.88} ${y - 2}`, 0.6),
];

/** A sharp tern bill from the face at (x, y) to the tip, with a gape seam. */
const bill = (x: number, y: number, len: number, h: number, droop = 4): Prim[] => [
  po('extra', x, y - h / 2, x + len, y + droop, x, y + h / 2),
  sub(po('extra', x, y + 1, x + len * 0.86, y + droop + 1, x, y + h / 2), 0.4),
  lw(`M${x + 3} ${y - h * 0.22}L${x + 10} ${y - h * 0.18}`, 0.6),
];

/** The forked tail: two streamers from the rump, `a` and `b` their tips. */
const seam = (r: [number, number], t: [number, number], f = 0.8) =>
  lw(`M${r[0]} ${r[1]}L${Math.round(r[0] + (t[0] - r[0]) * f)} ${Math.round(r[1] + (t[1] - r[1]) * f)}`, 0.5);
const streamers = (root: [number, number], a: [number, number], b: [number, number], w: number) => {
  const r2: [number, number] = [root[0] + 2, root[1] + 4];
  const ang = (Math.atan2(a[1] + b[1] - 2 * root[1], a[0] + b[0] - 2 * root[0]) * 180) / Math.PI;
  return [
    lf('second', root[0], root[1], a[0], a[1], w, 4),
    sub(lf('second', r2[0], r2[1], b[0], b[1], w * 0.9, -4), 0.45),
    seam(root, a),
    seam(r2, b),
    ...feathers('base', [root[0] + 10, root[1]], ang - 14, ang + 14, 3, w * 1.7, w * 0.9),
  ];
};

/**
 * A folded wing from the shoulder towards `tip`: a sky covert panel, a row of white-edged
 * scapulars, and primaries fanning past it to a dark tip, with feather rays.
 */
function foldedWing(sh: [number, number], tip: [number, number], w: number): Prim[] {
  const a = (Math.atan2(tip[1] - sh[1], tip[0] - sh[0]) * 180) / Math.PI;
  const len = Math.hypot(tip[0] - sh[0], tip[1] - sh[1]);
  const at = (f: number): [number, number] => [
    Math.round(sh[0] + (tip[0] - sh[0]) * f),
    Math.round(sh[1] + (tip[1] - sh[1]) * f),
  ];
  const m = at(0.45);
  return [
    ...feathers('second', m, a - 4, a + 6, 4, len * 0.56, w * 0.42, { shrink: 0.2 }),
    lf('second', sh[0], sh[1], ...at(0.62), w, 6),
    sub(lf('second', sh[0] - 2, sh[1] + 4, ...at(0.42), w * 0.66, 4), 0.45),
    mk(lf('accent', ...at(0.78), tip[0], tip[1], w * 0.6, 0)),
    lw(`M${at(0.5)[0]} ${at(0.5)[1] - 2}L${at(0.9)[0]} ${at(0.9)[1]}`, 0.5),
    lw(`M${at(0.5)[0]} ${at(0.5)[1] + 6}L${at(0.82)[0]} ${at(0.82)[1] + 6}`, 0.5),
  ];
}

/** Cirrip: a downy tern chick on stilt-thin legs, wing stubs raised, bill open and begging. */
const cirrip = form({
  id: 'cirrip',
  family,
  plan: 'avian',
  cls: 'xs',
  palette,
  pieces: [
    px(
      'wingF',
      'wingF',
      0,
      down,
      ...feathers('second', [-6, -148], -150, -112, 3, 30, 13),
      lf('second', 14, -116, -14, -158, 24, 6),
    ),
    px(
      'tail',
      'tail1',
      1,
      { role: 'hook', surface: 'glossy' },
      ...streamers([-62, -86], [-116, -112], [-110, -62], 18),
    ),
    pc(
      'feet',
      'legFN',
      1,
      ca('extra', -20, -50, -26, -12, 7, 6),
      ca('extra', 16, -50, 20, -12, 7, 6),
      lw('M-23 -32L-21 -28', 0.6),
      lw('M18 -32L20 -28', 0.6),
      ...foot(-34, -6, 34),
      ...foot(10, -6, 34),
    ),
    px(
      'body',
      'body',
      2,
      { ...down, belly: { fill: 'base', depth: 0.3 } },
      el('base', -6, -88, 64, 48, -16),
      sub(tuft('base', [-58, -66], [-74, -60], 3, 26), 0.45),
      lw('M34 -64Q16 -48 -8 -46', 0.6),
    ),
    px(
      'head',
      'head',
      3,
      down,
      ci('base', 46, -146, 38),
      mk(pa('accent', 'M6 -146C8 -192 78 -198 84 -156C72 -160 58 -162 46 -160C30 -158 18 -154 6 -146Z')),
      sub(tuft('accent', [38, -182], [32, -204], 3, 34), 0.45),
      sub(tuft('base', [14, -116], [2, -106], 3, 30), 0.45),
    ),
    px(
      'beak',
      'jaw',
      4,
      sleek,
      po('extra', 78, -158, 114, -172, 82, -144),
      po('extra', 80, -142, 108, -146, 78, -134),
    ),
    px(
      'wing',
      'wingN',
      5,
      down,
      ...feathers('second', [-44, -118], -190, -150, 3, 30, 14),
      lf('second', 0, -94, -58, -124, 32, -10),
      sub(lf('second', -2, -98, -34, -112, 20, -4), 0.45),
      lw('M-8 -100Q-28 -112 -46 -118', 0.6),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [52, -150],
      [72, -150],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [46, -146],
  mouth: [110, -160],
  center: [-6, -88],
  motion: motion('bob', 'swoop', 0.6, 0.04),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a short forked tail of two sky-blue streamers on a downy, begging tern chick',
  batch: 'P02',
  k: 0.98,
  dx: 2,
});

const cirrotern = form({
  id: 'cirrotern',
  family,
  plan: 'avian',
  cls: 'm',
  palette,
  pieces: [
    px(
      'tail',
      'tail1',
      1,
      { role: 'hook', surface: 'glossy' },
      ...streamers([-60, -82], [-126, -138], [-136, -98], 18),
    ),
    pc(
      'feet',
      'legFN',
      1,
      ca('extra', -14, -48, -16, -14, 7, 6),
      ca('extra', 12, -48, 14, -14, 7, 6),
      ...foot(-24, -6, 34),
      ...foot(6, -6, 34),
    ),
    px(
      'body',
      'body',
      2,
      sleek,
      el('base', -6, -82, 80, 44, -6),
      mk(el('second', -16, -104, 70, 18, -6)),
      ca('base', 34, -96, 64, -122, 28, 24),
      lw('M46 -74Q20 -48 -30 -48', 0.6),
    ),
    px(
      'head',
      'head',
      3,
      sleek,
      sub(tuft('accent', [44, -160], [20, -180], 3, 26), 0.45),
      ci('base', 72, -134, 32),
      mk(pa('accent', 'M30 -136C30 -176 84 -182 104 -150C90 -152 70 -152 56 -150C44 -146 36 -140 30 -136Z')),
      ...bill(98, -132, 40, 18, 6),
    ),
    px('wing', 'wingN', 4, sleek, ...foldedWing([34, -104], [-120, -102], 44)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [72, -138],
      [92, -136],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [72, -134],
  mouth: [140, -126],
  center: [-8, -76],
  motion: motion('bob', 'swoop', 0.5, 0.03),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'long forked tail streamers sweeping up behind long folded wings',
  batch: 'P02',
  k: 0.86,
  dx: -4,
});

const cirrogust = form({
  id: 'cirrogust',
  family,
  plan: 'avian',
  cls: 'l',
  palette,
  pieces: [
    px(
      'wingF',
      'wingF',
      1,
      sleek,
      pa(
        'base',
        'M46 -126C54 -160 64 -186 76 -198C88 -214 102 -230 118 -244C106 -224 98 -206 92 -190C82 -170 64 -150 16 -128Z',
      ),
      sub(lf('second', 76, -196, 112, -238, 14, -2), 0.4),
      sub(lf('second', 46, -132, 74, -194, 22, -4), 0.45),
      mk(lf('accent', 98, -222, 120, -248, 22, 0)),
    ),
    px(
      'tail',
      'tail1',
      1,
      { role: 'hook', surface: 'glossy' },
      ...streamers([-50, -108], [-130, -66], [-114, -20], 24),
    ),
    px(
      'body',
      'body',
      2,
      sleek,
      el('base', 0, -112, 74, 36, -4),
      mk(el('second', -6, -140, 66, 16, -4)),
      ca('base', 44, -118, 72, -126, 24, 20),
      lw('M40 -98Q0 -86 -40 -94', 0.6),
    ),
    px(
      'head',
      'head',
      3,
      sleek,
      ci('base', 80, -132, 28),
      mk(pa('accent', 'M48 -134C46 -168 94 -172 108 -144C96 -146 80 -146 68 -144C60 -140 52 -136 48 -134Z')),
      ...bill(102, -130, 40, 16, 6),
    ),
    px(
      'wing',
      'wingN',
      4,
      sleek,
      pa(
        'base',
        'M34 -122C30 -160 12 -188 -14 -202C-50 -222 -90 -236 -128 -244C-104 -228 -86 -206 -74 -186C-62 -166 -50 -146 -42 -116Z',
      ),
      sub(lf('second', -18, -200, -118, -238, 18, 4), 0.4),
      sub(lf('second', -20, -196, -104, -222, 18, 4), 0.4),
      sub(lf('second', -20, -192, -90, -204, 18, 4), 0.4),
      sub(lf('second', -18, -186, -76, -186, 18, 4), 0.4),
      sub(lf('second', -4, -170, -66, -166, 18, 2), 0.4),
      sub(lf('second', 6, -150, -56, -144, 18, 2), 0.4),
      sub(lf('second', 14, -132, -48, -124, 18, 2), 0.4),
      sub(lf('second', 30, -128, -16, -196, 32, 8), 0.45),
      mk(lf('accent', -84, -224, -132, -246, 34, 0)),
      lw('M-22 -200L-112 -236', 0.5),
      lw('M16 -138Q4 -172 -12 -190', 0.5),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [82, -134],
      [98, -132],
    ],
    size: 21,
    iris: 'accent',
  },
  head: [80, -132],
  mouth: [140, -124],
  center: [0, -112],
  motion: motion('hover', 'swoop', 0.3, 0.04),
  anatomy: ['beak', 'wings', 'floating'],
  hook: 'forked streamers twice the body length trailing under huge swept crescent wings',
  batch: 'P02',
  k: 0.88,
  dx: -4,
});

export default {
  provenance: provenance('content/families/cirrip/brief.ts', 'P02', 2),
  arts: [cirrip, cirrotern, cirrogust],
} satisfies FormArtModule;
