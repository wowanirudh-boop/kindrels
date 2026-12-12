import type { FormArtModule, HexColour, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  el,
  form,
  lf,
  lw,
  mk,
  motion,
  pc,
  po,
  provenance,
  px,
  rr,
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
  ankle: XY;
  t: number;
}

/**
 * A short thick pillar leg on a broad four-toed foot. Legs are drawn behind the body, so the
 * belly line crosses their tops; the haunch is a crease on the body, never a ball.
 */
function leg(l: Leg): Prim[] {
  const [hx, hy] = l.hip;
  const t = l.t;
  const ax = l.ankle[0];
  const ay = Math.min(l.ankle[1], -t * 0.9);
  const fx = ax + t * 0.3;
  const fw = t * 1.2;
  const fh = Math.max(11, t * 0.5);
  return [
    ca('base', hx, hy, ax, ay, t, t * 0.86),
    sub(el('base', r(fx), r(-fh), r(fw), r(fh)), 0.5),
    ...[0.35, 0.7].map((u) => {
      const x = r(fx + fw * (u - 0.1));
      return lw(`M${x} ${r(-fh * 1.7)}Q${x + 2} ${r(-fh)} ${x} -2`, 0.65);
    }),
  ];
}

/** A haunch crease on the body over a leg top: a curved seam, not a circle. */
const haunch = (l: Leg, up: number): Prim =>
  lw(
    `M${r(l.hip[0] - l.t * 1.1)} ${r(l.hip[1] + l.t * 0.4)}Q${r(l.hip[0] - l.t * 0.6)} ${r(l.hip[1] - up)} ${r(l.hip[0] + l.t * 0.4)} ${r(l.hip[1] - up * 0.7)}`,
    0.7,
  );

/** An upright boulder slab standing on the back: a leaning pentagon with a crack. */
function slab(fill: Slot, x: number, yb: number, w: number, h: number, lean: number, crack = false): Prim[] {
  const out: Prim[] = [
    sub(
      po(
        fill,
        r(x - w / 2),
        yb,
        r(x - w / 2 - 3 + lean * 0.5),
        r(yb - h * 0.7),
        r(x - w * 0.1 + lean),
        r(yb - h),
        r(x + w / 2 + lean * 0.8),
        r(yb - h * 0.78),
        r(x + w / 2),
        yb,
      ),
      0.5,
    ),
  ];
  if (crack)
    out.push(
      lw(
        `M${r(x + lean * 0.6)} ${r(yb - h * 0.9)}L${r(x - w * 0.1)} ${r(yb - h * 0.55)}L${r(x + w * 0.05)} ${r(yb - h * 0.3)}`,
        0.7,
      ),
    );
  return out;
}

interface HippoOpts {
  id: string;
  cls: 's' | 'l';
  palette: { base: HexColour; second: HexColour; accent: HexColour; extra: HexColour };
  lip: Slot;
  body: [number, number, number, number, number];
  /** An optional shoulder hump over the front of the body. */
  hump?: [number, number, number, number, number];
  head: [number, number, number, number, number];
  /** Muzzle: a soft oval, or a massive blocky snout when `block` is set. */
  muzzle: [number, number, number, number, number];
  block?: boolean;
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
      pc('legs', 'legFN', 2, ...o.near.flatMap(leg)),
      pc(
        'tail',
        'tail1',
        2,
        ca('base', o.tail[0], o.tail[1], o.tail[2], o.tail[3], t * 0.38, t * 0.28),
        sub(tuft('base', [o.tail[2], o.tail[3]], [o.tail[2] - 6, o.tail[3] + 18], 3, t * 0.62), 0.45),
      ),
      px(
        'body',
        'body',
        3,
        { surface: 'matte' },
        el('base', bx, by, brx, bry, ba),
        ...(o.hump ? [sub(el('base', ...o.hump), 0.55)] : []),
        ...o.near.map((l) => haunch(l, t * 0.9)),
        ...o.folds.map((f) => lw(f, 0.6)),
      ),
      px('back', 'body', 4, { role: 'hook', surface: 'stone' }, ...o.back),
      px(
        'head',
        'head',
        6,
        { surface: 'matte' },
        el('base', o.ear[0], o.ear[1], t * 0.5, t * 0.62, -20),
        mk(el(o.lip, o.ear[0] + 1, o.ear[1] + 1, t * 0.28, t * 0.38, -20)),
        el('base', ...o.head),
        sub(
          o.block ? rr('base', mx, my, mrx * 2, mry * 2, mry * 0.6, ma) : el('base', mx, my, mrx, mry, ma),
          0.55,
        ),
        mk(el(o.lip, mx + mrx * 0.1, my + mry * 0.72, mrx * 0.92, mry * 0.42, ma)),
        sub(ci('base', o.nostril[0], o.nostril[1], t * 0.4), 0.45),
        lw(
          `M${r(o.nostril[0] - 3)} ${r(o.nostril[1] - 2)}L${r(o.nostril[0] + 4)} ${r(o.nostril[1] - 4)}`,
          0.7,
        ),
        sub(ci('base', o.eyeBump[0], o.eyeBump[1], Math.min(t * 0.7, 16)), 0.5),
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
  body: [-8, -72, 64, 52, -4],
  head: [62, -102, 48, 44, -6],
  muzzle: [102, -80, 38, 32, -6],
  mouth: 'M138 -70Q114 -54 82 -64',
  nostril: [124, -108],
  ear: [38, -142],
  eyeBump: [70, -134],
  near: [
    { hip: [-36, -40], ankle: [-36, -14], t: 22 },
    { hip: [34, -40], ankle: [36, -14], t: 22 },
  ],
  far: [
    { hip: [-52, -42], ankle: [-54, -14], t: 19 },
    { hip: [18, -42], ankle: [20, -14], t: 19 },
  ],
  tail: [-66, -86, -80, -74],
  back: [
    cobble('second', -48, -114, 18, 12, 1),
    cobble('extra', -18, -124, 20, 13, 2),
    cobble('second', 12, -122, 16, 11, 3),
    cobble('second', -32, -100, 12, 9, 4),
    lw('M-22 -132L-14 -120', 0.6),
  ],
  folds: ['M-66 -50Q-72 -70 -62 -90'],
  eyes: [
    [70, -132],
    [90, -128],
  ],
  eye: 24,
  k: 1,
  dx: -12,
  hook: 'a round pygmy-hippo calf with a row of small angular river cobbles along its back',
});

