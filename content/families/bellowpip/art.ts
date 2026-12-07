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
    sub(ci('extra', tx + 2, ty + 1, 6), 0.4),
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

/** A folded wing: a covert leaf, slate primaries past its tip, a covert row on top. */
const wing = (rx: number, ry: number, tx: number, ty: number, w: number, slate: boolean) => {
  const a = (Math.atan2(ty - ry, tx - rx) * 180) / Math.PI;
  const len = Math.hypot(tx - rx, ty - ry);
  const mx = rx + (tx - rx) * 0.5;
  const my = ry + (ty - ry) * 0.5;
  return [
    ...feathers(slate ? 'extra' : 'base', [mx, my], a - 8, a + 8, 3, len * 0.55, w * 0.42),
    sub(lf('base', rx, ry, rx + (tx - rx) * 0.8, ry + (ty - ry) * 0.8, w, -6), 0.55),
    sub(lf('second', rx + 4, ry + 4, mx, my + 2, w * 0.6, -4), 0.5),
  ];
};

const bellowpip = form({
  id: 'bellowpip',
  family,
  plan: 'avian',
  cls: 's',
  palette,
  pieces: [
    pc(
      'feet',
      'legFN',
      1,
      ca('accent', -50, -30, -52, -12, 8, 7),
      ca('accent', -6, -30, -4, -12, 8, 7),
      ...foot(-60, -6, 46),
      ...foot(-14, -6, 46),
    ),
    px('tail', 'tail1', 1, down, tuft('base', [-96, -96], [-124, -112], 3, 30)),
    px(
      'body',
      'body',
      2,
      { ...down, belly: { fill: 'second', depth: 0.38 } },
      el('base', -36, -84, 70, 62),
      sub(tuft('base', [-60, -138], [-72, -156], 3, 34), 0.45),
      sub(tuft('second', [12, -80], [28, -46], 3, 30), 0.45),
    ),
    px(
      'wing',
      'wingN',
      3,
      down,
      lf('base', -30, -104, -92, -58, 40, -6),
      sub(tuft('base', [-74, -70], [-100, -50], 3, 24), 0.45),
      lw('M-38 -98Q-60 -86 -76 -68', 0.6),
    ),
    px(
      'head',
      'head',
      4,
      down,
      ci('base', 14, -150, 42),
      mk(el('second', 32, -146, 26, 30)),
      tuft('base', [0, -188], [-8, -208], 3, 32),
    ),
    px('bill', 'jaw', 5, { surface: 'glossy', role: 'hook' }, ...bill([46, -148], [118, -132], 12, 24, 2)),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [26, -160],
      [46, -161],
    ],
    size: 24,
    iris: 'extra',
  },
  head: [14, -150],
  mouth: [112, -126],
  center: [-36, -84],
  motion: motion('bob', 'swoop', 0.6, 0.04),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a stubby orange bill with a small throat pouch',
  batch: 'P01',
  k: 0.95,
  dx: 4,
});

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
      ca('accent', -52, -76, -56, -12, 8, 7),
      ca('accent', -18, -76, -12, -12, 8, 7),
      ...foot(-64, -6, 40),
      ...foot(-20, -6, 40),
    ),
    pc('tail', 'tail1', 1, ...feathers('base', [-96, -112], 160, 196, 3, 30, 20)),
    px(
      'body',
      'body',
      2,
      { ...down, belly: { fill: 'second', depth: 0.3 } },
      el('base', -40, -108, 76, 60, -8),
      pa(
        'base',
        tube([
          [-4, -126, 18],
          [18, -158, 13],
          [16, -192, 13],
          [28, -206, 14],
        ]),
      ),
      sub(tuft('second', [16, -112], [30, -84], 3, 24), 0.45),
    ),
    px('wing', 'wingN', 3, { ...down, role: 'feature' }, ...wing(-14, -124, -112, -94, 40, true)),
    px(
      'head',
      'head',
      4,
      down,
      el('second', 32, -206, 32, 27, -10),
      sub(tuft('base', [16, -224], [-6, -232], 3, 18), 0.45),
    ),
    px('bill', 'jaw', 5, { surface: 'glossy', role: 'hook' }, ...bill([48, -204], [126, -180], 12, 34, 3)),
  ],
  eyes: {
    style: 'oval',
    at: [
      [32, -212],
      [50, -214],
    ],
    size: 20,
    iris: 'extra',
  },
  head: [32, -206],
  mouth: [120, -162],
  center: [-40, -110],
  motion: motion('bob', 'swoop', 0.45, 0.03),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a long orange bill with a hanging pouch on a gangly S-neck',
  batch: 'P01',
  k: 0.92,
  dx: 4,
});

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
      ca('accent', -58, -56, -62, -12, 10, 8),
      ca('accent', -18, -56, -12, -12, 10, 8),
      ...foot(-72, -6, 44),
      ...foot(-22, -6, 44),
    ),
    pc('tail', 'tail1', 1, ...feathers('base', [-100, -104], 160, 200, 3, 34, 22)),
    px('crest', 'crest', 2, { ...down, role: 'feature' }, tuft('second', [6, -214], [-40, -228], 4, 30)),
    px(
      'body',
      'body',
      3,
      { ...down, belly: { fill: 'second', depth: 0.3 } },
      el('base', -44, -104, 76, 58, -6),
      pa(
        'base',
        tube([
          [0, -126, 26],
          [18, -160, 20],
          [12, -196, 18],
          [22, -214, 19],
        ]),
      ),
      sub(tuft('second', [24, -132], [44, -104], 3, 26), 0.45),
    ),
    px('wing', 'wingN', 4, down, ...wing(-14, -128, -122, -82, 52, true)),
    px(
      'head',
      'head',
      5,
      down,
      el('second', 26, -212, 30, 26, -10),
      sub(tuft('second', [8, -232], [-14, -242], 3, 22), 0.45),
    ),
    px(
      'bill',
      'jaw',
      6,
      { surface: 'glossy', role: 'hook' },
      ...bill([46, -210], [126, -194], 13, 112, 3, 1.1),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [26, -218],
      [46, -220],
    ],
    size: 21,
    iris: 'extra',
  },
  head: [26, -212],
  mouth: [120, -168],
  center: [-44, -104],
  motion: motion('bob', 'slam', 0.35, 0.03),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a huge billowing orange throat pouch slung under a long bill',
  batch: 'P01',
  k: 0.88,
  dx: 4,
});

export default {
  provenance: provenance('content/families/bellowpip/brief.ts', 'P01', 1),
  arts: [bellowpip, bellowbeak, bellowmaw],
} satisfies FormArtModule;
