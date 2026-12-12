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

/** A slender bare leg: upper leg, knee joint, a slim cannon and a two-toed peach pad. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number) => [
  ca('second', hip[0], hip[1], knee[0], knee[1], t, 7),
  sub(ci('second', knee[0], knee[1], 7.6), 0.45),
  sub(ca('second', knee[0], knee[1], ankle[0], ankle[1], 6.6, 6.4), 0.45),
  sub(el('extra', ankle[0] + 7, -7.5, 16, 7.5), 0.5),
  lw(`M${ankle[0] + 11} -14Q${ankle[0] + 13} -8 ${ankle[0] + 11} -1`, 0.7),
];

/** Wool body: a back line from rump to chest, then a scalloped fringe back along the belly. */
function wool(back: string, x0: number, x1: number, y: number, tufts: number, drop: number): string {
  const step = (x1 - x0) / tufts;
  let d = `M${x0} ${y}${back}`;
  for (let i = tufts - 1; i >= 0; i--) {
    const x = x0 + i * step;
    d += `Q${x + step / 2} ${y + drop} ${x} ${y}`;
  }
  return `${d}Z`;
}

/** Wool curl seams. */
const curls = (pts: [number, number, number][]) =>
  pts.map(([x, y, r]) => lw(`M${x - r} ${y}Q${x} ${y - r * 0.9} ${x + r} ${y}`, 0.7));

const neck: [number, number, number][] = [
  [28, -144, 30],
  [50, -192, 18],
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
      ...leg([24, -118], [30, -66], [22, -18], 7.5),
      ...leg([-60, -118], [-80, -68], [-86, -18], 8),
    ),
    px(
      'tail',
      'tail1',
      2,
      fleece,
      ci('base', -94, -150, 15),
      sub(tuft('base', [-98, -142], [-114, -122], 3, 24), 0.45),
    ),
    pc(
      'legs',
      'legFN',
      2,
      ...leg([40, -118], [62, -72], [62, -16], 8),
      ...leg([-42, -120], [-54, -64], [-44, -16], 8.5),
    ),
    px(
      'body',
      'body',
      4,
      fleece,
      pa('base', wool('C-120 -144 -94 -190 -36 -190C14 -194 56 -180 64 -146L60 -116', -96, 60, -116, 8, 24)),
      ...curls([
        [-66, -156, 11],
        [-30, -166, 12],
        [6, -162, 11],
        [-48, -134, 11],
        [-10, -138, 12],
        [28, -134, 11],
      ]),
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
  arts: growingStages([fellstride], ['duskstride', 0, 1, 0, 0, 'm'], ['fellkit', 2, 1, 8, 0, 'xs']),
} satisfies FormArtModule;
