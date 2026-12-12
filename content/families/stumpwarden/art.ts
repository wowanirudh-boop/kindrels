import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  earLeaf,
  el,
  form,
  lf,
  lw,
  motion,
  muzzle,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'stumpwarden';
/** Moss-green hide, bark brown, fresh-leaf green, sap amber on the cut faces. */
const palette = { base: '#4F7F3E', second: '#6A4A30', accent: '#A9D65C', extra: '#E2A54A' };
const r = Math.round;

type XY = [number, number];

/**
 * A sawn stump rising from the back: a bark trunk (its foot hidden in the body), the cut face in
 * sap amber with a growth ring, and a sapling of two broad leaves from the heart.
 */
function stump(cx: number, base: number, w: number, h: number, leaves: [number, number, number, number][]) {
  const top = base - h;
  const ry = r(w * 0.22);
  return [
    po('second', cx - w / 2, base, cx - w / 2 + 3, top, cx + w / 2 - 3, top, cx + w / 2, base),
    sub(el('extra', cx, top, w / 2 - 2, ry), 0.5),
    lw(
      `M${r(cx - w * 0.26)} ${top}Q${r(cx - w * 0.26)} ${r(top - ry * 0.6)} ${cx} ${r(top - ry * 0.6)}Q${r(cx + w * 0.26)} ${r(top - ry * 0.6)} ${r(cx + w * 0.26)} ${top}Q${r(cx + w * 0.26)} ${r(top + ry * 0.6)} ${cx} ${r(top + ry * 0.6)}`,
      0.6,
    ),
    ...leaves.map(([dx, dy, wd, bend]) => lf('accent', cx, top - 3, cx + dx, top + dy, wd, bend)),
  ];
}

/** A hanging moss strand from a stump rim. */
const moss = (x: number, y: number, len: number) => sub(lf('base', x, y, x - 3, y + len, 14, 4), 0.45);

/**
 * A jointed trunk leg: a mossy upper leg over the body, then bark below the knee in two
 * segments (knee to fetlock or hock, then the cannon to the foot), a root flare and, on the near
 * side, three splayed root toes and a bark seam.
 */
function trunkLeg(hip: XY, knee: XY, joint: XY, foot: number, t: number, near: boolean) {
  const upper = ca('base', hip[0], hip[1], knee[0], knee[1], t * 1.25, t * 1.02);
  const out = [
    ca('second', knee[0], knee[1], joint[0], joint[1], t * 1.02, t * 0.9),
    near ? sub(upper, 0.55) : upper,
    sub(ca('second', joint[0], joint[1], foot, -18, t * 0.92, t * 0.85), 0.45),
    po('second', foot - t * 1.3, 0, foot - t * 0.75, -26, foot + t * 0.75, -26, foot + t * 1.4, 0),
  ];
  if (near)
    out.push(
      sub(lf('second', foot + 6, -10, foot + t * 2.5, -8, 15, 3), 0.45),
      sub(lf('second', foot - 6, -10, foot - t * 2.2, -8, 15, -3), 0.45),
      sub(lf('second', foot + 2, -12, foot + t * 1.1, -7, 14, 0), 0.45),
      lw(
        `M${knee[0] - 4} ${knee[1] + 14}Q${r((knee[0] + joint[0]) / 2 - 7)} ${r((knee[1] + joint[1]) / 2)} ${joint[0] - 3} ${joint[1] + 18}`,
        0.7,
      ),
    );
  return out;
}

/** Leaves of the mane along the back edge of the neck, each lying back and down. */
const mane = (pts: XY[]) =>
  pts.map(([x, y]) => sub(lf('accent', x + 6, y + 4, x - 24, y + 10, 18, -5), 0.45));

