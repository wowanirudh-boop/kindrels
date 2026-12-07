import type { FormArtModule, HexColour, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  form,
  lf,
  limb,
  lw,
  mk,
  motion,
  pc,
  po,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'cobblecalf';
/** Slate-lilac hippo hide, sand cobbles, pink lip, a darker river-stone cobble. */
const rockPalette = { base: '#7E7A8E', second: '#D9C3A0', accent: '#E8968C', extra: '#A3927A' } as const;
/** The lagoon branch: the same hide, lily-pad green, lotus gold light, lotus pink. */
const bloomPalette = { base: '#7E7A8E', second: '#6FAE5A', accent: '#FFD45A', extra: '#F29BB8' } as const;
type XY = [number, number];
type Slot = 'second' | 'extra' | 'accent';
const r = Math.round;

/** An angular river cobble: a jittered heptagon (rock: angular polygons) as a sub-part. */
function cobble(fill: Slot, x: number, y: number, rx: number, ry: number, seed: number): Prim {
  const d: number[] = [];
  for (let i = 0; i < 7; i++) {
    const a = ((i + 0.3 * Math.sin(seed * 7 + i * 3)) / 7) * Math.PI * 2;
    const k = 0.86 + 0.14 * Math.sin(seed * 5 + i * 11);
    d.push(r(x + Math.cos(a) * rx * k), r(y + Math.sin(a) * ry * k));
  }
  return sub(po(fill, ...d), 0.5);
}

/** A lily pad lying flat: a foreshortened disc with a V notch and two vein lines. */
function pad(x: number, y: number, rx: number, ry: number, tilt: number): Prim[] {
  const c = Math.cos((tilt * Math.PI) / 180);
  const s = Math.sin((tilt * Math.PI) / 180);
  const P = (u: number, v: number) => `${r(x + u * c - v * s)} ${r(y + u * s + v * c)}`;
  const d = `M${P(0, 0)}L${P(rx * 0.92, -ry * 0.42)}Q${P(rx * 1.1, ry * 0.6)} ${P(0, ry)}Q${P(-rx * 1.1, ry)} ${P(-rx, 0)}Q${P(-rx * 1.05, -ry * 1.05)} ${P(0, -ry)}Q${P(rx * 0.8, -ry * 1.05)} ${P(rx * 0.98, -ry * 0.58)}Z`;
  return [
    sub({ k: 'path', d, fill: 'second' }, 0.5),
    lw(`M${P(0, 0)}L${P(-rx * 0.7, ry * 0.45)}`, 0.5),
    lw(`M${P(0, 0)}L${P(-rx * 0.6, -ry * 0.6)}`, 0.5),
  ];
}

/** A lotus: pointed pink petals fanning up from a gold heart, gold star points behind (light). */
function lotus(x: number, y: number, s: number): Prim[] {
  const rays: number[] = [];
  for (let i = 0; i < 14; i++) {
    const a = Math.PI + (i / 13) * Math.PI;
    const rr = i % 2 ? s * 0.62 : s * 1.18;
    rays.push(r(x + Math.cos(a) * rr), r(y + Math.sin(a) * rr));
  }
  rays.push(r(x + s * 0.5), r(y + s * 0.2), r(x - s * 0.5), r(y + s * 0.2));
  const petal = (deg: number, len: number, w: number) => {
    const a = (deg * Math.PI) / 180;
    return sub(lf('extra', x, y + s * 0.2, r(x + Math.cos(a) * len), r(y - Math.sin(a) * len), w, 0), 0.45);
  };
  return [
    po('accent', ...rays),
    petal(150, s * 0.78, s * 0.42),
    petal(30, s * 0.78, s * 0.42),
    petal(118, s * 0.9, s * 0.44),
    petal(62, s * 0.9, s * 0.44),
    petal(90, s * 0.98, s * 0.46),
    sub(el('accent', x, y + s * 0.18, s * 0.36, s * 0.2), 0.45),
  ];
}

interface Leg {
  hip: XY;
  knee: XY;
  ankle: XY;
  t: number;
}

/** A short thick hippo leg on a broad four-toed foot. */
const leg = (l: Leg) =>
  limb({
    hip: l.hip,
    knee: l.knee,
    ankle: l.ankle,
    thigh: l.t * 0.82,
    shin: l.t * 0.78,
    fill: 'base',
    foot: 'paw',
    toes: 4,
    footLen: l.t * 2.3,
  });

interface HippoOpts {
  id: string;
  cls: 's' | 'l';
  palette: { base: HexColour; second: HexColour; accent: HexColour; extra: HexColour };
  lip: Slot;
  body: [number, number, number, number, number];
  head: [number, number, number, number, number];
  muzzle: [number, number, number, number, number];
  /** Mouth seam, nostril bumps, ear, eye bumps. */
  mouth: string;
  nostril: XY;
  ear: XY;
  eyeBump: XY;
  near: Leg[];
  far: Leg[];
  tail: [number, number, number, number];
  /** The hook: what is set into the back. */
  back: Prim[];
  /** The stage's new feature on the head (tusks or the lotus). */
  feature?: Prim[];
  folds: string[];
  eyes: XY[];
  eye: number;
  k?: number;
  dx?: number;
  dy?: number;
  hook: string;
}

function hippo(o: HippoOpts) {
  const [bx, by, brx, bry, ba] = o.body;
  const [mx, my, mrx, mry, ma] = o.muzzle;
  const t = o.near[0]?.t ?? 20;
  return form({
    id: o.id,
    family,
    plan: 'heavy',
    cls: o.cls,
    surface: 'matte',
    palette: o.palette,
    batch: 'P02',
    pieces: [
      pc('legsF', 'legFF', 1, ...o.far.flatMap(leg)),
      pc(
        'tail',
        'tail1',
        2,
        ca('base', o.tail[0], o.tail[1], o.tail[2], o.tail[3], t * 0.42, t * 0.3),
        sub(tuft('base', [o.tail[2], o.tail[3]], [o.tail[2] - 6, o.tail[3] + 18], 3, t * 0.7), 0.45),
      ),
      px(
        'body',
        'body',
        3,
        { surface: 'matte' },
        el('base', bx, by, brx, bry, ba),
        ...o.folds.map((f) => lw(f, 0.6)),
      ),
      px('back', 'body', 4, { role: 'hook', surface: 'stone' }, ...o.back),
      pc('legs', 'legFN', 5, ...o.near.flatMap(leg)),
      px(
        'head',
        'head',
        6,
        { surface: 'matte' },
        el('base', o.ear[0], o.ear[1], t * 0.5, t * 0.62, -20),
        mk(el(o.lip, o.ear[0] + 1, o.ear[1] + 1, t * 0.28, t * 0.38, -20)),
        el('base', ...o.head),
        sub(el('base', mx, my, mrx, mry, ma), 0.55),
        mk(el(o.lip, mx + mrx * 0.1, my + mry * 0.72, mrx * 0.92, mry * 0.42, ma)),
        sub(ci('base', o.nostril[0], o.nostril[1], t * 0.42), 0.45),
        lw(
          `M${r(o.nostril[0] - 3)} ${r(o.nostril[1] - 2)}L${r(o.nostril[0] + 4)} ${r(o.nostril[1] - 4)}`,
          0.7,
        ),
        sub(ci('base', o.eyeBump[0], o.eyeBump[1], t * 0.7), 0.5),
        lw(o.mouth, 0.9),
        ...(o.feature ?? []),
      ),
    ],
    eyes: { style: 'sleepy', at: o.eyes, size: o.eye },
    head: [o.head[0], o.head[1]],
    mouth: [mx + mrx * 0.6, my + mry * 0.3],
    center: [bx, by],
    k: o.k,
    dx: o.dx,
    dy: o.dy,
    motion: motion('breathe', 'slam', 0.3, 0.025),
    anatomy: ['legs', 'jaws', 'tail'],
    hook: o.hook,
  });
}

const cobblecalf = hippo({
  id: 'cobblecalf',
  cls: 's',
  palette: rockPalette,
  lip: 'accent',
  body: [-6, -76, 72, 56, -4],
  head: [70, -98, 42, 38, -6],
  muzzle: [106, -76, 36, 30, -6],
  mouth: 'M140 -68Q116 -52 86 -62',
  nostril: [126, -102],
  ear: [50, -132],
  eyeBump: [78, -126],
  near: [
    { hip: [-40, -72], knee: [-46, -40], ankle: [-40, -14], t: 22 },
    { hip: [40, -72], knee: [46, -40], ankle: [42, -14], t: 22 },
  ],
  far: [
    { hip: [-54, -74], knee: [-60, -42], ankle: [-56, -14], t: 19 },
    { hip: [24, -74], knee: [30, -42], ankle: [26, -14], t: 19 },
  ],
  tail: [-70, -96, -84, -84],
  back: [
    cobble('second', -52, -126, 20, 14, 1),
    cobble('extra', -18, -136, 22, 15, 2),
    cobble('second', 18, -136, 20, 14, 3),
    cobble('second', -32, -110, 14, 10, 4),
    cobble('extra', 42, -126, 14, 11, 5),
    lw('M-22 -136L-14 -124', 0.6),
  ],
  folds: ['M24 -44Q34 -60 28 -84', 'M-74 -50Q-80 -70 -70 -90'],
  eyes: [
    [78, -124],
    [94, -120],
  ],
  eye: 20,
  k: 1,
  dx: -16,
  dy: -1.5,
  hook: 'a round pygmy-hippo calf with a row of small angular river cobbles along its back',
});

/** The shared large frame: a massive barrel body on four pillar legs. */
const bigNear: Leg[] = [
  { hip: [-60, -92], knee: [-66, -50], ankle: [-60, -16], t: 30 },
  { hip: [54, -92], knee: [60, -50], ankle: [56, -16], t: 30 },
];
const bigFar: Leg[] = [
  { hip: [-80, -94], knee: [-88, -52], ankle: [-86, -16], t: 26 },
  { hip: [34, -94], knee: [40, -52], ankle: [36, -16], t: 26 },
];

/** Tusks: two pale lower canines curving up out of the jaw. */
const tusks = (x: number, y: number): Prim[] => [
  sub(lf('second', x - 18, y + 4, x - 4, y - 40, 16, -6), 0.45),
  sub(lf('second', x, y + 6, x + 18, y - 40, 17, -6), 0.45),
];

const cobblehulk = hippo({
  id: 'cobblehulk',
  cls: 'l',
  palette: rockPalette,
  lip: 'accent',
  body: [-8, -96, 100, 68, -2],
  head: [94, -92, 44, 40, 10],
  muzzle: [126, -66, 40, 32, 4],
  mouth: 'M162 -56Q136 -40 100 -50',
  nostril: [148, -94],
  ear: [72, -130],
  eyeBump: [100, -122],
  near: bigNear,
  far: bigFar,
  tail: [-102, -112, -116, -98],
  back: [
    cobble('second', -84, -146, 30, 22, 1),
    cobble('extra', -40, -168, 36, 26, 2),
    cobble('second', 8, -168, 34, 26, 3),
    cobble('second', 50, -146, 30, 24, 6),
    cobble('extra', -60, -126, 22, 15, 4),
    cobble('second', -10, -138, 24, 16, 5),
    cobble('extra', 32, -124, 20, 14, 7),
    lw('M-46 -184L-34 -164L-40 -150', 0.7),
    lw('M14 -186L6 -168', 0.7),
    lw('M54 -164L44 -148', 0.7),
  ],
  feature: tusks(158, -50),
  folds: ['M34 -52Q46 -74 38 -104', 'M-96 -64Q-104 -90 -94 -116', 'M60 -110Q74 -96 72 -76'],
  eyes: [
    [100, -120],
    [118, -114],
  ],
  eye: 24,
  k: 0.76,
  dx: -7,
  dy: -1.5,
  hook: 'a massive hippo with boulder plates heaped over its back and shoulders',
});

const cobblebloom = hippo({
  id: 'cobblebloom',
  cls: 'l',
  palette: bloomPalette,
  lip: 'extra',
  body: [-12, -96, 100, 66, -6],
  head: [92, -138, 42, 38, -24],
  muzzle: [126, -122, 38, 30, -26],
  mouth: 'M154 -122Q132 -98 98 -104',
  nostril: [138, -152],
  ear: [66, -170],
  eyeBump: [94, -166],
  near: bigNear,
  far: bigFar,
  tail: [-106, -108, -120, -94],
  back: [
    ...pad(-84, -150, 32, 17, 8),
    ...pad(-32, -164, 36, 18, 0),
    ...pad(22, -158, 30, 16, -10),
    ...pad(-58, -132, 26, 13, 6),
  ],
  feature: lotus(84, -190, 40),
  folds: ['M30 -52Q42 -74 36 -104', 'M-104 -64Q-112 -90 -102 -116'],
  eyes: [
    [94, -162],
    [112, -160],
  ],
  eye: 24,
  k: 0.76,
  dx: 2,
  dy: -1.5,
  hook: 'a massive hippo with flat lily pads lying over its back and a glowing lotus on its head',
});

export default {
  provenance: provenance('content/families/cobblecalf/brief.ts', 'P02', 1),
  arts: [cobblecalf, cobblehulk, cobblebloom],
} satisfies FormArtModule;
