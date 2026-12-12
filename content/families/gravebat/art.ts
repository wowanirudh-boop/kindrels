import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  claws,
  earLeaf,
  el,
  form,
  hemBand,
  hollowEyes,
  lw,
  motion,
  muzzle,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
  tuft,
  wispTrail,
} from '../../art/plans/kit';

const family = 'gravebat';
const palette = { base: '#B7A3C8', second: '#5E5470', accent: '#7FE6EA', extra: '#EDE4CF' };
const fur = { surface: 'fur' } as const;
type P = [number, number];
const r = Math.round;
const lerp = (a: P, b: P, t: number, toward: P, d: number): P => {
  const x = a[0] + (b[0] - a[0]) * t;
  const y = a[1] + (b[1] - a[1]) * t;
  return [r(x + (toward[0] - x) * d), r(y + (toward[1] - y) * d)];
};

/**
 * A membrane wing: the forearm from the shoulder to the wrist, finger bones from the wrist to each
 * tip, and a trailing edge back to the flank. Between the fingers the edge is
 * scalloped (`rag` 0) or torn into ragged teeth (`rag` > 0). `strips` hang linen tatters from the
 * trailing edge (edge index, length, width).
 */
function wing(shoulder: P, wrist: P, tips: P[], flank: P, rag: number, strips: [number, number, number][]) {
  const pts = [...tips, flank];
  let d = `M${shoulder.join(' ')}L${wrist.join(' ')}L${(tips[0] as P).join(' ')}`;
  const edge: P[] = [tips[0] as P];
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i] as P;
    const b = pts[i + 1] as P;
    if (rag) {
      const p1 = lerp(a, b, 0.3, wrist, 0.28);
      const p2 = lerp(a, b, 0.5, wrist, 0.28 - rag);
      const p3 = lerp(a, b, 0.7, wrist, 0.3);
      edge.push(p1, p2, p3, b);
      d += `L${p1.join(' ')}L${p2.join(' ')}L${p3.join(' ')}L${b.join(' ')}`;
    } else {
      const c = lerp(a, b, 0.5, wrist, 0.34);
      edge.push(lerp(a, b, 0.5, wrist, 0.17), b);
      d += `Q${c.join(' ')} ${b.join(' ')}`;
    }
  }
  return [
    pa('second', `${d}Z`),
    sub(
      pa(
        'base',
        `M${shoulder.join(' ')}L${lerp(shoulder, wrist, 0.8, flank, 0).join(' ')}L${lerp(flank, wrist, 0.25, flank, 0).join(' ')}L${flank.join(' ')}Z`,
      ),
      0.45,
    ),
    ...strips.map(([i, len, w]) => {
      const [x, y] = edge[i] as P;
      return sub(
        pa(
          'extra',
          tube([
            [x, y - 6, w / 2],
            [x - 5, y + len * 0.5, w / 2],
            [x + 3, y + len, w / 2 - 1],
          ]),
        ),
        0.45,
      );
    }),
    ...tips.map((t) => lw(`M${wrist.join(' ')}L${lerp(t, t, 0, wrist, 0.14).join(' ')}`, 0.7)),
    ca('base', shoulder[0], shoulder[1], wrist[0], wrist[1], 8, 6),
    ...claws('extra', [wrist], 12, -90, wrist[0] > shoulder[0] ? 0.3 : -0.3),
  ];
}

/**
 * Gravebat: a roosting juvenile, upright and compact, with both wings folded down around the body
 * like a cloak (finger struts and thumb claws showing), huge lantern ears and a short tail wisp.
 */
