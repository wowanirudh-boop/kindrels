import type { ArtPiece, FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  claws,
  el,
  form,
  lf,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'oastchick';
/** Ember-orange plumage, charcoal legs, beak and quills, a kiln-gold casque, red wattles. */
const fire = { base: '#F08A2C', second: '#2E2628', accent: '#FFC83D', extra: '#D8322A' };
/** The storm branch: the casque turns electric cyan and the wattles crackle blue. */
const volt = { base: '#F08A2C', second: '#2E2628', accent: '#8FE8FF', extra: '#3D7BEB' };
type XY = [number, number];
const r = Math.round;

/**
 * A bird leg: a feathered drumstick tapering into the knee with a fringe of plume locks, a jointed
 * scaly charcoal shank with scute seams, three toes and a hind toe; the inner toe claw becomes a
 * long dagger when `dagger` is set.
 */
function leg(hip: XY, knee: XY, x: number, t: number, toe: number, dagger = 0): Prim[] {
  const s = t * 0.42;
  const at = (f: number): XY => [r(x + (knee[0] - x) * f), r(-10 + (knee[1] + 10) * f)];
  const out: Prim[] = [
    ca('second', knee[0], knee[1], x, -10, s, s * 0.85),
    sub(ca('second', knee[0], knee[1], at(0.55)[0], at(0.55)[1], s * 1.15, s), 0.5),
  ];
  for (const f of [0.22, 0.4, 0.62]) {
    const [ax, ay] = at(f);
    out.push(lw(`M${r(ax - s)} ${ay}l${r(s * 2)} 3`, 0.6));
  }
  out.push(
    sub(ca('base', hip[0], hip[1], knee[0], knee[1] - t * 0.3, t, t * 0.55), 0.55),
    sub(tuft('base', [knee[0] - 2, knee[1] - t * 0.7], [knee[0] - 8, knee[1] + t * 0.55], 3, t * 1.3), 0.5),
    sub(ca('second', x - 4, -9, x - toe * 0.4, -8, 7.5, 7), 0.5),
    ca('second', x, -9, x + toe, -8, 7.5, 7),
    sub(ca('second', x, -8, x + toe * 0.72, -8, 8, 7.5), 0.5),
    ...claws('accent', [[x + toe + 3, -9]], 12, 20, 0.3),
    ...claws('accent', [[x + toe * 0.72 + 3, -8]], dagger || 12, dagger ? 0 : 20, 0.15),
  );
  return out;
}

/** A plume lock hanging back and down from (x, y). */
const lock = (fill: 'base' | 'second', x: number, y: number, l: number, w: number): Prim =>
  tuft(fill, [x, y], [x - l * 0.4, y + l], 3, w);

/** Where the body's lower edge is at x. */
const edge = (cx: number, cy: number, rx: number, ry: number, x: number) =>
  cy + ry * 0.8 * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2));

/** Charcoal plume tips hanging below the body, drawn behind it (their roots are hidden). */
function underPlumes(cx: number, cy: number, rx: number, ry: number, n: number, len: number): Prim[] {
  const out: Prim[] = [];
  for (let i = 0; i < n; i++) {
    const x = cx + rx * (0.4 - (1.25 * i) / (n - 1));
    out.push(lock('second', r(x), r(edge(cx, cy, rx, ry, x) - 10), len, (rx * 1.5) / (n - 1)));
  }
  return out;
}

/**
 * Cassowary plumage: the body mass, then orange hair-like locks over it in two layers (raking back
 * along the back, then a hanging fringe that stops short of the charcoal tips drawn behind).
 */
function plumage(cx: number, cy: number, rx: number, ry: number, n: number, len: number): Prim[] {
  const out: Prim[] = [el('base', cx, cy, rx, ry, 0)];
  for (let i = 0; i < 2; i++) {
    const x = cx + rx * (0.25 - 0.55 * i);
    const y = cy - ry * (0.5 - 0.12 * i);
    out.push(sub(tuft('base', [r(x), r(y)], [r(x - rx * 0.45), r(y + ry * 0.4)], 3, ry * 0.6), 0.5));
  }
  for (let i = 0; i < n; i++) {
    const x = cx + rx * (0.4 - (1.25 * i) / (n - 1));
    out.push(
      sub(lock('base', r(x + 3), r(edge(cx, cy, rx, ry, x) - 16), len * 0.62, (rx * 1.5) / (n - 1)), 0.5),
    );
  }
  return out;
}

