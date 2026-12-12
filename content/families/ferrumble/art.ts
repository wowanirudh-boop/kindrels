import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  earLeaf,
  el,
  form,
  lf,
  limb,
  lw,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

const family = 'ferrumble';
const batch = 'p04';
/** Bell bronze, pale skin, dark bronze seams and claws, pink nose and inner ears. */
const palette = { base: '#C08A3E', second: '#F0DCC0', accent: '#7A5226', extra: '#E79A9A' };
const r = Math.round;

/**
 * The rolled shell: a ball (cx, cy, R) cut into `n` bronze bands that wrap from the top of the
 * ball down its front; each band is a sub-part with a raised rim seam along its leading edge.
 */
function shell(cx: number, cy: number, R: number, n: number): Prim[] {
  const out: Prim[] = [el('base', cx, cy, R, R * 0.94)];
  for (let i = 0; i < n; i++) {
    const t0 = -0.92 + (1.7 * i) / n;
    const t1 = -0.92 + (1.7 * (i + 1)) / n + 0.06;
    const x0 = cx + R * t0;
    const x1 = cx + R * t1;
    const h0 = R * 0.94 * Math.sqrt(1 - t0 * t0);
    const h1 = R * 0.94 * Math.sqrt(Math.max(0, 1 - t1 * t1));
    // Each band bulges forward a little (the ball's curvature seen from the side).
    const b0 = R * 0.16 * (1 - Math.abs(t0));
    const b1 = R * 0.16 * (1 - Math.abs(t1));
    out.push(
      sub(
        pa(
          'base',
          `M${r(x0)} ${r(cy - h0 - 3)}Q${r(x0 + b0 * 2)} ${r(cy)} ${r(x0)} ${r(cy + h0 + 3)}L${r(x1)} ${r(cy + h1 + 3)}Q${r(x1 + b1 * 2)} ${r(cy)} ${r(x1)} ${r(cy - h1 - 3)}Z`,
        ),
        0.55,
      ),
    );
    out.push(
      lw(
        `M${r(x1 - 7)} ${r(cy - h1 * 0.86)}Q${r(x1 + b1 * 2 - 7)} ${r(cy)} ${r(x1 - 7)} ${r(cy + h1 * 0.86)}`,
        0.6,
      ),
    );
  }
  return out;
}

const ferrumble = form({
  id: 'ferrumble',
  family,
  batch,
  plan: 'round',
  cls: 'm',
  palette,
  surface: 'metal',
  pieces: [
    pc(
      'legsF',
      'legBN',
      1,
      ...limb({
        hip: [-50, -40],
        knee: [-56, -24],
        ankle: [-54, -12],
        thigh: 12,
        shin: 10,
        fill: 'second',
        foot: 'paw',
        claws: 'accent',
        footLen: 26,
      }),
    ),
    px(
      'tail',
      'tail1',
      2,
      { marking: { kind: 'bands', fill: 'accent', n: 3, size: 0.18, angle: 70 } },
      ca('base', -86, -40, -120, -14, 16, 9),
    ),
    pc('earF', 'earF', 2, ...earLeaf('second', 'extra', [46, -120], [30, -176], 22, -4)),
    px('body', 'body', 3, { surface: 'fur' }, el('second', 30, -50, 54, 34)),
    px(
      'shell',
      'body',
      4,
      { role: 'hook' },
      ...shell(-20, -112, 98, 5),
      sub(pa('base', 'M-104 -60Q-60 -6 20 -14Q58 -18 74 -40L62 -50Q46 -32 18 -28Q-50 -22 -92 -70Z'), 0.55),
    ),
    pc('ear', 'earN', 5, ...earLeaf('second', 'extra', [66, -112], [70, -184], 26, 6)),
    px(
      'head',
      'head',
      6,
      { surface: 'fur' },
      el('second', 76, -80, 40, 32, 10),
      lf('second', 92, -82, 142, -58, 30, 4),
      sub(el('extra', 136, -62, 9, 8), 0.4),
      sub(pa('base', 'M48 -102Q76 -128 108 -96L100 -84Q76 -104 52 -86Z'), 0.5),
      lw('M110 -56Q120 -52 130 -56', 0.8),
    ),
    pc(
      'legs',
      'legFN',
      7,
      ...limb({
        hip: [44, -48],
        knee: [52, -30],
        ankle: [54, -14],
        thigh: 13,
        shin: 10,
        fill: 'second',
        foot: 'paw',
        claws: 'accent',
        footLen: 28,
      }),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [82, -88],
      [102, -86],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [80, -84],
  mouth: [128, -56],
  center: [-10, -110],
  motion: motion('bob', 'slam', 0.45, 0.035),
  anatomy: ['legs', 'tail', 'shell', 'claws'],
  hook: 'a half-rolled ball of hammered bronze bands with rim seams',
  k: 0.87,
  dx: -4,
});

export default {
  provenance: provenance('content/families/ferrumble/brief.ts', 'p04', 1),
  arts: growingStages(
    [ferrumble],
    ['quakeiron', 14, 0.9384, -3, -1, 'm'],
    ['ferchip', 18, 0.9388, 4, -1, 'xs'],
  ),
} satisfies FormArtModule;
