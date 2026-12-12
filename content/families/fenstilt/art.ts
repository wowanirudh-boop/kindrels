import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  el,
  feathers,
  form,
  lf,
  lw,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'fenstilt';
/** Peach-buff plumage, charcoal legs, bill and wing tips, paddy-green feather edges, a red crown. */
const palette = { base: '#E8C9B5', second: '#3D3A44', accent: '#9CC45A', extra: '#D94A3A' };
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/**
 * A stilt leg: a feathered thigh, the bare shank to the backward-bending joint (a knee cap), the
 * long tarsus and a foot of two long toes, all in charcoal.
 */
function leg(hip: XY, knee: XY, foot: XY, s = 1): Prim[] {
  const toeY = foot[1] + 2;
  return [
    ca('second', hip[0], hip[1], knee[0], knee[1], 6.2 * s, 6 * s),
    sub(ca('second', knee[0], knee[1], foot[0], foot[1], 6 * s, 5.8 * s), 0.45),
    sub(ci('second', knee[0], knee[1], 7.5 * s), 0.45),
    sub(lf('second', foot[0] - 2, toeY, r1(foot[0] + 34 * s), toeY + 2, r1(12 * s), -2), 0.45),
    sub(lf('second', foot[0] + 2, toeY, r1(foot[0] - 20 * s), toeY + 2, r1(12 * s), 2), 0.45),
  ];
}

/** A folded wing: green-edged coverts layered over the primaries (charcoal tips when `dark`). */
function wing(root: XY, tip: XY, w: number, dark: boolean): Prim[] {
  const a = (Math.atan2(tip[1] - root[1], tip[0] - root[0]) * 180) / Math.PI;
  const len = Math.hypot(tip[0] - root[0], tip[1] - root[1]);
  const mid: XY = [r1(root[0] + (tip[0] - root[0]) * 0.4), r1(root[1] + (tip[1] - root[1]) * 0.4)];
  return [
    ...feathers(dark ? 'second' : 'base', mid, a - 8, a + 8, 3, len * 0.66, w * 0.42, { shrink: 0.15 }),
    lf(
      'base',
      root[0],
      root[1],
      r1(root[0] + (tip[0] - root[0]) * 0.72),
      r1(root[1] + (tip[1] - root[1]) * 0.72),
      w,
      -6,
    ),
    ...feathers('accent', [root[0] + 8, root[1] + 6], a + 4, a - 6, 3, len * 0.5, w * 0.46, { line: 0.4 }),
    ...feathers('base', [root[0] + 10, root[1] + 4], a + 6, a - 4, 3, len * 0.44, w * 0.42, { line: 0.4 }),
  ];
}

/** The head: a round crown, a long charcoal bill with a mandible seam, a pale throat. */
function head(c: XY, r: number, bill: number, ang: number): Prim[] {
  const a = (ang * Math.PI) / 180;
  const b0: XY = [r1(c[0] + Math.cos(a) * r * 0.55), r1(c[1] + Math.sin(a) * r * 0.55 + 3)];
  const tip: XY = [r1(b0[0] + Math.cos(a) * bill), r1(b0[1] + Math.sin(a) * bill)];
  return [
    ci('base', c[0], c[1], r),
    sub(lf('second', b0[0], b0[1], tip[0], tip[1], Math.max(14, r * 0.5), 1), 0.5),
    lw(
      `M${r1(b0[0] + 4)} ${r1(b0[1] + 2)}L${r1(tip[0] - Math.cos(a) * 8)} ${r1(tip[1] - Math.sin(a) * 8 + 1)}`,
      0.7,
    ),
  ];
}

/** The bare red crown (a skin patch) over the eye. */
const crown = (c: XY, r0: number, big = 1) => {
  const r = r0 * big;
  return sub(
    pa(
      'extra',
      `M${r1(c[0] - r * 0.55)} ${r1(c[1] - r * 0.62)}Q${r1(c[0])} ${r1(c[1] - r * 1.12)} ${r1(c[0] + r * 0.72)} ${r1(c[1] - r * 0.58)}Q${r1(c[0] + r * 0.1)} ${r1(c[1] - r * 0.4)} ${r1(c[0] - r * 0.55)} ${r1(c[1] - r * 0.62)}Z`,
    ),
    0.5,
  );
};

