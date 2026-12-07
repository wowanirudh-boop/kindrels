import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  earLeaf,
  lf,
  limb,
  lw,
  mk,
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

const family = 'grizzpark';
/** Sand-cream fur, charcoal claws and tail bands, electric-yellow spark tips, white stripe and belly. */
const palette = { base: '#EFE2B4', second: '#34323B', accent: '#FFCF0A', extra: '#FFFBF0' };
type XY = [number, number];
const fur = { surface: 'fur' } as const;

/** A hind leg: bent haunch, shin and a long charcoal sole with pale claws. */
const hind = (hip: XY, knee: XY, ankle: XY, t: number, s: number, fl: number) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: s,
    fill: 'base',
    foot: 'sole',
    footFill: 'second',
    footLen: fl,
    claws: 'extra',
  });

/** A forearm held at the chest with the charcoal paw drooping and three pale claws. */
const arm = (sh: XY, el0: XY, paw: XY, r: number, ang = 100) => [
  ca('base', sh[0], sh[1], el0[0], el0[1], r, r * 0.85),
  sub(ca('base', el0[0], el0[1], paw[0], paw[1], r * 0.85, r * 0.75), 0.45),
  sub(el('second', paw[0] + 2, paw[1] + r * 0.5, r * 0.9, r * 1.1, 10), 0.45),
  ...claws(
    'extra',
    [
      [paw[0] + r * 0.3, paw[1] + r * 1.4],
      [paw[0] + r * 1.2, paw[1] + r * 1.2],
    ],
    10,
    ang,
    0.2,
  ),
];

/** The parasol tail: a bushy banded plume along `pts`, its rim fringed with yellow spark tips. */
const parasol = (pts: [number, number, number][], tips: [XY, XY, number, number][]) => [
  pa('base', tube(pts)),
  ...tips.map(([b, t, n, w]) => sub(tuft('accent', b, t, n, w, false), 0.45)),
];

/** Head: skull, a white eye ring, a blunt muzzle with a charcoal nose, a small round ear. */
function head(c: XY, r: number, mz: [number, number, number, number, number], ring: XY) {
  const [x, y] = c;
  return [
    ci('base', x, y, r),
    sub(tuft('base', [x - r * 0.6, y + r * 0.5], [x - r * 1.05, y + r * 0.95], 3, r * 0.8, false), 0.45),
    mk(el('extra', ring[0], ring[1], r * 0.42, r * 0.34, -6)),
    ...muzzle('extra', mz[0], mz[1], mz[2], mz[3], { nose: 'second', rot: mz[4] }),
  ];
}

