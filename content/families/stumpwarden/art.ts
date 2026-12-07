import type { FormArtModule } from '../../../src/contracts/art';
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

/**
 * A sawn stump rising from the back: a bark trunk (its foot hidden in the body), the cut face in
 * sap amber with a growth ring, and a sapling of leaves from the heart.
 */
function stump(cx: number, base: number, w: number, h: number, leaves: [number, number, number][]) {
  const top = base - h;
  const ry = r(w * 0.22);
  return [
    po('second', cx - w / 2, base, cx - w / 2 + 2, top, cx + w / 2 - 2, top, cx + w / 2, base),
    sub(el('extra', cx, top, w / 2 - 1, ry), 0.5),
    lw(
      `M${r(cx - w * 0.26)} ${top}Q${r(cx - w * 0.26)} ${r(top - ry * 0.6)} ${cx} ${r(top - ry * 0.6)}Q${r(cx + w * 0.26)} ${r(top - ry * 0.6)} ${r(cx + w * 0.26)} ${top}Q${r(cx + w * 0.26)} ${r(top + ry * 0.6)} ${cx} ${r(top + ry * 0.6)}`,
      0.6,
    ),
    ...leaves.map(([dx, dy, lw0]) => lf('accent', cx, top - 2, cx + dx, top + dy, lw0, dx > 0 ? 5 : -5)),
  ];
}

/** A trunk leg: a mossy thigh over the body, a bark-stocking shin with a burl knee, a root flare and root toes. */
function trunkLeg(hip: [number, number], knee: [number, number], foot: number, t: number, near: boolean) {
  const thigh = ca('base', hip[0], hip[1], knee[0], knee[1], t * 1.75, t * 1.05);
  const out = [
    ca('second', knee[0], knee[1] - 4, foot, -16, t, t * 0.85),
    near ? sub(thigh, 0.55) : thigh,
    po('second', foot - t * 1.25, 0, foot - t * 0.7, -26, foot + t * 0.7, -26, foot + t * 1.35, 0),
  ];
  if (near)
    out.push(
      sub(el('second', knee[0] + 1, knee[1] + 2, t * 0.95, t * 0.8), 0.45),
      sub(lf('second', foot + 4, -9, foot + t * 2.3, -8, 15, 2), 0.45),
      sub(lf('second', foot - 4, -9, foot - t * 2, -8, 15, -2), 0.45),
      lw(`M${foot - 4} ${knee[1] + 18}Q${foot - 7} ${r(knee[1] / 2)} ${foot - 3} -28`, 0.7),
    );
  return out;
}

/** Leaves of the mane along the back edge of the neck, each lying back and down. */
const mane = (pts: [number, number][]) =>
  pts.map(([x, y]) => sub(lf('accent', x + 6, y + 4, x - 22, y + 8, 17, -5), 0.45));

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
      ...trunkLeg([18, -146], [22, -94], 24, 14, false),
      ...trunkLeg([-92, -146], [-96, -92], -94, 15, false),
    ),
    px(
      'tail',
      'tail1',
      2,
      { surface: 'fur' },
      pa(
        'base',
        tube([
          [-106, -162, 9],
          [-120, -134, 7],
          [-124, -104, 7],
        ]),
      ),
      sub(lf('accent', -124, -106, -140, -74, 16, -4), 0.45),
      sub(lf('accent', -124, -106, -112, -72, 16, 4), 0.45),
      sub(lf('accent', -124, -106, -126, -64, 16, 0), 0.45),
    ),
    px(
      'stumps',
      'body',
      3,
      { role: 'hook' },
      ...stump(-86, -166, 32, 36, [
        [12, -22, 15],
        [-10, -18, 14],
      ]),
      ...stump(-44, -172, 40, 54, [
        [18, -30, 16],
        [-14, -28, 15],
        [2, -40, 15],
      ]),
      ...stump(-6, -180, 30, 32, [
        [14, -24, 15],
        [-10, -20, 14],
      ]),
    ),
    px(
      'body',
      'body',
      4,
      { surface: 'fur' },
      pa(
        'base',
        'M-112 -150C-112 -176 -80 -180 -50 -182C-14 -186 14 -204 44 -196C70 -188 76 -150 60 -128C40 -112 -40 -112 -80 -120C-104 -126 -112 -136 -112 -150Z',
      ),
      lw('M34 -184Q22 -156 30 -128', 0.7),
      lw('M-60 -170Q-74 -146 -66 -122', 0.7),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...trunkLeg([40, -148], [44, -94], 46, 15, true),
      ...trunkLeg([-74, -148], [-80, -92], -76, 16, true),
    ),
    px(
      'neck',
      'head',
      6,
      { surface: 'fur' },
      pa(
        'base',
        tube([
          [38, -176, 26],
          [60, -218, 17],
          [78, -246, 14],
          [92, -262, 13],
        ]),
      ),
      lw('M56 -184Q66 -214 84 -240', 0.6),
    ),
    px(
      'mane',
      'head',
      7,
      { role: 'feature', surface: 'glossy' },
      ...mane([
        [24, -200],
        [38, -216],
        [51, -232],
        [63, -247],
        [74, -260],
      ]),
    ),
    px(
      'ossicones',
      'crest',
      8,
      { role: 'feature' },
      ca('second', 98, -280, 92, -306, 8, 7),
      ca('second', 94, -296, 80, -308, 7, 7),
      ca('second', 112, -282, 116, -310, 8, 7),
      ca('second', 115, -298, 130, -310, 7, 7),
    ),
    px(
      'head',
      'head',
      9,
      { surface: 'fur' },
      ...earLeaf('base', 'accent', [96, -270], [68, -280], 25, -4),
      el('base', 112, -266, 30, 18, 22),
      ...muzzle('second', 132, -252, 14, 12, { rot: 30 }),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [106, -274],
      [120, -270],
    ],
    size: 25,
    iris: 'extra',
  },
  head: [112, -266],
  mouth: [136, -246],
  center: [-30, -150],
  motion: motion('sway', 'slam', 0.25, 0.02),
  anatomy: ['legs', 'tail', 'jaws', 'horns', 'roots'],
  hook: 'a crown of three sawn stumps on the back, growth rings showing, each sprouting a sapling',
  batch: 'P13',
  k: 0.75,
  dx: -8,
});

export default {
  provenance: provenance('content/families/stumpwarden/brief.ts', 'P13', 1),
  arts: [stumpwarden],
} satisfies FormArtModule;