/** The rump: a long charcoal-tipped plume cascade hanging back. */
const rump = (x: number, y: number, l: number, w: number): Prim[] => [
  tuft('second', [x, y], [x - l * 0.6, y + l], 4, w),
  sub(tuft('base', [x + 6, y - 6], [x - l * 0.4, y + l * 0.62], 4, w * 0.9), 0.5),
];

/** A long bare-skin neck with skin folds, a plume collar where it meets the body. */
function neck(nb: XY, hx: number, hy: number, h: number, fill: 'base' | 'accent'): Prim[] {
  const tx = hx - h * 0.25;
  const ty = hy + h * 0.35;
  const m = (f: number): XY => [r(nb[0] + (tx - nb[0]) * f), r(nb[1] + (ty - nb[1]) * f)];
  const out: Prim[] = [ca(fill, nb[0], nb[1], r(tx), r(ty), h * 0.52, h * 0.42)];
  if (fill === 'accent')
    for (const f of [0.45, 0.68]) {
      const [x, y] = m(f);
      out.push(lw(`M${x - 8} ${y - 6}q6 6 14 3`, 0.6));
    }
  out.push(
    sub(tuft('base', [nb[0] - 2, nb[1] + h * 0.1], [nb[0] - h * 0.4, nb[1] + h * 0.75], 3, h * 0.95), 0.5),
  );
  return out;
}

/** A rounded feathered head with a charcoal dagger beak and a gape seam. */
function head(hx: number, hy: number, h: number, beak: number): Prim[] {
  const bx = hx + h * 0.7;
  return [
    el('base', hx, hy, h, h * 0.84, -6),
    sub(
      pa(
        'second',
        `M${r(bx)} ${r(hy - h * 0.42)}Q${r(bx + beak * 0.6)} ${r(hy - h * 0.32)} ${r(bx + beak)} ${r(hy + h * 0.12)}Q${r(bx + beak * 0.45)} ${r(hy + h * 0.46)} ${r(bx - h * 0.05)} ${r(hy + h * 0.4)}Z`,
      ),
      0.5,
    ),
    lw(`M${r(bx)} ${r(hy + h * 0.02)}L${r(bx + beak * 0.85)} ${r(hy + h * 0.1)}`, 0.7),
  ];
}

/** Two keen eyes placed on the head. */
const eyesAt = (hx: number, hy: number, h: number): [number, number][] => [
  [r(hx - h * 0.12), r(hy - h * 0.22)],
  [r(hx + h * 0.42), r(hy - h * 0.26)],
];

/**
 * The casque: a laterally flat helmet rising from the beak ridge and sweeping back to a flame point;
 * grown casques show a glowing ember core and a growth line along the front edge.
 */
function casque(hx: number, hy: number, h: number, H: number, flame: boolean): Prim[] {
  const fb: XY = [r(hx + h * 0.95), r(hy - h * 0.3)];
  const bb: XY = [r(hx - h * 0.7), r(hy - h * 0.45)];
  const tp: XY = [r(hx - H * 0.2), r(hy - h * 0.6 - H)];
  const P = (x: number, y: number) => `${r(x)} ${r(y)}`;
  const front = `M${P(...fb)}C${P(fb[0] + h * 0.15, fb[1] - H * 0.7)} ${P(tp[0] + h * 0.7, tp[1])} ${P(...tp)}`;
  if (!flame)
    return [
      pa(
        'accent',
        `${front}C${P(tp[0] - h * 0.35, tp[1] + H * 0.15)} ${P(bb[0] - h * 0.2, bb[1] - H * 0.4)} ${P(...bb)}Z`,
      ),
    ];
  // Two flame licks trail from the back edge.
  const p1: XY = [tp[0] - h * 0.75, tp[1] + H * 0.38];
  const n1: XY = [tp[0] - h * 0.05, tp[1] + H * 0.42];
  const p2: XY = [bb[0] - h * 0.65, bb[1] - H * 0.22];
  return [
    pa(
      'accent',
      `${front}Q${P(tp[0] - h * 0.2, tp[1] + H * 0.1)} ${P(...p1)}Q${P(tp[0] - h * 0.25, tp[1] + H * 0.32)} ${P(...n1)}Q${P(n1[0] - h * 0.2, n1[1] + H * 0.25)} ${P(...p2)}Q${P(bb[0] - h * 0.1, bb[1] - H * 0.15)} ${P(...bb)}Z`,
    ),
    lw(
      `M${P(fb[0] - 8, fb[1] - 8)}C${P(fb[0] - 2, fb[1] - H * 0.6)} ${P(tp[0] + h * 0.5, tp[1] + 10)} ${P(tp[0] + 2, tp[1] + 10)}`,
      0.6,
    ),
    lw(
      `M${P(n1[0] + 2, n1[1] + 4)}Q${P(n1[0] + h * 0.3, n1[1] + H * 0.2)} ${P(hx + h * 0.1, hy - h * 0.6)}`,
      0.6,
    ),
  ];
}

