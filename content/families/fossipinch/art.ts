import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  jointLeg,
  lf,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

const family = 'fossipinch';
const batch = 'p04';
/** Grey-green granite, pale limestone, lichen ochre, dark joints and claw tips. */
const palette = { base: '#8A8F7A', second: '#D9D3C0', accent: '#C9A24A', extra: '#4A4E44' };
const r = Math.round;
type XY = [number, number];
const stone = { surface: 'stone' } as const;

/** An ammonite: a pale shell disc, its spiral suture and a few radial ribs. */
function ammonite(cx: number, cy: number, R: number, ribs = 4, inset = false): Prim[] {
  const pts: string[] = [];
  for (let i = 0; i <= 22; i++) {
    const t = i / 22;
    const a = -Math.PI / 2 + t * Math.PI * 4;
    const rr = R * 0.84 * (1 - 0.78 * t);
    pts.push(`${r(cx + Math.cos(a) * rr)} ${r(cy + Math.sin(a) * rr)}`);
  }
  const out: Prim[] = [
    inset ? sub(ci('second', cx, cy, R), 0.5) : ci('second', cx, cy, R),
    lw(`M${pts.join('L')}`, 1),
  ];
  for (let i = 0; i < ribs; i++) {
    const a = Math.PI * (0.15 + (1.7 * i) / ribs);
    const c = Math.cos(a);
    const s = Math.sin(a);
    out.push(
      lw(`M${r(cx + c * R * 0.5)} ${r(cy + s * R * 0.5)}L${r(cx + c * R * 0.9)} ${r(cy + s * R * 0.9)}`, 0.6),
    );
  }
  return out;
}

/**
 * A chela held up: arm from the shoulder, a swollen palm with knuckle seams, a fixed finger and a
 * movable finger with a clear gap between them, dark tips. Local frame: fingers point along +x,
 * the movable finger on -y; `rot` turns it, `s` scales it.
 */
function claw(sh: XY, wr: XY, s: number, rot: number): Prim[] {
  const a = (rot * Math.PI) / 180;
  const T = (x: number, y: number): XY => [
    r(wr[0] + (x * Math.cos(a) - y * Math.sin(a)) * s),
    r(wr[1] + (x * Math.sin(a) + y * Math.cos(a)) * s),
  ];
  const seam = (x: number) => {
    const [p, q] = [T(x, -16), T(x + 4, 16)];
    return lw(`M${p[0]} ${p[1]}L${q[0]} ${q[1]}`, 0.7);
  };
  return [
    ca('base', sh[0], sh[1], ...T(-14, 0), r(9 * s + 2), r(9 * s + 2)),
    lf('base', ...T(20, 10), ...T(60, 2), r(17 * s), r(-6 * s)),
    el('base', ...T(8, 0), r(28 * s), r(23 * s), rot),
    sub(lf('base', ...T(20, -14), ...T(58, -6), r(16 * s), r(6 * s)), 0.45),
    seam(-2),
    seam(12),
    ...claws('extra', [T(52, 4), T(50, -8)], r(Math.max(11, 12 * s)), rot, 0),
  ];
}

/** A rock outcrop on the carapace holding the ammonite. */
const outcrop = (...pts: number[]) => po('base', ...pts);

/** A crab leg: coxa hidden under the carapace, a high knee, then down and out to a dark tip. */
const leg = (pts: XY[], w: number) => jointLeg('base', pts, w, { hook: 'extra' });

/** A wide, low carapace with a rounded front and marginal teeth along the front edge. */
function carapace(w: number, h: number, y: number, teeth: number): Prim[] {
  const top = y - h;
  let d = `M${-w} ${y - h * 0.3}Q${-w * 0.9} ${top} ${-w * 0.3} ${top}L${r(w * 0.3)} ${top}`;
  for (let i = 0; i < teeth; i++) {
    const t0 = 0.3 + (0.7 * i) / teeth;
    const t1 = 0.3 + (0.7 * (i + 1)) / teeth;
    const ya = (t: number) => r(top + h * 0.7 * t * t);
    const tm = (t0 + t1) / 2;
    d += `L${r(w * tm + 6)} ${ya(tm) - 12}L${r(w * t1)} ${ya(t1)}`;
  }
  d += `Q${w} ${y} ${r(w * 0.6)} ${y + 6}L${r(-w * 0.6)} ${y + 6}Q${-w} ${y} ${-w} ${y - h * 0.3}Z`;
  return [pa('base', d)];
}

interface Crab {
  id: string;
  cls: 's' | 'm';
  w: number;
  h: number;
  y: number;
  teeth: number;
  extras: Prim[];
  fossil: Prim[];
  /** Walking legs (hip, knee, foot): far side splays back, near side splays forward. */
  legsF: XY[][];
  legsN: XY[][];
  /** Claws: wrist point, scale and rotation (fingers point along the rotation). */
  clawN: [XY, number, number];
  clawF: [XY, number, number];
  /** Face centre x (the crab faces right). */
  fx: number;
  k: number;
  dx?: number;
  hook: string;
  eyes: 'bead' | 'stern';
  stalk: number;
}