const gravebat = form({
  id: 'gravebat',
  family,
  plan: 'chiropter',
  cls: 'xs',
  palette,
  surface: 'fur',
  pieces: [
    pc('earF', 'earF', 1, ...earLeaf('base', 'accent', [4, -186], [-30, -250], 34, -4)),
    pc(
      'wingF',
      'wingF',
      1,
      ...wing(
        [-18, -136],
        [-60, -158],
        [
          [-80, -96],
          [-64, -58],
          [-30, -44],
        ],
        [-4, -88],
        0,
        [[3, 16, 11]],
      ),
    ),
    px(
      'tail',
      'tail1',
      2,
      fur,
      wispTrail('base', [-14, -84], [14, -78], 64, { angle: 118, lobes: 2, curl: -0.5 }),
    ),
    px(
      'body',
      'body',
      3,
      fur,
      el('base', 0, -112, 34, 44),
      sub(tuft('base', [-4, -142], [-12, -158], 3, 26), 0.45),
      hemBand('extra', -40, 40, -90, 50, { n: 3, h: 7 }),
    ),
    px(
      'wing',
      'wingN',
      4,
      { role: 'hook' },
      ...wing(
        [16, -132],
        [60, -156],
        [
          [80, -92],
          [62, -52],
          [24, -38],
        ],
        [-4, -84],
        0,
        [
          [3, 18, 11],
          [5, 14, 10],
        ],
      ),
    ),
    px(
      'head',
      'head',
      5,
      fur,
      ci('base', 14, -176, 36),
      ...muzzle('base', 44, -164, 15, 11, { nose: 'second', rot: -4 }),
      sub(tuft('base', [-8, -156], [-20, -148], 3, 20), 0.45),
    ),
    px('ear', 'earN', 6, { role: 'feature' }, ...earLeaf('base', 'accent', [30, -196], [54, -262], 36, 4)),
  ],
  eyes: hollowEyes({
    style: 'round',
    at: [
      [8, -182],
      [32, -184],
    ],
    size: 24,
    iris: 'accent',
  }),
  head: [14, -176],
  mouth: [48, -158],
  center: [0, -116],
  k: 0.88,
  motion: motion('hover', 'swoop', 0.6, 0.05),
  anatomy: ['wings', 'jaws', 'floating'],
  hook: 'finger-strutted violet-grey wings folded like a cloak, with scalloped edges and pale linen tatters',
  batch: 'P05',
});

/**
 * Graveshroud: a swooping glide. The body levels out and leans into the dive, both wings sweep up
 * and back torn into ragged teeth, the ears lie back, and the body trails off into a long wisp.
 */
const graveshroud = form({
  id: 'graveshroud',
  family,
  plan: 'chiropter',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc('earF', 'earF', 1, ...earLeaf('base', 'accent', [60, -166], [24, -204], 22, 4)),
    px(
      'wingF',
      'wingF',
      1,
      { role: 'hook' },
      ...wing(
        [34, -150],
        [36, -236],
        [
          [44, -294],
          [10, -306],
          [-22, -290],
        ],
        [-6, -164],
        0.16,
        [[6, 24, 12]],
      ),
    ),
    px(
      'tail',
      'tail1',
      2,
      fur,
      wispTrail('base', [-30, -148], [-22, -110], 112, { angle: 170, lobes: 3, curl: 0.5 }),
    ),
    px(
      'body',
      'body',
      3,
      fur,
      el('base', 10, -130, 52, 30, -12),
      sub(tuft('base', [40, -154], [32, -172], 3, 26), 0.45),
      hemBand('extra', -50, 70, -110, 40, { n: 4, h: 7 }),
    ),
    px(
      'wing',
      'wingN',
      4,
      { role: 'hook' },
      ...wing(
        [16, -148],
        [-14, -236],
        [
          [-40, -300],
          [-92, -278],
          [-120, -222],
          [-90, -166],
        ],
        [-22, -128],
        0.16,
        [
          [6, 22, 12],
          [10, 32, 12],
        ],
      ),
    ),
    px(
      'head',
      'head',
      5,
      { ...fur, role: 'feature' },
      ci('base', 76, -148, 28),
      sub(el('extra', 90, -146, 22, 14, -8), 0.45),
      ...muzzle('extra', 102, -136, 14, 10, { nose: 'second', rot: -4 }),
      ...claws('extra', [[98, -128]], 10, 90, 0.1),
    ),
    px('ear', 'earN', 6, fur, ...earLeaf('base', 'accent', [76, -168], [44, -216], 26, 6)),
  ],
  eyes: hollowEyes({
    style: 'keen',
    at: [
      [76, -154],
      [94, -156],
    ],
    size: 22,
    iris: 'accent',
  }),
  head: [76, -148],
  mouth: [104, -130],
  center: [10, -130],
  k: 0.88,
  dy: 30,
  motion: motion('hover', 'swoop', 0.4, 0.05),
  anatomy: ['wings', 'jaws', 'floating'],
  hook: 'huge finger-strutted wings swept back and torn into ragged teeth, trailing strips of old burial linen',
  batch: 'P05',
});

export default {
  provenance: provenance('content/families/gravebat/brief.ts', 'P05', 1),
  arts: growingStages([gravebat, graveshroud], ['gravewing', 2, 1, 0, 22, 'm']),
} satisfies FormArtModule;
