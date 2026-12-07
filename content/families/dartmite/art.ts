import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  jointLeg,
  ln,
  lw,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'dartmite';
/** Iridescent teal fur, dark teal far legs and bands, burnished steel plates, cream palps. */
const palette = { base: '#2FA37A', second: '#1E3B3A', accent: '#B9C6CF', extra: '#F1E7CC' };
const fur = { surface: 'fur' } as const;
const steel = { surface: 'metal' } as const;
type XY = [number, number];

/** A spider leg through hip, knee(s) and foot; near legs get a steel knee cap at the first joint. */
const leg = (fill: 'base' | 'second', r: number, cap: boolean, ...n: number[]) => {
  const pts: XY[] = [];
  for (let i = 0; i < n.length; i += 2) pts.push([n[i] as number, n[i + 1] as number]);
  const out = jointLeg(fill, pts, r);
  const k = pts[1] as XY;
  if (cap) out.push(sub(ci('accent', k[0], k[1], r + 2.5), 0.45));
  return out;
};

/** A round rivet. */
const rivet = (x: number, y: number) => sub(ci('second', x, y, 6), 0.4);

/** A bevelled steel plate (a closed path) with a seam and rivets. */
const plate = (d: string, seam: string, ...xy: number[]) => [
  pa('accent', d),
  lw(seam, 0.6),
  ...xy.filter((_, i) => i % 2 === 0).map((x, i) => rivet(x, xy[2 * i + 1] as number)),
];

/** Fuzzy pedipalp: two short segments ending in a cream tuft. */
const palp = (a: XY, b: XY, c: XY, r: number) => [
  ...jointLeg('extra', [a, b, c], r),
  sub(tuft('extra', [c[0] - 2, c[1] - 4], [c[0] + 10, c[1] + 8], 3, r * 2.2), 0.45),
];

const dartmite = form({
  id: 'dartmite',
  family,
  plan: 'arachnid',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...leg('second', 7, false, 52, -60, 92, -100, 104, -8),
      ...leg('second', 7, false, 30, -58, 52, -104, 62, -8),
      ...leg('second', 7, false, 2, -58, -26, -104, -34, -8),
      ...leg('second', 7, false, -10, -60, -60, -108, -82, -8),
    ),
    px(
      'abdomen',
      'tail1',
      2,
      { ...fur, marking: { kind: 'bands', fill: 'second', n: 3, size: 0.14, angle: 70 } },
      el('base', -46, -80, 46, 42, -12),
      sub(tuft('base', [-86, -80], [-104, -90], 3, 24), 0.45),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.22 } },
      pa(
        'base',
        'M-8 -64C-12 -104 6 -126 40 -128C74 -130 96 -114 98 -88L98 -64C98 -50 88 -42 74 -42L8 -42C-4 -42 -8 -50 -8 -64Z',
      ),
      sub(ci('second', 30, -100, 6), 0.4),
      sub(ci('second', 12, -94, 6), 0.4),
    ),
    px(
      'plate',
      'crest',
      4,
      { ...steel, role: 'hook' },
      ...plate(
        'M-6 -94C-2 -128 20 -144 48 -144C80 -144 102 -128 104 -102L90 -102C86 -118 72 -128 48 -128C26 -128 12 -116 8 -92Z',
        'M30 -142L26 -128',
        6,
        -110,
        48,
        -136,
        92,
        -116,
      ),
    ),
    pc(
      'legs',
      'legBN',
      5,
      ...leg('base', 8, true, -4, -50, -64, -92, -92, -8),
      ...leg('base', 8, true, 14, -48, -18, -88, -42, -8),
      ...leg('base', 8, true, 46, -48, 72, -88, 84, -8),
      ...leg('base', 9, true, 66, -52, 100, -84, 108, -8),
    ),
    px(
      'face',
      'head',
      6,
      fur,
      ca('second', 80, -54, 84, -34, 10, 8),
      ...claws('second', [[84, -34]], 10, 120, 0.3),
      ...palp([86, -58], [106, -56], [108, -34], 8),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [62, -86],
      [86, -84],
    ],
    size: 40,
    iris: 'second',
  },
  head: [50, -80],
  mouth: [84, -40],
  center: [-20, -70],
  motion: motion('breathe', 'pounce', 0.6, 0.03),
  anatomy: ['legs', 'jaws'],
  hook: 'a riveted steel shield forming the top of the boxy head, above two huge front eyes',
  batch: 'p03',
});

