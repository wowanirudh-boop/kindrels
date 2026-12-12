import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  el,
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
  tuft,
} from '../../art/plans/kit';

const family = 'nebulmoth';
/** Night-indigo wings, a pale glowing body, star-gold dots and a rose nebula. */
const palette = { base: '#5A4FB0', second: '#ECE6FF', accent: '#FFE7A3', extra: '#D27BD6' };

/** A four-point star patch. */
const star = (x: number, y: number, r: number) => {
  const q = r * 0.28;
  return mk(
    po(
      'accent',
      x,
      y - r,
      x + q,
      y - q,
      x + r,
      y,
      x + q,
      y + q,
      x,
      y + r,
      x - q,
      y + q,
      x - r,
      y,
      x - q,
      y - q,
    ),
  );
};

/**
 * A feathery (comb) antenna: a curved shaft from (x, y) to (tx, ty) bowing by `bend`, its two
 * edges combed into `n` swept-back barbs of half-width `w` that taper to the tip.
 */
const antenna = (x: number, y: number, tx: number, ty: number, w: number, bend: number, n = 6) => {
  const len = Math.hypot(tx - x, ty - y);
  const ux = (tx - x) / len;
  const uy = (ty - y) / len;
  const at = (t: number, off: number, back: number) => {
    const b = 4 * t * (1 - t) * bend;
    return `${Math.round(x + ux * (t * len - back) - uy * (off + b))} ${Math.round(y + uy * (t * len - back) + ux * (off + b))}`;
  };
  const side = (sg: number) => {
    const pts: string[] = [];
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      const ww = w * (1 - 0.55 * t);
      pts.push(at(t - 0.5 / n, sg * ww * 0.5, 0), at(t, sg * ww, 6));
    }
    return pts;
  };
  const l = side(1);
  const r = side(-1).reverse();
  return [
    pa('second', `M${at(0, 5, 0)}L${l.join('L')}L${at(1, 0, 0)}L${r.join('L')}L${at(0, -5, 0)}Z`),
    lw(`M${at(0.05, 0, 0)}Q${at(0.5, 0, 0)} ${at(0.92, 0, 0)}`, 0.6),
  ];
};

const nebulmoth = form({
  id: 'nebulmoth',
  family,
  plan: 'moth',
  cls: 'm',
  palette,
  pieces: [
    px(
      'wingF',
      'wingF',
      1,
      { marking: { kind: 'spots', fill: 'accent', n: 5, size: 0.05, seed: 2 } },
      pa('base', 'M18 -134C14 -184 -8 -224 -44 -244C-60 -236 -64 -214 -56 -196C-40 -170 -14 -150 8 -130Z'),
      pa('base', 'M-8 -86C-34 -66 -52 -42 -60 -10C-40 -32 -22 -54 6 -76Z'),
      sub(lf('second', -46, -42, -60, -10, 12, 2), 0.45),
      lw('M14 -136L-40 -232', 0.55),
    ),
    px(
      'hind',
      'wingN',
      2,
      { marking: { kind: 'spots', fill: 'accent', n: 7, size: 0.04, seed: 9, area: [0, 0, 1, 0.5] } },
      pa(
        'base',
        'M6 -110C-30 -150 -86 -156 -98 -126C-106 -100 -88 -82 -68 -76C-80 -50 -98 -32 -102 -10C-86 -28 -64 -48 -46 -70C-24 -80 -2 -92 6 -110Z',
      ),
      lw('M2 -108L-86 -130', 0.55),
      lw('M-2 -100L-62 -84', 0.55),
      lw('M-58 -76Q-78 -46 -94 -20', 0.55),
      sub(lf('second', -78, -46, -102, -10, 13, 2), 0.45),
    ),
    px(
      'body',
      'body',
      3,
      { surface: 'fur' },
      ca('second', 10, -112, -6, -56, 20, 13),
      lw('M-12 -96Q6 -90 20 -100', 0.6),
      lw('M-12 -82Q2 -76 14 -84', 0.6),
      lw('M-12 -68Q-2 -64 8 -70', 0.6),
      sub(tuft('second', [-6, -60], [-16, -36], 3, 20), 0.45),
      el('second', 20, -128, 22, 24),
      sub(tuft('second', [26, -144], [10, -158], 4, 30), 0.45),
    ),
    px(
      'wing',
      'wingN',
      4,
      { role: 'hook' },
      pa(
        'base',
        'M14 -132C-6 -186 -52 -228 -98 -236C-112 -224 -112 -196 -100 -176C-74 -150 -30 -128 4 -116Z',
      ),
      mk(el('extra', -56, -186, 30, 15, -32)),
      mk(el('second', -52, -188, 11, 6, -32)),
      star(-84, -214, 9),
      star(-22, -160, 7),
      mk(pa('second', 'M-98 -236C-112 -224 -112 -196 -100 -176L-88 -180C-98 -198 -98 -218 -88 -230Z')),
      sub(tuft('second', [10, -126], [-16, -140], 3, 26), 0.45),
      lw('M10 -128L-94 -228', 0.6),
      lw('M6 -124L-100 -186', 0.6),
      lw('M-30 -166L-76 -160', 0.5),
    ),
    pc('antennae', 'earN', 5, ...antenna(52, -164, 92, -222, 15, -6), ...antenna(42, -166, 46, -230, 14, -5)),
    px(
      'head',
      'head',
      6,
      { surface: 'fur' },
      ci('second', 46, -148, 20),
      sub(tuft('second', [36, -132], [48, -120], 3, 22), 0.45),
    ),
  ],
  eyes: {
    style: 'glow',
    at: [
      [44, -152],
      [58, -151],
    ],
    size: 19,
    iris: 'accent',
  },
  head: [46, -148],
  mouth: [62, -138],
  center: [-10, -130],
  motion: motion('hover', 'swoop', 0.55, 0.04),
  anatomy: ['wings', 'floating'],
  hook: 'night-indigo wings full of stars and a nebula, trailing long wisp tails',
  batch: 'P10',
  dx: 10,
  dy: 2,
});

export default {
  provenance: provenance('content/families/nebulmoth/brief.ts', 'P10', 1),
  arts: growingStages([nebulmoth], ['cloudsilk', 1, 0.9444, -2, 7, 'm'], ['nebulit', 17, 1, -4, 8, 'xs']),
} satisfies FormArtModule;
