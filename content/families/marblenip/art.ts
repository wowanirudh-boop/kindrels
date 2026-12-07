import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  form,
  jointLeg,
  lf,
  ln,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'marblenip';
/** Blue-morph shell, cream marble, dark slate tips; orange antennae, later moss green. */
const pal1 = { base: '#4F7FB8', second: '#E4DCCB', accent: '#2B3550', extra: '#E3874A' };
const pal2 = { base: '#4F7FB8', second: '#E4DCCB', accent: '#2B3550', extra: '#6E9A4A' };
const stone = { surface: 'stone' } as const;
type XY = [number, number];

/** A walking leg: jointed segments with knee caps and a dark tarsal hook. */
const leg = (pts: XY[], r: number, far: boolean) =>
  jointLeg(far ? 'accent' : 'base', pts, r, { hook: far ? 'base' : 'accent', knees: true });

/** Moss tufts on stone. */
const moss = (x: number, y: number, w: number) => sub(tuft('extra', [x, y + 4], [x, y - 14], 4, w), 0.45);

/** Eye stalks on top of the front of the shell, and an antenna flicking up and forward. */
const stalks = (x: number, y: number, h: number, ant: 'extra' | 'base') => [
  pa(
    ant,
    tube([
      [x + 18, y + 4, 6.5],
      [x + 40, y - h * 0.9, 6],
      [x + 74, y - h * 1.25, 6],
    ]),
  ),
  ca('base', x - 6, y, x - 10, y - h, 7.5, 7),
  ca('base', x + 12, y + 2, x + 14, y - h + 4, 7.5, 7),
];

/** Splayed legs: each rises out from the shell to a high knee, then angles down and out. */
type Leg = [XY, XY, XY, XY];
const legSet = (set: Leg[], r: number, far: boolean) => set.flatMap((p) => leg(p, r, far));

/** The low, wide, faceted carapace with marble veins (scaled about its centre). */
const shell = (cx: number, cy: number, w: number, h: number) => {
  const P = (u: number, v: number) => [Math.round(cx + u * w), Math.round(cy + v * h)];
  const pts = [
    P(-1, 0.3),
    P(-0.86, -0.55),
    P(-0.4, -1),
    P(0.36, -1),
    P(0.82, -0.62),
    P(1, -0.05),
    P(0.86, 0.6),
    P(-0.8, 0.75),
  ].flat();
  const [ax, ay] = P(-0.4, -1);
  const [bx, by] = P(-0.24, -0.3);
  const [c2x, c2y] = P(0.4, -0.34);
  const [dx_, dy_] = P(0.36, -1);
  return [
    po('base', ...pts),
    ln(`M${ax} ${ay}L${bx} ${by}L${c2x} ${c2y}L${dx_} ${dy_}`),
    ln(`M${P(-0.86, -0.55).join(' ')}L${bx} ${by}`),
    ln(`M${c2x} ${c2y}L${P(0.82, -0.62).join(' ')}`),
    lw(`M${P(-0.7, -0.2).join(' ')}Q${P(-0.5, 0.1).join(' ')} ${P(-0.6, 0.5).join(' ')}`, 0.7),
    lw(`M${P(0.1, 0.0).join(' ')}Q${P(0.3, 0.2).join(' ')} ${P(0.2, 0.5).join(' ')}`, 0.6),
    lw(`M${P(0.55, -0.1).join(' ')}Q${P(0.75, 0.1).join(' ')} ${P(0.7, 0.45).join(' ')}`, 0.7),
  ];
};

