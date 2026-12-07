import type { ArtPiece, FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  claws,
  el,
  form,
  lf,
  limb,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  rr,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'oasthatch';
/** Soot-dark scaly hide, fired-clay terracotta belly, beak and cowl casque, ember glow, coal-yellow sparks. */
const fire = { base: '#3F302C', second: '#C8693E', accent: '#FF5A1F', extra: '#FFC23D' };
/**
 * The storm branch keeps the line's soot hide and terracotta belly, beak and casque; the type change
 * rides on the accents only: electric yellow and a white-hot spark.
 */
const volt = { base: '#3F302C', second: '#C8693E', accent: '#FFE14A', extra: '#EEF8FF' };
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;
const P = (p: XY) => `${r1(p[0])} ${r1(p[1])}`;

/** A long running leg: haunch, shin and a long three-toed sole with terracotta claws. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number, fl: number) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.64,
    fill: 'base',
    foot: 'sole',
    footLen: fl,
    toes: 3,
    claws: 'second',
  });

/** A long grasping arm: upper arm, forearm and three long clawed fingers fanned from the wrist. */
function arm(sh: XY, elb: XY, wr: XY, r: number, spread = 1): Prim[] {
  const a = Math.atan2(wr[1] - elb[1], wr[0] - elb[0]);
  const out: Prim[] = [
    ca('base', sh[0], sh[1], elb[0], elb[1], r, r * 0.85),
    sub(ca('base', elb[0], elb[1], wr[0], wr[1], r * 0.85, r * 0.75), 0.45),
  ];
  const tips: XY[] = [];
  for (const d of [-0.5, 0, 0.5]) {
    const g = a + d * spread;
    const tip: XY = [r1(wr[0] + Math.cos(g) * r * 2.4), r1(wr[1] + Math.sin(g) * r * 2.4)];
    out.push(sub(ca('base', wr[0], wr[1], tip[0], tip[1], 6.8, 6.4), 0.4));
    tips.push(tip);
  }
  out.push(...claws('second', tips, r * 1.4, (a * 180) / Math.PI + 30, 0.35));
  return out;
}

/**
 * The head: a neck from `nb`, a short deep skull, a toothless hooked parrot beak in terracotta with
 * a gape seam. `s` scales it; `open` drops the lower bill.
 */
function head(nb: XY, x: number, y: number, s: number, open = 0): Prim[] {
  const bx = x + 18 * s;
  return [
    ca('base', nb[0], nb[1], r1(x - 10 * s), r1(y + 8 * s), 14 * s, 13 * s),
    el('base', x, y, 26 * s, 22 * s, 0),
    sub(
      pa(
        'second',
        `M${P([bx - 4 * s, y - 16 * s])}Q${P([bx + 26 * s, y - 20 * s])} ${P([bx + 30 * s, y + 6 * s])}Q${P([bx + 26 * s, y + 16 * s])} ${P([bx + 20 * s, y + 10 * s])}Q${P([bx + 10 * s, y + 2 * s])} ${P([bx - 6 * s, y + 6 * s])}Z`,
      ),
      0.5,
    ),
    sub(
      pa(
        'second',
        `M${P([bx - 6 * s, y + 8 * s])}Q${P([bx + 10 * s, y + (6 + open) * s])} ${P([bx + 18 * s, y + (12 + open) * s])}Q${P([bx + 8 * s, y + (22 + open) * s])} ${P([bx - 8 * s, y + 18 * s])}Z`,
      ),
      0.5,
    ),
  ];
}

/**
 * The casque: a tall hollow cowl like an oast-house roof cowl, a cone rising from the crown whose
 * top bends back into a hood with a round vent glowing inside; `l` is its height. `fork` makes the
 * storm form's casque: a jagged front edge and a split top.
 */
function casque(x: number, y: number, s: number, l: number, fork = false): Prim[] {
  const u = l / 60;
  const at = (a: number, b: number): string => P([x + a * u - 2 * s, y - 12 * s - b * u]);
  const body = fork
    ? `M${at(12, -4)}L${at(16, 18)}L${at(8, 24)}L${at(16, 40)}L${at(6, 46)}L${at(16, 70)}L${at(-2, 56)}L${at(-10, 72)}L${at(-22, 58)}L${at(-36, 48)}L${at(-32, 30)}L${at(-14, 32)}L${at(-22, -4)}Z`
    : `M${at(12, -4)}Q${at(16, 30)} ${at(10, 46)}Q${at(6, 62)} ${at(-12, 62)}Q${at(-32, 60)} ${at(-38, 46)}L${at(-30, 30)}Q${at(-18, 32)} ${at(-12, 34)}Q${at(-14, 12)} ${at(-22, -4)}Z`;
  const [vx, vy] = [x + -31 * u - 2 * s, y - 12 * s - 40 * u];
  return [
    pa('second', body),
    sub(el('accent', r1(vx), r1(vy), r1(Math.max(6.5, 7 * u)), r1(Math.max(7.5, 12 * u)), 18), 0.4),
    lw(`M${at(4, 2)}Q${at(8, 30)} ${at(2, 48)}`, 0.6),
  ];
}

/** A terracotta throat wattle hanging under the beak (grows from Oastrunner on); `l` is its length. */
function wattle(x: number, y: number, s: number, l: number): Prim[] {
  return [
    sub(
      lf('second', r1(x + 8 * s), r1(y + 14 * s), r1(x + 2 * s), r1(y + 14 * s + l), r1(l * 0.7), -0.25),
      0.45,
    ),
  ];
}

/** Fired-brick scutes: a low row of terracotta blocks along a neck or back line from a to b. */
function bricks(a: XY, b: XY, n: number, w: number, h: number): Prim[] {
  const out: Prim[] = [];
  const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0.5 : i / (n - 1);
    out.push(
      sub(rr('second', r1(a[0] + (b[0] - a[0]) * t), r1(a[1] + (b[1] - a[1]) * t), w, h, 3, r1(ang)), 0.45),
    );
  }
  return out;
}

