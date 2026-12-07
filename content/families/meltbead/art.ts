import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  jointLeg,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

const family = 'meltbead';
/** Molten gold body, pale clear glass, ember orange-red, dark brown claws and antenna clubs. */
const palette = { base: '#F2B230', second: '#FFF1CF', accent: '#E8552A', extra: '#6A3A22' };
const mo = motion('breathe', 'slam', 0.35, 0.025);
const glass = { surface: 'glossy' } as const;
const r = Math.round;
type XY = [number, number];

/** A flame tongue from base (x, y) up to height h, half-width w, its tip leaning by `lean`. */
const flame = (fill: 'accent' | 'second', x: number, y: number, h: number, w: number, lean = 0) =>
  sub(
    pa(
      fill,
      `M${x - w} ${y}Q${r(x - w * 1.1)} ${r(y - h * 0.55)} ${x + lean} ${y - h}Q${r(x + w * 1.1)} ${r(y - h * 0.55)} ${x + w} ${y}C${r(x + w)} ${r(y + w * 0.9)} ${r(x - w)} ${r(y + w * 0.9)} ${x - w} ${y}Z`,
    ),
    0.45,
  );

/** The ember: a pale glow, then flame tongues, each [x, h, w, lean], standing on y. */
const ember = (cx: number, y: number, glow: number, tongues: number[][]): Prim[] => [
  mk(el('second', cx, y - glow * 0.5, glow, glow * 0.95)),
  ...tongues.map(([x = 0, h = 0, w = 0, l = 0]) => flame('accent', cx + x, y, h, w, l)),
  flame('second', cx + 1, y + 2, r((tongues[0]?.[1] ?? 40) * 0.5), r((tongues[0]?.[2] ?? 12) * 0.5), 2),
];

/**
 * A tortoise-beetle shield as a glass dome: the clear outline `d`, the gold body dome seen through
 * it (a clipped patch), glass glints and seams.
 */
/** Elytra and pronotum seams on the gold body seen through the glass. */
function seams(g: Prim): Prim[] {
  const [x = 0, y = 0, rx = 0, ry = 0] = g.d as number[];
  return [
    lw(
      `M${r(x + rx * 0.45)} ${r(y - ry * 0.85)}Q${r(x + rx * 0.62)} ${r(y - ry * 0.4)} ${r(x + rx * 0.56)} ${y}`,
      0.7,
    ),
    lw(
      `M${r(x - rx * 0.9)} ${r(y - ry * 0.25)}Q${r(x - rx * 0.2)} ${r(y - ry * 0.5)} ${r(x + rx * 0.45)} ${r(y - ry * 0.3)}`,
      0.6,
    ),
  ];
}

const dome = (d: string, gold: Prim, glints: string[]): Prim[] => [
  pa('second', d),
  mk(gold),
  ...seams(gold),
  ...glints.map((g) => lw(g, 0.7)),
];

/** Legs on one side: hips along y = hy at xs; each leg reaches out by `reach` (front forward). */
function legs(xs: number[], hy: number, reach: number, rad: number): Prim[] {
  return xs.flatMap((x, i) => {
    const d = i === 0 ? 1 : i === xs.length - 1 ? -1 : 0.3;
    const knee: XY = [r(x + d * reach * 0.75), r(hy * 0.5)];
    const foot: XY = [r(x + d * reach), -5];
    return jointLeg('base', [[x, hy], knee, foot], rad, { hook: 'extra', knees: true });
  });
}

/** An elbowed, clubbed antenna: a short scape up to the elbow, a stalk forward, three dark beads. */
const antenna = (x: number, y: number, ex: number, ey: number, tx: number, ty: number): Prim[] => [
  ca('base', x, y, ex, ey, 6, 5),
  sub(ca('base', ex, ey, tx, ty, 5, 5), 0.45),
  ...[0.6, 0.8, 1].map((t, i) =>
    sub(ci('extra', r(ex + (tx - ex) * t), r(ey + (ty - ey) * t), 5.5 + i * 0.8), 0.45),
  ),
];

/** The beetle head under the shield front: a gold head, a clypeus plate, mandibles. */
const head = (x: number, y: number, s: number): Prim[] => [
  el('base', x, y, s, s * 0.8, -8),
  sub(el('base', r(x + s * 0.62), r(y + s * 0.3), s * 0.42, s * 0.3, -20), 0.45),
  ...claws(
    'extra',
    [
      [r(x + s * 0.86), r(y + s * 0.5)],
      [r(x + s * 0.66), r(y + s * 0.7)],
    ],
    r(s * 0.42),
    40,
    0.6,
  ),
];

/** The underbody between the legs (thorax and abdomen), so the legs are rooted. */
const under = (x0: number, x1: number, y: number) =>
  pc('under', 'body', 2, el('base', r((x0 + x1) / 2), y, r((x1 - x0) / 2), 16));

