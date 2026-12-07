import type { FormArtModule, PaletteSlot, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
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
  scarBrow,
  sub,
  tube,
  wraps,
} from '../../art/plans/kit';

const family = 'clackpip';
/** Steel-blue armour, pale steel underside, pale star gold, indigo ring bands. */
const palette = { base: '#5B7DAA', second: '#E2E9F2', accent: '#FFE69A', extra: '#2F2F72' };
/** The reef branch: a warmer sea-blue shell, coral knuckles. */
const reef = { base: '#4E86AE', second: '#E4EEF2', accent: '#F07A5E', extra: '#2C4F7A' };

type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/** An n-point star burst centred at (x, y). */
function star(x: number, y: number, r: number, n = 4, fill: PaletteSlot = 'accent', inner = 0.38): Prim {
  const d: number[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (i * Math.PI) / n - Math.PI / 2;
    const rr = i % 2 ? r * inner : r;
    d.push(r1(x + Math.cos(a) * rr), r1(y + Math.sin(a) * rr));
  }
  return po(fill, ...d);
}

/** Abdomen: segments from the tail forward, each overlapping the one behind with a seam. */
function abdomen(segs: [number, number, number, number][], fill: PaletteSlot = 'base'): Prim[] {
  return segs.map(([x, y, rx, ry], i) =>
    i === 0 ? el(fill, x, y, rx, ry) : sub(el(fill, x, y, rx, ry), 0.5),
  );
}

/** Swimmerets: small paddles hanging under the abdomen segments. */
const swimmerets = (at: XY[], len: number, fill: PaletteSlot = 'second') =>
  at.map(([x, y]) => sub(lf(fill, x, y, x - len * 0.35, y + len, Math.max(10, len * 0.55), -2), 0.45));

/** Tail fan: a central telson and two uropods with ray lines, rooted at (x, y), pointing at angle a. */
function tailFan(x: number, y: number, len: number, a: number, w: number, rays = true): Prim[] {
  const out: Prim[] = [];
  const lines: Prim[] = [];
  for (const [da, l] of [
    [-28, 0.92],
    [28, 0.92],
    [0, 1],
  ] as const) {
    const t = ((a + da) * Math.PI) / 180;
    const tx = r1(x + Math.cos(t) * len * l);
    const ty = r1(y + Math.sin(t) * len * l);
    out.push(out.length === 0 ? lf('base', x, y, tx, ty, w, 0) : sub(lf('base', x, y, tx, ty, w, 0), 0.45));
    if (rays && da !== 0)
      lines.push(
        lw(
          `M${r1(x + (tx - x) * 0.3)} ${r1(y + (ty - y) * 0.3)}L${r1(x + (tx - x) * 0.85)} ${r1(y + (ty - y) * 0.85)}`,
          0.6,
        ),
      );
  }
  return [...out, ...lines];
}

/** A curved whip (antenna) along a smooth centre line. */
const whip = (fill: PaletteSlot, pts: [number, number, number][]) => pa(fill, tube(pts));

