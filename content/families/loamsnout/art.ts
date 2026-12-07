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
 * A spade hand turned outwards: a short furred forearm, an upright pink palm, finger seams and
 * long ochre claws raking forward and down.
 */
function hand(sh: XY, wr: XY, t: number, pw: number, ph: number, n: number, cl: number, tilt = 20) {
  const cx = wr[0] + pw * 0.5;
  const cy = wr[1] + ph * 0.15;
  const out = [
    ca('base', sh[0], sh[1], wr[0], wr[1], t, t * 0.85),
    sub(el('second', cx, cy, pw, ph, tilt - 90), 0.5),
    lw(`M${r1(cx - pw * 0.1)} ${r1(cy - ph * 0.5)}L${r1(cx + pw * 0.3)} ${r1(cy + ph * 0.5)}`, 0.6),
  ];
  const pts: XY[] = [];
  for (let i = 0; i < n; i++)
    pts.push([r1(cx + pw * 0.55 - i * 3), r1(cy + ph * 0.2 + (i * (ph * 0.6)) / n)]);
  out.push(...claws('accent', pts, cl, 40, 0.25));
  return out;
}

const hind = (hip: XY, knee: XY, ankle: XY, thigh: number, shin: number) =>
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
    claws: 'accent',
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
    sub(tuft('base', b, [b[0] - 14, b[1] - 8], 3, 14), 0.45),
  );

/** A packed-loam crust over the back: a slab hugging the body, with strata seams and pebbles. */
const loam = (d: string, strata: string[], pebbles: [number, number, number][]) =>
  px(
    'loam',
    'body',
    4,
    { surface: 'stone' },
    pa('accent', d),
    ...strata.map((s) => lw(s, 0.7)),
    ...pebbles.map(([x, y, r]) => sub(ci('extra', x, y, r), 0.4)),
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
    pc('handF', 'legFF', 1, ...hand([20, -60], [30, -32], 14, 13, 17, 3, 16)),
    pc('footF', 'legBF', 1, ...hind([-84, -52], [-74, -32], [-86, -14], 16, 14)),
    tail([-100, -44], [-118, -32], 13),
    px(
      'body',
      'body',
      3,
      fur,
      pa('base', 'M-108 -16C-128 -80 -94 -172 -24 -174C30 -176 62 -140 68 -100L56 -16Z'),
      ...nap([
        [-66, -118],
        [-28, -130],
        [-50, -84],
      ]),
      ln('M-30 -36Q-4 -28 22 -34'),
      ln('M22 -150Q40 -128 32 -100'),
    ),
    pc('foot', 'legBN', 4, ...hind([-56, -54], [-44, -32], [-56, -14], 20, 13)),
    pc('hand', 'legFN', 5, ...hand([30, -70], [52, -34], 17, 15, 20, 4, 18)),
    head(48, -96, 40, 94, -80),
    px('star', 'head', 7, { role: 'hook', surface: 'glossy' }, ...star(100, -78, 12, 8, 17)),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [58, -110],
      [78, -108],
    ],
    size: 22,
    iris: 'extra',
    lid: 0.15,
  },
  head: [52, -98],
  mouth: [100, -66],
  center: [-24, -80],
  motion: motion('breathe', 'lunge', 0.5, 0.035),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a small pink star of nose rays on a round velvet mound',
  k: 0.86,
  dx: 4,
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
    pc('handF', 'legFF', 1, ...hand([30, -70], [46, -32], 15, 14, 18, 3, 18)),
    pc('footF', 'legBF', 1, ...hind([-90, -84], [-74, -48], [-90, -14], 17, 14)),
    tail([-104, -112], [-114, -156], 13),
    px(
      'body',
      'body',
      3,
      fur,
      pa('base', 'M-104 -40C-128 -110 -92 -176 -28 -172C24 -170 64 -140 72 -100L64 -44Q0 -34 -104 -40Z'),
      ...nap([
        [-76, -132],
        [-62, -94],
        [-22, -96],
      ]),
      ln('M-40 -54Q0 -46 40 -54'),
    ),
    loam(
      'M-84 -150C-72 -172 -50 -175 -28 -173C4 -172 30 -164 48 -144L40 -134Q28 -146 16 -132Q0 -148 -16 -136Q-34 -150 -50 -138Q-66 -150 -84 -150Z',
      ['M-62 -160Q-20 -170 26 -154', 'M-40 -148Q-24 -152 -6 -150'],
      [],
    ),
    pc('foot', 'legBN', 4, ...hind([-66, -86], [-46, -48], [-64, -14], 21, 13)),
    pc('hand', 'legFN', 5, ...hand([46, -84], [80, -52], 18, 16, 21, 4, 20, 50)),
    head(70, -90, 38, 112, -58),
    px('star', 'head', 7, { role: 'hook', surface: 'glossy' }, ...star(118, -54, 12, 9, 19)),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [80, -104],
      [99, -100],
    ],
    size: 23,
    iris: 'extra',
    lid: 0.2,
    tilt: 0.2,
  },
  head: [72, -92],
  mouth: [116, -42],
  center: [-18, -106],
  motion: motion('breathe', 'lunge', 0.45, 0.035),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a bigger star of nose rays pushed low into the soil, a loam saddle on the shoulders',
  k: 0.82,
  dx: 4,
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
    pc('handF', 'legFF', 1, ...hand([16, -110], [26, -40], 24, 20, 26, 4, 24)),
    pc('footF', 'legBF', 1, ...hind([-94, -60], [-84, -36], [-96, -14], 17, 14)),
    tail([-110, -54], [-130, -40], 12),
    px(
      'body',
      'body',
      3,
      fur,
      pa('base', 'M-114 -20C-128 -70 -100 -112 -60 -130C-26 -214 60 -220 84 -148L80 -60Q40 -24 -114 -20Z'),
      ...nap([
        [-84, -86],
        [-58, -60],
        [-20, -72],
        [-50, -108],
      ]),
    ),
    loam(
      'M-56 -158C-30 -224 62 -228 84 -160L76 -150Q64 -164 52 -150Q38 -168 22 -152Q4 -170 -12 -156Q-28 -172 -42 -156Q-50 -164 -56 -158Z',
      ['M-40 -176Q10 -214 70 -170', 'M-24 -196Q12 -214 48 -198'],
      [],
    ),
    pc('foot', 'legBN', 4, ...hind([-70, -62], [-56, -36], [-70, -14], 22, 14)),
    pc('hand', 'legFN', 5, ...hand([30, -110], [60, -44], 28, 22, 28, 5, 26)),
    head(72, -96, 36, 108, -70),
    px('star', 'head', 8, { role: 'hook', surface: 'glossy' }, ...star(114, -66, 13, 10, 20)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [80, -108],
      [98, -106],
    ],
    size: 23,
    iris: 'extra',
    lid: 0.2,
  },
  head: [72, -94],
  mouth: [112, -48],
  center: [-14, -110],
  motion: motion('breathe', 'slam', 0.3, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a full ring of nose rays under a towering hump of layered loam, shovel paws planted in front',
  k: 0.82,
  dx: 2,
});

