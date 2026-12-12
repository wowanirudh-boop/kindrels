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
  tuft,
} from '../../art/plans/kit';

const family = 'plodavan';
/** Cream wool, taupe leg bands and pads, a pink nose and inner ears, cloud-white tufts. */
const palette = { base: '#EADCC8', second: '#8C7563', accent: '#E79A8A', extra: '#FBFAF6' };
const fur = { surface: 'fur' } as const;

/** Wool body: a back line from tail to chest, then a scalloped fringe back along the belly. */
function wool(back: string, x0: number, x1: number, y: number, tufts: number, drop = 20): string {
  const step = (x1 - x0) / tufts;
  let d = `M${x0} ${y}${back}`;
  for (let i = tufts - 1; i >= 0; i--) {
    const x = x0 + i * step;
    d += `Q${x + step / 2} ${y + drop} ${x} ${y}`;
  }
  return `${d}Z`;
}

/** A billowy cumulus wool tuft: four rounded billows over a flat base, with billow seams. */
const cloud = (x: number, y: number, w: number, h: number) => [
  sub(
    pa(
      'extra',
      `M${x - w} ${y}Q${x - w - 12} ${y - h * 0.4} ${x - w * 0.7} ${y - h * 0.58}Q${x - w * 0.72} ${y - h * 1.02} ${x - w * 0.2} ${y - h * 0.9}Q${x} ${y - h * 1.28} ${x + w * 0.35} ${y - h * 0.92}Q${x + w * 0.82} ${y - h * 0.95} ${x + w * 0.72} ${y - h * 0.5}Q${x + w + 14} ${y - h * 0.4} ${x + w} ${y}Z`,
    ),
    0.55,
  ),
  lw(`M${x - w * 0.62} ${y - h * 0.5}Q${x - w * 0.3} ${y - h * 0.36} ${x - w * 0.16} ${y - h * 0.72}`, 0.7),
  lw(`M${x + w * 0.1} ${y - h * 0.5}Q${x + w * 0.4} ${y - h * 0.32} ${x + w * 0.62} ${y - h * 0.48}`, 0.6),
];

/**
 * A stilt leg: a woolly upper leg, a bare taupe shank, wool feathering over the fetlock and a
 * split (two-toed) hoof.
 */
const stilt = (
  hip: [number, number],
  knee: [number, number],
  foot: [number, number],
  r: number,
  seam = true,
) => {
  const out = [
    ca('base', hip[0], hip[1], knee[0], knee[1], r + 3, r + 1),
    ca('second', knee[0], knee[1], foot[0], -26, r, r - 1),
    sub(po('second', foot[0] - 12, 0, foot[0] - 9, -16, foot[0] + 11, -16, foot[0] + 16, 0), 0.5),
    sub(tuft('base', [foot[0], -40], [foot[0] + 2, -14], 3, r * 2 + 8), 0.45),
  ];
  if (seam) out.push(lw(`M${foot[0] + 3} ${-12}L${foot[0] + 4} ${-1}`, 0.8));
  return out;
};

const plodavan = form({
  id: 'plodavan',
  family,
  plan: 'longneck',
  cls: 'colossal',
  batch: 'P11',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...stilt([12, -116], [18, -62], [14, -14], 10, false),
      ...stilt([-100, -114], [-104, -62], [-90, -14], 10, false),
    ),
    pc(
      'tail',
      'tail1',
      2,
      lf('base', -116, -140, -132, -108, 20, 6),
      sub(tuft('base', [-130, -122], [-142, -88], 4, 30), 0.45),
    ),
    // A trailing mist wisp behind the clouds.
    pc(
      'mist',
      'crest',
      2,
      lf('extra', -110, -182, -170, -172, 22, -6),
      lf('extra', -116, -166, -156, -152, 16, 4),
    ),
    px(
      'body',
      'body',
      3,
      fur,
      pa('base', wool('C-134 -158 -104 -176 -50 -176C0 -176 34 -166 50 -136L50 -108', -124, 50, -108, 7)),
      pa(
        'base',
        tube([
          [28, -140, 26],
          [46, -192, 19],
          [60, -244, 16],
          [72, -270, 15],
        ]),
      ),
      sub(tuft('base', [44, -214], [30, -224], 3, 40), 0.45),
      lw('M-104 -142Q-94 -150 -84 -142', 0.7),
      lw('M-70 -132Q-60 -140 -50 -132', 0.7),
      lw('M-34 -140Q-24 -148 -14 -140', 0.7),
      lw('M0 -128Q10 -136 20 -128', 0.7),
      lw('M-86 -120Q-76 -126 -66 -120', 0.6),
      lw('M-18 -118Q-8 -124 2 -118', 0.6),
    ),
    // Three billowy cumulus tufts riding the back.
    px(
      'clouds',
      'crest',
      4,
      { role: 'hook' },
      ...cloud(-94, -166, 30, 46),
      ...cloud(-40, -172, 34, 54),
      ...cloud(12, -162, 26, 40),
    ),
    // The shaggy mane down the front of the neck: a scalloped wool fringe from jaw to chest.
    px(
      'mane',
      'body',
      5,
      fur,
      sub(lf('base', 70, -256, 96, -232, 20, -4), 0.45),
      sub(lf('base', 64, -234, 92, -206, 22, -4), 0.45),
      sub(lf('base', 58, -210, 88, -180, 24, -4), 0.45),
      sub(lf('base', 52, -186, 82, -154, 24, -4), 0.45),
      sub(lf('base', 48, -160, 72, -126, 24, -4), 0.45),
    ),
    pc(
      'legs',
      'legFN',
      6,
      ...stilt([32, -118], [48, -64], [56, -14], 11),
      ...stilt([-78, -116], [-92, -66], [-104, -14], 11),
    ),
    px(
      'head',
      'head',
      7,
      fur,
      ...earLeaf('base', 'accent', [72, -294], [52, -320], 26, -3),
      el('base', 90, -282, 30, 20, 16),
      ...muzzle('base', 112, -268, 19, 15, { rot: 26 }),
      sub(el('accent', 124, -276, 9, 8), 0.4),
      sub(tuft('base', [72, -296], [78, -316], 3, 24), 0.45),
      ...earLeaf('base', 'accent', [86, -296], [82, -324], 27, 3),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [90, -286],
      [104, -284],
    ],
    size: 25,
    lid: 0.2,
  },
  head: [90, -282],
  mouth: [120, -262],
  center: [-36, -140],
  k: 0.73,
  dx: 12,
  motion: motion('sway', 'strike', 0.22, 0.02),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'three billowy cumulus wool tufts riding the back with a trailing mist wisp, under a tall shaggy-maned neck',
});

export default {
  provenance: provenance('content/families/plodavan/brief.ts', 'P11', 1),
  arts: growingStages([plodavan], ['caravanter', 0, 1, 2, 0, 'm'], ['plodlet', 0, 1, -5, 0, 'xs']),
} satisfies FormArtModule;