const meltbead = form({
  id: 'meltbead',
  family,
  plan: 'shelled',
  cls: 'xs',
  palette,
  batch: 'P09',
  pieces: [
    pc('antF', 'head', 1, ...antenna(80, -74, 92, -100, 116, -108)),
    pc('legsF', 'legFF', 1, ...legs([36, 0, -36], -40, 26, 5)),
    under(-48, 58, -40),
    pc('head', 'head', 2, ...head(76, -56, 31)),
    px(
      'dome',
      'body',
      3,
      { ...glass, role: 'hook' },
      ...dome(
        'M-66 -50C-90 -110 -54 -176 0 -176C54 -176 90 -110 66 -50Q0 -34 -66 -50Z',
        el('base', 0, -66, 66, 56),
        ['M-54 -104Q-50 -142 -20 -158', 'M-42 -128Q-40 -142 -30 -148'],
      ),
      ...ember(0, -86, 30, [[0, 56, 15, 4]]),
    ),
    pc('legs', 'legFN', 4, ...legs([44, 6, -30], -38, 28, 5.5)),
    pc('ant', 'head', 5, ...antenna(92, -78, 106, -104, 132, -106)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [76, -64],
      [94, -64],
    ],
    size: 18,
  },
  head: [78, -56],
  mouth: [104, -38],
  center: [0, -100],
  k: 1.05,
  dx: -34,
  motion: mo,
  anatomy: ['shell', 'legs'],
  hook: 'a round bead of clear glass with a gold body and a small ember glowing inside, on six jointed legs',
});

const meltdome = form({
  id: 'meltdome',
  family,
  plan: 'shelled',
  cls: 's',
  palette,
  batch: 'P09',
  pieces: [
    pc('antF', 'head', 1, ...antenna(96, -64, 104, -90, 124, -100)),
    pc('legsF', 'legFF', 1, ...legs([50, 4, -46], -42, 28, 5.5)),
    under(-70, 80, -42),
    pc('head', 'head', 2, ...head(94, -54, 31)),
    px(
      'dome',
      'body',
      3,
      { ...glass, role: 'hook' },
      ...dome(
        'M-92 -44C-92 -60 -84 -66 -74 -72C-68 -140 -36 -160 0 -160C36 -160 68 -140 74 -72C84 -66 90 -60 90 -44Q0 -30 -92 -44Z',
        el('base', 0, -64, 70, 72),
        ['M-60 -112Q-50 -138 -24 -146', 'M-84 -72Q0 -58 84 -72'],
      ),
      mk(ci('extra', -78, -56, 6)),
      mk(ci('extra', 78, -56, 6)),
      mk(ci('extra', -58, -50, 6)),
      ...ember(0, -84, 32, [
        [-14, 42, 12, -6],
        [2, 62, 15, 4],
      ]),
    ),
    pc('legs', 'legFN', 4, ...legs([58, 12, -40], -40, 30, 6)),
    pc('ant', 'head', 5, ...antenna(108, -68, 118, -94, 136, -100)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [94, -64],
      [112, -64],
    ],
    size: 18,
  },
  head: [98, -54],
  mouth: [124, -36],
  center: [0, -96],
  dx: -24,
  motion: mo,
  anatomy: ['shell', 'legs'],
  hook: 'a wide glass dome with a spotted clear flange rim around a gold body and a two-tongued ember',
});

/** The vented crown: a stepped gold plate on the dome top with three dark vent slits. */
const crown = (x: number, y: number): Prim[] => [
  po(
    'base',
    x - 44,
    y,
    x - 36,
    y - 14,
    x - 24,
    y - 14,
    x - 20,
    y - 26,
    x + 20,
    y - 26,
    x + 24,
    y - 14,
    x + 36,
    y - 14,
    x + 44,
    y,
  ),
  sub(rr4(x, y - 30), 0.45),
  ...[-14, 0, 14].map((o) => sub(ca('extra', x + o, y - 8, x + o, y - 18, 5, 5), 0.4)),
];
const rr4 = (x: number, y: number) => el('base', x, y, 12, 8);

const meltlantern = form({
  id: 'meltlantern',
  family,
  plan: 'shelled',
  cls: 'm',
  palette,
  batch: 'P09',
  pieces: [
    pc('antF', 'head', 1, ...antenna(92, -82, 100, -108, 118, -122)),
    pc('legsF', 'legFF', 1, ...legs([50, 4, -46], -54, 30, 6)),
    under(-70, 80, -54),
    pc('head', 'head', 2, ...head(88, -68, 33)),
    px('crown', 'body', 2, { role: 'feature' }, ...crown(0, -196), lw('M-30 -206L30 -206', 0.6)),
    px(
      'dome',
      'body',
      3,
      { ...glass, role: 'hook' },
      ...dome(
        'M-92 -58C-92 -72 -80 -78 -72 -84C-80 -150 -48 -200 0 -200C48 -200 80 -150 72 -84C80 -78 92 -72 92 -58Q0 -42 -92 -58Z',
        el('base', 0, -78, 70, 66),
        ['M-54 -130Q-48 -170 -20 -186', 'M-76 -84Q0 -70 76 -84', 'M-40 -158Q-36 -172 -28 -178'],
      ),
      mk(ci('extra', -78, -66, 6)),
      mk(ci('extra', 78, -66, 6)),
      ...ember(0, -100, 40, [
        [-18, 48, 12, -8],
        [18, 50, 12, 8],
        [0, 76, 16, 2],
      ]),
    ),
    pc('legs', 'legFN', 4, ...legs([56, 10, -42], -52, 32, 6.5)),
    pc('ant', 'head', 5, ...antenna(104, -86, 116, -112, 136, -120)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [88, -78],
      [107, -78],
    ],
    size: 18,
  },
  head: [90, -70],
  mouth: [118, -48],
  center: [0, -120],
  dx: -16,
  motion: mo,
  anatomy: ['shell', 'legs'],
  hook: 'a tall glass lantern dome over a gold body, holding a three-tongued flame under a vented crown',
});

export default {
  provenance: provenance('content/families/meltbead/brief.ts', 'P09', 1),
  arts: [meltbead, meltdome, meltlantern],
} satisfies FormArtModule;
