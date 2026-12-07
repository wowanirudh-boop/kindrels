import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  feathers,
  form,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'bellowpip';
/** Rosy plumage, white face and neck, orange bill, pouch and feet, slate flight feathers. */
const palette = { base: '#E9B3B0', second: '#FBF3EC', accent: '#F4A23C', extra: '#4F5A72' };
const down = { surface: 'fur' } as const;
type XY = [number, number];

/** A webbed foot: a fan of three toes from the ankle with two web seams. */
const foot = (x: number, y: number, w: number) => [
  sub(po('accent', x - 6, y - 10, x + w, y - 4, x + w - 3, y + 6, x - w * 0.4, y + 6), 0.5),
  lw(`M${x} ${y - 6}L${Math.round(x + w * 0.6)} ${y + 4}`, 0.7),
  lw(`M${x} ${y - 7}L${Math.round(x + w * 0.85)} ${y - 1}`, 0.7),
];

/**
 * A pelican bill from the face at `root` to the hooked nail at `tip`: a slim rosy upper mandible
 * (`h` deep at the root) with a ridge line and a slate nail, over an orange throat pouch that
 * hangs from the whole lower edge and sags `sag` below the middle of the bill, with `folds`.
 */
function bill(root: XY, tip: XY, h: number, sag: number, folds: number, round = 0.6) {
  const [rx, ry] = root;
  const [tx, ty] = tip;
  const r = Math.round;
  const L = (t: number): XY => [rx + (tx - rx) * t, ry + (ty - ry) * t];
  const [ax, ay] = L(0.15);
  const [bx, by] = L(0.85);
  const out = [
    pa(
      'accent',
      `M${rx} ${ry}L${tx - 10} ${ty + 2}C${r(bx + sag * 0.3 * round)} ${r(by + sag * 0.55 * round)} ${r(bx + sag * 0.15 * round)} ${r(ay + sag * 1.05)} ${r(ax + (bx - ax) * 0.4)} ${r(ay + sag)}C${r(ax - sag * 0.3 * round)} ${r(ay + sag * 0.95)} ${r(rx - sag * 0.3 * round)} ${r(ry + sag * 0.35)} ${rx} ${ry}Z`,
    ),
    sub(
      pa(
        'base',
        `M${rx - 2} ${ry - h}C${r(ax + 10)} ${r(ay - h * 1.05)} ${r(bx)} ${r(by - h * 0.7)} ${tx + 2} ${ty - 4}Q${tx + 9} ${ty + 2} ${tx + 1} ${ty + 8}Q${tx - 2} ${ty + 3} ${tx - 8} ${ty + 2}L${rx} ${ry + 3}Z`,
      ),
      0.5,
    ),
    sub(ci('extra', tx + 2, ty + 1, 7), 0.4),
    lw(
      `M${rx + 6} ${r(ry - h * 0.45)}C${r(ax + 12)} ${r(ay - h * 0.55)} ${r(bx)} ${r(by - h * 0.4)} ${tx - 6} ${ty - 3}`,
      0.6,
    ),
  ];
  for (let i = 1; i <= folds; i++) {
    const [fx, fy] = L(0.15 + (0.6 * i) / (folds + 1));
    out.push(
      lw(`M${r(fx)} ${r(fy + 6)}Q${r(fx - 7)} ${r(fy + sag * 0.5)} ${r(fx - 3)} ${r(fy + sag * 0.85)}`, 0.6),
    );
  }
  return out;
}

/** A long wading leg: thigh hidden in the belly down, a jointed orange shank, a webbed foot. */
const shank = (hip: XY, knee: XY, ankle: XY, r: number, w: number) => [
  ca('accent', hip[0], hip[1], knee[0], knee[1], r, r * 0.85),
  sub(ca('accent', knee[0], knee[1], ankle[0], ankle[1], r * 0.85, r * 0.75), 0.5),
  ...foot(ankle[0] - 8, ankle[1] + 6, w),
];

/** Stage 1: a round downy chick squatting on its belly, bill tipped up to beg, wing stubs flapping. */
const bellowpip = form({
  id: 'bellowpip',
  family,
  plan: 'avian',
  cls: 's',
  palette,
  pieces: [
    pc('feet', 'legFN', 1, ...foot(-8, -6, 50), ...foot(34, -6, 50)),
    px('tail', 'tail1', 1, down, tuft('base', [-96, -60], [-128, -66], 3, 30)),
    px('wingF', 'wingF', 1, down, tuft('base', [-20, -104], [-46, -158], 3, 30)),
    px(
      'body',
      'body',
      2,
      { ...down, belly: { fill: 'second', depth: 0.4 } },
      el('base', -30, -60, 74, 54),
      sub(tuft('base', [-70, -102], [-92, -122], 3, 30), 0.45),
      sub(tuft('second', [26, -60], [44, -28], 3, 30), 0.45),
    ),
    px(
      'wing',
      'wingN',
      3,
      down,
      lf('base', -36, -80, -98, -128, 36, 8),
      sub(tuft('base', [-80, -112], [-108, -136], 3, 22), 0.45),
      lw('M-46 -86Q-68 -100 -84 -116', 0.6),
    ),
    px(
      'head',
      'head',
      4,
      down,
      ci('base', 22, -126, 46),
      mk(el('second', 40, -120, 28, 32)),
      tuft('base', [8, -166], [-6, -192], 3, 34),
    ),
    px('bill', 'jaw', 5, { surface: 'glossy', role: 'hook' }, ...bill([58, -130], [116, -158], 18, 22, 2)),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [34, -138],
      [54, -140],
    ],
    size: 26,
    iris: 'extra',
  },
  head: [22, -126],
  mouth: [110, -152],
  center: [-30, -60],
  motion: motion('bob', 'swoop', 0.6, 0.04),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a stubby orange bill with a small throat pouch, tipped up to beg',
  batch: 'P01',
  k: 0.916,
  dx: 1.5,
  dy: 0,
});

