import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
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
  po,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'loamsnout';
const batch = 'P08';
/** Plum velvet, pink nose and palms, ochre claws and loam, dark plum; the branch turns the crust acid. */
const palette = { base: '#6E5574', second: '#F0A3B4', accent: '#C98A3C', extra: '#3E2D44' };
const leach = { base: '#6A5872', second: '#F0A3B4', accent: '#A9C93A', extra: '#E9D44C' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/** The star nose: a pink tip with `n` fleshy rays fanning forward round it, and two nostrils. */
function star(cx: number, cy: number, r: number, n: number, len: number, w = 13) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = ((-140 + (280 * i) / (n - 1)) * Math.PI) / 180;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const x0 = r1(cx + c * r * 0.4);
    const y0 = r1(cy + s * r * 0.4);
    out.push(sub(lf('second', x0, y0, r1(cx + c * (r + len)), r1(cy + s * (r + len)), w), 0.4));
  }
  out.push(sub(ci('second', cx, cy, r), 0.45));
  out.push(mk(el('extra', cx + 2, cy - 5, 7, 8)), mk(el('extra', cx + 2, cy + 7, 7, 8)));
  return out;
}

/**
 * A spade hand: a furred forearm from shoulder to wrist, a pink palm reaching on along `ang`
 * (degrees), a finger seam and `n` ochre claws raking further along `ang`.
 */
function hand(
  sh: XY,
  wr: XY,
  t: number,
  pw: number,
  ph: number,
  ang: number,
  n: number,
  cl: number,
  elbow?: XY,
) {
  const a = (ang * Math.PI) / 180;
  const ux = Math.cos(a);
  const uy = Math.sin(a);
  const cx = wr[0] + ux * pw * 0.6;
  const cy = wr[1] + uy * pw * 0.6;
  const out = elbow
    ? [
        ca('base', sh[0], sh[1], elbow[0], elbow[1], t * 1.15, t),
        sub(ca('base', elbow[0], elbow[1], wr[0], wr[1], t, t * 0.85), 0.5),
        lw(
          `M${r1(elbow[0] - t * 0.6)} ${r1(elbow[1] - t * 0.5)}Q${r1(elbow[0] - t * 0.9)} ${r1(elbow[1] + t * 0.2)} ${r1(elbow[0] - t * 0.3)} ${r1(elbow[1] + t * 0.8)}`,
          0.6,
        ),
      ]
    : [ca('base', sh[0], sh[1], wr[0], wr[1], t, t * 0.85)];
  out.push(
    sub(el('second', r1(cx), r1(cy), pw, ph, ang), 0.5),
    lw(
      `M${r1(cx - ux * pw * 0.5)} ${r1(cy - uy * pw * 0.5)}L${r1(cx + ux * pw * 0.6)} ${r1(cy + uy * pw * 0.6)}`,
      0.6,
    ),
  );
  const pts: XY[] = [];
  if (ang < 20) {
    // Planted on the ground: claws in a row along the front of the sole, raking down and forward.
    for (let i = 0; i < 3; i++) pts.push([r1(cx + pw * (0.25 + 0.45 * i)), r1(cy + ph * (0.1 + 0.2 * i))]);
    out.push(...claws('accent', pts, cl * 0.85, 38, 0.4));
    return out;
  }
  for (let i = 0; i < n; i++) {
    const off = (i / Math.max(1, n - 1) - 0.5) * ph * 1.3;
    pts.push([r1(cx + ux * pw * 0.8 - uy * off), r1(cy + uy * pw * 0.8 + ux * off)]);
  }
  out.push(...claws('accent', pts, cl, ang + 15, 0.35));
  return out;
}

const hind = (hip: XY, knee: XY, ankle: XY, thigh: number, shin: number, clawed = true) =>
  limb({
    hip,
    knee,
    ankle,
    thigh,
    shin,
    fill: 'base',
    foot: 'sole',
    footFill: 'second',
    footLen: 32,
    toes: 3,
    ...(clawed ? { claws: 'accent' as const } : {}),
  });

/** Velvet nap: short soft strokes. */
const nap = (pts: XY[]) => pts.map(([x, y]) => lw(`M${x - 10} ${y}Q${x} ${y - 7} ${x + 10} ${y + 2}`, 0.6));

/** A head: skull, tapering snout, a velvet cheek ruff and a mouth seam under the snout. */
const head = (hx: number, hy: number, hr: number, sx: number, sy: number) =>
  px(
    'head',
    'head',
    6,
    fur,
    ci('base', hx, hy, hr),
    ca('base', hx + hr * 0.5, hy + 2, sx, sy, hr * 0.55, 13),
    sub(tuft('base', [hx - hr * 0.5, hy + hr * 0.5], [hx - hr * 0.9, hy + hr * 1.1], 3, hr * 0.7), 0.45),
    ln(
      `M${r1(hx + hr * 0.4)} ${r1(hy + hr * 0.6)}Q${r1(hx + hr)} ${r1(hy + hr * 0.75)} ${r1(sx - 6)} ${r1(sy + 10)}`,
    ),
  );