/** The storm crest: a low casque whose tip shoots up into a forked zigzag lightning rod. */
function rod(hx: number, hy: number, h: number): Prim[] {
  const [tx, ty] = [r(hx - h * 0.15), r(hy - h * 0.95)];
  return [
    po(
      'accent',
      tx - 10,
      ty + 8,
      tx - 2,
      ty - 18,
      tx - 14,
      ty - 20,
      tx - 2,
      ty - 40,
      tx - 26,
      ty - 60,
      tx,
      ty - 52,
      tx + 6,
      ty - 74,
      tx + 14,
      ty - 40,
      tx + 4,
      ty - 26,
      tx + 16,
      ty - 22,
      tx + 10,
      ty + 8,
    ),
    lw(`M${tx - 4} ${ty - 24}L${tx + 4} ${ty - 37}`, 0.7),
    ...casque(hx, hy, h, h * 0.45, false),
  ];
}

/** Dangling throat wattles. */
const wattles = (x: number, y: number, len: number): Prim[] => [
  lf('extra', x - 6, y, x - 12, y + len, 15, -3),
  sub(lf('extra', x + 5, y - 2, x + 5, y + len * 0.8, 14, 3), 0.5),
];

const oastchick = form({
  id: 'oastchick',
  family,
  plan: 'theropod',
  cls: 's',
  palette: fire,
  surface: 'fur',
  pieces: [
    pc('legsF', 'legBF', 1, ...leg([-30, -82], [-36, -46], -36, 18, 28)),
    pc('tail', 'tail1', 2, ...rump(-58, -110, 46, 34), ...underPlumes(-8, -100, 64, 54, 3, 30)),
    px(
      'body',
      'body',
      3,
      { marking: { kind: 'stripes', fill: 'second', n: 4, size: 0.1, angle: 84 } },
      ...plumage(-8, -100, 64, 54, 3, 30),
    ),
    pc('legs', 'legBN', 4, ...leg([-2, -80], [-8, -46], -6, 20, 30)),
    px('neck', 'body', 5, {}, ...neck([28, -122], 60, -154, 34, 'base')),
    px('casque', 'crest', 6, { surface: 'glossy', role: 'hook' }, ...casque(60, -154, 34, 26, false)),
    px(
      'head',
      'head',
      7,
      { marking: { kind: 'stripes', fill: 'second', n: 2, size: 0.12, angle: 84, area: [0, 0.3, 0.55, 1] } },
      ...head(60, -154, 34, 26),
    ),
  ],
  eyes: { style: 'round', at: eyesAt(60, -154, 34), size: 22, iris: 'accent' },
  head: [60, -154],
  mouth: [108, -152],
  center: [-8, -100],
  motion: motion('bob', 'pounce', 0.55, 0.04),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a stubby ember casque nub on a striped downy chick',
  batch: 'P10',
});