/** Stage 2: a gangly juvenile striding forward, neck thrust out level, wings lifted to balance. */
const bellowbeak = form({
  id: 'bellowbeak',
  family,
  plan: 'avian',
  cls: 'm',
  palette,
  pieces: [
    pc(
      'feet',
      'legFN',
      1,
      ...shank([-36, -96], [-46, -56], [-70, -14], 10, 40),
      ...shank([-8, -96], [-20, -52], [24, -14], 10, 40),
    ),
    px(
      'wingF',
      'wingF',
      1,
      down,
      ...feathers('extra', [-28, -142], 222, 252, 3, 74, 24),
      sub(lf('base', -6, -132, -60, -196, 30, 6), 0.5),
    ),
    pc('tail', 'tail1', 1, ...feathers('base', [-92, -112], 170, 206, 3, 30, 20)),
    px(
      'body',
      'body',
      2,
      { ...down, belly: { fill: 'second', depth: 0.32 } },
      el('base', -32, -114, 68, 48, 6),
      pa(
        'base',
        tube([
          [10, -128, 18],
          [40, -136, 15],
          [62, -152, 14],
          [84, -160, 15],
        ]),
      ),
      sub(tuft('second', [18, -112], [40, -92], 3, 22), 0.45),
    ),
    px(
      'wing',
      'wingN',
      3,
      { ...down, role: 'feature' },
      ...feathers('extra', [-40, -136], 200, 232, 3, 88, 26),
      sub(lf('base', -14, -128, -100, -170, 36, 8), 0.55),
      sub(lf('second', -18, -126, -58, -146, 20, 4), 0.5),
    ),
    px(
      'head',
      'head',
      4,
      down,
      el('second', 94, -162, 31, 26, -6),
      sub(tuft('base', [80, -180], [54, -190], 3, 18), 0.45),
    ),
    px('bill', 'jaw', 5, { surface: 'glossy', role: 'hook' }, ...bill([116, -160], [186, -142], 14, 34, 3)),
  ],
  eyes: {
    style: 'oval',
    at: [
      [96, -168],
      [113, -170],
    ],
    size: 26,
    iris: 'extra',
  },
  head: [94, -162],
  mouth: [180, -136],
  center: [-32, -116],
  motion: motion('bob', 'swoop', 0.45, 0.03),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a long orange bill with a hanging pouch thrust out on a gangly neck',
  batch: 'P01',
  k: 0.73,
  dx: -26,
  dy: 1,
});

/** Stage 3: a great pelican drawn up tall, chest out, wings half spread, the pouch billowed as it booms. */
const bellowmaw = form({
  id: 'bellowmaw',
  family,
  plan: 'avian',
  cls: 'l',
  palette,
  pieces: [
    pc(
      'feet',
      'legFN',
      1,
      ...shank([-34, -70], [-30, -40], [-40, -14], 11, 46),
      ...shank([0, -70], [8, -40], [8, -14], 11, 46),
    ),
    px(
      'wingF',
      'wingF',
      1,
      down,
      ...feathers('extra', [-50, -236], 232, 262, 3, 84, 26),
      sub(lf('base', -12, -186, -62, -262, 32, 6), 0.5),
    ),
    pc('tail', 'tail1', 1, ...feathers('base', [-56, -62], 150, 186, 3, 48, 22)),
    px('crest', 'crest', 2, { ...down, role: 'feature' }, tuft('second', [8, -276], [-42, -300], 4, 32)),
    px(
      'body',
      'body',
      3,
      { ...down, belly: { fill: 'second', depth: 0.32 } },
      el('base', -18, -116, 56, 82, -16),
      pa(
        'base',
        tube([
          [8, -170, 26],
          [6, -210, 20],
          [12, -246, 18],
          [26, -268, 19],
        ]),
      ),
    ),
    px(
      'wing',
      'wingN',
      4,
      down,
      ...feathers('extra', [-70, -186], 196, 240, 4, 108, 30),
      sub(lf('base', -16, -168, -128, -214, 46, 10), 0.55),
      sub(lf('second', -20, -166, -70, -192, 26, 6), 0.5),
    ),
    px(
      'head',
      'head',
      5,
      down,
      el('second', 30, -268, 30, 26, -6),
      sub(tuft('second', [12, -288], [-10, -298], 3, 22), 0.45),
    ),
    px(
      'bill',
      'jaw',
      6,
      { surface: 'glossy', role: 'hook' },
      ...bill([52, -264], [132, -238], 13, 120, 3, 1.1),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [32, -274],
      [50, -276],
    ],
    size: 26,
    iris: 'extra',
  },
  head: [30, -268],
  mouth: [126, -230],
  center: [-18, -116],
  motion: motion('bob', 'slam', 0.35, 0.03),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a huge billowing orange throat pouch slung under a long bill',
  batch: 'P01',
  k: 0.731,
  dx: 12,
  dy: 1.5,
});

export default {
  provenance: provenance('content/families/bellowpip/brief.ts', 'P01', 1),
  arts: [bellowpip, bellowbeak, bellowmaw],
} satisfies FormArtModule;