const dartlunge = form({
  id: 'dartlunge',
  family,
  plan: 'arachnid',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...leg('second', 7, false, 60, -60, 96, -104, 112, -60),
      ...leg('second', 7, false, 34, -58, 60, -104, 72, -8),
      ...leg('second', 7, false, 4, -60, -30, -106, -56, -8),
      ...leg('second', 7, false, -10, -64, -78, -112, -102, -8),
    ),
    px(
      'abdomen',
      'tail1',
      2,
      { ...fur, marking: { kind: 'bands', fill: 'second', n: 3, size: 0.13, angle: 50 } },
      el('base', -48, -100, 54, 38, 26),
      sub(tuft('base', [-92, -122], [-112, -134], 3, 22), 0.45),
      lw('M-70 -78Q-56 -66 -40 -70', 0.7),
    ),
    px(
      'aplates',
      'tail1',
      3,
      { ...steel, role: 'feature' },
      ...[
        [-84, -136, 34],
        [-56, -122, 30],
        [-28, -106, 26],
      ].flatMap(([x, y, a]) => [
        sub(el('accent', x as number, y as number, 22, 10, a as number), 0.5),
        rivet((x as number) + 4, (y as number) - 2),
      ]),
    ),
    px(
      'body',
      'body',
      4,
      { ...fur, belly: { fill: 'second', depth: 0.22 } },
      pa(
        'base',
        'M-6 -62C-10 -100 12 -120 46 -120C80 -120 102 -102 104 -76L104 -58C104 -44 94 -36 80 -36L10 -36C-2 -36 -6 -46 -6 -62Z',
      ),
      sub(ci('second', 36, -94, 6), 0.4),
      sub(ci('second', 18, -88, 6), 0.4),
      ln('M-2 -74Q8 -66 22 -66'),
    ),
    px(
      'plate',
      'crest',
      5,
      { ...steel, role: 'hook' },
      ...plate(
        'M-2 -88C2 -122 24 -136 52 -136C84 -136 106 -118 108 -92L94 -92C90 -110 76 -120 52 -120C30 -120 16 -108 12 -86Z',
        'M34 -134L30 -120',
        10,
        -106,
        54,
        -128,
        96,
        -108,
      ),
    ),
    pc(
      'legs',
      'legBN',
      6,
      ...leg('base', 9, true, -4, -52, -68, -94, -94, -8),
      ...leg('base', 8, true, 16, -48, -14, -92, -36, -8),
      ...leg('base', 8, true, 50, -46, 80, -90, 94, -8),
      ...leg('base', 9, true, 72, -52, 104, -94, 112, -58),
    ),
    px(
      'face',
      'head',
      7,
      fur,
      ca('second', 86, -46, 90, -26, 10, 8),
      ...claws('second', [[90, -26]], 10, 120, 0.3),
      ...palp([92, -52], [110, -46], [112, -24], 8),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [68, -78],
      [92, -76],
    ],
    size: 42,
    iris: 'second',
  },
  head: [54, -80],
  mouth: [90, -38],
  center: [-20, -80],
  motion: motion('breathe', 'pounce', 0.6, 0.03),
  anatomy: ['legs', 'jaws'],
  hook: 'a riveted steel carapace band; the body coiled to spring, with riveted plates over the abdomen',
  batch: 'p03',
  k: 0.93,
});

/** A chrome foreleg: thick plated segments with ring seams and a hooked claw at the tip. */
const chromeLeg = (pts: XY[], r: number) => {
  const out = jointLeg('accent', pts, r, { knees: true });
  const [a, b, c] = pts as [XY, XY, XY];
  for (const [p, q] of [
    [a, b],
    [b, c],
  ] as [XY, XY][]) {
    const mx = (p[0] + q[0]) / 2;
    const my = (p[1] + q[1]) / 2;
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const nx = (-(q[1] - p[1]) / l) * r;
    const ny = ((q[0] - p[0]) / l) * r;
    out.push(
      lw(`M${Math.round(mx + nx)} ${Math.round(my + ny)}L${Math.round(mx - nx)} ${Math.round(my - ny)}`, 0.7),
    );
  }
  out.push(...claws('second', [[c[0], c[1]]], r * 1.6, -40, 0.4));
  return out;
};