/** A tail: a tapering velvet rope with a tuft. */
const tail = (a: XY, b: XY, t: number) =>
  pc(
    'tail',
    'tail1',
    2,
    ca('base', a[0], a[1], b[0], b[1], t, 7),
    sub(tuft('base', b, [b[0] - 12, b[1] - 10], 2, 12), 0.45),
  );

/** Earth packed in the shoulder fur: velvet locks with ochre clods and dark stones caught in them. */
const ruff = (locks: [XY, XY, number][], clods: number[][], stones: [number, number, number][]) =>
  px(
    'ruff',
    'body',
    4,
    { surface: 'stone' },
    ...locks.map(([b, t, w]) => sub(tuft('base', b, t, 3, w), 0.45)),
    ...clods.map((c) => sub(po('accent', ...c), 0.5)),
    ...stones.map(([x, y, r]) => sub(el('extra', x, y, r, r * 0.75, -20), 0.45)),
  );

const loamsnout = form({
  id: 'loamsnout',
  family,
  batch,
  plan: 'quadruped',
  cls: 'xs',
  palette,
  surface: 'fur',
  pieces: [
    pc('handF', 'legFF', 1, ...hand([2, -104], [30, -98], 13, 14, 11, -30, 3, 14)),
    tail([-62, -20], [-96, -14], 13),
    px(
      'body',
      'body',
      3,
      fur,
      el('base', -18, -72, 58, 66, -18),
      ...nap([
        [-40, -106],
        [-50, -66],
        [-14, -40],
      ]),
      ln('M18 -118Q28 -90 22 -58'),
    ),
    pc('foot', 'legBN', 4, ...hind([-36, -50], [-8, -40], [-4, -14], 26, 14)),
    head(26, -146, 48, 76, -134),
    pc('hand', 'legFN', 7, ...hand([8, -88], [40, -80], 15, 15, 12, -20, 4, 15)),
    px('star', 'head', 8, { role: 'hook', surface: 'glossy' }, ...star(84, -130, 12, 8, 17)),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [38, -164],
      [60, -160],
    ],
    size: 22,
    iris: 'extra',
    lid: 0.1,
  },
  head: [30, -148],
  mouth: [84, -116],
  center: [-18, -72],
  motion: motion('bob', 'pounce', 0.55, 0.04),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a pink star of nose rays on a big-headed pup sitting up, spade hands held at its chest',
  k: 0.98,
  dx: 6,
});

const loambore = form({
  id: 'loambore',
  family,
  batch,
  plan: 'quadruped',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc('footF', 'legBF', 1, ...hind([-84, -90], [-104, -56], [-124, -16], 17, 14)),
    pc('handF', 'legFF', 1, ...hand([40, -70], [62, -30], 15, 16, 12, 15, 3, 16)),
    tail([-90, -116], [-100, -170], 13),
    px(
      'body',
      'body',
      3,
      fur,
      pa(
        'base',
        'M-98 -94C-110 -130 -82 -150 -40 -140C6 -132 48 -104 70 -70L58 -40Q10 -46 -30 -62Q-80 -74 -98 -94Z',
      ),
      ...nap([
        [-70, -124],
        [-30, -120],
        [-50, -92],
        [6, -96],
      ]),
      ln('M-60 -74Q-20 -60 20 -52'),
      ln('M30 -116Q42 -94 36 -70'),
    ),
    pc('foot', 'legBN', 4, ...hind([-64, -92], [-82, -52], [-104, -16], 22, 15)),
    head(76, -60, 32, 108, -40),
    pc('hand', 'legFN', 7, ...hand([52, -62], [80, -30], 17, 18, 13, 12, 4, 18)),
    px(
      'mound',
      'body',
      8,
      { surface: 'stone' },
      pa('accent', 'M74 0Q78 -22 98 -30Q112 -34 122 -26Q136 -14 134 0Z'),
      sub(po('accent', 104, -34, 116, -44, 124, -32), 0.5),
      sub(el('extra', 112, -12, 8, 6, -10), 0.45),
      lw('M88 -12Q102 -20 120 -18', 0.6),
    ),
    px('star', 'head', 9, { role: 'hook', surface: 'glossy' }, ...star(116, -42, 12, 9, 18)),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [84, -72],
      [102, -68],
    ],
    size: 22,
    iris: 'extra',
    lid: 0.25,
    tilt: 0.2,
  },
  head: [78, -62],
  mouth: [118, -30],
  center: [-20, -96],
  motion: motion('breathe', 'lunge', 0.45, 0.035),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a stretched digger, rump high, spade paws driven into a mound with the nose star above it',
  k: 0.85,
  dx: -2,
});

