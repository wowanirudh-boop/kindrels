import type { FormArtModule } from '../../../src/contracts/art';
import {
  ci,
  el,
  form,
  lf,
  limb,
  lw,
  mk,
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

const family = 'fellstride';
/** Off-white fleece, charcoal face and legs, terracotta bands and ears, peach muzzle and pads. */
const palette = { base: '#E9E1D6', second: '#3D3A44', accent: '#C4674A', extra: '#F4C9A0' };
const fleece = { surface: 'fur' } as const;
type XY = [number, number];

/** A slender bare leg with a knee and a two-toed padded foot. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number) => [
  ...limb({ hip, knee, ankle, thigh: t, shin: 8.2, fill: 'second', foot: 'none', haunch: false }),
  sub(el('extra', ankle[0] + 6, -7.5, 17, 7.5), 0.5),
  lw(`M${ankle[0] + 10} -14Q${ankle[0] + 12} -8 ${ankle[0] + 10} -1`, 0.7),
];

/** Fleece: a body with a back line, then a scalloped hanging fringe back along the belly. */
function fringe(x0: number, x1: number, y: number, n: number, drop: number): string {
  const step = (x1 - x0) / n;
  let d = `M${x0} ${y}C${x0 - 18} ${y - 40} ${x0 + 10} ${y - 70} ${x0 + 50} ${y - 72}C${x0 + 100} ${y - 76} ${x1 - 10} ${y - 70} ${x1} ${y - 30}`;
  for (let i = n - 1; i >= 0; i--) {
    const x = x0 + i * step;
    d += `Q${x + step / 2} ${y + drop} ${x} ${y}`;
  }
  return `${d}Z`;
}

const neck: [number, number, number][] = [
  [26, -140, 24],
  [50, -192, 16],
  [62, -232, 14],
];

const fellstride = form({
  id: 'fellstride',
  family,
  plan: 'longneck',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    pc('earF', 'earF', 1, lf('accent', 62, -254, 40, -282, 14, -8)),
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([24, -112], [30, -62], [26, -18], 10),
      ...leg([-58, -112], [-48, -62], [-62, -18], 12),
    ),
    px(
      'tail',
      'tail1',
      2,
      fleece,
      ci('base', -90, -146, 15),
      sub(tuft('base', [-94, -138], [-110, -118], 3, 24), 0.45),
    ),
    pc(
      'legs',
      'legFN',
      2,
      ...leg([40, -110], [46, -60], [42, -16], 11),
      ...leg([-40, -112], [-28, -60], [-44, -16], 13),
    ),
    px(
      'body',
      'body',
      4,
      fleece,
      pa('base', fringe(-86, 50, -112, 7, 22)),
      mk(el('accent', -24, -186, 80, 30, -2)),
      sub(tuft('base', [42, -152], [56, -96], 4, 36), 0.5),
      lw('M-60 -150Q-50 -158 -38 -152', 0.7),
      lw('M-24 -154Q-12 -162 0 -154', 0.7),
      lw('M-50 -128Q-40 -136 -28 -130', 0.7),
      lw('M-10 -132Q2 -140 14 -132', 0.7),
    ),
    px(
      'neck',
      'head',
      3,
      { ...fleece, role: 'hook' },
      pa('base', tube(neck)),
      mk(lf('accent', 8, -140, 54, -244, 20, -4)),
    ),
    px(
      'head',
      'head',
      6,
      fleece,
      el('second', 74, -238, 24, 17, 14),
      ...muzzle('extra', 94, -228, 14, 11, { rot: 20 }),
      sub(tuft('base', [66, -250], [56, -274], 4, 34), 0.5),
    ),
    pc('ear', 'earN', 7, lf('accent', 70, -250, 64, -286, 15, 9), mk(lf('extra', 70, -254, 65, -280, 13, 6))),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [72, -240],
      [84, -238],
    ],
    size: 22,
    lidFill: 'second',
  },
  head: [74, -238],
  mouth: [104, -222],
  center: [-16, -118],
  k: 0.82,
  dx: 4,
  motion: motion('sway', 'strike', 0.3, 0.025),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'a tall thin neck crowned by a woolly topknot and long banana ears',
});

export default {
  provenance: provenance('content/families/fellstride/brief.ts', 'p04', 1),
  arts: [fellstride],
} satisfies FormArtModule;
