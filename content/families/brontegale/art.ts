import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  el,
  feathers,
  form,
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
} from '../../art/plans/kit';

const family = 'brontegale';
/** Storm slate, pale storm grey, red-gold pouch, lightning yellow. */
const palette = { base: '#34506E', second: '#CBD8E6', accent: '#E9553A', extra: '#FFD84A' };
const plume = { surface: 'fur' } as const;

/** A zigzag spark through the points, `w` thick, as a sub-part. */
function spark(pts: [number, number][], w: number) {
  const left: number[] = [];
  const right: number[] = [];
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const [x, y] = pts[i] as [number, number];
    const [ax, ay] = pts[Math.max(0, i - 1)] as [number, number];
    const [bx, by] = pts[Math.min(n - 1, i + 1)] as [number, number];
    const l = Math.hypot(bx - ax, by - ay) || 1;
    const h = (w * (1 - (0.3 * i) / (n - 1))) / 2;
    left.push(Math.round(x - ((by - ay) / l) * h), Math.round(y + ((bx - ax) / l) * h));
    right.unshift(Math.round(y - ((bx - ax) / l) * h));
    right.unshift(Math.round(x + ((by - ay) / l) * h));
  }
  return sub(po('extra', ...left, ...right), 0.4);
}

/**
 * A crooked frigatebird wing: the inner wing rises from the shoulder to a sharp wrist, long
 * primaries sweep back from the wrist in a shrinking fan, and secondaries hang from the inner
 * trailing edge.
 */
function wing(
  sh: [number, number],
  wr: [number, number],
  back: [number, number],
  prim: [number, number, number],
  sec?: [number, number, number],
) {
  const [a0, a1, len] = prim;
  const mid: [number, number] = [(wr[0] + back[0]) / 2, (wr[1] + back[1]) / 2];
  const out = [
    ...(sec ? feathers('base', mid, sec[0], sec[1], 3, sec[2], 24, { shrink: 0.2 }) : []),
    ...feathers('base', wr, a0, a1, sec ? 4 : 3, len, 26, { shrink: 0.42, bend: -4 }),
    pa(
      'base',
      `M${sh[0]} ${sh[1]}Q${(sh[0] + wr[0]) / 2 + 10} ${(sh[1] + wr[1]) / 2} ${wr[0]} ${wr[1]}Q${mid[0] - 4} ${mid[1] + 6} ${back[0]} ${back[1]}Q${(sh[0] + back[0]) / 2} ${sh[1] + 10} ${sh[0]} ${sh[1]}Z`,
    ),
  ];
  if (sec)
    out.push(
      lw(
        `M${sh[0] - 4} ${sh[1] - 12}Q${(sh[0] + wr[0]) / 2} ${(sh[1] + wr[1]) / 2 + 4} ${wr[0] - 4} ${wr[1] + 16}`,
        0.7,
      ),
    );
  return out;
}

const brontegale = form({
  id: 'brontegale',
  family,
  plan: 'avian',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    px('wingF', 'wingF', 1, plume, ...wing([30, -124], [66, -190], [4, -132], [216, 196, 124])),
    px(
      'tail',
      'tail1',
      2,
      plume,
      sub(lf('base', -50, -116, -128, -150, 18, -6), 0.5),
      sub(lf('base', -50, -108, -126, -84, 18, 6), 0.5),
      lw('M-64 -120L-112 -142', 0.6),
      lw('M-64 -106L-110 -90', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      2,
      ca('second', 10, -96, -22, -84, 7, 6.5),
      sub(po('second', -36, -88, -20, -82, -24, -74, -40, -76), 0.5),
      ca('second', -6, -96, -40, -92, 7, 6.5),
      sub(po('second', -54, -96, -38, -90, -42, -82, -58, -84), 0.5),
      lw('M-30 -82L-36 -77', 0.7),
    ),
    px(
      'body',
      'body',
      3,
      { ...plume, belly: { fill: 'second', depth: 0.42 } },
      el('base', 0, -114, 62, 30, -6),
    ),
    px(
      'wing',
      'wingN',
      4,
      { ...plume, role: 'feature' },
      ...wing([14, -128], [42, -204], [-40, -124], [204, 178, 142], [150, 172, 54]),
    ),
    px(
      'pouch',
      'jaw',
      5,
      { surface: 'glossy', role: 'hook' },
      pa('accent', 'M50 -128Q36 -108 40 -86Q44 -50 78 -50Q112 -52 112 -88Q112 -114 90 -126Q70 -134 50 -128Z'),
      mk(
        spark(
          [
            [58, -122],
            [74, -104],
            [60, -92],
            [80, -74],
            [68, -62],
            [80, -48],
          ],
          16,
        ),
      ),
      lw('M74 -104L92 -100L100 -86', 0.6),
      lw('M60 -92L48 -84L46 -70', 0.6),
      lw('M80 -74L96 -70', 0.6),
      lw('M66 -126Q86 -126 98 -116', 0.6),
      spark(
        [
          [96, -54],
          [108, -46],
          [102, -38],
          [116, -30],
        ],
        11,
      ),
    ),
    px(
      'head',
      'head',
      6,
      plume,
      ci('base', 62, -138, 22),
      sub(
        pa('second', 'M72 -148Q104 -150 126 -140Q130 -128 120 -120Q118 -130 110 -132Q92 -130 74 -128Z'),
        0.5,
      ),
      ln('M78 -138Q98 -138 116 -134'),
      lw('M46 -154Q62 -162 78 -152', 0.8),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [60, -144],
      [74, -145],
    ],
    size: 20,
    iris: 'extra',
  },
  head: [62, -138],
  mouth: [120, -128],
  center: [0, -114],
  motion: motion('hover', 'swoop', 0.35, 0.03),
  anatomy: ['beak', 'wings', 'legs', 'tail'],
  hook: 'a huge red-gold throat pouch, inflated and crackling with yellow lightning',
  k: 0.9,
  dx: 0,
  batch: 'P01',
});

export default {
  provenance: provenance('content/families/brontegale/brief.ts', 'P01', 1),
  arts: growingStages([brontegale], ['thundraft', 4, 0.9782, 0, 23, 'm'], ['drowspark', 8, 1, 0, 24, 'xs']),
} satisfies FormArtModule;
