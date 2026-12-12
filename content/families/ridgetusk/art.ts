import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  el,
  form,
  lf,
  limb,
  ln,
  lw,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'ridgetusk';
/** Dark umber bristle, a pink-tan snout, ochre mud plates, ivory tusks. */
const palette = { base: '#6B4A3A', second: '#D2A288', accent: '#B98A52', extra: '#F2E8D2' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];
const rd = (v: number) => Math.round(v * 10) / 10;

const hoofLeg = (hip: XY, knee: XY, ankle: XY, thigh: number, shin: number, haunch = true) =>
  limb({ hip, knee, ankle, thigh, shin, fill: 'base', foot: 'hoof', footFill: 'base', haunch });

/**
 * Dried mud caked down a foreleg from just below the knee to above the hoof: an irregular cake
 * with a flat bottom edge and a lumpy top, split by crack seams into plates.
 */
function mud(knee: XY, ankle: XY, w: number) {
  const top = knee[1] + (ankle[1] - knee[1]) * 0.12;
  const bot = ankle[1] - 4;
  const xt = knee[0] + (ankle[0] - knee[0]) * 0.12;
  const xb = ankle[0];
  const h = bot - top;
  const d = `M${rd(xb - w - 2)} ${rd(bot)}L${rd(xb + w + 4)} ${rd(bot)}C${rd(xb + w + 6)} ${rd(top + h * 0.5)} ${rd(xt + w + 8)} ${rd(top + 8)} ${rd(xt + w * 0.5)} ${rd(top - 2)}Q${rd(xt + w * 0.1)} ${rd(top + 8)} ${rd(xt - w * 0.3)} ${rd(top - 1)}C${rd(xt - w - 6)} ${rd(top + 2)} ${rd(xb - w - 6)} ${rd(top + h * 0.5)} ${rd(xb - w - 2)} ${rd(bot)}Z`;
  const ym = top + h * 0.5;
  return [
    sub(pa('accent', d), 0.55),
    lw(`M${rd(xt - w * 0.7)} ${rd(ym - 2)}L${rd(xt)} ${rd(ym + 3)}L${rd(xt + w * 0.9)} ${rd(ym - 3)}`, 0.7),
    lw(`M${rd(xt)} ${rd(ym + 3)}L${rd(xb - 2)} ${rd(bot - 1)}`, 0.6),
    lw(`M${rd(xt + w * 0.1)} ${rd(top + 6)}L${rd(xt)} ${rd(ym + 3)}`, 0.6),
  ];
}

const ridgetusk = form({
  id: 'ridgetusk',
  family,
  plan: 'ungulate',
  batch: 'P12',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc('legsF', 'legFF', 1, ...hoofLeg([-78, -84], [-92, -50], [-82, -16], 16, 9)),
    px(
      'foreF',
      'legFF',
      1,
      fur,
      ...hoofLeg([22, -92], [16, -50], [20, -16], 20, 13),
      ...mud([16, -50], [20, -16], 13),
    ),
    pc(
      'tail',
      'tail1',
      2,
      ca('base', -100, -104, -116, -76, 7.5, 6.2),
      sub(tuft('base', [-114, -82], [-122, -60], 3, 16), 0.45),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.18 } },
      pa(
        'base',
        'M-108 -92C-110 -116 -88 -128 -56 -128C-20 -136 0 -166 40 -168C70 -168 86 -144 84 -112L74 -66C40 -52 -30 -52 -84 -60C-100 -64 -108 -76 -108 -92Z',
      ),
      sub(tuft('base', [-30, -132], [-38, -154], 4, 34), 0.45),
      sub(tuft('base', [8, -158], [4, -186], 5, 44), 0.45),
      sub(tuft('base', [48, -166], [52, -190], 4, 30), 0.45),
      lw('M-70 -104Q-58 -96 -46 -104', 0.6),
      lw('M-10 -120Q2 -112 14 -120', 0.6),
      lw('M28 -88Q40 -80 52 -88', 0.6),
    ),
    pc('legs', 'legFN', 4, ...hoofLeg([-56, -86], [-72, -50], [-58, -16], 18, 10)),
    px(
      'fore',
      'legFN',
      4,
      { ...fur, role: 'hook' },
      ...hoofLeg([48, -96], [62, -52], [66, -16], 26, 15),
      ...mud([62, -52], [66, -16], 16),
      sub(
        pa('accent', 'M34 -96Q44 -112 60 -110Q74 -116 80 -98Q84 -84 72 -74Q56 -66 44 -74Q30 -82 34 -96Z'),
        0.55,
      ),
      lw('M44 -100L56 -90L70 -100', 0.6),
      lw('M56 -90L58 -74', 0.6),
    ),
    pc('ear', 'earN', 5, lf('base', 72, -136, 46, -168, 22, -4), lf('second', 68, -140, 52, -160, 12, -3)),
    px(
      'head',
      'head',
      6,
      fur,
      el('base', 88, -110, 42, 32, 28),
      sub(ca('base', 104, -96, 130, -70, 20, 16), 0.5),
      ln('M106 -66Q116 -58 126 -58'),
      sub(pa('extra', 'M104 -60C124 -60 136 -74 142 -100C154 -78 144 -50 110 -44Z'), 0.45),
      sub(el('second', 136, -66, 10, 17, 32), 0.45),
      sub(el('base', 136, -70, 6.5, 7), 0.3),
      sub(tuft('base', [66, -88], [62, -62], 3, 24), 0.45),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [86, -124],
      [102, -122],
    ],
    size: 22,
    iris: 'base',
  },
  head: [90, -112],
  mouth: [124, -56],
  center: [-12, -100],
  motion: motion('breathe', 'lunge', 0.4, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'horns'],
  hook: 'broad trapezoid shoulders over forelegs caked in mud plates; upturned ivory tusks',
  k: 0.86,
  dx: -8,
});

export default {
  provenance: provenance('content/families/ridgetusk/brief.ts', 'P12', 1),
  arts: growingStages([ridgetusk], ['cliffsnout', 18, 0.9402, 7, 0, 'm'], ['ridgepig', 4, 1, -1, 0, 'xs']),
} satisfies FormArtModule;
