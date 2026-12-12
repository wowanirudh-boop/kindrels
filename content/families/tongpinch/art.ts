import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  el,
  form,
  lf,
  lw,
  motion,
  pa,
  po,
  provenance,
  px,
  sub,
  transformPath,
  wraps,
} from '../../art/plans/kit';

const family = 'tongpinch';
/** Teal carapace, cream underside, ember-red claw faces and tips, dark teal legs and grooves. */
const palette = { base: '#3F6E73', second: '#EFE3CF', accent: '#E0603A', extra: '#22383C' };
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/** Transforms a local shape (claw drawn pointing right at the origin) by scale and rotation. */
const T = (o: XY, s: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return (x: number, y: number): XY => [
    r1(o[0] + s * (x * Math.cos(a) - y * Math.sin(a))),
    r1(o[1] + s * (x * Math.sin(a) + y * Math.cos(a))),
  ];
};
/** Transforms every x y pair of a local path string. */
const path = (f: (x: number, y: number) => XY, d: string) => {
  let i = 0;
  let x = 0;
  return d.replace(/-?\d+\.?\d*/g, (m) => {
    if (i++ % 2 === 0) {
      x = Number(m);
      return '';
    }
    return f(x, Number(m)).join(' ');
  });
};

/** A thick claw arm: a merus and a carpus, the wrist bound in boxer's wraps. */
function arm(sh: XY, el1: XY, wr: XY, r: number, merus = true): Prim[] {
  return [
    ca('base', ...sh, ...el1, r, r * 0.95),
    sub(ca('base', ...el1, ...wr, r * 0.95, r * 0.85), 0.5),
    sub(ci('base', ...el1, r * 1.05), 0.45),
    // Fighting cue: cream tape bound round the merus and the wrist, as a boxer's wraps.
    ...(merus ? wraps('second', sh, el1, r, { n: 1, from: 0.55, to: 0.55, band: 14 }) : []),
    ...wraps('second', el1, wr, r * 0.9, { n: 2, from: 0.35, to: 0.8, band: 13 }),
  ];
}

/** The tong claw: a palm and two long thick jaws meeting at red tips, hinged at a cream boss. */
function tong(o: XY, s: number, deg: number): Prim[] {
  const f = T(o, s, deg);
  return [
    pa('base', path(f, 'M-8 -20Q14 -30 36 -16L36 16Q14 30 -8 20Z')),
    sub(pa('base', path(f, 'M28 -18Q66 -32 102 -12L96 2Q62 -10 30 -1Z')), 0.5),
    sub(pa('base', path(f, 'M28 18Q66 32 102 12L96 -2Q62 10 30 1Z')), 0.5),
    sub(lf('accent', ...f(76, -14), ...f(104, -5), 17), 0.4),
    sub(lf('accent', ...f(76, 14), ...f(104, 5), 17), 0.4),
    sub(ci('second', ...f(30, 0), 8), 0.4),
    lw(path(f, 'M2 -8Q14 -12 22 -6'), 0.6),
  ];
}

/** The hammer claw: a heavy palm and two blunt fingers closing into a flat red striking face. */
function hammer(o: XY, s: number, deg: number): Prim[] {
  const f = T(o, s, deg);
  return [
    el('base', ...f(18, 0), 32 * s, 27 * s, deg),
    sub(pa('base', path(f, 'M24 -28Q52 -36 72 -26L72 -2L32 -4Q22 -16 24 -28Z')), 0.5),
    sub(pa('base', path(f, 'M24 28Q52 36 72 26L72 2L32 4Q22 16 24 28Z')), 0.5),
    sub(pa('accent', path(f, 'M66 -30Q82 -30 84 -16L84 16Q82 30 66 30Q74 0 66 -30Z')), 0.45),
    lw(path(f, 'M2 -12Q14 -4 8 12'), 0.6),
    sub(el('second', ...f(10, 12), 12 * s, 8 * s, deg), 0.4),
  ];
}

/**
 * The carapace (front view): a wide shell with an H-groove, a rim seam, teeth along the
 * front-side margins (spikes on the crusher), a cream underside and mouthparts.
 */
