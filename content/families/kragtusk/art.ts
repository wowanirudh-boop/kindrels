import type { FormArtModule } from '../../../src/contracts/art';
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
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'kragtusk';
/** Dusky rose-umber hide, ivory tusks, dark knuckle pads, slate barnacles. */
const palette = { base: '#B07468', second: '#EBDDBF', accent: '#4A3034', extra: '#8E9E98' };

/** A fist: the flipper curled into knuckles, with a dark pad on the striking face. */
const fist = (x: number, y: number, r: number, rot: number) => {
  const c = Math.cos((rot * Math.PI) / 180);
  const s = Math.sin((rot * Math.PI) / 180);
  const at = (u: number, v: number): [number, number] => [x + u * c - v * s, y + u * s + v * c];
  return [
    el('base', x, y, r * 1.25, r, rot),
    sub(el('accent', ...at(r * 1.0, r * 0.1), r * 0.4, r * 0.75, rot), 0.45),
    sub(ci('base', ...at(r * 0.6, -r * 0.55), r * 0.42), 0.5),
    sub(ci('base', ...at(r * 0.72, r * 0.1), r * 0.42), 0.5),
  ];
};

/** A ringed tusk on a gentle curve. */
const tusk = (x: number, y: number, len: number, r: number) =>
  pa(
    'second',
    tube([
      [x, y, r],
      [x + 9, y + len * 0.4, r * 0.9],
      [x + 8, y + len * 0.75, r * 0.72],
      [x + 1, y + len, r * 0.55],
    ]),
  );

/** A barnacle: a slate cone with a dark crater. */
const barnacle = (x: number, y: number, r: number) =>
  sub(
    pa(
      'extra',
      `M${x - r} ${y + r * 0.6}Q${x - r * 0.8} ${y - r * 0.5} ${x - r * 0.38} ${y - r * 0.7}L${x - r * 0.1} ${y - r * 0.3}L${x + r * 0.15} ${y - r * 0.75}L${x + r * 0.42} ${y - r * 0.68}Q${x + r * 0.85} ${y - r * 0.4} ${x + r} ${y + r * 0.6}Z`,
    ),
    0.45,
  );

const kragtusk = form({
  id: 'kragtusk',
  family,
  plan: 'pinniped',
  cls: 'colossal',
  palette,
  pieces: [
    pc('flipperF', 'legFF', 1, ca('base', 66, -112, 96, -36, 15, 13), ...fist(102, -18, 16, 0)),
    pc(
      'tail',
      'tail1',
      2,
      lf('base', -100, -18, -128, -60, 30, 8),
      lf('base', -100, -16, -132, -16, 26, -6),
      lw('M-106 -26L-122 -50', 0.6),
      lw('M-108 -14L-126 -12', 0.6),
    ),
    px(
      'body',
      'body',
      3,
      { surface: 'matte', belly: { fill: 'second', depth: 0.08 } },
      pa(
        'base',
        'M-114 -14C-90 -22 -62 -40 -42 -70C-30 -110 -18 -168 14 -186C34 -204 58 -210 72 -200L86 -160C90 -110 86 -52 70 -4C20 -1 -60 -1 -106 -4C-114 -6 -118 -10 -114 -14Z',
      ),
      sub(el('base', 54, -112, 30, 46, -14), 0.5),
      lw('M46 -150Q64 -160 84 -152', 0.8),
      lw('M40 -128Q62 -138 84 -130', 0.8),
      lw('M-64 -30Q-54 -48 -58 -64', 0.6),
      lw('M-36 -40Q-24 -62 -28 -84', 0.6),
      barnacle(-30, -124, 13),
      barnacle(-18, -146, 15),
      barnacle(-2, -168, 14),
      barnacle(16, -186, 12),
      barnacle(-12, -128, 11),
      barnacle(4, -150, 11),
    ),
    pc(
      'flipper',
      'legFN',
      5,
      ca('base', 36, -126, 34, -72, 22, 20),
      ca('base', 34, -72, 62, -36, 20, 17),
      lw('M22 -112L36 -100', 0.7),
      lw('M24 -122L42 -106', 0.7),
      lw('M30 -126L46 -114', 0.7),
      ...fist(72, -20, 19, 0),
    ),
    px(
      'head',
      'head',
      6,
      { surface: 'matte' },
      el('base', 74, -190, 40, 34, -8),
      lw('M50 -214Q64 -224 84 -222', 0.6),
    ),
    px(
      'tusks',
      'jaw',
      7,
      { surface: 'glossy', role: 'hook' },
      tusk(84, -166, 112, 8),
      tusk(104, -166, 128, 10),
      lw('M103 -128L121 -130', 0.8),
      lw('M105 -104L121 -106', 0.8),
      lw('M103 -80L117 -82', 0.8),
    ),
    px(
      'muzzle',
      'jaw',
      8,
      { surface: 'fur', role: 'feature' },
      sub(tuft('base', [100, -170], [102, -150], 6, 50), 0.45),
      el('base', 89, -180, 20, 18),
      el('base', 111, -180, 20, 18),
      lw('M114 -194Q120 -192 124 -186', 0.7),
      lw('M84 -172L82 -164', 0.7),
      lw('M96 -172L96 -164', 0.7),
      lw('M108 -172L110 -164', 0.7),
      lw('M120 -172L122 -164', 0.7),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [78, -206],
      [96, -207],
    ],
    size: 20,
    iris: 'extra',
    lid: 0.2,
  },
  head: [74, -192],
  mouth: [104, -166],
  center: [0, -96],
  motion: motion('breathe', 'slam', 0.25, 0.025),
  anatomy: ['fins', 'jaws', 'tail', 'horns'],
  hook: 'two huge ringed ivory tusks hanging past a bristle moustache',
  k: 0.91,
  dx: 2,
  dy: -1,
});

export default {
  provenance: provenance('content/families/kragtusk/brief.ts', 'P07', 1),
  arts: [kragtusk],
} satisfies FormArtModule;
