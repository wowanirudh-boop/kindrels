import type { FormArtModule } from '../../../src/contracts/art';
import {
  ci,
  claws,
  el,
  form,
  lf,
  lw,
  mk,
  motion,
  muzzle,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'lazepup';
const batch = 'P08';
/** Silver blue-grey, pale belly, slate dapples and flippers, cream claws and canines. */
const palette = { base: '#8E9DB0', second: '#E4E8EE', accent: '#4C5A6E', extra: '#EADFC4' };
type XY = [number, number];
type T = [number, number, number][];
const r1 = (v: number) => Math.round(v * 10) / 10;
const at = (o: XY, deg: number, len: number): XY => {
  const a = (deg * Math.PI) / 180;
  return [r1(o[0] + Math.cos(a) * len), r1(o[1] + Math.sin(a) * len)];
};

/** The raised hind flippers (the hook): two dark webbed fans with digit rays. */
function hindFlippers(o: XY, deg: number, len: number, w: number) {
  const out = [];
  for (const [d, l] of [
    [deg + 22, len * 0.92],
    [deg - 12, len],
  ] as const) {
    const tip = at(o, d, l);
    out.push(sub(lf('accent', o[0], o[1], tip[0], tip[1], w, d > deg ? 4 : -4), 0.5));
    const m = at(o, d, l * 0.25);
    const e = at(o, d, l * 0.85);
    out.push(lw(`M${m[0]} ${m[1]}L${e[0]} ${e[1]}`, 0.6));
  }
  return out;
}

/** A fore flipper: a webbed paddle with digit seams and small cream claws at the fingertips. */
function foreFlipper(sh: XY, tip: XY, w: number, fill: 'base' | 'accent' = 'base') {
  const ang = (Math.atan2(tip[1] - sh[1], tip[0] - sh[0]) * 180) / Math.PI;
  const m = at(sh, ang, Math.hypot(tip[0] - sh[0], tip[1] - sh[1]) * 0.45);
  return [
    lf(fill, sh[0], sh[1], tip[0], tip[1], w, 6),
    lw(`M${m[0]} ${m[1]}L${r1(tip[0] - 6)} ${r1(tip[1] - 4)}`, 0.6),
    ...claws('extra', [at(tip, ang + 160, 12), at(tip, ang + 200, 16)], 11, ang - 10, 0.3),
  ];
}

/** The body: a dappled tube with a pale belly. */
const body = (pts: T | string, n = 7, extra: ReturnType<typeof lw>[] = []) =>
  px(
    'body',
    'body',
    3,
    {
      belly: { fill: 'second', depth: 0.24 },
      marking: { kind: 'dapples', fill: 'accent', n, size: 0.08, seed: 5, area: [0.05, 0, 0.8, 0.6] },
    },
    pa('base', typeof pts === 'string' ? pts : tube(pts)),
    ...extra,
  );

/** Head: a round skull with a pale whisker-pad muzzle and a dark nose. */
const head = (x: number, y: number, r: number, mx: number, my: number, mr: number, rot = 0) =>
  px(
    'head',
    'head',
    6,
    {},
    ci('base', x, y, r),
    ...muzzle('second', mx, my, mr, mr * 0.75, { nose: 'accent', rot }),
    mk(ci('accent', mx - mr * 0.25, my - mr * 0.05, 6)),
    mk(ci('accent', mx + mr * 0.1, my + mr * 0.1, 6)),
    lw(
      `M${r1(x - r * 0.75)} ${r1(y + r * 0.55)}Q${r1(x - r * 0.2)} ${r1(y + r * 0.95)} ${r1(x + r * 0.4)} ${r1(y + r * 0.9)}`,
      0.6,
    ),
  );

/** A blubber roll across the neck: a soft fold drawn as a sub-part. */
const fold = (cx: number, cy: number, rx: number, ry: number, rot: number) =>
  sub(el('base', cx, cy, rx, ry, rot), 0.5);

const lazepup = form({
  id: 'lazepup',
  family,
  batch,
  plan: 'pinniped',
  cls: 's',
  palette,
  surface: 'glossy',
  pieces: [
    pc('flipperF', 'legFF', 1, ...foreFlipper([12, -40], [36, -8], 20, 'accent')),
    px('tail', 'tail1', 2, { role: 'hook' }, ...hindFlippers([-88, -32], -148, 46, 22)),
    body(
      [
        [-92, -28, 14],
        [-60, -38, 32],
        [-14, -48, 42],
        [26, -58, 38],
        [50, -82, 30],
      ],
      6,
      [lw('M30 -36Q46 -46 52 -62', 0.7)],
    ),
    pc('flipper', 'legFN', 4, ...foreFlipper([26, -46], [60, -10], 24)),
    head(70, -102, 38, 100, -90, 22, -6),
  ],
  eyes: {
    style: 'wide',
    at: [
      [68, -112],
      [92, -112],
    ],
    size: 28,
    iris: 'accent',
  },
  head: [70, -102],
  mouth: [114, -84],
  center: [-16, -48],
  motion: motion('breathe', 'slam', 0.4, 0.035),
  anatomy: ['fins', 'jaws', 'tail', 'claws'],
  hook: 'a plump dappled pup in a gentle curve, dark hind flippers tipped up',
  k: 0.88,
  dx: 8,
  dy: 4,
});

const lazehaul = form({
  id: 'lazehaul',
  family,
  batch,
  plan: 'pinniped',
  cls: 'm',
  palette,
  surface: 'glossy',
  pieces: [
    pc('flipperF', 'legFF', 1, ...foreFlipper([30, -60], [50, -10], 20, 'accent')),
    px('tail', 'tail1', 2, { role: 'hook' }, ...hindFlippers([-96, -52], -122, 54, 24)),
    body(
      [
        [-98, -50, 14],
        [-74, -34, 28],
        [-30, -36, 38],
        [16, -54, 40],
        [44, -92, 32],
        [56, -124, 24],
      ],
      7,
      [lw('M22 -28Q40 -40 46 -58', 0.7)],
    ),
    px('neck', 'body', 4, {}, fold(50, -116, 26, 14, -60), lw('M38 -104Q50 -110 64 -106', 0.6)),
    pc('flipper', 'legFN', 5, ...foreFlipper([40, -72], [70, -8], 26)),
    head(66, -150, 32, 92, -140, 19, -10),
  ],
  eyes: {
    style: 'wide',
    at: [
      [64, -160],
      [84, -160],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [66, -150],
  mouth: [106, -134],
  center: [-20, -50],
  motion: motion('breathe', 'slam', 0.35, 0.03),
  anatomy: ['fins', 'jaws', 'tail', 'claws'],
  hook: 'propped tall on a fore flipper in a deep basking curve, flippers fanned high; one neck fold',
  k: 0.92,
  dx: 4,
});

const lazeberg = form({
  id: 'lazeberg',
  family,
  batch,
  plan: 'pinniped',
  cls: 'xl',
  palette,
  surface: 'glossy',
  pieces: [
    pc('flipperF', 'legFF', 1, ...foreFlipper([20, -50], [46, -8], 24, 'accent')),
    px('tail', 'tail1', 2, { role: 'hook' }, ...hindFlippers([-100, -52], -132, 58, 28)),
    body(
      'M-112 -50C-92 -84 -60 -122 -12 -140C28 -152 58 -142 68 -122C84 -92 84 -40 70 -14L-70 -10C-92 -14 -106 -30 -112 -50Z',
      8,
    ),
    px(
      'neck',
      'body',
      4,
      {},
      fold(64, -92, 24, 15, -15),
      fold(60, -68, 24, 15, -10),
      fold(52, -46, 22, 14, -5),
      lw('M10 -132Q26 -112 46 -108', 0.7),
      lw('M2 -108Q20 -88 40 -84', 0.7),
    ),
    pc('flipper', 'legFN', 5, ...foreFlipper([30, -64], [74, -8], 32)),
    head(80, -118, 36, 106, -102, 19, -20),
    px(
      'tusks',
      'jaw',
      7,
      { role: 'feature', surface: 'glossy' },
      sub(lf('extra', 108, -90, 112, -60, 12, 3), 0.5),
      sub(lf('extra', 98, -90, 100, -66, 12, 3), 0.5),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [78, -126],
      [98, -126],
    ],
    size: 22,
    iris: 'accent',
    lid: 0.15,
  },
  head: [78, -116],
  mouth: [118, -90],
  center: [-20, -70],
  motion: motion('breathe', 'slam', 0.28, 0.025),
  anatomy: ['fins', 'jaws', 'tail', 'claws'],
  hook: 'a vast bull with fanned flippers raised, a neck stacked in blubber folds and long cream canines',
  k: 0.85,
  dx: 10,
  dy: 4,
});

export default {
  provenance: provenance('content/families/lazepup/brief.ts', batch, 1),
  arts: [lazepup, lazehaul, lazeberg],
} satisfies FormArtModule;
