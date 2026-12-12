import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ci,
  el,
  form,
  lf,
  limb,
  ln,
  lw,
  mk,
  motion,
  pa,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'lindhelm';
/** Deep sea-green hide, a pale belly, steel crest and spine tips, dark teal flippers and fins. */
const palette = { base: '#2F7A62', second: '#D7EAD0', accent: '#A3B4C0', extra: '#1D4A47' };
const hide = { surface: 'glossy' } as const;
type XY = [number, number];

/** A jointed leg (haunch, shin) ending in a webbed flipper-foot with toe rays. */
const flipLeg = (hip: XY, knee: XY, ankle: XY, thigh: number, shin: number) => {
  const x = ankle[0];
  return [
    ...limb({ hip, knee, ankle, thigh, shin, fill: 'base', foot: 'none' }),
    sub(
      pa(
        'extra',
        `M${x - 14} -22Q${x + 18} -26 ${x + 56} -8Q${x + 50} 0 ${x + 40} -2Q${x + 33} 1 ${x + 26} -1Q${x + 17} 1 ${x + 8} -1Q${x - 12} 0 ${x - 14} -22Z`,
      ),
      0.5,
    ),
    lw(`M${x} -16L${x + 40} -4`, 0.6),
    lw(`M${x - 2} -14L${x + 24} -3`, 0.6),
  ];
};

/** A dorsal fin spine rising from the back at (x, y), leaning back, with a steel tip. */
const spine = (x: number, y: number, h: number) => [
  lf('extra', x + 4, y + 10, x - h * 0.45, y - h, 26, -4),
  sub(lf('accent', x - h * 0.26, y - h * 0.55, x - h * 0.45, y - h, 18, -2), 0.45),
];

/** A seam across the pale underside (a belly scute) or across a flank plate. */
const seam = (d: string) => lw(d, 0.7);

const lindhelm = form({
  id: 'lindhelm',
  family,
  plan: 'longneck',
  cls: 'xl',
  palette,
  surface: 'glossy',
  pieces: [
    px(
      'legsF',
      'legFF',
      1,
      hide,
      ...flipLeg([36, -82], [46, -48], [40, -16], 15, 12),
      ...flipLeg([-100, -76], [-116, -44], [-106, -16], 16, 12),
    ),
    px(
      'tail',
      'tail1',
      2,
      hide,
      pa(
        'base',
        tube([
          [-112, -86, 30],
          [-160, -70, 22],
          [-192, -92, 14],
          [-202, -124, 9],
        ]),
      ),
      sub(lf('extra', -200, -118, -228, -186, 52, -8), 0.45),
      lw('M-202 -128Q-212 -152 -220 -172', 0.6),
    ),
    px(
      'body',
      'body',
      3,
      { ...hide, role: 'feature' },
      ...spine(-100, -126, 40),
      ...spine(-68, -144, 50),
      ...spine(-36, -152, 54),
      ...spine(-6, -150, 50),
      ...spine(16, -200, 44),
      ...spine(22, -252, 38),
      // Body, shoulders and an upright neck in one sweep.
      pa(
        'base',
        'M-130 -96C-122 -150 -50 -164 -4 -150C14 -170 18 -230 26 -296L94 -286C86 -230 90 -170 92 -130C94 -96 80 -70 56 -60C20 -44 -70 -42 -108 -56C-124 -64 -134 -78 -130 -96Z',
      ),
      mk(
        pa(
          'second',
          'M94 -286C86 -230 90 -170 92 -130C94 -96 80 -70 56 -60C20 -44 -70 -42 -108 -56L-102 -74C-60 -64 10 -66 40 -82C60 -96 64 -116 66 -136C66 -180 62 -230 68 -286Z',
        ),
      ),
      seam('M66 -250L90 -250'),
      seam('M64 -210L88 -210'),
      seam('M66 -170L90 -170'),
      seam('M64 -132L92 -130'),
      seam('M40 -82L50 -62'),
      seam('M0 -68L4 -48'),
      seam('M-40 -64L-40 -46'),
      seam('M-80 -66L-84 -50'),
      seam('M-96 -112Q-76 -124 -54 -120'),
      seam('M-44 -126Q-22 -134 -2 -126'),
      seam('M-74 -92Q-52 -102 -28 -96'),
    ),
    px(
      'legs',
      'legFN',
      4,
      hide,
      ...flipLeg([58, -80], [72, -48], [64, -16], 17, 13),
      ...flipLeg([-74, -74], [-94, -42], [-82, -16], 20, 13),
    ),
    px(
      'head',
      'head',
      5,
      { ...hide, role: 'hook' },
      el('base', 78, -314, 56, 38, 6),
      sub(el('base', 126, -298, 38, 22, 10), 0.5),
      sub(ci('extra', 152, -306, 9), 0.4),
      sub(po('second', 120, -286, 128, -268, 136, -286), 0.4),
      sub(po('second', 140, -284, 146, -268, 154, -284), 0.4),
      ln('M162 -290Q130 -280 92 -292'),
      // The steel brow blade grows from the skull: a ridge over the eye swept back into a blade.
      sub(
        pa('accent', 'M122 -332Q100 -360 66 -350L-4 -380Q30 -348 44 -320Q62 -332 82 -334Q104 -340 122 -332Z'),
        0.5,
      ),
      lw('M100 -348Q64 -352 18 -370', 0.7),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [88, -324],
      [110, -326],
    ],
    size: 34,
    iris: 'accent',
  },
  head: [84, -316],
  mouth: [150, -288],
  center: [-30, -100],
  k: 0.585,
  dx: 22,
  dy: -2,
  motion: motion('sway', 'strike', 0.3, 0.025),
  anatomy: ['legs', 'tail', 'jaws', 'fins', 'horns'],
  hook: 'a big helmed head on an upright neck: a steel brow ridge swept back into a long blade',
});

export default {
  provenance: provenance('content/families/lindhelm/brief.ts', 'P08', 1),
  arts: growingStages([lindhelm], ['helmcrest', 0, 0.9995, 1, 1, 'm'], ['lindlet', 4, 0.9995, 1, 1, 'xs']),
} satisfies FormArtModule;
