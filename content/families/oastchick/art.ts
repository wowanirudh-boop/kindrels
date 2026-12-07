import type { ArtPiece, FormArtModule, Prim } from '../../../src/contracts/art';
import { ca, ci, claws, el, form, limb, lw, mk, motion, pa, pc, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'oastchick';
/** Soot-dark scaly hide, fired-clay terracotta belly, beak and cowl casque, ember glow, coal-yellow sparks. */
const fire = { base: '#3F302C', second: '#C8693E', accent: '#FF5A1F', extra: '#FFC23D' };
/** The storm branch: slate hide, pale clay belly, beak and casque, electric yellow, a white-hot spark. */
const volt = { base: '#3E4A5C', second: '#B99A74', accent: '#FFE14A', extra: '#EEF8FF' };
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
    out.push(sub(ca('base', wr[0], wr[1], tip[0], tip[1], 6.2, 5.8), 0.4));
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
 * The casque: a tall hollow cowl like an oast-house roof cowl, rising from the crown and hooding
 * back to an open vent that glows. `l` is its height; `fork` splits it into two prongs.
 */
function casque(x: number, y: number, s: number, l: number, fork = false): Prim[] {
  const f: XY = [x + 12 * s, y - 14 * s];
  const b: XY = [x - 18 * s, y - 16 * s];
  const top: XY = [x - 2 * s, y - 16 * s - l];
  const lip: XY = [top[0] - l * 0.5, top[1] + l * 0.26];
  const shape = fork
    ? `M${P(f)}L${P([top[0] + l * 0.3, top[1] - l * 0.1])}L${P([top[0] + l * 0.08, top[1] + l * 0.28])}L${P([top[0] - l * 0.06, top[1] - l * 0.22])}L${P(lip)}L${P([b[0] - 4, b[1] - l * 0.38])}L${P(b)}Z`
    : `M${P(f)}C${P([f[0] + 2, f[1] - l * 0.7])} ${P([top[0] + l * 0.2, top[1]])} ${P(top)}Q${P([top[0] - l * 0.4, top[1] - l * 0.04])} ${P(lip)}L${P([lip[0] + l * 0.06, lip[1] + l * 0.28])}Q${P([b[0] - 2, b[1] - l * 0.2])} ${P(b)}Z`;
  const vent: XY = [lip[0] + l * 0.06, lip[1] + l * 0.13];
  return [
    pa('second', shape),
    sub(el('accent', r1(vent[0]), r1(vent[1]), r1(Math.max(6, l * 0.12)), r1(Math.max(7, l * 0.2)), 10), 0.4),
    lw(`M${P([f[0] - 6, f[1] - 6])}Q${P([f[0] - 4, f[1] - l * 0.6])} ${P([top[0] - 2, top[1] + 10])}`, 0.6),
  ];
}

/** Embers rising from the vent: teardrop sparks drifting up and back, smaller as they rise. */
function embers(x: number, y: number, n: number, l: number): Prim[] {
  const out: Prim[] = [];
  for (let i = 0; i < n; i++) {
    const bx = x - i * l * 0.7;
    const by = y - i * l * 0.75;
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
    sub(el('accent', x, y, 15, 12, i % 2 ? 10 : -10), 0.45),
    mk(el('extra', x + 2, y + 2, 7, 5)),
  ]);

/* Oastchick: a scaly hatchling crouched beside its half eggshell, a small casque bump on its crown. */
const oastchick = form({
  id: 'oastchick',
  family,
  batch: 'P10',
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
    px(
      'body',
      'body',
      4,
      { belly: { fill: 'second', depth: 0.34 } },
      el('base', -4, -58, 42, 30, -14),
    ),
    pc('legs', 'legBN', 5, ...leg([-14, -52], [12, -36], [-4, -16], 16, 32)),
    pc('arm', 'armN', 6, ...arm([30, -66], [46, -44], [62, -40], 8)),
    px('casque', 'crest', 7, { surface: 'glossy', role: 'hook' }, ...casque(60, -104, 1.05, 24)),
    px('head', 'head', 8, {}, ...head([30, -74], 60, -104, 1.05)),
  ],
  eyes: { style: 'round', at: [[54, -112], [70, -114]], size: 21, iris: 'accent' },
  head: [60, -104],
  mouth: [104, -98],
  center: [-4, -58],
  motion: motion('bob', 'pounce', 0.55, 0.04),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a small terracotta cowl bump on a scaly hatchling crouched by its half eggshell',
});

