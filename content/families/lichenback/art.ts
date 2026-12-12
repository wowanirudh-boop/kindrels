import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  el,
  form,
  lf,
  limb,
  ln,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'lichenback';
/** Sage granite shell, dark slate skin, orange lichen, pink sea thrift. */
const palette = { base: '#8DA683', second: '#424B4B', accent: '#E8A23A', extra: '#F28CB8' };
type XY = [number, number];

/** A stout clawed leg: haunch, short shin and a broad padded foot. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number) =>
  limb({ hip, knee, ankle, thigh: t, shin: t * 0.8, fill: 'second', foot: 'paw', claws: 'base', toes: 3 });

/** A lichen rosette: a scalloped orange crust (six lobes) around a paler heart. */
function rosette(x: number, y: number, s: number) {
  let d = '';
  for (let i = 0; i <= 6; i++) {
    const a = (i * Math.PI) / 3;
    const b = a - Math.PI / 6;
    const P = (t: number, q: number) =>
      `${Math.round(x + Math.cos(t) * q)} ${Math.round(y + Math.sin(t) * q)}`;
    d += i === 0 ? `M${P(a, s * 0.72)}` : `Q${P(b, s * 1.25)} ${P(a, s * 0.72)}`;
  }
  return [sub(pa('accent', `${d}Z`), 0.45), sub(ci('accent', x, y, Math.max(6, Math.round(s * 0.42))), 0.35)];
}

/** A thrift flower: a round pink head. */
const thrift = (x: number, y: number, s: number) => sub(ci('extra', x, y, s), 0.45);

const lichenback = form({
  id: 'lichenback',
  family,
  plan: 'shelled',
  batch: 'P08',
  cls: 'm',
  palette,
  surface: 'stone',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([40, -56], [58, -34], [54, -12], 18),
      ...leg([-74, -56], [-90, -34], [-84, -12], 18),
    ),
    pc('tail', 'tail1', 2, lf('second', -104, -54, -126, -36, 18, 4)),
    px(
      'head',
      'head',
      3,
      { surface: 'matte' },
      ca('second', 50, -74, 100, -110, 24, 21),
      el('second', 116, -118, 34, 26, -10),
      sub(el('base', 108, -136, 20, 10, -12), 0.45),
      sub(pa('second', 'M138 -124Q158 -116 150 -96Q140 -92 132 -102Z'), 0.5),
      ln('M148 -100Q128 -94 106 -102'),
      lw('M74 -100Q82 -86 76 -72', 0.6),
      lw('M90 -108Q98 -96 94 -84', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([58, -58], [76, -34], [70, -14], 21),
      ...leg([-54, -58], [-70, -34], [-62, -14], 21),
    ),
    px(
      'shell',
      'body',
      5,
      { surface: 'stone' },
      pa('base', 'M-122 -54Q-120 -128 -44 -166L-22 -176L0 -168Q78 -130 92 -54Z'),
      sub(
        pa(
          'base',
          'M-128 -56L-118 -40L-94 -46L-70 -38L-44 -44L-18 -36L8 -44L34 -36L58 -44L82 -36L96 -56Q-16 -68 -128 -56Z',
        ),
        0.5,
      ),
      sub(po('base', -44, -166, -22, -176, 0, -168, 10, -144, -48, -144), 0.45),
      ln('M-48 -144L-104 -82'),
      ln('M-30 -144L-46 -60'),
      ln('M0 -144L20 -60'),
      ln('M10 -144L74 -84'),
      lw('M-104 -82Q-16 -104 74 -84', 0.8),
      ...rosette(-68, -110, 21),
      ...rosette(42, -100, 17),
      ...rosette(-14, -82, 15),
    ),
    px(
      'thrift',
      'crest',
      6,
      { surface: 'matte', role: 'hook' },
      sub(tuft('base', [-22, -164], [-22, -196], 6, 84), 0.5),
      thrift(-56, -196, 14),
      thrift(-28, -208, 16),
      thrift(4, -204, 15),
      thrift(26, -186, 12),
    ),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [114, -124],
      [130, -126],
    ],
    size: 22,
    iris: 'accent',
    lidFill: 'second',
  },
  head: [116, -118],
  mouth: [144, -102],
  center: [-14, -100],
  motion: motion('breathe', 'slam', 0.3, 0.02),
  anatomy: ['shell', 'legs', 'jaws', 'tail'],
  hook: 'a peaked limpet-ribbed granite shell crowned by a cushion of pink sea thrift',
  k: 0.84,
  dx: -4,
});

export default {
  provenance: provenance('content/families/lichenback/brief.ts', 'P08', 1),
  arts: growingStages([lichenback], ['lichenshell', 18, 0.934, 3, 0, 'm'], ['mosspeck', 2, 1, -5, 0, 'xs']),
} satisfies FormArtModule;