const oastrunner = form({
  id: 'oastrunner',
  legacyOffset: true,
  family,
  plan: 'theropod',
  cls: 'm',
  palette: fire,
  surface: 'fur',
  pieces: [
    pc('legsF', 'legBF', 1, ...leg([-30, -106], [-52, -64], -74, 22, 32)),
    pc('tail', 'tail1', 2, ...rump(-70, -128, 66, 48), ...underPlumes(-12, -120, 72, 48, 4, 40)),
    px('body', 'body', 3, {}, ...plumage(-12, -120, 72, 48, 4, 40)),
    pc('legs', 'legBN', 4, ...leg([-2, -104], [22, -64], 32, 24, 34)),
    px('neck', 'body', 5, { surface: 'glossy' }, ...neck([40, -140], 94, -196, 34, 'accent')),
    px('wattle', 'jaw', 6, { surface: 'glossy', role: 'feature' }, ...wattles(98, -176, 32)),
    px('casque', 'crest', 7, { surface: 'glossy', role: 'hook' }, ...casque(94, -196, 34, 48, true)),
    px('head', 'head', 8, {}, ...head(94, -196, 34, 36)),
  ],
  eyes: { style: 'keen', at: eyesAt(94, -196, 34), size: 23, iris: 'accent' },
  head: [94, -196],
  mouth: [150, -190],
  center: [-12, -120],
  motion: motion('breathe', 'lunge', 0.45, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a growing ember casque swept back like a flame, with red wattles',
  batch: 'P10',
  k: 0.84,
  dx: -8,
});

/** The heavy adult, shared by the fire final and the storm branch. */
function adult(hx: number, hy: number, crest: Prim[], ry = 56): ArtPiece[] {
  return [
    pc('legsF', 'legBF', 1, ...leg([-30, -112], [-44, -62], -40, 28, 36, 20)),
    pc('tail', 'tail1', 2, ...rump(-84, -142, 74, 52), ...underPlumes(-14, -136, 80, ry, 5, 46)),
    px('body', 'body', 3, {}, ...plumage(-14, -136, 80, ry, 5, 46)),
    pc('legs', 'legBN', 4, ...leg([0, -110], [-4, -60], 10, 30, 38, 28)),
    px(
      'quills',
      'body',
      5,
      { surface: 'glossy', role: 'feature' },
      ...[0, 1, 2].map((i) =>
        sub(lf('second', 24 - i * 14, -146 + i * 4, -14 - i * 18, -100 + i * 8, 14, 3), 0.5),
      ),
    ),
    px('neck', 'body', 6, { surface: 'glossy' }, ...neck([36, -152], hx, hy, 36, 'accent')),
    px('wattle', 'jaw', 7, { surface: 'glossy' }, ...wattles(hx + 4, hy + 20, 42)),
    px('casque', 'crest', 8, { surface: 'gel', role: 'hook' }, ...crest),
    px('head', 'head', 9, {}, ...head(hx, hy, 36, 42)),
  ];
}

const oastcrown = form({
  id: 'oastcrown',
  legacyOffset: true,
  family,
  plan: 'theropod',
  cls: 'l',
  palette: fire,
  surface: 'fur',
  pieces: adult(88, -214, casque(88, -214, 36, 60, true)),
  eyes: { style: 'keen', at: eyesAt(88, -214, 36), size: 24, iris: 'accent' },
  head: [88, -214],
  mouth: [144, -208],
  center: [-14, -136],
  motion: motion('breathe', 'slam', 0.35, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a tall glowing kiln-coal casque over black-tipped plumes and a dagger toe claw',
  batch: 'P10',
  k: 0.8,
  dx: 2,
});

const oastvolt = form({
  id: 'oastvolt',
  legacyOffset: true,
  family,
  plan: 'theropod',
  cls: 'l',
  palette: volt,
  surface: 'fur',
  pieces: adult(86, -186, rod(86, -186, 36), 66),
  eyes: { style: 'keen', at: eyesAt(86, -186, 36), size: 24, iris: 'accent' },
  head: [86, -186],
  mouth: [142, -180],
  center: [-14, -136],
  motion: motion('breathe', 'strike', 0.45, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a forked lightning-rod casque over a cyan neck and crackling blue wattles',
  batch: 'P10',
  k: 0.8,
  dx: -2,
});

export default {
  provenance: provenance('content/families/oastchick/brief.ts', 'P10', 1),
  arts: [oastchick, oastrunner, oastcrown, oastvolt],
} satisfies FormArtModule;