function crab(o: Crab) {
  const y = o.y;
  const FX = o.fx;
  const legT = 9;
  const big = o.clawN[1] > o.clawF[1] * 1.4;
  return form({
    id: o.id,
    family,
    batch,
    plan: 'crustacean',
    cls: o.cls,
    palette,
    surface: 'chitin',
    pieces: [
      pc('legsF', 'legBF', 1, ...o.legsF.flatMap((l) => leg(l, legT))),
      pc('legs', 'legBN', 2, ...o.legsN.flatMap((l) => leg(l, legT))),
      px('fossil', 'crest', 3, { surface: 'stone', role: 'hook' }, ...o.fossil),
      px('clawF', 'armF', 3.5, stone, ...claw([FX - 4, y - 14], o.clawF[0], o.clawF[1], o.clawF[2])),
      px(
        'shell',
        'body',
        4,
        {
          surface: 'stone',
          belly: { fill: 'second', depth: 0.3 },
          marking: { kind: 'spots', fill: 'accent', n: 4, size: 0.07, seed: 7, area: [0.5, 0.05, 1, 0.5] },
        },
        ...carapace(o.w, o.h, y, o.teeth),
        lw(`M${r(-o.w * 0.8)} ${y - o.h * 0.35}Q0 ${y - o.h * 0.5} ${r(o.w * 0.8)} ${y - o.h * 0.4}`, 0.8),
        ...o.extras,
      ),
      pc(
        'head',
        'head',
        5,
        ca('base', FX - 12, y - o.h + 8, FX - 16, y - o.h - o.stalk, 7, 6.5),
        ca('base', FX + 12, y - o.h + 8, FX + 16, y - o.h - o.stalk, 7, 6.5),
        sub(po('second', FX - 10, y - 4, FX + 12, y - 4, FX + 6, y + 6, FX - 4, y + 6), 0.45),
      ),
      px(
        'claw',
        'armN',
        7,
        { surface: 'stone', ...(big ? { role: 'feature' as const } : {}) },
        ...claw([FX + 30, y - 12], o.clawN[0], o.clawN[1], o.clawN[2]),
      ),
    ],
    eyes: {
      style: o.eyes,
      at: [
        [FX - 16, y - o.h - o.stalk - 6],
        [FX + 16, y - o.h - o.stalk - 6],
      ],
      size: 22,
    },
    head: [FX, y - o.h - 6],
    mouth: [FX, y],
    center: [0, y - o.h / 2],
    motion: motion('breathe', o.cls === 's' ? 'strike' : 'slam', 0.45, 0.03),
    anatomy: ['claws', 'legs', 'shell'],
    hook: o.hook,
    k: o.k,
    dx: o.dx,
  });
}

/** A carapace that splays its legs outward: a knee raised to the shell rim, then out and down. */
const fan = (side: 1 | -1, y: number, hips: number[], knees: XY[], feet: number[]): XY[][] =>
  hips.map((hx, i) => [
    [hx * side, y - 6],
    [(knees[i] as XY)[0] * side, (knees[i] as XY)[1]],
    [(feet[i] as number) * side, -7],
  ]);

const fossipinch = crab({
  id: 'fossipinch',
  cls: 's',
  w: 66,
  h: 40,
  y: -40,
  teeth: 3,
  fx: 14,
  stalk: 34,
  fossil: [outcrop(-70, -64, -68, -118, -46, -150, -14, -140, -6, -70), ...ammonite(-40, -108, 28)],
  extras: [lw('M-56 -54L-46 -44', 0.6)],
  legsF: fan(
    -1,
    -40,
    [40, 26, 10],
    [
      [84, -76],
      [62, -70],
      [36, -62],
    ],
    [108, 84, 52],
  ),
  legsN: fan(
    1,
    -40,
    [44, 28],
    [
      [86, -72],
      [60, -64],
    ],
    [104, 74],
  ),
  clawN: [[70, -60], 0.84, -24],
  clawF: [[52, -104], 0.7, -52],
  k: 0.92,
  hook: 'a low crab with legs splayed wide and an ammonite fossil set in a stone outcrop on its carapace',
  eyes: 'bead',
});

/** A broken stone spire rising from the carapace. */
const spire = (x: number, y: number, w: number, h: number, lean: number) =>
  po(
    'base',
    x - w,
    y,
    x - w * 0.6 + lean * 0.5,
    y - h * 0.7,
    x + lean,
    y - h,
    x + w * 0.5 + lean * 0.6,
    y - h * 0.8,
    x + w,
    y,
  );

const fossiclast = crab({
  id: 'fossiclast',
  cls: 'm',
  w: 74,
  h: 56,
  y: -54,
  teeth: 4,
  fx: 10,
  stalk: 22,
  fossil: [
    spire(-58, -96, 18, 96, -14),
    spire(-30, -100, 16, 74, 6),
    spire(-4, -102, 12, 50, 10),
    outcrop(-76, -90, -74, -124, -52, -146, -22, -138, -14, -94),
    ...ammonite(-46, -118, 26),
  ],
  extras: [
    ...ammonite(48, -80, 13, 2, true),
    ...ammonite(-52, -74, 12, 2, true),
    lw('M2 -106L12 -88L4 -66', 0.7),
  ],
  legsF: fan(
    -1,
    -54,
    [50, 34, 16],
    [
      [92, -108],
      [74, -100],
      [46, -88],
    ],
    [112, 92, 62],
  ),
  legsN: fan(
    1,
    -54,
    [50, 30],
    [
      [92, -100],
      [66, -92],
    ],
    [110, 80],
  ),
  clawN: [[64, -150], 1.25, -82],
  clawF: [[40, -132], 0.78, -100],
  k: 0.86,
  hook: 'a tall broken boulder carapace with stone spires and fossil spirals, one huge crushing claw raised high',
  eyes: 'stern',
});

export default {
  provenance: provenance('content/families/fossipinch/brief.ts', 'p04', 2),
  arts: [fossipinch, fossiclast],
} satisfies FormArtModule;
