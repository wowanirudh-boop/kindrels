import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  el,
  form,
  lf,
  lw,
  mk,
  motion,
  muzzle,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'muckpad';
/** River blue-grey hide, pale belly, lily green, red lily rim and pink petal tips. */
const palette = { base: '#6E9DB0', second: '#DCE8E4', accent: '#5FA347', extra: '#C2456B' };
const mo = motion('breathe', 'slam', 0.3, 0.025);
const hide = { surface: 'glossy' } as const;
const r = Math.round;
type T = [number, number, number][];

/**
 * A giant rimmed lily pad seen from slightly above: the red outer rim wall, the green top face
 * with the far inner wall, radial veins and a notch at the front.
 */
function pad(cx: number, cy: number, rx: number, ry: number, rim: number, rich = true): Prim[] {
  const veins: Prim[] = [];
  for (const a of rich ? [205, 250, 295, 335] : [215, 270, 325]) {
    const t = (a * Math.PI) / 180;
    veins.push(lw(`M${cx} ${cy}L${r(cx + Math.cos(t) * rx * 0.85)} ${r(cy - Math.sin(t) * ry * 0.85)}`, 0.6));
  }
  return [
    el('extra', cx, cy + rim, rx, ry + 2),
    sub(el('accent', cx, cy, rx, ry), 0.5),
    mk(el('accent', cx, r(cy - ry * 0.55), r(rx * 0.92), Math.max(6, r(ry * 0.4)))),
    ...veins,
    lw(
      `M${cx + r(rx * 0.25)} ${cy + ry + rim - 2}L${cx + r(rx * 0.3)} ${cy + r(ry * 0.4)}L${cx + r(rx * 0.37)} ${cy + ry + rim - 3}`,
      0.9,
    ),
    ...(rich ? [-0.75, -0.4, 0.6, 0.85] : [-0.6, 0, 0.7]).map((u) =>
      lw(
        `M${r(cx + u * rx)} ${r(cy + ry * Math.sqrt(1 - u * u) + 1)}L${r(cx + u * rx)} ${r(cy + ry * Math.sqrt(1 - u * u) + rim)}`,
        0.6,
      ),
    ),
  ];
}

/** A short lily stalk rooting into the back, behind the body's back line. */
const stalk = (x: number, y0: number, y1: number, w: number): Prim[] => [
  ca('accent', x, y0, x + 2, y1, w, w * 0.8),
];

/** Water roots draped from the pad's base over the flank (drawn over the body). */
const roots = (pts: [number, number, number][]) =>
  pc(
    'roots',
    'body',
    4,
    ...pts.map(([x, y, n]) => sub(tuft('accent', [x - 6, y - 4], [x - 14, y + 26], n, n * 9), 0.45)),
  );

/** The manatee body: a tube from tail stock to neck, a pale belly, skin folds. */
const body = (pts: T, folds: string[]) =>
  px(
    'body',
    'body',
    3,
    { ...hide, belly: { fill: 'second', depth: 0.3 } },
    pa('base', tube(pts)),
    ...folds.map((f) => lw(f, 0.6)),
  );

/** A round paddle tail, turned a little towards the viewer, with a centre seam. */
const paddle = (x: number, y: number, rx: number, ry: number, rot: number) =>
  pc(
    'tail',
    'tail1',
    2,
    el('base', x, y, rx, ry, rot),
    lw(`M${r(x + rx * 0.9)} ${y}Q${x} ${r(y + 2)} ${r(x - rx * 0.8)} ${r(y - ry * 0.3)}`, 0.6),
  );

/** A fore flipper: a paddle with three pale nails at its tip. */
const flipper = (
  id: string,
  bone: 'legFN' | 'legFF',
  z: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  w: number,
) =>
  pc(
    id,
    bone,
    z,
    lf('base', x0, y0, x1, y1 + 3, w, 4),
    ...[0, 1, 2].map((i) => sub(el('second', x1 - 4 - i * 8, y1 - 6 + i * 2, 6, 6), 0.4)),
    lw(`M${x0 + 4} ${y0 + 4}Q${r((x0 + x1) / 2)} ${r((y0 + y1) / 2 + 4)} ${x1 - 6} ${y1 - 4}`, 0.6),
  );

/** The head: a rounded skull, a big split upper lip pad with nostrils, a small chin. */
const head = (x: number, y: number, s: number) =>
  px(
    'head',
    'head',
    5,
    hide,
    el('base', x, y, s, s * 0.86, 10),
    ...muzzle('base', r(x + s * 0.74), r(y + s * 0.3), r(s * 0.6), r(s * 0.54), { rot: 14, mouth: false }),
    sub(el('second', r(x + s * 0.5), r(y + s * 0.78), r(s * 0.36), r(s * 0.2), 8), 0.45),
    lw(`M${r(x + s * 0.98)} ${r(y - s * 0.08)}q${r(s * 0.1)} ${r(-s * 0.08)} ${r(s * 0.2)} 0`, 0.8),
    lw(
      `M${r(x + s * 0.9)} ${r(y + s * 0.4)}Q${r(x + s * 0.98)} ${r(y + s * 0.6)} ${r(x + s * 0.9)} ${r(y + s * 0.78)}`,
      0.7,
    ),
    lw(
      `M${r(x + s * 0.4)} ${r(y + s * 0.74)}Q${r(x + s * 0.7)} ${r(y + s * 0.86)} ${r(x + s * 1.02)} ${r(y + s * 0.62)}`,
      0.8,
    ),
  );

