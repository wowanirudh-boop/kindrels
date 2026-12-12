import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  claws,
  el,
  form,
  lf,
  limb,
  lw,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'wickwing';
/** Ember-red plumage, a warm cream throat and belly, yellow-orange glowing tips, soot claws. */
const palette = { base: '#E0523A', second: '#F6D9B0', accent: '#FFB534', extra: '#3B2A30' };
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;
const add = (a: XY, x: number, y: number): XY => [r1(a[0] + x), r1(a[1] + y)];
const P = (p: XY) => `${p[0]} ${p[1]}`;

/**
 * A feathered wing (arm, leg or tail fan) as one vane: a leading edge from the root `s` to the
 * wrist `w`, out to the tip `t`, and a scalloped trailing edge of `n` feather ends back to `e`.
 * Each feather end carries a glowing tip (a licking flame when `fl`); seams run from the wrist.
 */
function vane(
  s: XY,
  w: XY,
  t: XY,
  e: XY,
  n: number,
  tw: number,
  fl: boolean,
  tips = true,
  seams = true,
): Prim[] {
  const ends: XY[] = [];
  for (let i = 0; i <= n; i++)
    ends.push([r1(t[0] + ((e[0] - t[0]) * i) / n), r1(t[1] + ((e[1] - t[1]) * i) / n)]);
  let d = `M${P(s)}Q${P(add(w, 6, -6))} ${P(w)}Q${P(add(t, 14, -10))} ${P(t)}`;
  for (let i = 1; i <= n; i++) {
    const a = ends[i - 1] as XY;
    const b = ends[i] as XY;
    // Each scallop bulges outward (away from the wrist).
    const m: XY = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const ox = m[0] - w[0];
    const oy = m[1] - w[1];
    const l = Math.hypot(ox, oy) || 1;
    d += `Q${P(add(m, (ox / l) * 12, (oy / l) * 12))} ${P(b)}`;
    if (i < n) d += `L${P(add(b, (-ox / l) * 7, (-oy / l) * 7))}`;
  }
  d += `Q${P(add(s, (e[0] - s[0]) * 0.3, 10))} ${P(s)}Z`;
  const out: Prim[] = [pa('base', d)];
  if (seams)
    for (let i = 1; i < n; i++) {
      const b = ends[i] as XY;
      out.push(
        lw(
          `M${P(add(w, (b[0] - w[0]) * 0.25, (b[1] - w[1]) * 0.25))}L${P(add(b, (w[0] - b[0]) * 0.15, (w[1] - b[1]) * 0.15))}`,
          0.6,
        ),
      );
    }
  if (tips)
    for (let i = 0; i < n; i++) {
      const b = ends[i] as XY;
      const ox = b[0] - w[0];
      const oy = b[1] - w[1];
      const l = Math.hypot(ox, oy) || 1;
      const len = fl ? 30 : 20;
      const from = add(b, (-ox / l) * len * 0.5, (-oy / l) * len * 0.5);
      out.push(
        sub(
          lf(
            'accent',
            from[0],
            from[1],
            r1(b[0] + (ox / l) * len * 0.5),
            r1(b[1] + (oy / l) * len * 0.5),
            tw,
            fl ? 6 : 0,
          ),
          0.4,
        ),
      );
    }
  return out;
}

interface Drake {
  id: string;
  cls: 's' | 'l';
  /** Body centre and half size (level, crouched). */
  body: [number, number, number, number];
  /** Head centre and skull radius. */
  head: [number, number, number];
  hip: XY;
  knee: XY;
  ankle: XY;
  /** Wing: [primary count, primary length], wrist offset from the shoulder, secondaries' tip offset from the wrist. */
  wing: [XY, XY, XY];
  tail: XY;
  flame?: boolean;
  k: number;
  dx?: number;
  eye: number;
  hook: string;
}

