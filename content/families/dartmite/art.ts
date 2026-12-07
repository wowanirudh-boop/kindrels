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

/**
 * A jumping-spider leg through hip, knee, tibia joint and foot (flat x, y pairs): the femur rises to a
 * high knee, then the leg bends down to a tarsal claw. Near legs get a steel knee cap and a hair tuft.
 */
const leg = (fill: 'base' | 'second', r: number, near: boolean, ...n: number[]) => {
  const pts: XY[] = [];
  for (let i = 0; i < n.length; i += 2) pts.push([n[i] as number, n[i + 1] as number]);
  const out = jointLeg(fill, pts, r, near ? { hook: 'second' } : {});
  if (!near) return out;
  const [h, k, j] = pts as [XY, XY, XY];
  const m: XY = [Math.round((k[0] + j[0]) / 2), Math.round((k[1] + j[1]) / 2)];
  if (r >= 9)
    out.push(
      sub(
        tuft(fill, m, [Math.round(m[0] + (j[0] - h[0]) * 0.12), Math.round(m[1] - r * 1.4)], 3, r * 2),
        0.45,
      ),
      sub(ci('accent', k[0], k[1], r + 2.5), 0.45),
    );
  return out;
};

/** A round rivet. */
const rivet = (x: number, y: number) => sub(ci('second', x, y, 6.5), 0.4);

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
      ...leg('second', 8, false, 54, -58, 84, -114, 100, -70, 104, -7),
      ...leg('second', 8, false, 20, -58, 2, -114, -18, -66, -24, -7),
      ...leg('second', 8, false, -6, -58, -40, -120, -70, -70, -76, -7),
    ),
    px(
      'abdomen',
      'tail1',
      2,
      { ...fur, marking: { kind: 'bands', fill: 'second', n: 3, size: 0.14, angle: 70 } },
      el('base', -50, -60, 46, 40, -8),
      sub(tuft('base', [-90, -56], [-108, -50], 3, 22), 0.45),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.22 } },
      pa(
        'base',
        'M-8 -70C-12 -112 6 -134 40 -136C74 -138 96 -122 98 -96L98 -66C98 -50 88 -42 74 -42L8 -42C-4 -42 -8 -52 -8 -70Z',
      ),
      sub(ci('second', 30, -108, 6), 0.4),
      sub(ci('second', 12, -102, 6), 0.4),
    ),
    px(
      'plate',
      'crest',
      4,
      { ...steel, role: 'hook' },
      ...plate(
        'M-6 -102C-2 -136 20 -152 48 -152C80 -152 102 -136 104 -110L90 -110C86 -126 72 -136 48 -136C26 -136 12 -124 8 -100Z',
        'M30 -150L26 -136',
        6,
        -118,
        48,
        -144,
        92,
        -124,
      ),
    ),
    pc(
      'legs',
      'legBN',
      5,
      ...leg('base', 9, true, -4, -50, -50, -126, -86, -66, -96, -7),
      ...leg('base', 8, true, 12, -48, -10, -110, -34, -58, -40, -7),
      ...leg('base', 8, true, 44, -46, 62, -104, 80, -56, 84, -7),
      ...leg('base', 11, true, 64, -52, 104, -112, 118, -64, 116, -12),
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
      [60, -92],
      [84, -90],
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
  k: 0.92,
  dx: -6,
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
      ...leg('second', 9, false, 56, -56, 90, -118, 110, -74, 116, -7),
      ...leg('second', 9, false, 22, -56, 4, -120, -20, -70, -28, -7),
      ...leg('second', 9, false, -8, -56, -48, -126, -78, -76, -84, -7),
    ),
    px(
      'abdomen',
      'tail1',
      2,
      { ...fur, marking: { kind: 'bands', fill: 'second', n: 3, size: 0.13, angle: 50 } },
      el('base', -56, -62, 56, 40, -7),
      sub(tuft('base', [-98, -54], [-110, -48], 3, 20), 0.45),
      lw('M-80 -36Q-64 -28 -48 -30', 0.7),
    ),
    px(
      'aplates',
      'tail1',
      7,
      { ...steel, role: 'feature' },
      ...[
        [-92, -82, 36],
        [-62, -98, 4],
        [-30, -102, -14],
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
        'M-8 -68C-12 -112 10 -136 46 -138C82 -140 102 -120 104 -92L104 -64C104 -48 94 -38 80 -38L8 -38C-4 -38 -8 -50 -8 -68Z',
      ),
      sub(ci('second', 36, -112, 6), 0.4),
      sub(ci('second', 18, -106, 6), 0.4),
      ln('M-2 -80Q8 -72 22 -72'),
    ),
    px(
      'plate',
      'crest',
      5,
      { ...steel, role: 'hook' },
      ...plate(
        'M-6 -104C-2 -140 22 -156 50 -156C84 -156 106 -138 108 -110L94 -110C90 -128 76 -140 50 -140C28 -140 14 -128 10 -102Z',
        'M32 -154L28 -140',
        8,
        -122,
        52,
        -148,
        96,
        -126,
      ),
    ),
    pc(
      'legs',
      'legBN',
      6,
      ...leg('base', 10, true, -6, -50, -54, -134, -86, -72, -92, -7),
      ...leg('base', 8, true, 12, -46, -16, -114, -44, -62, -54, -7),
      ...leg('base', 8, true, 46, -44, 68, -110, 90, -62, 96, -7),
      ...leg('base', 12, true, 66, -50, 92, -140, 114, -128, 122, -104),
    ),
    px(
      'face',
      'head',
      8,
      fur,
      ca('second', 86, -50, 90, -30, 10, 8),
      ...claws('second', [[90, -30]], 10, 120, 0.3),
      ...palp([92, -56], [110, -50], [112, -28], 8),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [66, -96],
      [90, -94],
    ],
    size: 44,
    iris: 'second',
  },
  head: [54, -80],
  mouth: [90, -38],
  center: [-20, -80],
  motion: motion('breathe', 'pounce', 0.6, 0.03),
  anatomy: ['legs', 'jaws'],
  hook: 'a riveted steel carapace band; the body coiled to spring, with riveted plates over the abdomen',
  batch: 'p03',
  k: 0.86,
  dx: -6,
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
      ...leg('second', 9, false, 40, -84, 66, -136, 88, -80, 92, -7),
      ...leg('second', 9, false, -10, -86, -56, -146, -92, -90, -100, -7),
    ),
    px(
      'abdomen',
      'tail1',
      2,
      { ...fur, marking: { kind: 'bands', fill: 'second', n: 3, size: 0.13, angle: 70 } },
      el('base', -64, -74, 56, 44, -8),
      sub(tuft('base', [-112, -66], [-130, -60], 3, 24), 0.45),
      lw('M-90 -46Q-74 -36 -56 -38', 0.7),
    ),
    px(
      'aplates',
      'tail1',
      3,
      { ...steel, role: 'feature' },
      ...[
        [-102, -96, 44],
        [-72, -114, 8],
        [-38, -114, -22],
      ].map(([x, y, a]) => sub(el('accent', x as number, y as number, 22, 10, a as number), 0.5)),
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
      sub(ci('second', 30, -160, 6.5), 0.4),
      sub(ci('second', 10, -150, 6.5), 0.4),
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
      ...leg('base', 10, true, -6, -80, -70, -144, -112, -84, -122, -7),
      ...leg('base', 9, true, 18, -78, -8, -136, -40, -72, -48, -7),
      ...leg('base', 9, true, 52, -78, 80, -130, 104, -76, 108, -7),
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
  k: 0.82,
  dx: -8,
});

export default {
  provenance: provenance('content/families/dartmite/brief.ts', 'p03', 1),
  arts: [dartmite, dartlunge, dartchrome],
} satisfies FormArtModule;
