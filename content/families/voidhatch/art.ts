import type { ArtPiece, FormArtModule } from '../../../src/contracts/art';
import {
  ci,
  claws,
  el,
  form,
  jointLeg,
  lw,
  motion,
  pc,
  provenance,
  px,
  scaleRows,
  sub,
} from '../../art/plans/kit';

const family = 'voidhatch';
const palette = { base: '#6A3848', second: '#C8A27A', accent: '#F0A830', extra: '#2E1A22' };
const shell = { surface: 'chitin' } as const;
type XY = [number, number];
const r = (v: number) => Math.round(v);

/** The plug: the abdomen ends in a hard sand-clay disc, ribbed like a lid of packed soil and stone. */
const disc = (x: number, y: number, rx: number, ry: number): ArtPiece =>
  px(
    'disc',
    'tail1',
    3,
    { surface: 'stone', role: 'hook', marking: { kind: 'dapples', fill: 'base', n: 5, size: 0.14, seed: 3 } },
    el('second', x, y, rx, ry, -8),
    sub(el('second', x + 2, y, rx * 0.62, ry * 0.66, -8), 0.45),
    ...[-0.7, -0.25, 0.25, 0.7].map((t) =>
      lw(`M${r(x + rx * 0.5)} ${r(y + ry * t * 0.6)}L${r(x - rx * 0.9)} ${r(y + ry * t * 1.15)}`, 0.6),
    ),
  );

interface Spider {
  abd: [number, number, number, number];
  disc: [number, number, number, number];
  ceph: [number, number, number, number];
  legs: XY[][];
  far: XY[][];
  leg: number;
  fang: number;
  plates?: boolean;
}

const nearLeg = (p: XY[], t: number) => jointLeg('base', p, t, { knees: true, hook: 'extra' });

/** A trapdoor spider: far legs, abdomen with its plug, carapace with an eye mound, near legs, jaws. */
function spider(s: Spider): ArtPiece[] {
  const [ax, ay, arx, ary] = s.abd;
  const [cx, cy, crx, cry] = s.ceph;
  const jx = cx + crx * 0.95;
  const jy = cy + cry * 0.35;
  return [
    pc('legsF', 'legBF', 1, ...s.far.flatMap((p) => jointLeg('base', p, s.leg * 0.85))),
    px(
      'abdomen',
      'body',
      2,
      { ...shell, ...(s.plates ? {} : { belly: { fill: 'extra', depth: 0.18 } }) },
      el('base', ax, ay, arx, ary, -8),
      ...(s.plates
        ? scaleRows('second', ax + arx * 0.1, ay - ary * 0.12, arx * 0.82, ary * 0.78, 4, 26, { rim: 4 })
        : [
            lw(
              `M${r(ax + arx * 0.6)} ${r(ay - ary * 0.8)}Q${r(ax)} ${r(ay - ary * 0.6)} ${r(ax - arx * 0.7)} ${r(ay - ary * 0.5)}`,
              0.7,
            ),
            lw(
              `M${r(ax + arx * 0.7)} ${r(ay - ary * 0.3)}Q${r(ax)} ${r(ay - ary * 0.1)} ${r(ax - arx * 0.75)} ${r(ay)}`,
              0.7,
            ),
          ]),
    ),
    disc(...s.disc),
    pc('legsM', 'legFN', 4, ...[s.legs[1], s.legs[2]].flatMap((p) => nearLeg(p ?? [], s.leg))),
    px(
      'head',
      'head',
      5,
      shell,
      el('base', cx, cy, crx, cry, -6),
      sub(el('base', cx + crx * 0.2, cy - cry * 0.85, crx * 0.42, cry * 0.42, -6), 0.5),
      lw(
        `M${r(cx - crx * 0.7)} ${r(cy - cry * 0.1)}Q${r(cx - crx * 0.1)} ${r(cy - cry * 0.4)} ${r(cx + crx * 0.3)} ${r(cy - cry * 0.1)}`,
        0.7,
      ),
    ),
    pc('legs', 'legBN', 6, ...[s.legs[0], s.legs[3]].flatMap((p) => nearLeg(p ?? [], s.leg))),
    px(
      'jaws',
      'jaw',
      7,
      { ...shell, role: 'feature' },
      el('base', jx, jy, crx * 0.42, cry * 0.85, 24),
      ...claws('extra', [[jx + crx * 0.12, jy + cry * 0.55]], s.fang, 100, -0.35),
      ...claws(
        'second',
        [
          [jx + crx * 0.3, jy - cry * 0.2],
          [jx + crx * 0.36, jy + cry * 0.25],
        ],
        s.fang * 0.5,
        -10,
        0.2,
      ),
      ci('base', jx - crx * 0.1, jy - cry * 0.62, cry * 0.32),
    ),
  ];
}