const loamhulk = form({
  id: 'loamhulk',
  family,
  batch,
  plan: 'quadruped',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    pc('handF', 'legFF', 1, ...hand([-26, -140], [-14, -40], 26, 24, 16, 8, 4, 26)),
    pc('footF', 'legBF', 1, ...hind([-98, -54], [-90, -34], [-104, -16], 17, 14, false)),
    tail([-108, -56], [-128, -44], 13),
    px(
      'body',
      'body',
      3,
      fur,
      pa(
        'base',
        'M-112 -22C-124 -60 -100 -96 -60 -120C-30 -180 30 -206 60 -170C76 -150 74 -120 62 -96L40 -40Q-20 -26 -112 -22Z',
      ),
      ...nap([
        [-84, -76],
        [-56, -52],
      ]),
      ln('M-58 -116Q-46 -80 -36 -44'),
      ln('M-74 -40Q-50 -30 -20 -34'),
    ),
    ruff(
      [
        [[-56, -140], [-74, -162], 24],
        [[-18, -178], [-28, -202], 26],
        [[30, -182], [40, -204], 24],
      ],
      [
        [-48, -146, -44, -164, -32, -168, -24, -176, -10, -166, -12, -152, -28, -140],
        [-6, -180, 0, -194, 14, -196, 22, -206, 34, -194, 26, -180, 10, -172],
        [40, -170, 46, -184, 58, -180, 70, -172, 66, -158, 54, -160, 44, -154],
      ],
      [[-2, -170, 8]],
    ),
    pc('foot', 'legBN', 5, ...hind([-76, -56], [-62, -34], [-76, -16], 22, 15)),
    pc('hand', 'legFN', 5, ...hand([10, -140], [30, -40], 28, 26, 17, 8, 4, 32, [-10, -92])),
    head(74, -92, 32, 106, -72),
    px('star', 'head', 8, { role: 'hook', surface: 'glossy' }, ...star(112, -68, 13, 8, 19)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [80, -106],
      [98, -104],
    ],
    size: 22,
    iris: 'extra',
    lid: 0.2,
  },
  head: [76, -94],
  mouth: [110, -56],
  center: [-20, -100],
  motion: motion('breathe', 'slam', 0.3, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a full ring of nose rays held low between huge shovel forelimbs, under a ruff of packed earth',
  k: 0.83,
  dx: -2,
});

/** The leached hide: an acid crust with ragged edges and lumpy sulphur blisters set into it. */
const crust = (d: string, lumps: [number, number, number, number, number][], drips: XY[]) =>
  px(
    'crust',
    'body',
    4,
    { surface: 'gel' },
    pa('accent', d),
    ...lumps.map(([x, y, rx, ry, rot]) => sub(el('extra', x, y, rx, ry, rot), 0.45)),
    ...drips.map(([x, y]) => sub(lf('accent', x, y - 4, x + 2, y + 22, 14), 0.45)),
    lw('M-60 -124Q-30 -134 0 -132', 0.6),
  );

const leachmaul = form({
  id: 'leachmaul',
  family,
  batch,
  plan: 'quadruped',
  cls: 'l',
  palette: leach,
  surface: 'fur',
  pieces: [
    pc('handF', 'legFF', 1, ...hand([-18, -116], [-8, -40], 24, 22, 15, 8, 4, 24)),
    pc('footF', 'legBF', 1, ...hind([-100, -60], [-88, -38], [-104, -16], 17, 14, false)),
    tail([-106, -84], [-108, -148], 13),
    px(
      'body',
      'body',
      3,
      fur,
      pa('base', 'M-114 -26C-128 -80 -96 -132 -40 -146C10 -158 58 -138 70 -100L56 -36Q0 -24 -114 -26Z'),
      ...nap([
        [-84, -86],
        [-60, -56],
        [-20, -68],
      ]),
      ln('M-74 -40Q-40 -30 -6 -36'),
    ),
    crust(
      'M-96 -104C-84 -150 20 -170 62 -124L54 -112Q42 -122 32 -108Q14 -120 0 -104Q-22 -118 -40 -106Q-58 -120 -72 -104Q-86 -114 -96 -104Z',
      [
        [-56, -138, 16, 10, -20],
        [-20, -160, 20, 15, -8],
        [20, -146, 14, 10, 18],
        [-34, -124, 10, 7, 10],
      ],
      [[-12, -102]],
    ),
    pc('foot', 'legBN', 5, ...hind([-78, -62], [-62, -38], [-78, -16], 22, 15)),
    pc('hand', 'legFN', 5, ...hand([16, -118], [32, -40], 26, 24, 16, 8, 4, 30, [-2, -82])),
    head(78, -84, 32, 110, -64),
    px('star', 'head', 8, { role: 'hook', surface: 'glossy' }, ...star(116, -60, 12, 8, 18)),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [84, -98],
      [102, -96],
    ],
    size: 22,
    iris: 'accent',
    lid: 0.3,
    tilt: 0.3,
  },
  head: [80, -86],
  mouth: [114, -48],
  center: [-20, -90],
  motion: motion('breathe', 'slam', 0.3, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'the nose star between heavy shovel forelimbs, the back leached into an acid crust of sulphur blisters',
  k: 0.87,
  dx: -2,
});

export default {
  provenance: provenance('content/families/loamsnout/brief.ts', batch, 1),
  arts: [loamsnout, loambore, loamhulk, leachmaul],
} satisfies FormArtModule;
