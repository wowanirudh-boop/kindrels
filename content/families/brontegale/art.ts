import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  feathers,
  form,
  lf,
  ln,
  lw,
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
    px('wingF', 'wingF', 1, plume, ...wing([6, -100], [-16, -52], [-40, -104], [172, 156, 108])),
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
      ca('second', 0, -94, -16, -70, 7, 6),
      sub(po('second', -24, -76, -8, -66, -14, -58, -32, -60), 0.5),
      lw('M-18 -68L-26 -61', 0.7),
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
      el('accent', 74, -98, 35, 34),
      spark(
        [
          [62, -122],
          [80, -106],
          [64, -94],
          [84, -74],
        ],
        16,
      ),
      spark(
        [
          [100, -104],
          [114, -112],
          [114, -94],
          [128, -96],
        ],
        15,
      ),
      spark(
        [
          [76, -68],
          [66, -52],
          [82, -50],
          [72, -32],
        ],
        15,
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
  arts: [brontegale],
} satisfies FormArtModule;
