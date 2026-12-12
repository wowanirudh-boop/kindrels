import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  form,
  jointLeg,
  lf,
  ln,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  rr,
  sub,
} from '../../art/plans/kit';

const family = 'oxsickle';
/** Verdigris green, pale leaf green, bronze blades, bright worn-gold edges. */
const palette = { base: '#4FAE8C', second: '#CFE9B4', accent: '#C98A34', extra: '#F6D47A' };
const bronze = { surface: 'metal' } as const;
const r = Math.round;

/**
 * A raptorial foreleg as a bronze sickle: a coxa from the shoulder, a spined femur folded up to
 * the knee, and the tibia as a curved blade hanging forward with a bright bevelled edge.
 * (x, y) is the shoulder; `s` scales the whole leg; `rot` swings the blade about the knee
 * (degrees, negative raises it).
 */
function sickle(x: number, y: number, s: number, rot = 0) {
  const kx = x + 52 * s;
  const ky = y - 16 * s;
  const c = Math.cos((rot * Math.PI) / 180);
  const n = Math.sin((rot * Math.PI) / 180);
  const P = (dx: number, dy: number) => {
    const u = (dx - 52) * s;
    const v = (dy + 16) * s;
    return `${r(kx + u * c - v * n)} ${r(ky + u * n + v * c)}`;
  };
  return [
    ca('base', x, y, r(x + 20 * s), r(y + 40 * s), r(12 * s), r(10 * s)),
    sub(ca('base', r(x + 20 * s), r(y + 40 * s), r(kx), r(ky), r(12 * s), r(10 * s)), 0.5),
    pa(
      'accent',
      `M${P(44, -28)}C${P(118, -42)} ${P(144, 30)} ${P(98, 84)}C${P(104, 40)} ${P(86, 4)} ${P(54, -2)}Z`,
    ),
    sub(
      pa(
        'extra',
        `M${P(98, 84)}C${P(104, 40)} ${P(86, 4)} ${P(54, -2)}L${P(56, -18)}C${P(102, -12)} ${P(124, 38)} ${P(98, 84)}Z`,
      ),
      0.4,
    ),
    lw(`M${P(64, -24)}C${P(110, -26)} ${P(130, 22)} ${P(106, 64)}`, 0.7),
    sub(ci('extra', r(kx), r(ky), r(9 * s)), 0.45),
  ];
}

const oxsickle = form({
  id: 'oxsickle',
  family,
  batch: 'P10',
  plan: 'mantid',
  cls: 'm',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...jointLeg(
        'base',
        [
          [-22, -94],
          [-58, -70],
          [-74, -6],
        ],
        7.5,
        { hook: 'accent' },
      ),
      ...jointLeg(
        'base',
        [
          [2, -96],
          [24, -62],
          [36, -6],
        ],
        7.5,
        { hook: 'accent' },
      ),
    ),
    px('armFar', 'body', 1, bronze, ...sickle(30, -172, 0.86, -30)),
    px(
      'tail',
      'tail1',
      2,
      { marking: { kind: 'bands', fill: 'accent', n: 4, size: 0.2, angle: 70 } },
      pa('base', 'M-8 -106C-50 -122 -94 -104 -108 -78C-94 -64 -52 -64 -12 -84Z'),
      sub(lf('base', -94, -82, -118, -70, 16, 2), 0.45),
    ),
    px(
      'wing',
      'wingF',
      3,
      { surface: 'glossy' },
      lf('second', -2, -118, -108, -96, 38, -8),
      ln('M-6 -118Q-56 -114 -98 -100'),
      lw('M-36 -116L-56 -130', 0.6),
      lw('M-60 -112L-84 -124', 0.6),
      lw('M-40 -114L-58 -100', 0.6),
      lw('M-66 -108L-82 -96', 0.6),
    ),
    px(
      'body',
      'body',
      4,
      { surface: 'stone' },
      ca('base', -6, -96, 20, -170, 19, 13),
      sub(rr('base', 10, -138, 30, 30, 5, -18), 0.45),
      lw('M-2 -150L22 -142', 0.6),
      lw('M-12 -118L14 -110', 0.6),
      lw('M4 -132L10 -130L8 -124', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...jointLeg(
        'base',
        [
          [-10, -92],
          [-34, -56],
          [-46, -6],
        ],
        8,
        { hook: 'accent' },
      ),
      ...jointLeg(
        'base',
        [
          [10, -96],
          [40, -58],
          [58, -6],
        ],
        8,
        { hook: 'accent' },
      ),
    ),
    px(
      'head',
      'head',
      6,
      { surface: 'chitin' },
      po('base', 0, -210, 86, -222, 56, -166),
      sub(po('second', 44, -186, 66, -188, 56, -164), 0.45),
      lw('M56 -188L56 -170', 0.6),
      lw('M30 -200Q42 -194 48 -184', 0.6),
    ),
    px('arm', 'armN', 7, { ...bronze, role: 'hook' }, ...sickle(30, -156, 1, 50)),
  ],
  eyes: {
    style: 'compound',
    at: [
      [17, -201],
      [69, -208],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [44, -198],
  mouth: [56, -168],
  center: [-14, -110],
  motion: motion('sway', 'strike', 0.4, 0.025),
  anatomy: ['legs', 'claws', 'jaws', 'wings'],
  hook: 'two oxidised bronze sickle-blade forelegs with a bright bronze cutting edge',
  k: 0.86,
  dx: -12,
});

export default {
  provenance: provenance('content/families/oxsickle/brief.ts', 'P10', 1),
  arts: growingStages([oxsickle], ['scythorn', 0, 1, -3, -1, 'm'], ['oxbud', 1, 1, -3, -1, 'xs']),
} satisfies FormArtModule;
