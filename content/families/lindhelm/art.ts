import type { FormArtModule } from '../../../src/contracts/art';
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
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'lindhelm';
/** Deep sea-green hide, a pale belly, steel crest and neck plates, dark teal flippers and fins. */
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

/** A steel scale plate on the back of the neck, its free edge pointing down the neck. */
const plate = (x: number, y: number) => sub(lf('accent', x + 10, y - 10, x - 14, y + 18, 30, -3), 0.45);

/** A dorsal fin spine. */
const fin = (x: number, y: number, tx: number, ty: number) => sub(lf('extra', x, y, tx, ty, 20, -4), 0.45);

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
      ...flipLeg([22, -74], [34, -44], [28, -16], 15, 11),
      ...flipLeg([-92, -72], [-108, -42], [-98, -16], 16, 11),
    ),
    px(
      'tail',
      'tail1',
      2,
      hide,
      fin(-70, -122, -96, -150),
      fin(-30, -128, -52, -158),
      fin(-104, -110, -128, -134),
      pa(
        'base',
        tube([
          [-110, -82, 30],
          [-156, -66, 22],
          [-186, -84, 14],
          [-196, -114, 9],
        ]),
      ),
      sub(lf('extra', -196, -114, -230, -176, 50, -8), 0.45),
      lw('M-200 -124Q-212 -146 -224 -164', 0.6),
    ),
    px(
      'body',
      'body',
      3,
      { ...hide, belly: { fill: 'second', depth: 0.25 } },
      // Body, shoulders and neck in one sweep, so the neck flows out of the chest up to the head.
      pa(
        'base',
        'M-128 -98C-120 -160 -40 -170 2 -146C30 -132 40 -160 46 -196C52 -226 62 -248 78 -262L108 -244C100 -222 102 -192 100 -164C96 -122 86 -92 60 -72C30 -46 -60 -44 -100 -56C-118 -64 -128 -78 -124 -96Z',
      ),
      mk(
        pa(
          'second',
          'M108 -244C100 -222 102 -192 100 -164C96 -122 86 -92 60 -72L46 -88C62 -116 64 -150 68 -184C70 -212 78 -234 92 -252Z',
        ),
      ),
      plate(74, -242),
      plate(60, -220),
      plate(52, -196),
      plate(44, -170),
      plate(30, -146),
      lw('M62 -214Q78 -206 94 -214', 0.7),
      lw('M56 -172Q72 -162 90 -170', 0.7),
      lw('M44 -134Q64 -120 84 -126', 0.7),
      lw('M-80 -122Q-60 -132 -40 -128', 0.7),
    ),
    px(
      'legs',
      'legFN',
      4,
      hide,
      ...flipLeg([44, -74], [58, -44], [52, -16], 17, 12),
      ...flipLeg([-66, -70], [-86, -40], [-74, -16], 19, 12),
    ),
    px(
      'head',
      'head',
      5,
      { ...hide, role: 'hook' },
      el('base', 98, -258, 36, 24, 10),
      sub(el('base', 128, -244, 26, 15, 14), 0.5),
      sub(ci('extra', 142, -250, 8.5), 0.4),
      ln('M148 -236Q128 -228 106 -240'),
      // The steel crest grows from the skull: a brow ridge over the eye swept back into a blade.
      sub(
        pa('accent', 'M124 -262Q104 -288 78 -280L34 -300Q54 -280 66 -254Q78 -262 90 -262Q106 -270 124 -262Z'),
        0.5,
      ),
      lw('M100 -276Q74 -280 46 -294', 0.7),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [100, -258],
      [116, -258],
    ],
    size: 32,
    iris: 'accent',
  },
  head: [100, -258],
  mouth: [140, -236],
  center: [-30, -94],
  k: 0.6,
  dx: 26,
  dy: -2,
  motion: motion('sway', 'strike', 0.3, 0.025),
  anatomy: ['legs', 'tail', 'jaws', 'fins', 'horns'],
  hook: 'a steel crest grown from the skull, a brow ridge swept back into a long blade, over a plated raised neck',
});

export default {
  provenance: provenance('content/families/lindhelm/brief.ts', 'P08', 1),
  arts: [lindhelm],
} satisfies FormArtModule;