function drake(o: Drake) {
  const [bx, by, brx, bry] = o.body;
  const [hx, hy, hr] = o.head;
  const fl = !!o.flame;
  const sh: XY = [r1(bx + brx * 0.3), r1(by - bry * 0.7)];
  const [wo, to, eo] = o.wing;
  const [pn, pl] = wo;
  const wr = add(sh, to[0], to[1]);
  /** A raised wing: an inner vane of secondaries from shoulder to wrist and primaries fanning up and back from the wrist. */
  const wing = (s0: XY, f: number, tips: boolean): Prim[] => {
    const w = add(s0, to[0] * f, to[1] * f);
    const out: Prim[] = [];
    for (let i = 0; i < pn; i++) {
      const a = ((176 + (58 * i) / (pn - 1)) * Math.PI) / 180;
      const len = pl * f * (1 - 0.28 * Math.abs(i / (pn - 1) - 0.35));
      const e: XY = [r1(w[0] + Math.cos(a) * len), r1(w[1] + Math.sin(a) * len)];
      out.push(sub(lf('base', w[0], w[1], e[0], e[1], 17, 3), 0.45));
      if (tips) {
        const m: XY = [
          r1(w[0] + Math.cos(a) * len * (fl ? 0.62 : 0.72)),
          r1(w[1] + Math.sin(a) * len * (fl ? 0.62 : 0.72)),
        ];
        const e2: XY = fl ? [r1(e[0] + Math.cos(a) * 14), r1(e[1] + Math.sin(a) * 14)] : e;
        out.push(sub(lf('accent', m[0], m[1], e2[0], e2[1], 14, fl ? 6 : 1), 0.4));
      }
    }
    out.push(...vane(s0, w, add(w, eo[0] * f, eo[1] * f), add(s0, -30 * f, 8), 3, 12, fl, tips, false));
    return out;
  };
  const leg = (dx: number) =>
    limb({
      hip: add(o.hip, dx, 0),
      knee: add(o.knee, dx, 0),
      ankle: add(o.ankle, dx, 0),
      thigh: 14,
      shin: 12.5,
      fill: 'base',
      foot: 'sole',
      footFill: 'extra',
      footLen: 32,
      claws: 'extra',
    });
  const shin: XY = [r1((o.knee[0] + o.ankle[0]) / 2), r1((o.knee[1] + o.ankle[1]) / 2)];
  const [tx, ty] = o.tail;
  // Snout: long and narrow, upper jaw over a soot lower jaw, three small teeth.
  const sx = hx + hr * 0.7;
  const teeth = [0.45, 0.85].map((f) => {
    const x = r1(sx + hr * 1.5 * f);
    const y = r1(hy + hr * 0.5 - f * 3);
    return sub(lf('second', x, y - 2, x - 2, y + 10, 12.5, 0), 0.35);
  });
  return form({
    id: o.id,
    family,
    plan: 'drake',
    batch: 'p15',
    cls: o.cls,
    palette,
    surface: 'fur',
    pieces: [
      pc('wingF', 'wingF', 1, ...wing(add(sh, 22, -4), 0.86, false)),
      pc('legF', 'legBF', 1, ...leg(-16)),
      px(
        'tail',
        'tail1',
        2,
        { role: 'feature' },
        ...vane(
          [tx + 40, ty - 2],
          [tx + 8, ty - 22],
          [tx - 30, ty + 2],
          [tx + 8, ty + 22],
          3,
          12,
          fl,
          true,
          false,
        ),
        ca('base', bx - brx * 0.7, by - 2, tx + 10, ty, bry * 0.6, 10),
      ),
      px(
        'legwing',
        'legBN',
        3,
        { role: 'feature' },
        ...vane(
          add(shin, 4, 8),
          add(shin, 2, -20),
          add(shin, -50, -10),
          add(shin, -12, 22),
          3,
          12,
          fl,
          true,
          false,
        ),
      ),
      px(
        'body',
        'body',
        4,
        { belly: { fill: 'second', depth: 0.34 } },
        el('base', bx, by, brx, bry, -4),
        pa(
          'base',
          tube([
            [sh[0] - 6, sh[1] + 10, bry * 0.7],
            [sh[0] + 16, sh[1] - 12, bry * 0.5],
            [hx - hr * 0.4, hy + hr * 0.3, hr * 0.55],
          ]),
        ),
      ),
      pc('leg', 'legBN', 5, ...leg(0)),
      px(
        'head',
        'head',
        6,
        { belly: { fill: 'second', depth: 0.28 } },
        el('base', hx, hy, hr, hr * 0.8, 6),
        // Narrow reptilian snout, lower jaw and a nostril.
        sub(el('base', sx + hr * 0.6, hy + hr * 0.16, hr * 1.05, hr * 0.38, 6), 0.45),
        sub(el('extra', sx + hr * 0.45, hy + hr * 0.5, hr * 0.85, 6.5, 8), 0.45),
        ...teeth,
        sub(el('extra', sx + hr * 1.45, hy + hr * 0.02, 6.5, 6.2), 0.4),
        lw(
          `M${r1(hx - hr * 0.2)} ${r1(hy - hr * 0.58)}Q${r1(hx + hr * 0.5)} ${r1(hy - hr * 0.72)} ${r1(sx + hr * 0.4)} ${r1(hy - hr * 0.2)}`,
          0.7,
        ),
        // Swept head plumes; on Wickflare a flame crest.
        ...(fl
          ? [
              sub(lf('base', hx - hr * 0.2, hy - hr * 0.5, hx - hr * 2.4, hy - hr * 1.8, 18, -8), 0.45),
              sub(lf('base', hx, hy - hr * 0.6, hx - hr * 1.6, hy - hr * 2.4, 16, -6), 0.45),
              sub(lf('accent', hx - hr * 1.5, hy - hr * 1.25, hx - hr * 2.6, hy - hr * 1.95, 14, -4), 0.4),
            ]
          : [
              sub(
                tuft('base', [hx - hr * 0.5, hy - hr * 0.5], [hx - hr * 1.7, hy - hr * 0.9], 3, hr * 0.8),
                0.45,
              ),
            ]),
      ),
      px(
        'wing',
        'wingN',
        7,
        { role: 'hook' },
        ...wing(sh, 1, true),
        ...claws('extra', [add(wr, 6, 2)], 14, -10, 0.3),
      ),
    ],
    eyes: {
      style: 'keen',
      at: [
        [r1(hx - hr * 0.05), r1(hy - hr * 0.15)],
        [r1(hx + hr * 0.5), r1(hy - hr * 0.2)],
      ],
      size: o.eye,
      iris: 'accent',
      tilt: 0.25,
    },
    head: [hx, hy],
    mouth: [r1(sx + hr * 1.6), r1(hy + hr * 0.4)],
    center: [bx, by],
    k: o.k,
    dx: o.dx ?? 0,
    motion: motion('breathe', 'swoop', fl ? 0.35 : 0.5, 0.03),
    anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws'],
    hook: o.hook,
  });
}