/** Embers rising from the vent: teardrop sparks drifting up and back, smaller as they rise. */
function embers(x: number, y: number, n: number, l: number, rise = 0.75): Prim[] {
  const out: Prim[] = [];
  for (let i = 0; i < n; i++) {
    const bx = x - i * l * 0.7;
    const by = y - i * l * rise;
    const k = 1 - i * 0.18;
    out.push(
      sub(
        pa(
          i % 2 ? 'extra' : 'accent',
          `M${r1(bx)} ${r1(by)}Q${r1(bx + 9 * k)} ${r1(by - 4 * k)} ${r1(bx + 4 * k)} ${r1(by - l * k)}Q${r1(bx - 3 * k)} ${r1(by - l * 0.55 * k)} ${r1(bx - 7 * k)} ${r1(by - 6 * k)}Q${r1(bx - 5 * k)} ${r1(by + 4 * k)} ${r1(bx)} ${r1(by)}Z`,
        ),
        0.4,
      ),
    );
  }
  return out;
}

/** A broken half eggshell with a zigzag rim. */
const shell = (x: number, s: number): Prim[] => [
  pa(
    'second',
    `M${x - 22 * s} ${-28 * s}L${x - 14 * s} ${-38 * s}L${x - 6 * s} ${-28 * s}L${x + 2 * s} ${-40 * s}L${x + 10 * s} ${-28 * s}L${x + 18 * s} ${-36 * s}L${x + 22 * s} ${-26 * s}Q${x + 24 * s} 0 ${x} 0Q${x - 24 * s} 0 ${x - 22 * s} ${-28 * s}Z`,
  ),
  mk(el('extra', x, -32 * s, 18 * s, 5 * s)),
];

/** Coal-eggs of the nest: glowing ovals with a hot core, each tilted a little. */
const eggs = (xs: number[], y: number): Prim[] =>
  xs.flatMap((x, i) => [
    sub(el('accent', x, y, 16, 13, i % 2 ? 10 : -10), 0.45),
    mk(el('extra', x + 2, y + 2, 9, 6.5)),
  ]);

