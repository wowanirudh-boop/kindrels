import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  el,
  form,
  lf,
  lw,
  motion,
  pa,
  pc,
  provenance,
  px,
  scarBrow,
  sub,
  tube,
  tuft,
  wraps,
} from '../../art/plans/kit';

const family = 'kragtitan';
/** Dusky rose-umber hide, ivory tusks and nails, dark knuckle pads, slate barnacles. */
const palette = { base: '#B07468', second: '#EBDDBF', accent: '#4A3034', extra: '#8E9E98' };

/**
 * A knuckled fist: the fore-flipper curled over, a dark pad on the striking face, three digits
 * folded along the front, each with a pale nail.
 */
const fist = (x: number, y: number, r: number, rot: number, nails = true) => {
  const c = Math.cos((rot * Math.PI) / 180);
  const s = Math.sin((rot * Math.PI) / 180);
  const at = (u: number, v: number): [number, number] => [x + u * c - v * s, y + u * s + v * c];
  const out = [
    el('base', x, y, r * 1.25, r, rot),
    sub(el('accent', ...at(r * 1.02, r * 0.2), r * 0.38, r * 0.66, rot), 0.45),
  ];
  for (const v of [-0.62, -0.1, 0.42]) {
    const d = Math.max(6, r * 0.3);
    out.push(sub(ca('base', ...at(r * 0.2, v * r), ...at(r * 0.95, v * r), d, d), 0.5));
    if (nails) out.push(sub(el('second', ...at(r * 1.2, v * r), 7, 6, rot), 0.4));
  }
  return out;
};

/** A tusk on a gentle curve; `chip` blunts its tip. */
const tusk = (x: number, y: number, len: number, r: number, chip = false) =>
  pa(
    'second',
    tube([
      [x, y, r],
      [x + 9, y + len * 0.4, r * 0.9],
      [x + 8, y + len * 0.75, r * 0.74],
      [x + 1, y + len, r * (chip ? 0.7 : 0.55)],
    ]),
  );

/** A barnacle: a pale rim around a slate plate. */
const barnacle = (x: number, y: number, r: number) => [
  sub(ci('second', x, y, r), 0.4),
  sub(ci('extra', x + r * 0.08, y - r * 0.1, Math.max(5.8, r * 0.62)), 0.4),
];

const kragtitan = form({
  id: 'kragtitan',
  family,
  plan: 'pinniped',
  cls: 'colossal',
  palette,
  pieces: [
    pc('flipperF', 'legFF', 1, ca('base', 70, -116, 98, -38, 15, 13), ...fist(104, -18, 17, 0, false)),
    pc(
      'tail',
      'tail1',
      2,
      lf('base', -98, -20, -126, -64, 30, 8),
      lf('base', -98, -18, -132, -36, 26, 2),
      lf('base', -98, -16, -130, -14, 24, -6),
      lw('M-104 -28L-120 -54', 0.6),
      lw('M-106 -24L-124 -36', 0.6),
      lw('M-106 -16L-124 -14', 0.6),
    ),
    px(
      'body',
      'body',
      3,
      { surface: 'matte', belly: { fill: 'second', depth: 0.08 } },
      pa(
        'base',
        'M-114 -14C-90 -22 -62 -40 -42 -70C-30 -110 -16 -168 18 -188C38 -206 62 -212 76 -202L90 -160C92 -110 86 -52 70 -4C20 -1 -60 -1 -106 -4C-114 -6 -118 -10 -114 -14Z',
      ),
      sub(el('base', 58, -116, 32, 48, -18), 0.5),
      lw('M50 -164Q68 -174 88 -166', 0.8),
      lw('M44 -146Q64 -156 88 -148', 0.8),
      lw('M40 -126Q60 -136 84 -128', 0.7),
      lw('M38 -106Q58 -114 80 -106', 0.7),
      lw('M40 -86Q56 -92 74 -86', 0.6),
      lw('M-50 -36Q-38 -60 -42 -86', 0.6),
      ...barnacle(-14, -150, 10),
      ...barnacle(2, -162, 9),
      ...barnacle(-26, -136, 9),
      ...barnacle(-6, -132, 9),
      ...barnacle(10, -144, 9),
      ...barnacle(-20, -116, 9),
      sub(ci('base', 24, -128, 6.5), 0.45),
      sub(ci('base', 10, -118, 6.5), 0.45),
      sub(ci('base', -2, -106, 6.5), 0.45),
    ),
    pc(
      'flipper',
      'legFN',
      5,
      ca('base', 38, -130, 32, -80, 22, 20),
      ca('base', 32, -80, 50, -62, 20, 17),
      // Fighting cue: the fore-flipper's wrist bound in broad ivory wraps above the fist.
      ...wraps('second', [38, -130], [32, -80], 21, { n: 2, from: 0.45, to: 0.9, band: 13 }),
      ...fist(58, -62, 19, -14),
    ),
    px('head', 'head', 6, { surface: 'matte' }, el('base', 76, -192, 40, 34, -8)),
    px(
      'tusks',
      'jaw',
      7,
      { surface: 'glossy', role: 'hook' },
      tusk(86, -166, 112, 8),
      tusk(106, -166, 122, 10, true),
      lw('M105 -134L123 -136', 0.8),
      lw('M107 -112L123 -114', 0.8),
      lw('M105 -90L120 -92', 0.8),
      lw('M101 -54L114 -46', 0.8),
    ),
    px(
      'muzzle',
      'jaw',
      8,
      { surface: 'fur', role: 'feature' },
      sub(tuft('base', [102, -170], [104, -156], 4, 46), 0.45),
      // Fighting cue: a heavy scarred dark brow over the near eye.
      ...scarBrow('accent', [101, -199], 15),
      el('base', 91, -180, 20, 18),
      el('base', 113, -180, 20, 18),
      lw('M88 -172L86 -162', 0.7),
      lw('M100 -172L100 -162', 0.7),
      lw('M112 -172L114 -162', 0.7),
      lw('M122 -174L125 -165', 0.7),
      lw('M116 -194Q122 -192 126 -186', 0.7),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [82, -204],
      [98, -205],
    ],
    size: 20,
    iris: 'extra',
    lid: 0.4,
    tilt: 0.4,
  },
  head: [76, -192],
  mouth: [106, -166],
  center: [0, -96],
  motion: motion('breathe', 'slam', 0.25, 0.025),
  anatomy: ['fins', 'jaws', 'tail', 'horns'],
  hook: 'two huge ringed ivory tusks hanging past a bristle moustache',
  k: 0.9,
  dx: 0,
  dy: -1,
});

export default {
  provenance: provenance('content/families/kragtitan/brief.ts', 'P07', 1),
  arts: growingStages([kragtitan], ['massrock', 22, 0.9979, 0, 1, 'm'], ['kraglet', 18, 0.9979, 0, 1, 'xs']),
} satisfies FormArtModule;
