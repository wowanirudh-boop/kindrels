import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  el,
  form,
  hemBand,
  limb,
  ln,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  rr,
  spadeClaws,
  strata,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'rootbarrow';
/** Moss-green shag, a soil-brown barrow and snout, bright meadow grass, cream roots and claws. */
const palette = { base: '#6F8F4E', second: '#8A6644', accent: '#C9DE6E', extra: '#E6D2A6' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];
const rd = (v: number) => Math.round(v * 10) / 10;

/** A short pillar leg: haunch, shin, a broad paw with toe seams and curved cream claws. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.66,
    fill: 'base',
    foot: 'paw',
    toes: 3,
    claws: 'extra',
    footLen: t * 1.9,
  });

/**
 * A dangling root in soil brown: a kinked strand tapering from `w` at the mound to a curled
 * point, swaying `sway` units sideways over `len`.
 */
function root(x: number, y: number, len: number, sway: number, w = 15) {
  const pts: [number, number, number][] = [
    [x, y - 6, w],
    [x + sway * 0.4, y + len * 0.35, w * 0.9],
    [x - sway * 0.1, y + len * 0.68, w * 0.8],
    [x + sway * 0.4, y + len * 0.9, w * 0.72],
  ];
  const tip: XY = [x + sway * 1.2, y + len];
  const L: number[] = [];
  const R: number[] = [];
  pts.forEach(([px0, py0, pw], i) => {
    const a = pts[Math.max(0, i - 1)] as [number, number, number];
    const b = (pts[i + 1] ?? [...tip, 0]) as [number, number, number];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = (-(b[1] - a[1]) / l) * (pw / 2);
    const ny = ((b[0] - a[0]) / l) * (pw / 2);
    L.push(rd(px0 + nx), rd(py0 + ny));
    R.unshift(rd(py0 - ny));
    R.unshift(rd(px0 - nx));
  });
  return sub(po('second', ...L, ...tip, ...R), 0.45);
}

const rootbarrow = form({
  id: 'rootbarrow',
  family,
  plan: 'heavy',
  batch: 'P12',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([36, -70], [44, -42], [40, -14], 24),
      ...leg([-84, -70], [-92, -42], [-86, -14], 26),
    ),
    px(
      'body',
      'body',
      2,
      fur,
      pa(
        'base',
        'M-118 -82C-120 -124 -84 -150 -30 -152C22 -154 62 -140 84 -112L86 -60C60 -34 0 -28 -60 -32C-96 -36 -116 -54 -118 -82Z',
      ),
      // Terra cue: the shag is caked with soil along the belly, a jagged crust.
      hemBand('second', -122, 90, -62, 40, { n: 7, h: 12, jag: true }),
      lw('M-96 -96Q-86 -88 -76 -96', 0.6),
      lw('M-40 -62Q-30 -54 -20 -62', 0.6),
      lw('M16 -70Q26 -62 36 -70', 0.6),
    ),
    px(
      'barrow',
      'body',
      3,
      { surface: 'stone', role: 'hook' },
      pa(
        'second',
        'M-110 -116C-120 -136 -108 -150 -96 -154C-106 -172 -88 -186 -64 -186L12 -188C34 -188 46 -178 40 -164C58 -158 64 -140 56 -122Q42 -116 28 -128Q10 -122 -8 -134Q-30 -124 -50 -134Q-72 -120 -90 -128Q-100 -110 -110 -116Z',
      ),
      lw('M-92 -150Q-70 -158 -40 -156', 0.7),
      lw('M-22 -160Q8 -164 40 -158', 0.7),
      sub(tuft('accent', [-74, -182], [-82, -212], 4, 32), 0.45),
      sub(tuft('accent', [-22, -186], [-20, -222], 5, 42), 0.45),
      sub(tuft('accent', [28, -184], [38, -208], 3, 24), 0.45),
      root(-96, -124, 62, -12),
      root(-48, -132, 52, 12),
      root(-6, -130, 40, -10),
      root(40, -124, 46, 12),
      // Terra cue: a pale clay stratum through the earth barrow.
      ...strata('extra', -120, 64, [-164], 12, 5),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([54, -76], [64, -44], [60, -14], 27),
      ...leg([-62, -74], [-72, -42], [-62, -14], 30),
      // Terra cue: broad digging claws on the fore paw.
      ...spadeClaws('extra', [100, -14], 30, { n: 2, angle: 10 }),
    ),
    px(
      'head',
      'head',
      5,
      fur,
      el('base', 82, -92, 42, 40, 0),
      lw('M50 -62Q40 -86 52 -112', 0.7),
      lw('M62 -56Q54 -78 62 -100', 0.6),
      sub(el('base', 62, -126, 11, 14, -24), 0.5),
      sub(el('second', 64, -124, 6.5, 8, -24), 0.35),
      sub(rr('base', 124, -72, 60, 50, 20, -4), 0.5),
      sub(el('base', 142, -98, 11, 8, -6), 0.45),
      sub(el('second', 145, -98, 6.5, 6), 0.35),
      sub(pa('extra', 'M136 -52L140 -70L148 -54Z'), 0.4),
      ln('M152 -60Q132 -52 112 -58Q102 -62 98 -72'),
      lw('M118 -96Q126 -102 134 -98', 0.6),
      sub(el('base', 106, -116, 24, 9, -4), 0.5),
    ),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [102, -104],
      [118, -103],
    ],
    size: 22,
    iris: 'second',
    lidFill: 'base',
  },
  head: [90, -94],
  mouth: [150, -60],
  center: [-16, -96],
  motion: motion('breathe', 'slam', 0.3, 0.025),
  anatomy: ['legs', 'jaws', 'claws', 'roots'],
  hook: 'a flat-topped earth barrow for a hump, sprouting meadow grass and dangling roots down the flanks',
  k: 0.85,
  dx: -18,
});

export default {
  provenance: provenance('content/families/rootbarrow/brief.ts', 'P12', 1),
  arts: growingStages(
    [rootbarrow],
    ['moundroot', 14, 0.9915, 3, -1, 'm'],
    ['rootling', 18, 0.9034, 17, -1, 'xs'],
  ),
} satisfies FormArtModule;