/* Oasthatch: a scaly hatchling crouched beside its half eggshell, a small casque bump on its crown. */
const oasthatch = form({
  id: 'oasthatch',
  family,
  batch: 'ART2-C',
  plan: 'theropod',
  cls: 's',
  palette: fire,
  surface: 'matte',
  pieces: [
    pc('egg', 'root', 0, ...shell(-84, 1.15)),
    pc('legsF', 'legBF', 1, ...leg([-26, -56], [-4, -40], [-22, -16], 15, 30)),
    pc('armF', 'armF', 2, ...arm([26, -70], [40, -50], [54, -48], 7)),
    pc(
      'tail',
      'tail1',
      3,
      pa(
        'base',
        tube([
          [-34, -66, 15],
          [-70, -88, 11],
          [-100, -110, 7],
          [-114, -122, 5.5],
        ]),
      ),
    ),
    px('body', 'body', 4, { belly: { fill: 'second', depth: 0.34 } }, el('base', -4, -58, 42, 30, -14)),
    pc('legs', 'legBN', 5, ...leg([-14, -52], [12, -36], [-4, -16], 16, 32)),
    pc('arm', 'armN', 6, ...arm([30, -66], [46, -44], [62, -40], 8)),
    px('casque', 'crest', 7, { surface: 'glossy', role: 'hook' }, ...casque(60, -104, 1.05, 24)),
    px('head', 'head', 8, {}, ...head([30, -74], 60, -104, 1.05)),
  ],
  eyes: {
    style: 'round',
    at: [
      [54, -112],
      [70, -114],
    ],
    size: 21,
    iris: 'accent',
  },
  head: [60, -104],
  mouth: [104, -98],
  center: [-4, -58],
  motion: motion('bob', 'pounce', 0.55, 0.04),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a small terracotta cowl bump on a scaly hatchling crouched by its half eggshell',
  dx: 4,
  dy: -2,
});