/** Sulphur blisters (bulbs of different sizes, overlapping) and acid drips. */
const blisters = (b: [number, number, number][], drips: XY[]) => [
  ...b.map(([x, y, r]) => sub(ci('extra', x, y, r), 0.5)),
  ...drips.map(([x, y]) => sub(lf('accent', x, y - 4, x + 2, y + 22, 14), 0.45)),
];

const leachmaul = form({
  id: 'leachmaul',
  family,
  batch,
  plan: 'quadruped',
  cls: 'l',
  palette: leach,
  surface: 'fur',
  pieces: [
    pc('handF', 'legFF', 1, ...hand([30, -64], [48, -36], 18, 18, 22, 4, 22)),
    pc('footF', 'legBF', 1, ...hind([-94, -70], [-80, -42], [-96, -14], 17, 14)),
    tail([-108, -60], [-128, -44], 13),
    px(
      'body',
      'body',
      3,
      fur,
      pa('base', 'M-112 -30C-130 -96 -96 -140 -40 -142C14 -144 60 -122 74 -88L66 -32Q20 -22 -112 -30Z'),
      ...nap([
        [-84, -100],
        [-30, -72],
      ]),
    ),
    px(
      'crust',
      'body',
      4,
      { surface: 'gel' },
      pa(
        'accent',
        'M-96 -116C-80 -156 40 -164 66 -112Q52 -104 40 -112Q16 -98 -8 -110Q-36 -98 -60 -110Q-80 -100 -96 -116Z',
      ),
      ...blisters(
        [
          [-64, -150, 14],
          [-38, -166, 20],
          [-2, -174, 16],
          [26, -152, 14],
        ],
        [[-24, -104]],
      ),
    ),
    pc('foot', 'legBN', 4, ...hind([-70, -72], [-52, -42], [-70, -14], 21, 13)),
    pc('hand', 'legFN', 5, ...hand([50, -70], [78, -40], 22, 21, 25, 5, 26)),
    head(76, -80, 36, 114, -54),
    px('star', 'head', 7, { role: 'hook', surface: 'glossy' }, ...star(118, -50, 12, 9, 18)),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [84, -94],
      [102, -90],
    ],
    size: 23,
    iris: 'accent',
    lid: 0.3,
    tilt: 0.3,
  },
  head: [78, -82],
  mouth: [116, -38],
  center: [-18, -90],
  motion: motion('breathe', 'slam', 0.3, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'the nose star on a long, low mole whose back is an acid crust of sulphur blisters and drips',
  k: 0.8,
  dx: 0,
  dy: -2,
});

export default {
  provenance: provenance('content/families/loamsnout/brief.ts', batch, 1),
  arts: [loamsnout, loambore, loamhulk, leachmaul],
} satisfies FormArtModule;
