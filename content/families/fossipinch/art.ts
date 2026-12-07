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
    lf('base', ...T(22, 8), ...T(66, 18), r(16 * s), r(-3 * s)),
    el('base', ...T(10, 0), r(26 * s), r(21 * s), rot),
    sub(lf('base', ...T(20, -10), ...T(62, -22), r(15 * s), r(4 * s)), 0.45),
    seam(-2),
    seam(12),
    ...claws('extra', [T(56, 16), T(52, -20)], r(Math.max(11, 12 * s)), rot + 6, 0),
    sub(ci('extra', ...T(26, -10), r(Math.max(6, 5 * s))), 0.4),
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
    d += `L${r(w * tm + 4)} ${ya(tm) - 8}L${r(w * t1)} ${ya(t1)}`;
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
  big: number;
  small: number;
  k: number;
  hook: string;
  eyes: 'bead' | 'stern';
}

function crab(o: Crab) {
  const y = o.y;
  const legT = 9;
  return form({
    id: o.id,
    family,
    batch,
    plan: 'crustacean',
    cls: o.cls,
    palette,
    surface: 'chitin',
    pieces: [
      pc(
        'legsF',
        'legBF',
        1,
        ...leg([[-o.w * 0.7, y - 10], [-o.w - 14, y - o.h - 16], [-o.w - 34, y - 6], [-o.w - 30, -4]], legT),
        ...leg([[-o.w * 0.5, y - 4], [-o.w + 4, y - o.h - 30], [-o.w - 14, y + 8], [-o.w - 8, -4]], legT),
        ...leg([[-o.w * 0.3, y], [-o.w * 0.6, y - o.h - 36], [-o.w * 0.78, y + 14], [-o.w * 0.72, -4]], legT),
      ),
      pc(
        'legs',
        'legBN',
        2,
        ...leg([[o.w * 0.5, y - 4], [o.w + 6, y - o.h - 24], [o.w + 26, y + 6], [o.w + 22, -4]], legT),
        ...leg([[o.w * 0.3, y], [o.w * 0.66, y - o.h - 34], [o.w * 0.86, y + 14], [o.w * 0.8, -4]], legT),
      ),
      px('fossil', 'crest', 3, { surface: 'stone', role: 'hook' }, ...o.fossil),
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
        ca('base', 4, y - o.h + 6, 0, y - o.h - 26, 7, 6.5),
        ca('base', 34, y - o.h + 6, 38, y - o.h - 26, 7, 6.5),
        sub(po('second', 6, y - 6, 32, y - 6, 26, y + 8, 12, y + 8), 0.45),
      ),
      px('clawF', 'armF', 6, stone, ...claw([-24, y - 10], [-44, y - o.h - 34], o.small, -72)),
      px(
        'claw',
        'armN',
        7,
        { surface: 'stone', ...(o.big > o.small * 1.4 ? { role: 'feature' as const } : {}) },
        ...claw([60, y - 10], [84, y - o.h - 28 + (o.big - 1) * 20], o.big, -108),
      ),
    ],
    eyes: {
      style: o.eyes,
      at: [
        [0, y - o.h - 32],
        [38, y - o.h - 32],
      ],
      size: 22,
    },
    head: [20, y - o.h - 10],
    mouth: [20, y],
    center: [0, y - o.h / 2],
    motion: motion('breathe', o.cls === 's' ? 'strike' : 'slam', 0.45, 0.03),
    anatomy: ['claws', 'legs', 'shell'],
    hook: o.hook,
    k: o.k,
  });
}

const fossipinch = crab({
  id: 'fossipinch',
  cls: 's',
  w: 84,
  h: 44,
  y: -40,
  teeth: 3,
  fossil: [outcrop(-60, -70, -54, -104, -28, -124, 2, -118, 12, -74), ...ammonite(-24, -98, 26)],
  extras: [lw('M-70 -58L-58 -46', 0.6)],
  big: 0.9,
  small: 0.78,
  k: 0.92,
  hook: 'a wide, low crab with an ammonite fossil set in a stone outcrop on its carapace',
  eyes: 'bead',
});

const fossiclast = crab({
  id: 'fossiclast',
  cls: 'm',
  w: 90,
  h: 60,
  y: -44,
  teeth: 4,
  fossil: [outcrop(-76, -84, -70, -128, -36, -152, 0, -144, 10, -90), ...ammonite(-32, -118, 30)],
  extras: [
    ...ammonite(54, -76, 14, 2, true),
    ...ammonite(-62, -62, 12, 2, true),
    lw('M8 -104L18 -84L10 -60', 0.7),
  ],
  big: 1.35,
  small: 0.74,
  k: 0.84,
  hook: 'a broken boulder carapace with three ammonite spirals and one huge crushing claw',
  eyes: 'stern',
});

export default {
  provenance: provenance('content/families/fossipinch/brief.ts', 'p04', 1),
  arts: [fossipinch, fossiclast],
} satisfies FormArtModule;