function body(w: number, h: number, spikes: boolean): Prim[] {
  const out: Prim[] = [
    pa(
      'base',
      `M${-w} -78C${-w - 6} ${-78 - h * 1.3} ${w + 6} ${-78 - h * 1.3} ${w} -78Q${w * 0.92} -48 0 -46Q${-w * 0.92} -48 ${-w} -78Z`,
    ),
  ];
  const top = -78 - h;
  for (const d of [-1, 1]) {
    // Margin teeth from the eye notch down the front-side rim.
    const n = spikes ? 2 : 3;
    for (let i = 0; i < n; i++) {
      const t = (i + 0.6) / (n + 0.4);
      const x = d * w * (0.42 + 0.58 * t);
      const y = top + h * 0.08 + (h * 0.95 + 4) * t * t;
      const L = spikes ? 21 : 11;
      out.push(
        sub(
          po(
            spikes && i % 2 === 0 ? 'extra' : 'base',
            r1(x - 7),
            r1(y + 6),
            r1(x + d * L),
            r1(y - L * 0.5),
            r1(x + 7 * d),
            r1(y - 8),
          ),
          0.45,
        ),
      );
    }
  }
  if (spikes)
    for (const x of [-34, 34])
      out.push(sub(po('extra', x - 10, top + 12, x + (x < 0 ? -4 : 4), top - 18, x + 10, top + 12), 0.45));
  out.push(
    lw(`M-22 ${top + 10}Q-12 ${top + h * 0.5} -20 -70`, 0.6),
    lw(`M22 ${top + 10}Q12 ${top + h * 0.5} 20 -70`, 0.6),
    lw(`M-16 ${top + h * 0.5}Q0 ${top + h * 0.56} 16 ${top + h * 0.5}`, 0.6),
    lw(`M${-w * 0.86} -70Q0 -58 ${w * 0.86} -70`, 0.7),
    sub(el('second', 0, -62, 15, 10), 0.45),
  );
  return out;
}

/** Moves a prim `dy` units down (negative: up). */
function shift(q: Prim, dy: number): Prim {
  if (typeof q.d === 'string') return { ...q, d: transformPath(q.d, 1, 0, dy) };
  const d = [...q.d];
  if (q.k === 'poly') for (let i = 1; i < d.length; i += 2) d[i] = (d[i] as number) + dy;
  else if (q.k === 'capsule' || q.k === 'leaf') {
    d[1] = (d[1] as number) + dy;
    d[3] = (d[3] as number) + dy;
  } else d[1] = (d[1] as number) + dy;
  return { ...q, d };
}

/**
 * A walking leg (front view): a femur out to a knee, a tibia down to a pointed dark tip. Two
 * clean segments, no knee knobs, so the leg row stays readable at icon size.
 */
const leg = (hip: XY, knee: XY, tip: XY, r: number): Prim[] => [
  ca('base', ...hip, ...knee, r, r * 0.9),
  sub(
    ca('base', ...knee, r1((knee[0] + tip[0] * 2) / 3), r1((knee[1] + tip[1] * 2) / 3), r * 0.9, r * 0.75),
    0.45,
  ),
  sub(lf('extra', r1((knee[0] + tip[0] * 2) / 3), r1((knee[1] + tip[1] * 2) / 3), ...tip, r * 1.5, 0), 0.45),
];

/** Three walking legs fanned on one side (dir 1 right, -1 left): hips, knees and tips as [x, y]. */
const side = (dir: 1 | -1, legs: [XY, XY, XY][], r: number) =>
  legs.flatMap(([h, k, t], i) =>
    leg([dir * h[0], h[1]], [dir * k[0], k[1]], [dir * t[0], t[1]], r * (1 - 0.06 * i)),
  );

/** Eye stalks. */
const stalks = (x: number, y0: number, y1: number) => [
  ca('base', -x, y0, -x - 4, y1, 8.5, 8),
  ca('base', x, y0, x + 4, y1, 8.5, 8),
];

/** Stage 1 legs: short and bent, knees high, tips splayed wide (a crouch). */
const LEGS1: [XY, XY, XY][] = [
  [
    [44, -42],
    [82, -58],
    [100, -2],
  ],
  [
    [46, -32],
    [70, -36],
    [76, -2],
  ],
];

/** Stage 2 legs: long, straddled wide and high, with a clear gap between the pair. */
const LEGS2: [XY, XY, XY][] = [
  [
    [60, -100],
    [122, -136],
    [142, -2],
  ],
  [
    [62, -84],
    [96, -90],
    [88, -2],
  ],
];

