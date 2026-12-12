import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  claws,
  el,
  form,
  limb,
  ln,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'lodestride';
const batch = 'P08';
/** Indigo-violet hide, pale steel belly, steel-blue meteorite plates, gold star shards and claws. */
const palette = { base: '#4B3F8C', second: '#C9CCE0', accent: '#8FA6CF', extra: '#F2D27A' };
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;
const metal = { surface: 'metal' } as const;

/** A raptor leg: haunch, shin, a long foot with toe seams, gold claws and a raised sickle claw. */
const leg = (hip: XY, knee: XY, ankle: XY, thigh: number, shin: number) => [
  ...limb({
    hip,
    knee,
    ankle,
    thigh,
    shin,
    fill: 'base',
    foot: 'sole',
    footLen: 40,
    toes: 3,
    claws: 'extra',
  }),
  ...claws('extra', [[ankle[0] + 6, -14]], 18, -70, 0.5),
];

/** A bevelled plate: a quad with a facet line along its top edge and crosshatch etching. */
function plate(p: number[], hatch = 0) {
  const [ax = 0, ay = 0, bx = 0, by = 0, cx = 0, cy = 0, dx = 0, dy = 0] = p;
  const out = [sub(po('accent', ...p), 0.55)];
  out.push(
    lw(
      `M${r1(ax + (dx - ax) * 0.25)} ${r1(ay + (dy - ay) * 0.25)}L${r1(bx + (cx - bx) * 0.25)} ${r1(by + (cy - by) * 0.25)}`,
      0.6,
    ),
  );
  for (let i = 1; i <= hatch; i++) {
    const t = i / (hatch + 1);
    // Two crossing families of etched lines (the meteorite pattern).
    const p1: XY = [ax + (bx - ax) * t, ay + (by - ay) * t];
    const p2: XY = [dx + (cx - dx) * (t * 0.7), dy + (cy - dy) * (t * 0.7)];
    out.push(lw(`M${r1(p1[0])} ${r1(p1[1] + 6)}L${r1(p2[0])} ${r1(p2[1] - 2)}`, 0.5));
    const q1: XY = [ax + (bx - ax) * (t * 0.7), ay + (by - ay) * (t * 0.7)];
    const q2: XY = [dx + (cx - dx) * t, dy + (cy - dy) * t];
    out.push(lw(`M${r1(q1[0] + 4)} ${r1(q1[1] + 6)}L${r1(q2[0] + 8)} ${r1(q2[1] - 2)}`, 0.5));
  }
  return out;
}

/** The star-shard crest (hook): faceted gold kites radiating from a hub behind the eyes. */
function crest(hx: number, hy: number) {
  const shards: [number, number, number][] = [
    [-196, 40, 12],
    [-168, 60, 15],
    [-138, 54, 14],
    [-108, 34, 11],
  ];
  const out = shards.map(([deg, len, w]) => {
    const a = (deg * Math.PI) / 180;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const m = len * 0.35;
    return sub(
      po(
        'extra',
        hx,
        hy,
        r1(hx + c * m - s * w),
        r1(hy + s * m + c * w),
        r1(hx + c * len),
        r1(hy + s * len),
        r1(hx + c * m + s * w),
        r1(hy + s * m - c * w),
      ),
      0.5,
    );
  });
  out.push(sub(ci('extra', hx, hy, 9), 0.5));
  out.push(lw(`M${hx} ${hy}L${r1(hx + Math.cos(-2.93) * 44)} ${r1(hy + Math.sin(-2.93) * 44)}`, 0.5));
  return out;
}

const tailPts: [number, number, number][] = [
  [-30, -108, 34],
  [-70, -104, 23],
  [-100, -94, 14],
  [-124, -80, 8],
];

const lodestride = form({
  id: 'lodestride',
  family,
  batch,
  plan: 'theropod',
  cls: 'm',
  palette,
  pieces: [
    pc('legF', 'legBF', 1, ...leg([-30, -96], [-10, -60], [-28, -24], 20, 12)),
    px(
      'tail',
      'tail1',
      2,
      { marking: { kind: 'spots', fill: 'second', n: 5, size: 0.15, seed: 7, area: [0.3, 0.1, 0.9, 0.6] } },
      pa('base', tube(tailPts)),
    ),
    px('tailPlates', 'tail1', 3, metal, ...plate([-96, -104, -62, -122, -56, -106, -90, -94], 1)),
    px(
      'body',
      'body',
      4,
      { belly: { fill: 'second', depth: 0.36 } },
      el('base', -8, -104, 62, 40, -8),
      pa(
        'base',
        tube([
          [30, -114, 26],
          [52, -130, 19],
          [66, -144, 16],
        ]),
      ),
      ln('M22 -80Q40 -90 46 -110'),
    ),
    px(
      'plates',
      'body',
      5,
      metal,
      ...plate([-58, -126, -14, -152, 22, -140, -22, -106], 2),
      ...plate([20, -138, 42, -154, 58, -146, 34, -124], 0),
    ),
    pc('leg', 'legBN', 6, ...leg([-8, -96], [16, -58], [-4, -24], 24, 14)),
    pc(
      'arm',
      'armN',
      7,
      ca('base', 40, -100, 58, -82, 10, 8),
      ca('base', 58, -82, 74, -88, 8, 7),
      ...claws(
        'extra',
        [
          [74, -92],
          [76, -84],
        ],
        12,
        50,
        0.4,
      ),
    ),
    px('crest', 'crest', 8, { role: 'hook', surface: 'metal' }, ...crest(64, -160)),
    px(
      'head',
      'head',
      9,
      {},
      el('base', 78, -152, 26, 21, -6),
      pa('base', 'M84 -170L130 -158Q136 -150 128 -144L86 -134Z'),
      sub(po('accent', 72, -170, 100, -168, 104, -162, 76, -160), 0.5),
      lw('M92 -144L126 -148', 0.8),
      lw('M112 -160L118 -158', 0.6),
      sub(el('second', 82, -136, 18, 8, -10), 0.5),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [82, -156],
      [98, -156],
    ],
    size: 20,
    iris: 'extra',
  },
  head: [80, -152],
  mouth: [120, -144],
  center: [-8, -104],
  motion: motion('breathe', 'lunge', 0.45, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a gold star-shard crest fanning back from the skull over etched meteorite plates',
  k: 0.92,
  dx: 0,
});

export default {
  provenance: provenance('content/families/lodestride/brief.ts', batch, 1),
  arts: growingStages(
    [lodestride],
    ['magnetrot', 0, 0.9927, -2, -1, 'm'],
    ['lodeling', 1, 0.9927, -2, -1, 'xs'],
  ),
} satisfies FormArtModule;