const muckpad = form({
  id: 'muckpad',
  legacyOffset: true,
  family,
  plan: 'pinniped',
  cls: 'm',
  palette,
  batch: 'P09',
  pieces: [
    flipper('flipperF', 'legFF', 1, 36, -36, 58, -4, 18),
    paddle(-104, -40, 28, 16, -18),
    body(
      [
        [-82, -38, 14],
        [-50, -46, 30],
        [0, -54, 42],
        [48, -52, 38],
        [78, -50, 30],
      ],
      ['M60 -84Q66 -64 62 -44', 'M-40 -72Q-36 -56 -40 -40'],
    ),
    px('pad', 'crest', 2, { role: 'hook' }, ...stalk(-8, -80, -100, 9), ...pad(-8, -104, 72, 18, 12)),
    roots([[-8, -90, 4]]),
    flipper('flipper', 'legFN', 6, 46, -34, 76, -4, 20),
    head(88, -56, 30),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [88, -66],
      [102, -66],
    ],
    size: 20,
    lid: 0.2,
  },
  head: [88, -56],
  mouth: [116, -36],
  center: [0, -60],
  motion: mo,
  anatomy: ['fins', 'jaws', 'tail'],
  k: 0.92,
  dx: 4,
  hook: 'a giant round lily pad with an upturned red rim and a notch, growing on a river manatee’s back',
});

/** The lily flower: a pale cup of petals with pink tips around a gold-green heart, on a stalk. */
function flower(x: number, y: number, s: number): Prim[] {
  const petals: Prim[] = [];
  for (const [a, l] of [
    [-150, 1],
    [-115, 1.15],
    [-65, 1.15],
    [-30, 1],
    [-90, 1.2],
  ] as const) {
    const t = (a * Math.PI) / 180;
    petals.push(
      sub(lf('second', x, y, r(x + Math.cos(t) * s * l), r(y + Math.sin(t) * s * l), r(s * 0.5), 0), 0.45),
    );
    if (l > 1)
      petals.push(
        sub(
          lf(
            'extra',
            r(x + Math.cos(t) * s * l * 0.5),
            r(y + Math.sin(t) * s * l * 0.5),
            r(x + Math.cos(t) * s * l),
            r(y + Math.sin(t) * s * l),
            r(s * 0.3),
            0,
          ),
          0.4,
        ),
      );
  }
  return [ca('accent', x, y + 2, x - 4, y + 40, 6, 6), el('second', x, y, s * 0.55, s * 0.3), ...petals];
}

const muckbloom = form({
  id: 'muckbloom',
  legacyOffset: true,
  family,
  plan: 'pinniped',
  cls: 'xl',
  palette,
  batch: 'P09',
  pieces: [
    flipper('flipperF', 'legFF', 1, 44, -40, 66, -4, 20),
    paddle(-106, -44, 26, 16, -20),
    body(
      [
        [-88, -42, 15],
        [-54, -52, 36],
        [-4, -62, 52],
        [46, -60, 46],
        [76, -54, 34],
      ],
      ['M58 -92Q66 -70 60 -46', 'M-36 -82Q-30 -60 -36 -42'],
    ),
    px(
      'garden',
      'crest',
      2,
      { role: 'hook' },
      ...stalk(-50, -86, -108, 8),
      ...pad(-50, -112, 52, 13, 10, false),
      ...stalk(18, -100, -122, 9),
      ...pad(20, -126, 70, 17, 12),
    ),
    roots([
      [-50, -96, 3],
      [18, -108, 4],
    ]),
    px('bloom', 'crest', 5, { role: 'feature' }, ...flower(-18, -166, 40)),
    flipper('flipper', 'legFN', 6, 52, -36, 82, -4, 22),
    head(86, -62, 35),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [86, -70],
      [101, -70],
    ],
    size: 20,
    lid: 0.25,
  },
  head: [86, -60],
  mouth: [116, -38],
  center: [-4, -66],
  motion: mo,
  anatomy: ['fins', 'jaws', 'tail'],
  k: 0.9,
  dx: 4,
  hook: 'a garden of rimmed lily pads on a heavy manatee’s back, with a white lily turning pink',
});

export default {
  provenance: provenance('content/families/muckpad/brief.ts', 'P09', 1),
  arts: [muckpad, muckbloom],
} satisfies FormArtModule;