const stumpwarden = form({
  id: 'stumpwarden',
  family,
  plan: 'longneck',
  cls: 'colossal',
  palette,
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...trunkLeg([18, -132], [22, -96], [20, -54], 22, 14, false),
      ...trunkLeg([-92, -136], [-84, -100], [-108, -58], -98, 15, false),
    ),
    px(
      'tail',
      'tail1',
      2,
      { surface: 'fur' },
      pa(
        'base',
        tube([
          [-106, -162, 10],
          [-122, -134, 8],
          [-126, -104, 8],
        ]),
      ),
      sub(lf('accent', -126, -108, -142, -74, 18, -5), 0.45),
    ),
    px(
      'stumps',
      'body',
      3,
      { role: 'hook' },
      ...stump(-90, -164, 30, 30, [
        [16, -22, 16, 6],
        [-14, -16, 15, -6],
      ]),
      ...stump(-48, -172, 42, 64, [
        [24, -34, 20, 8],
        [-20, -32, 19, -8],
        [4, -46, 18, 2],
      ]),
      ...stump(-4, -182, 32, 42, [
        [18, -26, 17, 6],
        [-14, -22, 16, -6],
      ]),
      moss(-66, -234, 46),
      moss(-18, -222, 36),
    ),
    px(
      'body',
      'body',
      4,
      {
        surface: 'fur',
        marking: { kind: 'stripes', fill: 'second', n: 4, size: 0.14, area: [0, 0.2, 0.38, 1] },
      },
      pa(
        'base',
        'M-112 -150C-112 -176 -80 -180 -50 -182C-14 -186 14 -204 44 -196C70 -188 76 -150 60 -128C40 -112 -40 -112 -80 -120C-104 -126 -112 -136 -112 -150Z',
      ),
      lw('M-60 -168Q-74 -146 -66 -124', 0.7),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...trunkLeg([40, -130], [46, -96], [42, -54], 46, 15, true),
      ...trunkLeg([-72, -132], [-62, -100], [-90, -58], -76, 16, true),
    ),
    px(
      'neck',
      'head',
      6,
      { surface: 'fur' },
      pa(
        'base',
        tube([
          [38, -176, 28],
          [50, -222, 19],
          [68, -254, 15],
          [92, -272, 14],
        ]),
      ),
      lw('M60 -190Q60 -226 80 -250', 0.6),
    ),
    px(
      'mane',
      'head',
      7,
      { role: 'feature', surface: 'glossy' },
      ...mane([
        [24, -204],
        [32, -226],
        [44, -248],
        [62, -266],
      ]),
    ),
    px(
      'antlers',
      'crest',
      8,
      { role: 'feature' },
      ca('second', 98, -284, 84, -316, 8, 7),
      ca('second', 90, -304, 66, -312, 7, 7),
      ca('second', 114, -286, 118, -318, 8, 7),
      ca('second', 116, -306, 140, -318, 7, 7),
      ca('second', 117, -312, 102, -324, 7, 7),
    ),
    px(
      'head',
      'head',
      9,
      { surface: 'fur' },
      ...earLeaf('base', 'accent', [98, -278], [70, -290], 26, -4),
      el('base', 116, -268, 36, 23, 24),
      ...muzzle('base', 144, -248, 18, 15, { rot: 34 }),
      sub(el('second', 156, -254, 9, 8), 0.4),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [108, -278],
      [126, -274],
    ],
    size: 27,
    iris: 'extra',
  },
  head: [116, -268],
  mouth: [150, -240],
  center: [-30, -150],
  motion: motion('sway', 'slam', 0.25, 0.02),
  anatomy: ['legs', 'tail', 'jaws', 'horns', 'roots'],
  hook: 'a crown of three sawn stumps on the back, growth rings showing, each sprouting a sapling',
  batch: 'P13',
  k: 0.72,
  dx: -10,
});

export default {
  provenance: provenance('content/families/stumpwarden/brief.ts', 'P13', 2),
  arts: growingStages([stumpwarden], ['groveguard', 16, 0.9988, 8, 0, 'm'], ['stumpip', 0, 1, 2, 0, 'xs']),
} satisfies FormArtModule;
