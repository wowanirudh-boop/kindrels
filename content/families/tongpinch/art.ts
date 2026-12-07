import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  form,
  jointLeg,
  lf,
  lw,
  mk,
  motion,
  pa,
  po,
  provenance,
  px,
  sub,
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

/** A thick claw arm: a merus and a carpus, bound in boxer's wraps. */
function arm(sh: XY, el1: XY, wr: XY, r: number, merus = true): Prim[] {
  const m: XY = [r1((sh[0] + el1[0]) / 2), r1((sh[1] + el1[1]) / 2)];
  const a = Math.atan2(el1[1] - sh[1], el1[0] - sh[0]);
  const nx = -Math.sin(a) * r;
  const ny = Math.cos(a) * r;
  return [
    ca('base', ...sh, ...el1, r, r * 0.95),
    sub(ca('base', ...el1, ...wr, r * 0.95, r * 0.85), 0.5),
    // Fighting cue: cream tape bound round the merus and the wrist, as a boxer's wraps.
    ...(merus ? wraps('second', sh, el1, r, { n: 1, from: 0.55, to: 0.55, band: 14 }) : []),
    ...wraps('second', el1, wr, r * 0.9, { n: 1, from: 0.55, to: 0.55, band: 14 }),
  ];
}

/** The tong claw: a palm and two long thick jaws meeting at red tips, hinged at a cream boss. */
function tong(o: XY, s: number, deg: number): Prim[] {
  const f = T(o, s, deg);
  return [
    pa('base', path(f, 'M-8 -20Q14 -30 36 -16L36 16Q14 30 -8 20Z')),
    sub(pa('base', path(f, 'M28 -18Q66 -32 102 -12L96 2Q62 -10 30 -1Z')), 0.5),
    sub(pa('base', path(f, 'M28 18Q66 32 102 12L96 -2Q62 10 30 1Z')), 0.5),
    sub(lf('accent', ...f(78, -14), ...f(104, -5), 14), 0.4),
    sub(lf('accent', ...f(78, 14), ...f(104, 5), 14), 0.4),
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
    const n = 3;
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
    // Fighting cue: an old battle scar slashed across the shell, with a stitch nick.
    lw(`M${r1(-w * 0.56)} ${r1(top + h * 0.24)}L${r1(-w * 0.14)} ${r1(top + h * 0.92)}`, 1.4),
    lw(`M${r1(-w * 0.42)} ${r1(top + h * 0.38)}l-12 8`, 1.2),
  );
  return out;
}

/** A walking leg: femur up to a high knee, tibia down and out, a pointed dark dactyl. */
const leg = (hip: XY, knee: XY, ankle: XY, tip: XY, r: number) => [
  ...jointLeg('base', [hip, knee, ankle], r, { knees: true }),
  sub(lf('extra', ...ankle, ...tip, Math.max(12, r * 1.3), 0), 0.45),
];

/** Three walking legs fanned on one side (dir 1 right, -1 left), spread by `s`. */
const side = (dir: 1 | -1, s: number, r: number) => {
  const X = (x: number) => dir * x * s;
  return [
    ...leg([X(44), -92], [X(88), -126], [X(112), -66], [X(122), -2], r),
    ...leg([X(46), -80], [X(80), -104], [X(96), -52], [X(98), -2], r * 0.94),
    ...leg([X(40), -68], [X(66), -82], [X(74), -40], [X(70), -2], r * 0.88),
  ];
};

/** Eye stalks. */
const stalks = (x: number, y0: number, y1: number) => [
  ca('base', -x, y0, -x - 4, y1, 7, 6),
  ca('base', x, y0, x + 4, y1, 7, 6),
];

const tongpinch = form({
  id: 'tongpinch',
  family,
  plan: 'crustacean',
  cls: 's',
  palette,
  surface: 'chitin',
  batch: 'P14',
  pieces: [
    px('legsF', 'legBF', 1, {}, ...side(-1, 0.9, 8.5)),
    px('legs', 'legBN', 1, {}, ...side(1, 0.9, 8.5)),
    px('head', 'head', 2, {}, ...stalks(12, -112, -140)),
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
          size: 0.07,
          seed: 3,
          area: [0.15, 0.05, 0.85, 0.5],
        },
      },
      ...body(58, 44, false),
    ),
    px(
      'tong',
      'armF',
      4,
      { role: 'hook' },
      ...arm([-36, -84], [-62, -104], [-60, -128], 11, false),
      ...tong([-58, -132], 0.62, -62),
    ),
    px(
      'hammer',
      'armN',
      5,
      { role: 'feature' },
      ...arm([36, -82], [70, -100], [72, -128], 14),
      ...hammer([70, -134], 0.92, -104),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [-17, -144],
      [17, -144],
    ],
    size: 21,
  },
  head: [0, -128],
  mouth: [0, -62],
  center: [0, -84],
  motion: motion('breathe', 'strike', 0.5, 0.03),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'a small round crab with a red-tipped tong pincer and a much bigger blunt hammer claw',
  k: 0.9,
});

const tongcrusher = form({
  id: 'tongcrusher',
  family,
  plan: 'crustacean',
  cls: 'l',
  palette,
  surface: 'chitin',
  batch: 'P14',
  pieces: [
    px('legsF', 'legBF', 1, {}, ...side(-1, 1, 10)),
    px('legs', 'legBN', 1, {}, ...side(1, 1, 10)),
    px('head', 'head', 2, {}, ...stalks(14, -120, -150)),
    px(
      'body',
      'body',
      3,
      {
        belly: { fill: 'second', depth: 0.3 },
        marking: {
          kind: 'dapples',
          fill: 'second',
          n: 8,
          size: 0.06,
          seed: 5,
          area: [0.12, 0.05, 0.88, 0.5],
        },
      },
      ...body(80, 52, true),
    ),
    px(
      'tong',
      'armF',
      4,
      { role: 'hook' },
      ...arm([-50, -84], [-92, -94], [-102, -120], 14, false),
      ...tong([-102, -124], 0.85, -122),
    ),
    px(
      'hammer',
      'armN',
      5,
      { role: 'feature' },
      ...arm([46, -90], [86, -146], [62, -196], 17),
      ...hammer([54, -200], 1.1, -172),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [-19, -154],
      [19, -154],
    ],
    size: 23,
  },
  head: [0, -138],
  mouth: [0, -62],
  center: [0, -90],
  motion: motion('breathe', 'strike', 0.4, 0.03),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'a wide spiked shell, a huge hammer claw raised over its head and a long tong pincer cocked to the side',
  k: 0.84,
  dx: 12,
});

export default {
  provenance: provenance('content/families/tongpinch/brief.ts', 'P14', 1),
  arts: [tongpinch, tongcrusher],
} satisfies FormArtModule;