/* Oastrunner: a long, level sprinter, neck stretched forward, stiff tail straight out behind. */
const oastrunner = form({
  id: 'oastrunner',
  family,
  batch: 'ART2-C',
  plan: 'theropod',
  cls: 'm',
  palette: fire,
  surface: 'matte',
  pieces: [
    pc('legsF', 'legBF', 1, ...leg([-22, -100], [-30, -64], [-42, -30], 21, 34)),
    pc(
      'tail',
      'tail1',
      2,
      pa(
        'base',
        tube([
          [-46, -108, 20],
          [-88, -112, 14],
          [-108, -114, 10],
          [-120, -114, 7],
        ]),
      ),
    ),
    px('body', 'body', 3, { belly: { fill: 'second', depth: 0.34 } }, el('base', -8, -106, 58, 34, 4)),
    pc('arm', 'armN', 4, ...arm([30, -100], [42, -80], [58, -78], 8, 0.8)),
    pc('legs', 'legBN', 5, ...leg([6, -98], [36, -76], [22, -24], 21, 36)),
    px('embers', 'crest', 6, { surface: 'gel', role: 'feature' }, ...embers(50, -150, 2, 22, 0.15)),
    px('casque', 'crest', 7, { surface: 'glossy', role: 'hook' }, ...casque(96, -120, 1, 46)),
    px('head', 'head', 8, {}, ...head([36, -112], 96, -120, 1), ...wattle(96, -120, 1, 32)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [90, -128],
      [106, -130],
    ],
    size: 21,
    iris: 'accent',
  },
  head: [96, -120],
  mouth: [142, -114],
  center: [-6, -108],
  motion: motion('breathe', 'lunge', 0.5, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a hollow terracotta cowl casque puffing embers over a level, neck-forward sprinter',
  k: 0.88,
  dx: 0,
});

/* Oastcrown: a tall adult standing over its ring of glowing coal-eggs, arms spread, casque venting. */
const oastcrown = form({
  id: 'oastcrown',
  family,
  batch: 'ART2-C',
  plan: 'theropod',
  cls: 'l',
  palette: fire,
  surface: 'matte',
  pieces: [
    pc('nest', 'root', 0, ...eggs([-74, -40, 12, 50], -16)),
    pc('legsF', 'legBF', 1, ...leg([-18, -96], [-48, -62], [-62, -24], 22, 40)),
    pc('armF', 'armF', 2, ...arm([-6, -160], [-40, -172], [-70, -166], 8.6)),
    pc(
      'tail',
      'tail1',
      3,
      pa(
        'base',
        tube([
          [-26, -100, 20],
          [-66, -76, 14],
          [-104, -56, 9],
          [-132, -44, 6],
        ]),
      ),
    ),
    px('body', 'body', 4, { belly: { fill: 'second', depth: 0.36 } }, el('base', 0, -132, 40, 56, 18)),
    // Fired-brick scutes down the back of the neck and spine (new on the adult).
    px(
      'scutes',
      'body',
      4,
      { surface: 'glossy', role: 'feature' },
      ...bricks([-26, -178], [-48, -126], 3, 24, 16),
    ),
    pc('legs', 'legBN', 5, ...leg([4, -94], [36, -60], [44, -24], 24, 42)),
    pc('eggs', 'root', 6, ...eggs([-20, 22], -13)),
    pc('arm', 'armN', 7, ...arm([22, -158], [56, -170], [86, -160], 9)),
    px('embers', 'crest', 8, { surface: 'gel', role: 'feature' }, ...embers(-4, -238, 3, 24)),
    px('casque', 'crest', 9, { surface: 'glossy', role: 'hook' }, ...casque(36, -196, 1.1, 64)),
    px('head', 'head', 10, {}, ...head([12, -172], 36, -196, 1.1), ...wattle(36, -196, 1.1, 38)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [30, -205],
      [48, -207],
    ],
    size: 23,
    iris: 'accent',
  },
  head: [36, -196],
  mouth: [86, -190],
  center: [0, -132],
  motion: motion('breathe', 'slam', 0.35, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a tall hollow cowl casque venting smoke and embers over a ring of glowing coal-eggs',
  k: 0.82,
});

/* Oastvolt: crouched to spring, tail stiff and raised, the casque forked and crackling. */
const voltPieces: ArtPiece[] = [
  pc('legsF', 'legBF', 1, ...leg([-26, -92], [4, -64], [-24, -22], 20, 38)),
  pc('armF', 'armF', 2, ...arm([30, -100], [52, -84], [72, -88], 8, 1.2)),
  pc(
    'tail',
    'tail1',
    3,
    pa(
      'base',
      tube([
        [-46, -108, 21],
        [-82, -120, 15],
        [-104, -132, 10],
        [-114, -136, 7.5],
      ]),
    ),
  ),
  px('body', 'body', 4, { belly: { fill: 'second', depth: 0.34 } }, el('base', -6, -104, 58, 36, -8)),
  // Zigzag charge stripes along the raised tail.
  px(
    'charge',
    'tail1',
    4,
    { surface: 'gel', role: 'feature' },
    pa('accent', 'M-52 -136L-70 -122L-60 -120L-80 -102L-52 -118L-62 -121Z'),
    pa('accent', 'M-84 -146L-98 -134L-89 -132L-106 -116L-82 -130L-91 -132Z'),
  ),
  pc('legs', 'legBN', 5, ...leg([-10, -90], [24, -58], [0, -22], 22, 40)),
  pc('arm', 'armN', 6, ...arm([38, -100], [62, -86], [84, -92], 8, 1.2)),
  px(
    'sparks',
    'crest',
    7,
    { surface: 'gel', role: 'feature' },
    pa('accent', 'M40 -200L70 -180L56 -176L76 -152L36 -174L50 -178Z'),
    pa('extra', 'M124 -214L112 -186L126 -186L114 -158L144 -192L130 -192Z'),
  ),
  px('casque', 'crest', 8, { surface: 'glossy', role: 'hook' }, ...casque(92, -130, 1.05, 62, true)),
  px('head', 'head', 9, {}, ...head([42, -112], 92, -130, 1.05, 6), ...wattle(92, -130, 1.05, 36)),
];

const oastvolt = form({
  id: 'oastvolt',
  family,
  batch: 'ART2-C',
  plan: 'theropod',
  cls: 'l',
  palette: volt,
  surface: 'matte',
  pieces: voltPieces,
  eyes: {
    style: 'stern',
    at: [
      [86, -138],
      [103, -139],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [92, -130],
  mouth: [140, -120],
  center: [-6, -104],
  motion: motion('breathe', 'strike', 0.45, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a forked hollow casque crackling with yellow-white sparks on a crouched slate dinosaur',
  k: 0.9,
  dx: -4,
});

export default {
  provenance: provenance('content/families/oasthatch/brief.ts', 'ART2-C', 3),
  arts: [oasthatch, oastrunner, oastcrown, oastvolt],
} satisfies FormArtModule;