const voidhatch = form({
  id: 'voidhatch',
  family,
  plan: 'arachnid',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: spider({
    abd: [-46, -98, 54, 46],
    disc: [-94, -106, 22, 46],
    ceph: [30, -72, 40, 28],
    leg: 8,
    fang: 22,
    legs: [
      [
        [52, -56],
        [98, -106],
        [118, -56],
        [122, -5],
      ],
      [
        [36, -66],
        [56, -138],
        [80, -70],
        [86, -5],
      ],
      [
        [14, -64],
        [-10, -136],
        [-30, -70],
        [-38, -5],
      ],
      [
        [6, -56],
        [-46, -80],
        [-80, -44],
        [-92, -5],
      ],
    ],
    far: [
      [
        [40, -70],
        [72, -156],
        [104, -5],
      ],
      [
        [24, -70],
        [24, -160],
        [52, -5],
      ],
      [
        [10, -70],
        [-36, -152],
        [-62, -5],
      ],
    ],
  }),
  eyes: {
    style: 'round',
    at: [
      [30, -96],
      [46, -94],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [30, -76],
  mouth: [74, -50],
  center: [-24, -84],
  k: 0.94,
  motion: motion('breathe', 'pounce', 0.55, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a stout plum trapdoor spider whose abdomen ends in a round, ribbed sand-clay lid of soil and stone',
});

const voidwarden = form({
  id: 'voidwarden',
  family,
  plan: 'arachnid',
  cls: 'l',
  palette,
  surface: 'chitin',
  pieces: spider({
    abd: [-50, -116, 64, 56],
    disc: [-106, -124, 26, 56],
    ceph: [34, -82, 48, 34],
    leg: 8.5,
    fang: 30,
    plates: true,
    legs: [
      [
        [62, -62],
        [112, -122],
        [130, -64],
        [130, -5],
      ],
      [
        [42, -76],
        [64, -160],
        [94, -78],
        [100, -5],
      ],
      [
        [18, -74],
        [-10, -158],
        [-34, -80],
        [-42, -5],
      ],
      [
        [8, -64],
        [-50, -92],
        [-92, -48],
        [-104, -5],
      ],
    ],
    far: [
      [
        [46, -82],
        [82, -170],
        [116, -5],
      ],
      [
        [28, -82],
        [28, -172],
        [60, -5],
      ],
      [
        [12, -82],
        [-40, -164],
        [-70, -5],
      ],
    ],
  }),
  eyes: {
    style: 'stern',
    at: [
      [36, -110],
      [56, -108],
    ],
    size: 21,
    iris: 'accent',
  },
  head: [34, -86],
  mouth: [86, -56],
  center: [-28, -100],
  k: 0.86,
  dx: 2,
  motion: motion('breathe', 'slam', 0.4, 0.02),
  anatomy: ['legs', 'jaws', 'shell'],
  hook: 'a big trapdoor spider whose stone-plated abdomen ends in a broad ribbed lid of soil and stone',
});

export default {
  provenance: provenance('content/families/voidhatch/brief.ts', 'p15', 1),
  arts: [voidhatch, voidwarden],
} satisfies FormArtModule;
