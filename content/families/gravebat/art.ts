import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  earLeaf,
  el,
  form,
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

/** A ghostly tail wisp hanging from the belly and curling back. */
const wisp = (x: number, y: number, len: number, w: number) =>
  pa(
    'base',
    `M${x - w} ${y}Q${x - w * 0.6} ${y + len * 0.6} ${x - w * 1.8} ${y + len}Q${x + w * 0.2} ${y + len * 0.9} ${x + w} ${y + len * 0.2}Q${x + w * 0.9} ${y} ${x + w * 0.6} ${y - 6}Z`,
  );

const gravebat = form({
  id: 'gravebat',
  family,
  plan: 'chiropter',
  cls: 'xs',
  palette,
  surface: 'fur',
  pieces: [
    pc('earF', 'earF', 1, ...earLeaf('base', 'accent', [0, -170], [-26, -232], 30, -4)),
    pc(
      'wingF',
      'wingF',
      1,
      ...wing(
        [-14, -122],
        [-50, -150],
        [
          [-112, -196],
          [-116, -140],
          [-96, -104],
        ],
        [-30, -92],
        0,
        [[3, 16, 11]],
      ),
    ),
    px('tail', 'tail1', 2, fur, wisp(-6, -70, 66, 16)),
    px(
      'body',
      'body',
      3,
      fur,
      el('base', 0, -104, 36, 42),
      sub(tuft('base', [-6, -132], [-14, -148], 3, 28), 0.45),
    ),
    px(
      'wing',
      'wingN',
      4,
      { role: 'hook' },
      ...wing(
        [18, -122],
        [52, -152],
        [
          [114, -200],
          [118, -142],
          [98, -100],
        ],
        [28, -84],
        0,
        [
          [3, 18, 11],
          [5, 16, 11],
        ],
      ),
    ),
    px(
      'head',
      'head',
      5,
      fur,
      ci('base', 22, -160, 32),
      ...muzzle('base', 48, -148, 15, 11, { nose: 'second', rot: -4 }),
      sub(tuft('base', [2, -142], [-12, -134], 3, 20), 0.45),
    ),
    px('ear', 'earN', 6, { role: 'feature' }, ...earLeaf('base', 'accent', [34, -176], [58, -238], 32, 4)),
  ],
  eyes: {
    style: 'round',
    at: [
      [18, -166],
      [40, -168],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [22, -160],
  mouth: [52, -142],
  center: [0, -110],
  motion: motion('hover', 'swoop', 0.6, 0.05),
  anatomy: ['wings', 'jaws', 'floating'],
  hook: 'finger-strutted violet-grey wings with scalloped edges and pale linen tatters',
  batch: 'P05',
});

const graveshroud = form({
  id: 'graveshroud',
  family,
  plan: 'chiropter',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc('earF', 'earF', 1, ...earLeaf('base', 'accent', [4, -184], [-22, -236], 24, -4)),
    px(
      'wingF',
      'wingF',
      1,
      { role: 'hook' },
      ...wing(
        [-14, -130],
        [-56, -178],
        [
          [-110, -170],
          [-116, -112],
          [-98, -60],
          [-62, -36],
        ],
        [-20, -80],
        0.14,
        [[10, 26, 12]],
      ),
    ),
    px('tail', 'tail1', 2, fur, wisp(-4, -60, 58, 20)),
    px(
      'body',
      'body',
      3,
      fur,
      el('base', 2, -108, 40, 54, 8),
      sub(tuft('base', [-14, -150], [-24, -166], 3, 30), 0.45),
      sub(tuft('base', [14, -66], [18, -50], 3, 22), 0.45),
    ),
    px(
      'wing',
      'wingN',
      4,
      { role: 'hook' },
      ...wing(
        [24, -128],
        [64, -180],
        [
          [116, -172],
          [120, -112],
          [102, -58],
          [66, -32],
        ],
        [26, -74],
        0.14,
        [
          [6, 22, 12],
          [10, 30, 12],
        ],
      ),
    ),
    px(
      'head',
      'head',
      5,
      { ...fur, role: 'feature' },
      ci('base', 26, -170, 30),
      sub(el('extra', 40, -168, 24, 15, -6), 0.45),
      ...muzzle('extra', 52, -158, 14, 10, { nose: 'second', rot: -4 }),
      ...claws('extra', [[48, -150]], 10, 90, 0.1),
    ),
    px('ear', 'earN', 6, fur, ...earLeaf('base', 'accent', [36, -188], [58, -238], 26, 4)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [24, -176],
      [44, -178],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [26, -170],
  mouth: [54, -152],
  center: [0, -110],
  motion: motion('hover', 'swoop', 0.4, 0.05),
  anatomy: ['wings', 'jaws', 'floating'],
  hook: 'huge finger-strutted wings torn into ragged teeth, trailing strips of old burial linen',
  batch: 'P05',
});

export default {
  provenance: provenance('content/families/gravebat/brief.ts', 'P05', 1),
  arts: [gravebat, graveshroud],
} satisfies FormArtModule;
