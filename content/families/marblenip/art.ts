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
      [x + 18, y + 4, 7.5],
      [x + 34, y - h * 1.1, 7],
      [x + 60, y - h * 1.6, 7],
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
            [-62, -118],
            [-82, -50],
            [-84, -6],
          ],
          [
            [8, -78],
            [30, -118],
            [56, -50],
            [64, -6],
          ],
        ],
        9,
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
    pc('stalks', 'head', 3, ...stalks(24, -104, 50, 'extra')),
    px('body', 'body', 4, { ...stone, belly: { fill: 'second', depth: 0.26 } }, ...shell(-4, -78, 70, 30)),
    pc(
      'legs',
      'legBN',
      5,
      ...legSet(
        [
          [
            [-46, -64],
            [-84, -106],
            [-104, -42],
            [-108, -6],
          ],
          [
            [-18, -58],
            [-50, -96],
            [-66, -40],
            [-64, -6],
          ],
          [
            [18, -58],
            [50, -96],
            [74, -40],
            [80, -6],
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
      ca('base', 44, -66, 70, -96, 13, 12),
      sub(ci('base', 70, -98, 15), 0.5),
      sub(lf('base', 118, -100, 168, -120, 26, 6), 0.5),
      sub(lf('accent', 150, -114, 168, -120, 14, 3), 0.4),
      el('base', 102, -120, 46, 34, -14),
      mk(el('second', 106, -132, 34, 18, -14)),
      lw('M84 -134Q98 -122 96 -104', 0.7),
      lw('M110 -144Q114 -130 128 -126', 0.7),
      lw('M122 -116L146 -122', 0.8),
      sub(lf('base', 116, -146, 172, -142, 28, -8), 0.5),
      sub(lf('accent', 154, -146, 172, -142, 15, -3), 0.4),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [14, -156],
      [38, -152],
    ],
    size: 23,
  },
  head: [24, -112],
  mouth: [62, -66],
  center: [-4, -78],
  motion: motion('breathe', 'strike', 0.5, 0.03),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'one oversize crushing claw of marbled stone held forward in front of a low, wide blue crab',
  k: 0.8,
  dx: -18,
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
            [-68, -142],
            [-88, -60],
            [-90, -6],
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
    pc('stalks', 'head', 3, ...stalks(28, -150, 38, 'base')),
    px(
      'body',
      'body',
      4,
      { ...stone, belly: { fill: 'second', depth: 0.24 } },
      ...shell(-6, -98, 76, 46),
      sub(
        po('base', -60, -126, -52, -164, -26, -164, -20, -188, 14, -188, 20, -164, 40, -150, 30, -136),
        0.5,
      ),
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
            [-90, -128],
            [-110, -50],
            [-114, -6],
          ],
          [
            [-20, -72],
            [-54, -118],
            [-70, -48],
            [-68, -6],
          ],
          [
            [20, -72],
            [54, -118],
            [78, -48],
            [86, -6],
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
      ca('base', 46, -84, 74, -112, 16, 15),
      sub(ci('base', 74, -114, 18), 0.5),
      sub(lf('base', 136, -104, 188, -126, 30, 6), 0.5),
      sub(lf('accent', 168, -120, 188, -126, 16, 3), 0.4),
      po('base', 74, -128, 84, -192, 136, -204, 162, -162, 154, -98, 96, -88),
      sub(po('second', 90, -184, 132, -194, 144, -174, 98, -168), 0.45),
      ln('M86 -160L142 -172L160 -150'),
      ln('M118 -168L122 -92'),
      lw('M94 -142L102 -138L96 -130L104 -126', 0.8),
      lw('M132 -150L140 -146L134 -138L142 -134', 0.8),
      sub(lf('base', 142, -172, 196, -160, 32, -9), 0.5),
      sub(lf('accent', 178, -166, 196, -160, 17, -3), 0.4),
      moss(108, -200, 30),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [18, -190],
      [44, -186],
    ],
    size: 25,
  },
  head: [28, -158],
  mouth: [68, -82],
  center: [-6, -98],
  motion: motion('breathe', 'slam', 0.4, 0.025),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'a crusher claw grown into a carved, stone-plated block with step-glyph seams and moss',
  k: 0.73,
  dx: -24,
  dy: -1,
});

export default {
  provenance: provenance('content/families/marblenip/brief.ts', 'P09', 1),
  arts: [marblenip, marbleclaw],
} satisfies FormArtModule;