const wickwing = drake({
  id: 'wickwing',
  cls: 's',
  body: [-14, -86, 50, 30],
  head: [66, -132, 20],
  hip: [-32, -82],
  knee: [-6, -50],
  ankle: [-30, -16],
  wing: [
    [3, 56],
    [-34, -54],
    [-30, 26],
  ],
  tail: [-96, -74],
  k: 0.94,
  dx: 2,
  eye: 21,
  hook: 'four ember wings, on its arms and its legs, each feather tipped with a yellow glow',
});

const wickflare = drake({
  id: 'wickflare',
  cls: 'l',
  body: [-10, -96, 58, 34],
  head: [76, -160, 22],
  hip: [-30, -90],
  knee: [-2, -54],
  ankle: [-28, -16],
  wing: [
    [4, 92],
    [-42, -78],
    [-36, 34],
  ],
  tail: [-106, -82],
  flame: true,
  k: 0.84,
  dx: 6,
  eye: 22,
  hook: 'a crouching four-winged ember raptor, wings spread high, every flight feather ending in a flame',
});

export default {
  provenance: provenance('content/families/wickwing/brief.ts', 'p15', 1),
  arts: growingStages([wickwing, wickflare], ['wickplume', 1, 1, 7, -1, 'm']),
} satisfies FormArtModule;