interface Bird {
  id: string;
  cls: 's' | 'm';
  palette: typeof palette;
  hook: Prim[];
  hookBone: 'crest' | 'tail1' | 'body';
  hookText: string;
  feature?: Prim[];
  wing: [XY, XY, number, boolean];
  wingPrims?: Prim[];
  far?: Prim[];
  crestZ?: number;
  crown?: number;
  wingRole?: boolean;
  body: [number, number, number, number, number];
  tail: Prim[];
  neck: [number, number, number][];
  head: [XY, number, number, number];
  legs: [XY, XY, XY][];
  k: number;
  dx: number;
  motion: ReturnType<typeof motion>;
}

const bird = (o: Bird) =>
  form({
    id: o.id,
    family,
    plan: 'wader',
    cls: o.cls,
    palette: o.palette,
    surface: 'matte',
    pieces: [
      ...(o.far ? [px('wingF', 'wingF', 1, { surface: 'fur' }, ...o.far)] : []),
      pc('legsF', 'legFF', 1, ...leg(...(o.legs[1] as [XY, XY, XY]), Math.max(1, 0.9 / o.k))),
      pc('tail', 'tail1', 2, ...o.tail),
      ...(o.feature
        ? [px('crest', 'crest', o.crestZ ?? 7, { surface: 'fur', role: 'feature' }, ...o.feature)]
        : []),
      px(
        'body',
        'body',
        3,
        { surface: 'fur', belly: { fill: 'base', depth: 0.3 } },
        el('base', ...o.body),
        pa('base', tube(o.neck)),
      ),
      pc('legs', 'legFN', 4, ...leg(...(o.legs[0] as [XY, XY, XY]), Math.max(1, 0.9 / o.k))),
      px(
        'wing',
        'wingN',
        5,
        { surface: 'fur', ...(o.wingRole ? { role: 'feature' as const } : {}) },
        ...(o.wingPrims ?? wing(...o.wing)),
      ),
      px(
        'head',
        'head',
        6,
        { surface: 'fur' },
        ...head(...o.head),
        crown(o.head[0], o.head[1], o.crown ?? 1),
      ),
      px('hook', o.hookBone, o.hookBone === 'crest' ? 7 : 2, { surface: 'fur', role: 'hook' }, ...o.hook),
    ],
    eyes: {
      style: 'keen',
      at: [
        [o.head[0][0] - o.head[1] * 0.05, o.head[0][1] - o.head[1] * 0.08],
        [o.head[0][0] + o.head[1] * 0.45, o.head[0][1] - o.head[1] * 0.1],
      ],
      size: Math.max(o.head[1] * 0.8, 19 / o.k),
      iris: 'accent',
    },
    head: o.head[0],
    mouth: [o.head[0][0] + o.head[2] * 0.8, o.head[0][1] + 4],
    center: [o.body[0], o.body[1]],
    motion: o.motion,
    anatomy: ['beak', 'wings', 'legs'],
    hook: o.hookText,
    batch: 'p04',
    k: o.k,
    dx: o.dx,
  });

/** A plume of soft nape feathers trailing back from the crown. */
const nape = (c: XY, r: number, len: number, fill: 'base' | 'second' | 'accent', a0 = 150, a1 = 118) =>
  feathers(fill, [c[0] - r * 0.6, c[1] - r * 0.1], a0, a1, 3, len, 14, { shrink: 0.3, bend: 5 });

const fenstilt = bird({
  id: 'fenstilt',
  cls: 's',
  palette,
  hook: nape([44, -198], 22, 54, 'second'),
  hookBone: 'crest',
  hookText: 'a bare red crown and a charcoal nape plume on a downy young crane',
  wing: [[16, -140], [-72, -114], 38, false],
  body: [-14, -130, 50, 34, -12],
  tail: [...feathers('base', [-56, -128], 160, 190, 3, 32, 18)],
  neck: [
    [22, -148, 16],
    [36, -164, 12],
    [32, -182, 12],
    [40, -196, 15],
  ],
  head: [[44, -200], 22, 56, 10],
  legs: [
    [
      [2, -110],
      [12, -64],
      [6, -10],
    ],
    [
      [-18, -110],
      [-32, -72],
      [-18, -46],
    ],
  ],
  k: 1,
  dx: -10,
  motion: motion('bob', 'strike', 0.45, 0.03),
});

/**
 * A raised open wing: charcoal primaries fanning from the wrist (sky-edged when `edged`), buff
 * secondaries trailing from the forearm, and a narrow covert band along the arm on top.
 */