/**
 * Stage 1: a small round juvenile crouched low on short bent legs, both claws raised close in a
 * boxer's guard before its face: the hammer fist up in front, the small tong tucked beside it.
 */
const tongpinch = form({
  id: 'tongpinch',
  family,
  plan: 'crustacean',
  cls: 's',
  palette,
  surface: 'chitin',
  batch: 'art2-d',
  pieces: [
    px('legsF', 'legBF', 1, {}, ...side(-1, LEGS1, 8.5)),
    px('legs', 'legBN', 1, {}, ...side(1, LEGS1, 8.5)),
    px('head', 'head', 2, {}, ...stalks(13, -66, -96)),
    px(
      'body',
      'body',
      3,
      {
        belly: { fill: 'second', depth: 0.3 },
        marking: {
          kind: 'dapples',
          fill: 'second',
          n: 5,
          size: 0.08,
          seed: 3,
          area: [0.15, 0.05, 0.85, 0.5],
        },
      },
      ...body(62, 42, false).map((q) => shift(q, 26)),
    ),
    px(
      'tong',
      'armF',
      4,
      { role: 'hook' },
      ...arm([-42, -56], [-84, -66], [-78, -100], 12, false),
      ...tong([-76, -104], 0.62, -82),
    ),
    px(
      'hammer',
      'armN',
      5,
      { role: 'feature' },
      ...arm([42, -54], [88, -64], [80, -100], 14),
      ...hammer([76, -104], 0.8, -100),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [-17, -106],
      [17, -106],
    ],
    size: 22,
  },
  head: [0, -96],
  mouth: [0, -36],
  center: [0, -56],
  motion: motion('breathe', 'strike', 0.5, 0.03),
  anatomy: ['claws', 'legs', 'shell'],
  hook: "a small round crab crouched low in a boxer's guard: a red-faced hammer fist and a red-tipped tong pincer raised before its face",
  k: 1.02,
});

const tongcrusher = form({
  id: 'tongcrusher',
  family,
  plan: 'crustacean',
  cls: 'l',
  palette,
  surface: 'chitin',
  batch: 'art2-d',
  pieces: [
    px('legsF', 'legBF', 1, {}, ...side(-1, LEGS2, 12.5)),
    px('legs', 'legBN', 1, {}, ...side(1, LEGS2, 12.5)),
    px('head', 'head', 2, {}, ...stalks(15, -150, -176)),
    px(
      'body',
      'body',
      3,
      {
        belly: { fill: 'second', depth: 0.3 },
        marking: {
          kind: 'dapples',
          fill: 'second',
          n: 6,
          size: 0.08,
          seed: 5,
          area: [0.12, 0.05, 0.88, 0.45],
        },
      },
      ...body(84, 56, true).map((q) => shift(q, -30)),
      // A raised anvil ridge across the shell: a dark flat-topped boss, the grown shell's mark.
      sub(pa('extra', 'M-44 -150Q-40 -170 -22 -172L22 -172Q40 -170 44 -150Q0 -140 -44 -150Z'), 0.45),
      lw('M-30 -160L30 -160', 0.6),
    ),
    px(
      'tong',
      'armF',
      4,
      { role: 'hook' },
      ...arm([-60, -118], [-104, -128], [-124, -100], 15, false),
      ...tong([-128, -98], 0.85, 172),
    ),
    px(
      'hammer',
      'armN',
      5,
      { role: 'feature' },
      ...arm([56, -124], [98, -172], [70, -214], 17),
      ...hammer([62, -218], 1.05, -166),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [-19, -184],
      [19, -184],
    ],
    size: 30,
  },
  head: [0, -168],
  mouth: [0, -92],
  center: [0, -120],
  motion: motion('breathe', 'strike', 0.4, 0.03),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'risen tall on long straddled legs: a wide spiked shell with an anvil ridge, a huge hammer claw swung over its head and a long tong cocked out to the side',
  k: 0.64,
  dx: 14,
});

export default {
  provenance: provenance('content/families/tongpinch/brief.ts', 'art2-d', 1),
  arts: growingStages([tongpinch, tongcrusher], ['tongclasp', 4, 1, 0, 2, 'm']),
} satisfies FormArtModule;
