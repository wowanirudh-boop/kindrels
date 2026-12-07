import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { aLeg, carapace, fangs, type XY } from '../../art/plans/arachnid';
import { ci, el, form, lw, motion, pa, pc, provenance, px, sub } from '../../art/plans/kit';

const family = 'voidhatch';
/** Dusty rust-umber body, sand bands, egg sac and spiderlings, amber fangs, burrow-dark extra. */
const palette = { base: '#7E4A30', second: '#DCC08F', accent: '#F0A830', extra: '#2E1E16' };
const r1 = (v: number) => Math.round(v);

/** Round bumps (riding spiderlings) as one path. */
const dots = (fill: 'second' | 'base', pts: XY[], r: number): Prim =>
  pa(
    fill,
    pts
      .map(
        ([x, y]) =>
          `M${r1(x - r)} ${r1(y)}Q${r1(x - r)} ${r1(y - r)} ${r1(x)} ${r1(y - r)}Q${r1(x + r)} ${r1(y - r)} ${r1(x + r)} ${r1(y)}Q${r1(x + r)} ${r1(y + r)} ${r1(x)} ${r1(y + r)}Q${r1(x - r)} ${r1(y + r)} ${r1(x - r)} ${r1(y)}Z`,
      )
      .join(''),
  );

/** The wolf spider's back: a sand stripe down the carapace (one marking per piece). */
const STRIPE = { kind: 'stripes', fill: 'second', n: 1, size: 0.3, angle: 0 } as const;
/** Abdomen: sand chevrons. */
const CHEV = { kind: 'stripes', fill: 'second', n: 2, size: 0.16, angle: 70 } as const;

/** The egg sac: a round pale silk ball held at the spinnerets, with seams of silk. */
function eggSac(x: number, y: number, r: number): Prim[] {
  return [
    ci('second', x, y, r),
    lw(`M${x - r * 0.8} ${y - r * 0.2}Q${x} ${y + r * 0.35} ${x + r * 0.8} ${y - r * 0.25}`, 0.5),
    lw(`M${x - r * 0.3} ${y - r * 0.9}Q${x + r * 0.15} ${y} ${x - r * 0.15} ${y + r * 0.9}`, 0.5),
  ];
}

/* Voidhatch: a stout wolf spider, level and low, dragging a round pale egg sac behind it. */
const voidhatch = form({
  id: 'voidhatch',
  family,
  plan: 'arachnid',
  cls: 's',
  surface: 'fur',
  palette,
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...aLeg(
        'base',
        [
          [52, -66],
          [80, -132],
          [102, -92],
          [108, -50],
        ],
        6,
      ),
      ...aLeg(
        'base',
        [
          [38, -66],
          [54, -134],
          [76, -88],
          [80, -46],
        ],
        6,
      ),
      ...aLeg(
        'base',
        [
          [22, -66],
          [8, -146],
          [-12, -90],
          [-16, -50],
        ],
        6,
      ),
      ...aLeg(
        'base',
        [
          [14, -66],
          [-22, -138],
          [-50, -94],
          [-58, -52],
        ],
        6,
      ),
    ),
    px('sac', 'tail2', 6, { role: 'hook', surface: 'matte' }, ...eggSac(-82, -50, 34)),
    px('abdomen', 'tail1', 3, { marking: CHEV }, el('base', -26, -78, 44, 32, -8)),
    px(
      'body',
      'body',
      4,
      { marking: STRIPE },
      ...carapace('base', 36, -70, 34, 24, -4),
      ...fangs('base', 'accent', 64, -56, 1, 20),
    ),
    pc(
      'legsN',
      'legBN',
      5,
      ...aLeg(
        'base',
        [
          [12, -56],
          [-24, -120],
          [-72, -70],
          [-92, -6],
        ],
        7.4,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [24, -54],
          [2, -114],
          [-28, -58],
          [-38, -6],
        ],
        7.4,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [38, -50],
          [44, -108],
          [72, -58],
          [80, -6],
        ],
        7.4,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [54, -56],
          [92, -112],
          [110, -56],
          [116, -6],
        ],
        7.4,
        { band: 'second' },
      ),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [58, -88],
      [70, -84],
    ],
    size: 20,
  },
  head: [60, -78],
  mouth: [72, -36],
  center: [-10, -70],
  motion: motion('breathe', 'pounce', 0.55, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a stout rust-umber wolf spider dragging a round pale egg sac at its spinnerets',
});

/* Voidlidder: big, rearing at the rim of its burrow, front legs raised, spiderlings on its back. */
const BROOD: XY[] = [
  [-92, -104],
  [-76, -126],
  [-54, -138],
  [-30, -140],
  [-8, -132],
  [-60, -96],
  [-38, -108],
  [-16, -108],
  [-86, -74],
  [-40, -88],
];

const voidlidder = form({
  id: 'voidlidder',
  family,
  plan: 'arachnid',
  cls: 'l',
  surface: 'fur',
  palette,
  pieces: [
    pc('burrow', 'tail2', 0, el('extra', -14, -11, 60, 6, 0)),
    pc(
      'legsF',
      'legBF',
      1,
      ...aLeg(
        'base',
        [
          [50, -118],
          [74, -176],
          [104, -208],
          [112, -194],
        ],
        6.4,
      ),
      ...aLeg(
        'base',
        [
          [34, -100],
          [58, -144],
          [90, -112],
          [104, -84],
        ],
        6.2,
      ),
      ...aLeg(
        'base',
        [
          [14, -86],
          [2, -128],
          [-22, -90],
          [-28, -52],
        ],
        6,
      ),
      ...aLeg(
        'base',
        [
          [4, -82],
          [-34, -124],
          [-74, -92],
          [-88, -52],
        ],
        6,
      ),
    ),
    px('abdomen', 'tail1', 2, { marking: CHEV }, el('base', -44, -88, 58, 44, -14)),
    px(
      'brood',
      'crest',
      3,
      { role: 'hook' },
      dots('second', BROOD.slice(0, 5), 12),
      dots('second', BROOD.slice(5), 11),
    ),
    px(
      'body',
      'body',
      4,
      { marking: STRIPE },
      ...carapace('base', 32, -112, 40, 28, -32),
      ...fangs('base', 'accent', 70, -118, 1.15, 22),
    ),
    pc(
      'legsN',
      'legBN',
      5,
      ...aLeg(
        'base',
        [
          [6, -76],
          [-34, -122],
          [-84, -66],
          [-106, -6],
        ],
        8,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [18, -84],
          [4, -130],
          [-30, -60],
          [-42, -6],
        ],
        8,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [32, -94],
          [70, -110],
          [84, -54],
          [92, -6],
        ],
        8,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [48, -124],
          [88, -164],
          [110, -152],
          [114, -124],
        ],
        8.2,
        { band: 'second' },
      ),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [46, -136],
      [60, -132],
    ],
    size: 21,
  },
  head: [54, -130],
  mouth: [80, -94],
  center: [-14, -96],
  motion: motion('breathe', 'pounce', 0.45, 0.03),
  anatomy: ['legs', 'jaws'],
  hook: 'a rearing rust-umber wolf spider at its burrow rim, its back heaped with pale riding spiderlings',
});

export default {
  provenance: provenance('content/families/voidhatch/brief.ts', 'T23c', 2),
  arts: [voidhatch, voidlidder],
} satisfies FormArtModule;