/** Tusks: two pale lower canines curving up out of the jaw. */
const tusks = (x: number, y: number): Prim[] => [
  sub(lf('second', x - 22, y + 6, x - 6, y - 48, 19, -7), 0.45),
  sub(lf('second', x, y + 8, x + 20, y - 46, 20, -7), 0.45),
];

const cobblebrute = hippo({
  id: 'cobblebrute',
  cls: 'l',
  palette: rockPalette,
  lip: 'accent',
  body: [-20, -104, 104, 70, -4],
  hump: [24, -142, 66, 48, -12],
  head: [112, -96, 50, 46, 14],
  muzzle: [152, -68, 38, 30, 8],
  block: true,
  mouth: 'M188 -50Q158 -32 118 -44',
  nostril: [178, -102],
  ear: [86, -140],
  eyeBump: [114, -130],
  near: [
    { hip: [-70, -64], ankle: [-68, -18], t: 36 },
    { hip: [58, -66], ankle: [66, -18], t: 38 },
  ],
  far: [
    { hip: [-96, -66], ankle: [-98, -18], t: 32 },
    { hip: [30, -68], ankle: [36, -18], t: 32 },
  ],
  tail: [-120, -122, -136, -106],
  back: [
    ...slab('second', -88, -150, 34, 40, -14),
    ...slab('extra', -50, -166, 42, 62, -8, true),
    ...slab('second', -6, -180, 46, 78, -2),
    ...slab('extra', 40, -180, 42, 70, 6, true),
    ...slab('second', 78, -158, 30, 46, 14),
    cobble('second', -30, -150, 20, 13, 5),
    cobble('extra', 18, -160, 18, 12, 7),
  ],
  feature: tusks(180, -46),
  folds: ['M90 -60Q104 -90 92 -122', 'M-110 -78Q-120 -106 -108 -132'],
  eyes: [
    [114, -128],
    [132, -124],
  ],
  eye: 27,
  k: 0.68,
  dx: -10,
  hook: 'a massive bull hippo with tall boulder slabs standing in a ridge over its humped shoulders',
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
  near: [
    { hip: [-60, -60], ankle: [-60, -16], t: 30 },
    { hip: [54, -62], ankle: [58, -16], t: 30 },
  ],
  far: [
    { hip: [-84, -62], ankle: [-86, -16], t: 26 },
    { hip: [30, -64], ankle: [34, -16], t: 26 },
  ],
  tail: [-106, -108, -120, -94],
  back: [
    ...pad(-84, -150, 32, 17, 8),
    ...pad(-32, -164, 36, 18, 0),
    ...pad(22, -158, 30, 16, -10),
    ...pad(-58, -132, 26, 13, 6),
  ],
  feature: lotus(84, -190, 40),
  folds: ['M-104 -64Q-112 -90 -102 -116'],
  eyes: [
    [94, -162],
    [112, -160],
  ],
  eye: 24,
  k: 0.76,
  dx: 2,
  hook: 'a massive hippo with flat lily pads lying over its back and a glowing lotus on its head',
});

export default {
  provenance: provenance('content/families/cobblecalf/brief.ts', 'P02', 1),
  arts: growingStages([cobblecalf, cobblebrute, cobblebloom], ['cobblehorn', 4, 1, -13, 0, 'm']),
} satisfies FormArtModule;
