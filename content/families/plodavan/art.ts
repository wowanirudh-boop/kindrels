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
const bands = { marking: { kind: 'bands', fill: 'second', n: 3, size: 0.12, angle: 90 } } as const;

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

/** A cumulus wool tuft: three rounded billows over a flat base, with one billow seam. */
const cloud = (x: number, y: number, w: number, h: number) => [
  sub(
    pa(
      'extra',
      `M${x - w} ${y}Q${x - w - 8} ${y - h * 0.55} ${x - w * 0.55} ${y - h * 0.62}Q${x - w * 0.45} ${y - h * 1.15} ${x + w * 0.05} ${y - h}Q${x + w * 0.55} ${y - h * 1.1} ${x + w * 0.6} ${y - h * 0.55}Q${x + w + 10} ${y - h * 0.45} ${x + w} ${y}Z`,
    ),
    0.55,
  ),
  lw(`M${x - w * 0.5} ${y - h * 0.58}Q${x - w * 0.1} ${y - h * 0.4} ${x + w * 0.1} ${y - h * 0.7}`, 0.7),
  lw(`M${x + w * 0.2} ${y - h * 0.45}Q${x + w * 0.5} ${y - h * 0.3} ${x + w * 0.62} ${y - h * 0.52}`, 0.6),
];

/** A stilt leg with a knee and a round taupe pad. */
const stilt = (hip: [number, number], knee: [number, number], foot: [number, number], r: number) => [
  ca('base', hip[0], hip[1], knee[0], knee[1], r + 2, r),
  ca('base', knee[0], knee[1], foot[0], foot[1], r, r - 1),
  sub(el('second', foot[0] + 4, -8, r + 7, 9), 0.5),
];

const plodavan = form({
  id: 'plodavan',
  family,
  plan: 'longneck',
  cls: 'colossal',
  batch: 'P11',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'legsF',
      'legFF',
      1,
      bands,
      ...stilt([10, -124], [16, -64], [12, -14], 10),
      ...stilt([-100, -122], [-108, -66], [-102, -14], 10),
    ),
    pc(
      'tail',
      'tail1',
      2,
      lf('base', -116, -150, -136, -112, 20, 6),
      sub(tuft('base', [-128, -128], [-138, -104], 3, 20), 0.45),
    ),
    px(
      'body',
      'body',
      3,
      fur,
      pa('base', wool('C-134 -168 -104 -186 -50 -186C0 -186 34 -176 50 -146L50 -116', -124, 50, -116, 7)),
      pa(
        'base',
        tube([
          [28, -150, 26],
          [46, -198, 19],
          [58, -238, 16],
          [68, -260, 15],
        ]),
      ),
      sub(tuft('base', [42, -212], [28, -222], 3, 40), 0.45),
      sub(tuft('base', [50, -152], [68, -134], 4, 40), 0.45),
      lw('M-100 -152Q-90 -160 -80 -152', 0.7),
      lw('M-64 -146Q-54 -154 -44 -146', 0.7),
      lw('M-30 -146Q-20 -154 -10 -146', 0.7),
      lw('M10 -150Q20 -158 30 -150', 0.7),
      lw('M50 -192Q58 -196 62 -204', 0.7),
      lw('M58 -226Q64 -230 66 -238', 0.7),
    ),
    // Three cumulus tufts riding the back.
    px(
      'clouds',
      'crest',
      4,
      { role: 'hook' },
      ...cloud(-98, -176, 24, 34),
      ...cloud(-46, -182, 28, 40),
      ...cloud(4, -174, 22, 32),
    ),
    px(
      'legs',
      'legFN',
      5,
      bands,
      ...stilt([30, -126], [38, -66], [34, -14], 11),
      ...stilt([-80, -124], [-90, -68], [-82, -14], 11),
      lw('M40 -16L41 -2', 0.7),
      lw('M-76 -16L-75 -2', 0.7),
    ),
    px(
      'head',
      'head',
      6,
      fur,
      ...earLeaf('base', 'accent', [70, -280], [50, -306], 26, -3),
      el('base', 88, -268, 30, 20, 16),
      ...muzzle('base', 110, -254, 17, 13, { nose: 'accent', rot: 26 }),
      sub(tuft('base', [70, -282], [76, -302], 3, 24), 0.45),
      ...earLeaf('base', 'accent', [84, -282], [80, -310], 24, 3),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [88, -272],
      [102, -270],
    ],
    size: 24,
    lid: 0.2,
  },
  head: [88, -268],
  mouth: [118, -248],
  center: [-36, -150],
  k: 0.77,
  dx: 8,
  motion: motion('sway', 'strike', 0.22, 0.02),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'three flat-based cumulus wool tufts riding the back, under a near-vertical neck with a small soft-eared head',
});

export default {
  provenance: provenance('content/families/plodavan/brief.ts', 'P11', 1),
  arts: [plodavan],
} satisfies FormArtModule;