function openWing(
  sh: XY,
  wr: XY,
  p: [number, number],
  q: [number, number],
  len: number,
  edged: boolean,
): Prim[] {
  const mid: XY = [r1((sh[0] + wr[0]) / 2), r1((sh[1] + wr[1]) / 2)];
  return [
    ...(edged ? feathers('accent', wr, p[0] - 4, p[1] + 4, 5, len * 1.1, 24, { shrink: 0.2, bend: 4 }) : []),
    ...feathers('second', wr, p[0], p[1], edged ? 5 : 4, len, 18, { shrink: 0.2, bend: 4 }),
    ...(edged ? feathers('accent', mid, q[0] - 4, q[1] + 4, 3, len * 0.8, 24, { shrink: 0.1, bend: 3 }) : []),
    ...feathers('base', mid, q[0], q[1], 3, len * 0.72, 20, { shrink: 0.1, bend: 3 }),
    sub(lf('base', sh[0], sh[1], wr[0], wr[1], 30, -6), 0.55),
    lw(
      `M${r1(sh[0] - 6)} ${r1(sh[1] - 10)}Q${r1(mid[0] - 10)} ${r1(mid[1] + 2)} ${r1(wr[0] + 6)} ${r1(wr[1] + 12)}`,
      0.7,
    ),
  ];
}

/** Long wind streamers: tapering feather ribbons flowing back from `root`, each [dx, dy, bend]. */
const streamers = (root: XY, at: [number, number, number][], w: number) =>
  at.map(([dx, dy, b], i) =>
    i
      ? sub(lf('accent', root[0], root[1], root[0] + dx, root[1] + dy, w, b), 0.45)
      : lf('accent', root[0], root[1], root[0] + dx, root[1] + dy, w, b),
  );

const fenstrider = bird({
  id: 'fenstrider',
  cls: 'm',
  palette,
  hook: [
    ...feathers('accent', [-34, -164], 198, 246, 4, 84, 18, { shrink: 0.2, bend: 5 }),
    ...feathers('base', [-30, -164], 202, 250, 5, 74, 18, { shrink: 0.25, bend: 5 }),
  ],
  hookBone: 'body',
  hookText: 'a fan of back plumes over dark wing tips, a long S neck and a red crown',
  feature: nape([48, -246], 20, 42, 'second'),
  wing: [[16, -160], [-86, -128], 40, true],
  body: [-16, -150, 56, 34, -14],
  tail: [...feathers('second', [-62, -146], 160, 186, 3, 36, 18)],
  neck: [
    [24, -166, 16],
    [46, -190, 11],
    [34, -216, 11],
    [42, -238, 13],
  ],
  head: [[48, -246], 20, 62, 8],
  legs: [
    [
      [2, -128],
      [12, -74],
      [6, -10],
    ],
    [
      [-22, -128],
      [-14, -76],
      [-28, -10],
    ],
  ],
  k: 0.9,
  dx: -2,
  motion: motion('bob', 'strike', 0.35, 0.025),
});

const fengale = bird({
  id: 'fengale',
  cls: 'm',
  palette: { ...palette, accent: '#7FC4F0' },
  hook: streamers(
    [-56, -136],
    [
      [-70, -24, 6],
      [-76, 6, -4],
      [-60, 32, -6],
    ],
    16,
  ),
  hookBone: 'tail1',
  hookText: 'long sky-blue streamer plumes flowing back in the wind under raised wings',
  feature: streamers(
    [46, -210],
    [
      [-62, -22, 6],
      [-58, 2, -4],
    ],
    14,
  ),
  crestZ: 5.5,
  crown: 1.3,
  wing: [[16, -160], [-86, -128], 40, true],
  wingPrims: openWing([2, -150], [-50, -238], [186, 228], [150, 184], 86, true),
  wingRole: true,
  far: openWing([20, -156], [-6, -252], [222, 258], [196, 220], 66, false),
  body: [-12, -136, 54, 32, -16],
  tail: [...feathers('second', [-54, -134], 166, 190, 3, 34, 18)],
  neck: [
    [28, -154, 16],
    [46, -172, 12],
    [48, -194, 12],
    [56, -210, 14],
  ],
  head: [[62, -214], 20, 60, 12],
  legs: [
    [
      [4, -116],
      [30, -80],
      [18, -40],
    ],
    [
      [-16, -116],
      [-10, -68],
      [-22, -10],
    ],
  ],
  k: 0.78,
  dx: 12,
  motion: motion('sway', 'swoop', 0.5, 0.03),
});

export default {
  provenance: provenance('content/families/fenstilt/brief.ts', 'p04', 1),
  arts: growingStages([fenstilt, fenstrider, fengale], ['fenstride', 0, 0.9459, -1, 1, 'm']),
} satisfies FormArtModule;