/** A snapping claw: carpus, banded wrist, palm with a bevel, a hinged finger and a fixed finger. */
interface ClawSpec {
  /** Shoulder (where the arm leaves the carapace) and wrist. */
  sh: XY;
  wr: XY;
  /** Palm centre, half-length, half-height, rotation. */
  palm: [number, number, number, number, number];
  /** Upper (movable) finger and fixed finger: base, tip, width, bend. */
  top: [number, number, number, number, number, number];
  low: [number, number, number, number, number, number];
  arm: number;
  rings?: number;
  rivets?: XY[];
  star?: [number, number, number, number];
  fill?: PaletteSlot;
}
function claw(c: ClawSpec): Prim[] {
  const f = c.fill ?? 'base';
  const [cx, cy, rx, ry, rot] = c.palm;
  const t = (rot * Math.PI) / 180;
  const R = (u: number, v: number): XY => [
    r1(cx + u * Math.cos(t) - v * Math.sin(t)),
    r1(cy + u * Math.sin(t) + v * Math.cos(t)),
  ];
  const out: Prim[] = [ca(f, c.sh[0], c.sh[1], c.wr[0], c.wr[1], c.arm, c.arm * 0.85)];
  for (let i = 0; i < (c.rings ?? 0); i++) {
    const k = 0.74 + i * 0.2;
    out.push(
      sub(
        el(
          'accent',
          r1(c.sh[0] + (c.wr[0] - c.sh[0]) * k),
          r1(c.sh[1] + (c.wr[1] - c.sh[1]) * k),
          r1(Math.max(6, c.arm * 0.42)),
          r1(c.arm * 1.1),
          r1((Math.atan2(c.wr[1] - c.sh[1], c.wr[0] - c.sh[0]) * 180) / Math.PI),
        ),
        0.45,
      ),
    );
  }
  out.push(sub(lf(f, c.low[0], c.low[1], c.low[2], c.low[3], c.low[4], c.low[5]), 0.5));
  out.push(sub(el(f, cx, cy, rx, ry, rot), 0.55));
  out.push(sub(el('second', ...R(rx * 0.06, ry * 0.36), r1(rx * 0.74), r1(ry * 0.42), rot), 0.4));
  const a = R(-rx * 0.62, -ry * 0.42);
  const b = R(rx * 0.55, -ry * 0.5);
  out.push(lw(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`, 0.7));
  out.push(sub(lf(f, c.top[0], c.top[1], c.top[2], c.top[3], c.top[4], c.top[5]), 0.5));
  out.push(sub(ci(f, c.top[0], c.top[1], r1(Math.max(6, c.top[4] * 0.36))), 0.45));
  for (const [x, y] of c.rivets ?? []) out.push(sub(ci('second', x, y, 5.5), 0.4));
  if (c.star) out.push(sub(star(c.star[0], c.star[1], c.star[2], c.star[3]), 0.45));
  return out;
}

/** A closed boxer fist: a round palm, the finger folded down over the front, a coral knuckle pad. */
function fist(cx: number, cy: number, rx: number, ry: number, rot: number): Prim[] {
  const t = (rot * Math.PI) / 180;
  const R = (u: number, v: number): XY => [
    r1(cx + u * Math.cos(t) - v * Math.sin(t)),
    r1(cy + u * Math.sin(t) + v * Math.cos(t)),
  ];
  const k1 = R(rx * 0.55, -ry * 0.5);
  const k2 = R(rx * 0.62, ry * 0.5);
  return [
    sub(el('base', cx, cy, rx, ry, rot), 0.55),
    sub(el('accent', ...R(rx * 0.62, 0), r1(rx * 0.42), r1(ry * 0.82), rot), 0.45),
    sub(lf('base', ...R(-rx * 0.45, -ry * 0.8), ...R(rx * 0.9, ry * 0.1), r1(ry * 0.55), -6), 0.45),
    sub(ci('base', ...R(-rx * 0.45, -ry * 0.72), r1(Math.max(6, ry * 0.24))), 0.45),
    lw(`M${k1[0]} ${k1[1]}L${k2[0]} ${k2[1]}`, 0.6),
    lw(`M${R(-rx * 0.7, ry * 0.2).join(' ')}L${R(rx * 0.1, ry * 0.45).join(' ')}`, 0.6),
  ];
}

/** Dorsal spines: pale steel thorns standing up and back along the top of the shell, one per point. */
const spines = (at: XY[], h: number): Prim[] =>
  at.map(([x, y]) => po('second', x - 8, y + 4, x + 7, y + 2, r1(x - 6), r1(y - h)));

/** Walking legs: hip, raised knee, ankle, foot; near legs end in a pale dactyl hook. */
const legs = (fill: PaletteSlot, list: XY[][], r: number, hook = false): Prim[] =>
  list.flatMap((pts) => jointLeg(fill, pts, r, hook ? { hook: 'second' } : {}));

const clackpip = form({
  id: 'clackpip',
  family,
  plan: 'crustacean',
  surface: 'chitin',
  cls: 'xs',
  palette,
  batch: 'P02',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...legs(
        'base',
        [
          [
            [-12, -50],
            [-30, -36],
            [-34, -7],
          ],
        ],
        6,
      ),
    ),
    pc(
      'clawF',
      'armF',
      2,
      ca('base', 32, -54, 48, -40, 7, 6),
      el('base', 60, -38, 14, 11, -10),
      sub(lf('base', 66, -44, 84, -38, 11, -3), 0.45),
    ),
    pc(
      'feelers',
      'head',
      2,
      whip('base', [
        [24, -106, 6],
        [10, -132, 5.5],
        [-24, -150, 5],
        [-64, -152, 5],
      ]),
    ),
    pc('fan', 'tail1', 3, ...tailFan(-56, -30, 30, 40, 20)),
    pc(
      'abdomen',
      'body',
      4,
      ...abdomen([
        [-62, -38, 15, 15],
        [-58, -60, 20, 20],
        [-34, -74, 24, 25],
      ]),
    ),
    px(
      'carapace',
      'body',
      5,
      {
        belly: { fill: 'second', depth: 0.3 },
        marking: { kind: 'spots', fill: 'accent', n: 4, size: 0.07, seed: 3, area: [0.05, 0.05, 0.55, 0.45] },
      },
      el('base', 2, -80, 42, 38),
      sub(lf('base', 30, -110, 62, -103, 12, -2), 0.45),
      lw('M-28 -102Q-14 -84 -22 -58', 0.7),
    ),
    pc(
      'legs',
      'legBN',
      6,
      ...legs(
        'base',
        [
          [
            [-18, -46],
            [-30, -28],
            [-24, -5],
          ],
          [
            [6, -44],
            [26, -30],
            [26, -5],
          ],
        ],
        6,
        true,
      ),
    ),
    pc(
      'antennules',
      'head',
      7,
      whip('second', [
        [36, -108, 6],
        [48, -130, 5.5],
        [70, -140, 5],
      ]),
    ),
    px(
      'claw',
      'armN',
      8,
      { role: 'hook' },
      ...claw({
        sh: [26, -64],
        wr: [54, -70],
        arm: 10,
        palm: [76, -74, 25, 19, -8],
        top: [86, -90, 110, -80, 15, -8],
        low: [92, -62, 110, -70, 12, 3],
        star: [113, -86, 11, 4],
      }),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [22, -90],
      [42, -92],
    ],
    size: 28,
    iris: 'extra',
  },
  head: [30, -86],
  mouth: [48, -62],
  center: [-14, -72],
  dx: -4,
  motion: motion('breathe', 'strike', 0.5, 0.03),
  anatomy: ['claws', 'legs', 'shell', 'tail'],
  hook: 'one oversized steel snapping claw with a star-flash at its tip',
});

const clackstar = form({
  id: 'clackstar',
  family,
  plan: 'crustacean',
  surface: 'chitin',
  cls: 's',
  palette,
  batch: 'P02',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...legs(
        'base',
        [
          [
            [-28, -56],
            [-48, -44],
            [-52, -6],
          ],
        ],
        6,
      ),
    ),
    pc(
      'clawF',
      'armF',
      2,
      ca('base', 30, -66, 50, -50, 7, 6),
      el('base', 64, -48, 16, 11, -8),
      sub(lf('base', 72, -54, 92, -48, 11, -3), 0.45),
    ),
    pc(
      'feelers',
      'head',
      2,
      whip('base', [
        [24, -110, 6],
        [10, -140, 5.5],
        [-16, -164, 5],
        [-50, -174, 5],
        [-74, -164, 5],
      ]),
    ),
    pc('fan', 'tail1', 3, ...tailFan(-88, -74, 23, 180, 20)),
    px(
      'spines',
      'body',
      3,
      { surface: 'metal', role: 'feature' },
      // Grown: a row of steel thorns along the back, from the carapace to the tail.
      ...spines(
        [
          [-68, -86],
          [-48, -95],
          [-24, -102],
          [0, -116],
          [22, -116],
        ],
        18,
      ),
    ),
    pc(
      'abdomen',
      'body',
      4,
      ...abdomen([
        [-88, -74, 14, 15],
        [-70, -76, 18, 19],
        [-50, -78, 21, 22],
        [-26, -80, 24, 25],
      ]),
    ),
    px(
      'carapace',
      'body',
      5,
      {
        belly: { fill: 'second', depth: 0.3 },
        marking: { kind: 'spots', fill: 'accent', n: 5, size: 0.065, seed: 5, area: [0.05, 0.05, 0.6, 0.45] },
      },
      el('base', 6, -84, 40, 34),
      sub(lf('base', 30, -110, 66, -104, 12, -2), 0.45),
      lw('M-20 -108Q-6 -88 -16 -62', 0.7),
    ),
    pc(
      'legs',
      'legBN',
      6,
      ...legs(
        'base',
        [
          [
            [-16, -54],
            [-36, -38],
            [-32, -8],
          ],
          [
            [8, -52],
            [30, -36],
            [30, -8],
          ],
        ],
        6.5,
        true,
      ),
    ),
    pc(
      'antennules',
      'head',
      7,
      whip('second', [
        [38, -110, 6],
        [52, -134, 5.5],
        [80, -144, 5],
      ]),
    ),
    px(
      'claw',
      'armN',
      8,
      { role: 'hook' },
      ...claw({
        sh: [16, -66],
        wr: [42, -84],
        arm: 13,
        palm: [68, -104, 38, 28, -30],
        top: [80, -132, 114, -128, 22, -10],
        low: [96, -92, 120, -108, 17, 3],
        rings: 2,
        star: [114, -134, 13, 4],
      }),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [6, -106],
      [24, -110],
    ],
    size: 25,
    iris: 'extra',
  },
  head: [32, -90],
  mouth: [50, -66],
  center: [-20, -78],
  dx: -2,
  motion: motion('breathe', 'strike', 0.45, 0.03),
  anatomy: ['claws', 'legs', 'shell', 'tail'],
  hook: 'a bigger ring-banded steel snapping claw half raised, a star-flash at its tip and steel thorns along its back',
});

const clacknova = form({
  id: 'clacknova',
  family,
  plan: 'crustacean',
  surface: 'chitin',
  cls: 'm',
  palette,
  batch: 'P02',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...legs(
        'base',
        [
          [
            [-26, -70],
            [-50, -56],
            [-56, -7],
          ],
        ],
        6.5,
      ),
    ),
    pc(
      'clawF',
      'armF',
      2,
      ca('base', 26, -82, 50, -64, 8, 7),
      el('base', 66, -60, 18, 12, -6),
      sub(lf('base', 74, -66, 96, -60, 12, -3), 0.45),
    ),
    pc(
      'feelers',
      'head',
      2,
      whip('base', [
        [8, -132, 6],
        [-10, -164, 5.5],
        [-40, -186, 5],
        [-80, -188, 5],
        [-104, -170, 5],
      ]),
    ),
    pc('fan', 'tail1', 3, ...tailFan(-86, -22, 25, 178, 22)),
    px(
      'spines',
      'body',
      3,
      { surface: 'metal', role: 'feature' },
      ...spines(
        [
          [-94, -36],
          [-88, -58],
          [-72, -80],
          [-48, -100],
          [-26, -128],
        ],
        18,
      ),
    ),
    pc(
      'abdomen',
      'body',
      4,
      ...abdomen([
        [-84, -26, 14, 14],
        [-78, -46, 17, 18],
        [-62, -64, 20, 21],
        [-38, -80, 24, 25],
      ]),
    ),
    px(
      'carapace',
      'body',
      5,
      {
        belly: { fill: 'second', depth: 0.3 },
        marking: { kind: 'spots', fill: 'accent', n: 6, size: 0.06, seed: 7, area: [0.05, 0.05, 0.6, 0.45] },
      },
      el('base', -2, -98, 42, 36, -18),
      sub(lf('base', 20, -130, 54, -132, 12, -2), 0.45),
      lw('M-34 -112Q-18 -96 -20 -68', 0.7),
      lw('M-18 -128Q-2 -118 6 -96', 0.6),
    ),
    pc(
      'legs',
      'legBN',
      6,
      ...legs(
        'base',
        [
          [
            [-18, -68],
            [-42, -50],
            [-36, -9],
          ],
          [
            [10, -70],
            [36, -50],
            [32, -9],
          ],
        ],
        7,
        true,
      ),
    ),
    pc(
      'antennules',
      'head',
      7,
      whip('second', [
        [22, -128, 6],
        [40, -150, 5.5],
        [66, -158, 5],
      ]),
    ),
    px(
      'claw',
      'armN',
      8,
      { role: 'hook' },
      ...claw({
        sh: [-12, -104],
        wr: [6, -150],
        arm: 15,
        palm: [40, -172, 44, 32, -30],
        top: [58, -206, 98, -200, 24, -10],
        low: [76, -162, 102, -178, 18, 3],
        rings: 2,
        rivets: [
          [20, -176],
          [36, -186],
          [52, -196],
        ],
        star: [98, -206, 18, 8],
      }),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [22, -112],
      [40, -114],
    ],
    size: 22,
    iris: 'extra',
  },
  head: [22, -110],
  mouth: [38, -88],
  center: [-24, -80],
  dx: -2,
  motion: motion('breathe', 'strike', 0.4, 0.025),
  anatomy: ['claws', 'legs', 'shell', 'tail'],
  hook: 'a great riveted steel claw raised overhead, its snap bursting into an eight-point star',
});

const clackfist = form({
  id: 'clackfist',
  family,
  plan: 'crustacean',
  surface: 'chitin',
  cls: 'm',
  palette: reef,
  batch: 'P02',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...legs(
        'base',
        [
          [
            [-26, -76],
            [-50, -60],
            [-56, -7],
          ],
        ],
        6.5,
      ),
    ),
    px(
      'fistF',
      'armF',
      2,
      { role: 'hook' },
      ca('base', 26, -104, 50, -140, 12, 11),
      ...wraps('second', [26, -104], [50, -140], 12, { n: 2, from: 0.35, to: 0.8, band: 11 }),
      ...fist(66, -160, 34, 26, -40),
    ),
    pc(
      'feelers',
      'head',
      2,
      whip('base', [
        [4, -146, 6],
        [-14, -176, 5.5],
        [-44, -194, 5],
        [-76, -190, 5],
      ]),
    ),
    pc(
      'fan',
      'tail1',
      3,
      ...tailFan(-84, -26, 33, 176, 28),
      sub(lf('base', -88, -36, -110, -70, 18, 6), 0.45),
      lw('M-92 -44L-102 -60', 0.6),
    ),
    px(
      'spines',
      'body',
      3,
      { surface: 'metal', role: 'feature' },
      ...spines(
        [
          [-92, -40],
          [-86, -62],
          [-70, -86],
          [-46, -106],
          [-24, -136],
        ],
        18,
      ),
    ),
    pc(
      'abdomen',
      'body',
      4,
      ...abdomen([
        [-82, -30, 14, 14],
        [-76, -50, 17, 18],
        [-60, -70, 20, 21],
        [-36, -86, 24, 25],
      ]),
      ...swimmerets(
        [
          [-60, -48],
          [-42, -64],
          [-20, -72],
        ],
        24,
      ),
    ),
    px(
      'carapace',
      'body',
      5,
      { belly: { fill: 'second', depth: 0.3 } },
      el('base', -2, -106, 42, 36, -22),
      sub(lf('base', 18, -140, 50, -144, 12, -2), 0.45),
      lw('M-34 -120Q-18 -104 -20 -76', 0.7),
      lw('M-18 -136Q-2 -126 6 -104', 0.6),
    ),
    pc(
      'legs',
      'legBN',
      6,
      ...legs(
        'base',
        [
          [
            [-18, -76],
            [-42, -56],
            [-36, -9],
          ],
          [
            [10, -76],
            [36, -56],
            [32, -9],
          ],
        ],
        7,
        true,
      ),
    ),
    pc(
      'antennules',
      'head',
      7,
      whip('second', [
        [20, -138, 6],
        [38, -160, 5.5],
        [62, -168, 5],
      ]),
      // Fighting cue: a heavy scarred brow over the near eye, over the antennule roots.
      ...scarBrow('extra', [28, -118], 15),
    ),
    px(
      'fist',
      'armN',
      8,
      { role: 'hook' },
      // Fighting cue: forearms bound in pale wraps behind the raised fists.
      ca('base', 12, -90, 50, -102, 13, 12),
      ...wraps('second', [12, -90], [50, -102], 13, { n: 2, from: 0.35, to: 0.8, band: 11 }),
      ...fist(80, -106, 35, 28, -8),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [12, -120],
      [30, -124],
    ],
    size: 22,
    iris: 'extra',
  },
  head: [20, -118],
  mouth: [36, -96],
  center: [-24, -86],
  dx: 2,
  motion: motion('sway', 'strike', 0.55, 0.03),
  anatomy: ['claws', 'legs', 'shell', 'tail', 'fins'],
  hook: 'two round boxer fists with coral knuckle pads raised in guard',
});

export default {
  provenance: provenance('content/families/clackpip/brief.ts', 'P02', 1),
  arts: [clackpip, clackstar, clacknova, clackfist],
} satisfies FormArtModule;