const dartchrome = form({
  id: 'dartchrome',
  family,
  plan: 'arachnid',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'armF',
      'armF',
      1,
      steel,
      ...chromeLeg(
        [
          [74, -104],
          [108, -166],
          [86, -232],
        ],
        10,
      ),
    ),
    pc(
      'legsF',
      'legBF',
      1,
      ...leg('second', 8, false, 40, -82, 74, -120, 86, -8),
      ...leg('second', 8, false, 8, -84, -28, -124, -54, -8),
      ...leg('second', 8, false, -10, -86, -90, -124, -118, -8),
    ),
    px(
      'abdomen',
      'tail1',
      2,
      { ...fur, marking: { kind: 'bands', fill: 'second', n: 3, size: 0.13, angle: 70 } },
      el('base', -64, -96, 56, 46, -12),
      sub(tuft('base', [-114, -84], [-132, -88], 3, 24), 0.45),
      lw('M-90 -68Q-74 -56 -56 -58', 0.7),
    ),
    px(
      'aplates',
      'tail1',
      3,
      { ...steel, role: 'feature' },
      ...[
        [-100, -118, 48],
        [-70, -138, 10],
        [-36, -140, -26],
      ].flatMap(([x, y, a]) => [
        sub(el('accent', x as number, y as number, 22, 9, a as number), 0.5),
        rivet(x as number, y as number),
      ]),
    ),
    px(
      'body',
      'body',
      4,
      { ...fur, belly: { fill: 'second', depth: 0.22 } },
      pa(
        'base',
        'M-12 -104C-14 -156 8 -186 44 -188C80 -190 100 -166 100 -134L98 -100C96 -84 86 -76 72 -76L6 -76C-6 -76 -12 -88 -12 -104Z',
      ),
      sub(ci('second', 30, -160, 6), 0.4),
      sub(ci('second', 10, -150, 6), 0.4),
      ln('M-8 -116Q4 -106 20 -106'),
    ),
    px(
      'plate',
      'crest',
      5,
      { ...steel, role: 'feature' },
      ...plate(
        'M-10 -136C-6 -184 18 -204 48 -204C82 -204 104 -180 104 -146L90 -146C88 -172 72 -188 48 -188C26 -188 10 -170 6 -134Z',
        'M30 -202L26 -188',
        2,
        -160,
        50,
        -196,
        94,
        -164,
      ),
    ),
    pc(
      'legs',
      'legBN',
      6,
      ...leg('base', 10, true, -6, -80, -84, -116, -110, -8),
      ...leg('base', 9, true, 18, -78, -14, -118, -38, -8),
      ...leg('base', 9, true, 52, -78, 86, -116, 100, -8),
    ),
    px(
      'face',
      'head',
      7,
      fur,
      ca('second', 80, -84, 84, -60, 11, 9),
      ...claws('second', [[84, -60]], 11, 120, 0.3),
      ...palp([86, -90], [106, -84], [110, -58], 9),
    ),
    px(
      'arm',
      'armN',
      8,
      { ...steel, role: 'hook' },
      ...chromeLeg(
        [
          [92, -96],
          [134, -134],
          [130, -214],
        ],
        12,
      ),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [56, -138],
      [82, -136],
    ],
    size: 48,
    iris: 'second',
  },
  head: [44, -138],
  mouth: [84, -76],
  center: [-30, -100],
  motion: motion('breathe', 'pounce', 0.5, 0.03),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'rears up with its first legs raised as thick chrome forelimbs, ringed and clawed',
  batch: 'p03',
  k: 0.84,
  dx: -8,
});

export default {
  provenance: provenance('content/families/dartmite/brief.ts', 'p03', 1),
  arts: [dartmite, dartlunge, dartchrome],
} satisfies FormArtModule;
