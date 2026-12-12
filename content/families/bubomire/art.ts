import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ci, el, form, limb, ln, lw, motion, pa, pc, po, provenance, px, sub } from '../../art/plans/kit';

const family = 'bubomire';
/** Acid olive hide, cream belly and sac, violet poison steam, dark volcanic mud. */
const palette = { base: '#9DB33A', second: '#EDE4B6', accent: '#8A4FB5', extra: '#5E4A3C' };

/** A mud-cone wart: a flat-topped cone with a violet crater. */
const cone = (x: number, y: number, s: number) => [
  sub(
    po(
      'extra',
      x - s,
      y + s * 0.3,
      x - s * 0.35,
      y - s * 0.75,
      x + s * 0.35,
      y - s * 0.75,
      x + s,
      y + s * 0.3,
    ),
    0.45,
  ),
  sub(el('accent', x, y - s * 0.72, Math.max(6, s * 0.4), 6), 0.4),
];

/**
 * A parotoid gland raised into a little mud volcano at (x, y) (its crater top), venting a soft
 * cloud of violet vapour that billows up and leans back: one continuous outline, wide at the top.
 */
const vent = (x: number, y: number, k: number) => {
  const P = (dx: number, dy: number) => `${Math.round(x + dx * k)} ${Math.round(y + dy * k)}`;
  return [
    pa(
      'accent',
      `M${P(-6, 2)}C${P(-26, -2)} ${P(-40, -16)} ${P(-34, -32)}C${P(-58, -38)} ${P(-60, -70)} ${P(-34, -74)}C${P(-30, -100)} ${P(2, -102)} ${P(8, -80)}C${P(30, -84)} ${P(36, -56)} ${P(18, -46)}C${P(26, -30)} ${P(16, -14)} ${P(6, -12)}L${P(6, 2)}Z`,
    ),
    lw(`M${P(-22, -40)}Q${P(-10, -50)} ${P(-16, -62)}`, 0.7),
    sub(
      po('extra', x - 22 * k, y + 22 * k, x - 9 * k, y - 2 * k, x + 9 * k, y - 2 * k, x + 22 * k, y + 22 * k),
      0.5,
    ),
    sub(el('accent', x, y, Math.max(8, 10 * k), Math.max(6, 6 * k)), 0.4),
  ];
};

const bubomire = form({
  id: 'bubomire',
  family,
  plan: 'hopper',
  cls: 'l',
  palette,
  surface: 'glossy',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...limb({
        hip: [-80, -54],
        knee: [-50, -34],
        ankle: [-92, -16],
        thigh: 20,
        shin: 12,
        fill: 'base',
        foot: 'sole',
        footLen: 44,
        toes: 0,
        dir: -1,
        haunch: false,
      }),
    ),
    pc(
      'armF',
      'legFF',
      2,
      ...limb({
        hip: [80, -56],
        knee: [92, -36],
        ankle: [94, -14],
        thigh: 12,
        shin: 10,
        fill: 'base',
        foot: 'paw',
        footLen: 30,
        toes: 3,
        haunch: false,
      }),
    ),
    px(
      'steam',
      'crest',
      6,
      { surface: 'gel', role: 'hook' },
      ...vent(-22, -122, 0.72),
      ...vent(18, -140, 1),
      sub(ci('accent', -46, -196, 7), 0.45),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.34 } },
      el('base', -12, -70, 96, 54, -4),
      ...cone(-70, -100, 13),
      ...cone(-100, -72, 11),
      ...cone(-8, -116, 11),
      lw('M-96 -88Q-74 -116 -40 -122', 0.6),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...limb({
        hip: [-50, -58],
        knee: [0, -34],
        ankle: [-40, -14],
        thigh: 26,
        shin: 14,
        fill: 'base',
        foot: 'sole',
        footLen: 62,
        toes: 4,
      }),
      ...cone(-52, -68, 11),
    ),
    px(
      'head',
      'head',
      5,
      { belly: { fill: 'second', depth: 0.3 } },
      el('base', 62, -98, 60, 38, -4),
      sub(ci('base', 58, -132, 20), 0.5),
      sub(ci('base', 88, -132, 18), 0.5),
      ln('M28 -86Q72 -72 118 -90'),
      lw('M112 -108L116 -104', 0.7),
      lw('M10 -110Q22 -104 36 -108', 0.6),
    ),
    px(
      'sac',
      'jaw',
      7,
      { surface: 'glossy', role: 'feature' },
      el('second', 84, -60, 30, 22),
      lw('M68 -66Q84 -56 102 -64', 0.6),
      lw('M70 -52Q86 -44 100 -50', 0.6),
    ),
    pc(
      'arm',
      'legFN',
      8,
      ...limb({
        hip: [56, -60],
        knee: [62, -36],
        ankle: [64, -14],
        thigh: 14,
        shin: 11,
        fill: 'base',
        foot: 'paw',
        footFill: 'base',
        footLen: 34,
        toes: 3,
        haunch: false,
      }),
    ),
  ],
  eyes: {
    style: 'bar',
    at: [
      [60, -134],
      [90, -134],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [62, -100],
  mouth: [114, -90],
  center: [-12, -70],
  motion: motion('breathe', 'pounce', 0.4, 0.035),
  anatomy: ['legs', 'jaws'],
  hook: 'two parotoid glands raised like little mud volcanoes, venting billowing clouds of violet poison vapour',
  k: 0.94,
  dx: 2,
  batch: 'P01',
});

export default {
  provenance: provenance('content/families/bubomire/brief.ts', 'P01', 1),
  arts: growingStages([bubomire], ['boghoot', 18, 0.9875, 4, -1, 'm'], ['mirepip', 2, 1, 1, -1, 'xs']),
} satisfies FormArtModule;