const marblenip = form({
  id: 'marblenip',
  family,
  batch: 'P09',
  plan: 'crustacean',
  cls: 's',
  palette: pal1,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...legSet(
        [
          [
            [-30, -78],
            [-66, -118],
            [-92, -50],
            [-96, -6],
          ],
          [
            [8, -78],
            [30, -118],
            [56, -50],
            [64, -6],
          ],
        ],
        8,
        true,
      ),
    ),
    px(
      'clawF',
      'armF',
      2,
      stone,
      ca('base', 34, -80, 62, -96, 9, 8),
      el('base', 76, -100, 18, 13, -20),
      sub(lf('accent', 84, -106, 106, -110, 13, -2), 0.4),
    ),
    pc('stalks', 'head', 3, ...stalks(24, -104, 34, 'extra')),
    px('body', 'body', 4, { ...stone, belly: { fill: 'second', depth: 0.26 } }, ...shell(-4, -78, 70, 30)),
    pc(
      'legs',
      'legBN',
      5,
      ...legSet(
        [
          [
            [-46, -64],
            [-92, -104],
            [-118, -42],
            [-124, -6],
          ],
          [
            [-18, -58],
            [-50, -96],
            [-66, -40],
            [-64, -6],
          ],
          [
            [18, -58],
            [52, -96],
            [80, -40],
            [90, -6],
          ],
        ],
        9,
        false,
      ),
    ),
    pc('mouth', 'jaw', 5, sub(el('extra', 62, -66, 9, 11), 0.45)),
    px(
      'crusher',
      'armN',
      6,
      { ...stone, role: 'hook' },
      ca('base', 44, -66, 74, -78, 13, 12),
      sub(ci('base', 74, -80, 15), 0.5),
      sub(lf('base', 122, -76, 174, -94, 26, 6), 0.5),
      sub(lf('accent', 156, -88, 174, -94, 14, 3), 0.4),
      el('base', 108, -96, 46, 34, -10),
      mk(el('second', 112, -108, 34, 18, -10)),
      lw('M90 -110Q104 -98 102 -80', 0.7),
      lw('M116 -120Q120 -106 134 -102', 0.7),
      lw('M128 -92L152 -96', 0.8),
      sub(lf('base', 122, -122, 180, -114, 28, -8), 0.5),
      sub(lf('accent', 162, -118, 180, -114, 15, -3), 0.4),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [14, -140],
      [38, -136],
    ],
    size: 22,
  },
  head: [24, -112],
  mouth: [62, -66],
  center: [-4, -78],
  motion: motion('breathe', 'strike', 0.5, 0.03),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'one oversize crushing claw of marbled stone held forward in front of a low, wide blue crab',
  k: 0.9,
  dx: -24,
});

const marbleclaw = form({
  id: 'marbleclaw',
  family,
  batch: 'P09',
  plan: 'crustacean',
  cls: 'l',
  palette: pal2,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...legSet(
        [
          [
            [-36, -96],
            [-74, -140],
            [-98, -60],
            [-102, -6],
          ],
          [
            [8, -96],
            [32, -140],
            [58, -60],
            [64, -6],
          ],
        ],
        11,
        true,
      ),
    ),
    px(
      'clawF',
      'armF',
      2,
      stone,
      ca('base', 38, -98, 66, -120, 11, 10),
      el('base', 82, -126, 21, 15, -20),
      sub(lf('accent', 92, -134, 116, -140, 14, -2), 0.4),
    ),
    pc('stalks', 'head', 3, ...stalks(28, -150, 30, 'base')),
    px(
      'body',
      'body',
      4,
      { ...stone, belly: { fill: 'second', depth: 0.24 } },
      ...shell(-6, -98, 76, 46),
      sub(po('base', -60, -126, -52, -164, -26, -164, -20, -188, 14, -188, 20, -164, 40, -150, 30, -136), 0.5),
      ln('M-52 -164L20 -164'),
      moss(-40, -164, 26),
      moss(-4, -188, 30),
      moss(46, -146, 22),
    ),
    pc(
      'legs',
      'legBN',
      5,
      ...legSet(
        [
          [
            [-50, -80],
            [-98, -126],
            [-122, -50],
            [-128, -6],
          ],
          [
            [-20, -72],
            [-54, -118],
            [-70, -48],
            [-68, -6],
          ],
          [
            [20, -72],
            [56, -118],
            [84, -48],
            [94, -6],
          ],
        ],
        12,
        false,
      ),
    ),
    pc('mouth', 'jaw', 5, sub(el('second', 68, -82, 10, 13), 0.45)),
    px(
      'crusher',
      'armN',
      6,
      { ...stone, role: 'hook' },
      ca('base', 46, -84, 76, -96, 16, 15),
      sub(ci('base', 76, -98, 18), 0.5),
      sub(lf('base', 140, -84, 196, -104, 30, 6), 0.5),
      sub(lf('accent', 176, -98, 196, -104, 16, 3), 0.4),
      po('base', 76, -110, 86, -168, 140, -180, 166, -140, 156, -78, 98, -70),
      sub(po('second', 92, -160, 136, -170, 148, -150, 100, -144), 0.45),
      ln('M88 -138L146 -150L164 -128'),
      ln('M122 -146L126 -74'),
      lw('M96 -122L104 -118L98 -110L106 -106', 0.8),
      lw('M134 -128L142 -124L136 -116L144 -112', 0.8),
      sub(lf('base', 146, -150, 206, -136, 32, -9), 0.5),
      sub(lf('accent', 186, -142, 206, -136, 17, -3), 0.4),
      moss(112, -178, 30),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [18, -182],
      [44, -178],
    ],
    size: 24,
  },
  head: [28, -158],
  mouth: [68, -82],
  center: [-6, -98],
  motion: motion('breathe', 'slam', 0.4, 0.025),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'a crusher claw grown into a carved, stone-plated block with step-glyph seams and moss',
  k: 0.78,
  dx: -30,
});

export default {
  provenance: provenance('content/families/marblenip/brief.ts', 'P09', 1),
  arts: [marblenip, marbleclaw],
} satisfies FormArtModule;
