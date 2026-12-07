import type { FormArtModule, Prim } from '../../../src/contracts/art';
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

interface Glider {
  id: string;
  cls: 's' | 'l';
  body: [number, number, number, number];
  head: [number, number, number];
  hip: XY;
  knee: XY;
  ankle: XY;
  /** Wing span unit. */
  wl: number;
  tail: XY;
  flame?: boolean;
  k: number;
  dx?: number;
  eye: number;
  hook: string;
}

function glider(o: Glider) {
  const [bx, by, brx, bry] = o.body;
  const [hx, hy, hr] = o.head;
  const L = o.wl;
  const fl = !!o.flame;
  const sh: XY = [r1(bx + brx * 0.45), r1(by - bry * 0.55)];
  const wing = (s: XY, f: number, tips: boolean) =>
    vane(
      s,
      add(s, -0.02 * L * f, -0.8 * L * f),
      add(s, -0.72 * L * f, -1.0 * L * f),
      add(s, -0.46 * L * f, -0.04 * L),
      4,
      13,
      fl,
      tips,
      tips,
    );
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
      footLen: 30,
      claws: 'extra',
    });
  const shin: XY = [r1((o.knee[0] + o.ankle[0]) / 2), r1((o.knee[1] + o.ankle[1]) / 2)];
  const [tx, ty] = o.tail;
  const wr = add(sh, -0.02 * L, -0.8 * L);
  return form({
    id: o.id,
    family,
    plan: 'drake',
    batch: 'p15',
    cls: o.cls,
    palette,
    surface: 'fur',
    pieces: [
      pc('wingF', 'wingF', 1, ...wing(add(sh, -14, -6), 0.84, false)),
      pc('legF', 'legBF', 1, ...leg(-14)),
      px(
        'tail',
        'tail1',
        2,
        { role: 'feature' },
        ...vane(
          [tx + 34, ty - 2],
          [tx + 6, ty - 18],
          [tx - 34, ty + 4],
          [tx + 8, ty + 20],
          3,
          12,
          false,
          true,
          false,
        ),
        ca('base', bx - brx * 0.6, by - 2, tx + 4, ty, bry * 0.55, 10),
        lw(`M${r1(bx - brx * 0.8)} ${r1(by - bry * 0.45)}L${tx + 10} ${ty - 4}`, 0.6),
      ),
      px(
        'legwing',
        'legBN',
        3,
        { role: 'feature' },
        ...vane(
          add(shin, 2, 10),
          add(shin, 4, -18),
          add(shin, -0.58 * L, -4),
          add(shin, -10, 26),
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
        el('base', bx, by, brx, bry, -8),
        ca('base', sh[0] - 4, sh[1] + 8, hx - hr * 0.4, hy + hr * 0.4, bry * 0.62, hr * 0.62),
      ),
      pc('leg', 'legBN', 5, ...leg(0)),
      px(
        'head',
        'head',
        6,
        { belly: { fill: 'second', depth: 0.3 } },
        el('base', hx, hy, hr, hr * 0.86),
        sub(el('base', hx + hr * 1.05, hy + hr * 0.26, hr * 0.9, hr * 0.44, 8), 0.45),
        sub(el('extra', hx + hr * 1.62, hy + hr * 0.02, 6.5, 6), 0.4),
        lw(
          `M${r1(hx + hr * 1.8)} ${r1(hy + hr * 0.42)}Q${r1(hx + hr)} ${r1(hy + hr * 0.66)} ${r1(hx + hr * 0.3)} ${r1(hy + hr * 0.42)}`,
          0.8,
        ),
        sub(tuft('base', [hx - hr * 0.5, hy - hr * 0.5], [hx - hr * 1.7, hy - hr * 1.0], 3, hr * 0.9), 0.45),
      ),
      px(
        'wing',
        'wingN',
        7,
        { role: 'hook' },
        ...wing(sh, 1, true),
        sub(lf('base', sh[0] + 2, sh[1] + 4, r1(wr[0] - L * 0.16), r1(wr[1] + L * 0.22), 28, 4), 0.45),
        ...claws('extra', [add(wr, 4, 2)], 13, -30, 0.3),
      ),
    ],
    eyes: {
      style: 'keen',
      at: [
        [r1(hx + hr * 0.12), r1(hy - hr * 0.18)],
        [r1(hx + hr * 0.62), r1(hy - hr * 0.22)],
      ],
      size: o.eye,
      iris: 'accent',
    },
    head: [hx, hy],
    mouth: [r1(hx + hr * 1.8), r1(hy + hr * 0.4)],
    center: [bx, by],
    k: o.k,
    dx: o.dx ?? 0,
    motion: motion('breathe', 'swoop', fl ? 0.35 : 0.5, 0.03),
    anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws'],
    hook: o.hook,
  });
}

const wickwing = glider({
  id: 'wickwing',
  cls: 's',
  body: [-6, -100, 44, 26],
  head: [64, -158, 26],
  hip: [-16, -92],
  knee: [4, -60],
  ankle: [-10, -16],
  wl: 84,
  tail: [-84, -84],
  k: 0.96,
  dx: 10,
  eye: 22,
  hook: 'four ember-red wings, on its arms and its legs, each feather tipped with a yellow glow',
});

const wickblaze = glider({
  id: 'wickblaze',
  cls: 'l',
  body: [-8, -114, 54, 33],
  head: [76, -186, 28],
  hip: [-18, -104],
  knee: [6, -66],
  ankle: [-10, -16],
  wl: 108,
  tail: [-96, -94],
  flame: true,
  k: 0.86,
  dx: 10,
  eye: 22,
  hook: 'a four-winged ember raptor whose arm and leg flight feathers end in licking flames',
});

export default {
  provenance: provenance('content/families/wickwing/brief.ts', 'p15', 1),
  arts: [wickwing, wickblaze],
} satisfies FormArtModule;
