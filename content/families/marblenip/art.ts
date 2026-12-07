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
const leg = (pts: XY[], r: number, far = false) =>
  jointLeg(far ? 'accent' : 'base', pts, r, { hook: far ? 'base' : 'accent', knees: true });

/** Moss tufts on stone. */
const moss = (x: number, y: number, w: number) => sub(tuft('extra', [x, y + 4], [x, y - 14], 4, w), 0.45);

/** Eye stalks and an antenna sweeping back over the shell. */
const stalks = (ant: 'extra' | 'base') => [
  pa(
    ant,
    tube([
      [34, -138, 6.5],
      [6, -186, 6],
      [-40, -206, 6],
      [-74, -200, 6],
    ]),
  ),
  ca('base', 22, -138, 18, -160, 7, 6.5),
  ca('base', 40, -134, 44, -156, 7, 6.5),
];

/** Walking legs, near or far (scaled with the form). */
const legs = (far: boolean) =>
  far
    ? [
        ...leg(
          [
            [0, -84],
            [22, -116],
            [34, -6],
          ],
          8,
          true,
        ),
        ...leg(
          [
            [-40, -86],
            [-78, -116],
            [-98, -6],
          ],
          8,
          true,
        ),
      ]
    : [
        ...leg(
          [
            [14, -74],
            [42, -100],
            [60, -6],
          ],
          9,
        ),
        ...leg(
          [
            [-24, -70],
            [-52, -102],
            [-72, -6],
          ],
          9,
        ),
      ];

/** The faceted carapace with marble veins; the abdomen tucked under the rear. */
const shell = (mossy: boolean) => [
  po('base', -72, -84, -62, -128, -26, -152, 18, -152, 50, -132, 60, -100, 52, -70, -58, -62),
  ln('M-26 -152L-16 -120L22 -122L18 -152'),
  ln('M-62 -128L-16 -120'),
  ln('M22 -122L50 -132'),
  lw('M-50 -108Q-34 -98 -42 -82', 0.7),
  lw('M-4 -112Q10 -104 4 -92', 0.6),
  lw('M30 -108Q42 -100 44 -88', 0.7),
  ...(mossy
    ? [
        sub(
          po('base', -56, -128, -50, -160, -30, -160, -26, -178, 4, -178, 8, -160, 26, -150, 18, -140),
          0.5,
        ),
        ln('M-50 -160L8 -160'),
        moss(-40, -160, 24),
        moss(-10, -178, 28),
      ]
    : []),
];

const crusher1 = [
  ca('base', 34, -86, 62, -102, 13, 12),
  sub(ci('base', 62, -102, 15), 0.5),
  sub(lf('base', 116, -92, 178, -118, 26, 7), 0.5),
  sub(lf('accent', 158, -110, 178, -118, 14, 3), 0.4),
  el('base', 100, -114, 50, 37, -15),
  mk(el('second', 106, -126, 36, 20, -15)),
  lw('M80 -124Q96 -114 96 -98', 0.7),
  lw('M108 -136Q112 -122 128 -118', 0.7),
  lw('M122 -110L150 -118', 0.8),
  sub(lf('base', 112, -142, 184, -140, 28, -9), 0.5),
  sub(lf('accent', 164, -143, 184, -140, 15, -3), 0.4),
];

/** Marbleclaw's crusher: a carved stone block with step-glyph seams and moss. */
const crusher2 = [
  ca('base', 34, -86, 60, -100, 15, 14),
  sub(ci('base', 60, -100, 17), 0.5),
  sub(lf('base', 124, -90, 182, -114, 28, 7), 0.5),
  sub(lf('accent', 162, -106, 182, -114, 15, 3), 0.4),
  po('base', 60, -116, 72, -160, 118, -170, 142, -136, 134, -86, 84, -76),
  sub(po('second', 76, -152, 114, -162, 126, -144, 86, -138), 0.45),
  ln('M72 -134L124 -144L140 -126'),
  ln('M104 -142L108 -80'),
  lw('M80 -118L88 -114L82 -106L90 -102', 0.8),
  lw('M116 -124L124 -120L118 -112L126 -108', 0.8),
  sub(lf('base', 122, -150, 188, -146, 30, -10), 0.5),
  sub(lf('accent', 168, -150, 188, -146, 16, -3), 0.4),
  moss(96, -168, 30),
];

function crab(stage: 1 | 2) {
  const s2 = stage === 2;
  return form({
    id: s2 ? 'marbleclaw' : 'marblenip',
    family,
    batch: 'P09',
    plan: 'crustacean',
    cls: s2 ? 'l' : 's',
    palette: s2 ? pal2 : pal1,
    surface: 'chitin',
    pieces: [
      pc('legsF', 'legBF', 1, ...legs(true)),
      px(
        'clawF',
        'armF',
        2,
        stone,
        ca('base', 30, -90, 60, -86, 8, 7),
        el('base', 72, -84, 17, 12, -10),
        sub(lf('accent', 80, -84, 100, -74, 13, 2), 0.4),
      ),
      px(
        'abdomen',
        'tail1',
        2,
        { surface: 'matte' },
        el('second', -66, -60, 24, 22, 10),
        lw('M-78 -76Q-66 -60 -74 -42', 0.7),
      ),
      pc('stalks', 'head', 3, ...stalks(s2 ? 'base' : 'extra')),
      px('body', 'body', 4, { ...stone, belly: { fill: 'second', depth: 0.24 } }, ...shell(s2)),
      pc('legs', 'legBN', 5, ...legs(false)),
      pc('mouth', 'jaw', 5, sub(el(s2 ? 'second' : 'extra', 56, -76, 9, 11), 0.45)),
      px('crusher', 'armN', 6, { ...stone, role: 'hook' }, ...(s2 ? crusher2 : crusher1)),
    ],
    eyes: {
      style: 'bead',
      at: [
        [18, -166],
        [44, -162],
      ],
      size: 23,
    },
    head: [30, -140],
    mouth: [58, -76],
    center: [-6, -100],
    motion: motion('breathe', s2 ? 'slam' : 'strike', s2 ? 0.4 : 0.5, 0.03),
    anatomy: ['claws', 'legs', 'shell'],
    hook: s2
      ? 'a crusher claw grown into a carved, stone-plated block with step-glyph seams and moss'
      : 'one oversize crushing claw of marbled stone held up in front of a small blue crab',
    k: s2 ? 0.8 : 0.8,
    dx: s2 ? -36 : -28,
    dy: -1,
  });
}

export default {
  provenance: provenance('content/families/marblenip/brief.ts', 'P09', 1),
  arts: [crab(1), crab(2)],
} satisfies FormArtModule;