/* Oastrunner: a long, level sprinter, neck stretched forward, stiff tail straight out behind. */
const oastrunner = form({
  id: 'oastrunner',
  family,
  batch: 'P10',
  plan: 'theropod',
  cls: 'm',
  palette: fire,
  surface: 'matte',
  pieces: [
    pc('legsF', 'legBF', 1, ...leg([-22, -100], [-40, -66], [-64, -32], 21, 34)),
    pc(
      'tail',
      'tail1',
      2,
      pa(
        'base',
        tube([
          [-46, -108, 20],
          [-88, -112, 14],
          [-118, -114, 9],
          [-134, -114, 6.5],
        ]),
      ),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.34 } },
      el('base', -8, -106, 56, 32, 4),
    ),
    pc('arm', 'armN', 4, ...arm([30, -100], [42, -80], [58, -78], 8, 0.8)),
    pc('legs', 'legBN', 5, ...leg([6, -98], [40, -78], [28, -24], 21, 36)),
    px('embers', 'crest', 6, { surface: 'gel', role: 'feature' }, ...embers(56, -170, 2, 22)),
    px('casque', 'crest', 7, { surface: 'glossy', role: 'hook' }, ...casque(96, -120, 1, 46)),
    px('head', 'head', 8, {}, ...head([36, -112], 96, -120, 1)),
  ],
  eyes: { style: 'keen', at: [[90, -128], [106, -130]], size: 21, iris: 'accent' },
  head: [96, -120],
  mouth: [142, -114],
  center: [-6, -108],
  motion: motion('breathe', 'lunge', 0.5, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a hollow terracotta cowl casque puffing smoke over a level, neck-forward sprinter',
  k: 0.88,
  dx: 0,
});

/* Oastcrown: a tall adult standing over its ring of glowing coal-eggs, arms spread, casque venting. */
const oastcrown = form({
  id: 'oastcrown',
  family,
  batch: 'P10',
  plan: 'theropod',
  cls: 'l',
  palette: fire,
  surface: 'matte',
  pieces: [
    pc('nest', 'root', 0, ...eggs([-44, -10, 24], -18)),
    pc('legsF', 'legBF', 1, ...leg([-18, -96], [-48, -62], [-62, -24], 22, 40)),
    pc('armF', 'armF', 2, ...arm([-6, -160], [-40, -172], [-70, -166], 8)),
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
    px(
      'body',
      'body',
      4,
      { belly: { fill: 'second', depth: 0.36 } },
      el('base', 0, -132, 40, 56, 18),
    ),
    pc('legs', 'legBN', 5, ...leg([4, -94], [36, -60], [44, -24], 24, 42)),
    pc('eggs', 'root', 6, ...eggs([-26, 8], -12)),
    pc('arm', 'armN', 7, ...arm([22, -158], [56, -170], [86, -160], 9)),
    px('embers', 'crest', 8, { surface: 'gel', role: 'feature' }, ...embers(-4, -238, 3, 24)),
    px('casque', 'crest', 9, { surface: 'glossy', role: 'hook' }, ...casque(36, -196, 1.1, 64)),
    px('head', 'head', 10, {}, ...head([12, -172], 36, -196, 1.1)),
  ],
  eyes: { style: 'keen', at: [[30, -205], [48, -207]], size: 23, iris: 'accent' },
  head: [36, -196],
  mouth: [86, -190],
  center: [0, -132],
  motion: motion('breathe', 'slam', 0.35, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a tall hollow cowl casque venting smoke and embers over a ring of glowing coal-eggs',
  k: 0.86,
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
        [-46, -110, 19],
        [-80, -134, 13],
        [-104, -156, 9],
        [-118, -170, 6.5],
      ]),
    ),
  ),
  px(
    'body',
    'body',
    4,
    { belly: { fill: 'second', depth: 0.34 } },
    el('base', -6, -104, 56, 32, -8),
  ),
  pc('legs', 'legBN', 5, ...leg([-10, -90], [24, -58], [0, -22], 22, 40)),
  pc('arm', 'armN', 6, ...arm([38, -100], [62, -86], [84, -92], 8, 1.2)),
  px(
    'sparks',
    'crest',
    7,
    { surface: 'gel', role: 'feature' },
    pa('accent', 'M60 -200L74 -186L66 -184L80 -168L58 -182L66 -184Z'),
    pa('extra', 'M104 -206L100 -186L108 -188L102 -168L116 -192L108 -190Z'),
  ),
  px('casque', 'crest', 8, { surface: 'glossy', role: 'hook' }, ...casque(92, -130, 1.05, 52, true)),
  px('head', 'head', 9, {}, ...head([42, -112], 92, -130, 1.05, 6)),
];

const oastvolt = form({
  id: 'oastvolt',
  family,
  batch: 'P10',
  plan: 'theropod',
  cls: 'l',
  palette: volt,
  surface: 'matte',
  pieces: voltPieces,
  eyes: { style: 'stern', at: [[86, -138], [103, -139]], size: 22, iris: 'accent' },
  head: [92, -130],
  mouth: [140, -120],
  center: [-6, -104],
  motion: motion('breathe', 'strike', 0.45, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a forked hollow casque crackling with yellow-white sparks on a crouched slate dinosaur',
  k: 0.9,
});

export default {
  provenance: provenance('content/families/oastchick/brief.ts', 'P10', 3),
  arts: [oastchick, oastrunner, oastcrown, oastvolt],
} satisfies FormArtModule;
