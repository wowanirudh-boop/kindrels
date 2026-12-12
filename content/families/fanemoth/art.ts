import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  form,
  glowRim,
  jointLeg,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  prismFacets,
  provenance,
  px,
  rayFrill,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'fanemoth';
/** Pale gold fur and rims, warm white ruff and panes, amber panes, deep violet veins. */
const palette = { base: '#E6C468', second: '#FFFBEF', accent: '#F2A65A', extra: '#6A4C93' };
const fur = { surface: 'fur' } as const;
type S = 'accent' | 'second';

/** A glass pane: a quad as a sub-part, so each pane carries its own fine leading. */
const pane = (fill: S, ...d: number[]) => sub(po(fill, ...d), 0.6);

/** A feathery antenna: a violet frond with a rib. */
const antenna = (x1: number, y1: number, x2: number, y2: number, w: number, bend: number) => {
  const at = (t: number) => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t] as const;
  const ribs = [0.35, 0.55, 0.75].map((t) => {
    const [x, y] = at(t);
    return lw(`M${Math.round(x - 6)} ${Math.round(y + 4)}L${Math.round(x + 6)} ${Math.round(y - 4)}`, 0.6);
  });
  return [
    lf('extra', x1, y1, x2, y2, w, bend),
    lw(`M${x1} ${y1}Q${(x1 + x2) / 2 + bend} ${(y1 + y2) / 2} ${x2} ${y2}`, 0.6),
    ...ribs,
  ];
};

const fanemoth = form({
  id: 'fanemoth',
  family,
  plan: 'moth',
  cls: 'm',
  palette,
  pieces: [
    px(
      'wingF',
      'wingF',
      1,
      { surface: 'glossy' },
      pa('base', 'M22 -122C40 -172 72 -204 100 -206C110 -172 92 -132 44 -110Z'),
      mk(po('extra', 40, -122, 66, -170, 96, -200, 96, -150)),
      pane('accent', 52, -136, 70, -168, 90, -190, 86, -150),
      pa('base', 'M30 -100C60 -94 82 -76 78 -54C66 -50 50 -62 34 -86Z'),
    ),
    px(
      'antennae',
      'crest',
      2,
      {},
      ...antenna(44, -140, 30, -212, 17, -14),
      ...antenna(52, -138, 92, -200, 17, 10),
    ),
    pc(
      'legs',
      'legFN',
      2,
      ...jointLeg(
        'extra',
        [
          [24, -96],
          [44, -74],
          [44, -48],
        ],
        5.5,
        { hook: 'extra' },
      ),
      ...jointLeg(
        'extra',
        [
          [12, -88],
          [24, -60],
          [16, -36],
        ],
        5.5,
        { hook: 'extra' },
      ),
    ),
    px(
      'hindwing',
      'wingN',
      3,
      { surface: 'glossy', role: 'feature' },
      pa(
        'base',
        'M6 -100C-50 -106 -96 -90 -88 -60C-82 -42 -62 -40 -48 -48C-58 -30 -70 -18 -64 -2C-46 -12 -34 -36 -24 -58C-12 -72 0 -82 6 -100Z',
      ),
      mk(ci('accent', -56, -76, 15)),
      ...prismFacets(
        'second',
        [
          [-40, -88],
          [-74, -72],
        ],
        20,
        -20,
      ),
      lw('M2 -96Q-30 -84 -52 -60', 0.7),
      lw('M2 -94Q-40 -98 -74 -84', 0.7),
    ),
    px(
      'body',
      'body',
      4,
      fur,
      ca('base', 6, -108, -22, -44, 22, 13),
      lw('M-12 -92Q2 -84 14 -90', 0.7),
      lw('M-18 -74Q-6 -66 6 -72', 0.7),
      lw('M-22 -58Q-12 -52 -2 -56', 0.7),
      ci('base', 20, -112, 24),
      sub(tuft('second', [20, -136], [50, -100], 5, 50), 0.45),
    ),
    // Light: a warm-white ray frill fanned behind the head, as a sunburst ruff of scales.
    px('frill', 'head', 4, { surface: 'gel' }, rayFrill('second', [42, -126], 20, 60, 70, 250, 6)),
    px(
      'head',
      'head',
      5,
      fur,
      ci('base', 46, -128, 21),
      // Light: the head's upper edge catches the light.
      glowRim('second', 46, -128, 21, 21, 7, 190, 320),
    ),
    px(
      'wing',
      'wingN',
      6,
      { surface: 'glossy', role: 'hook' },
      pa(
        'base',
        'M12 -118C-18 -172 -70 -222 -118 -216C-128 -180 -120 -140 -98 -110C-60 -104 -20 -104 12 -104Z',
      ),
      mk(po('extra', -120, -212, -60, -206, 10, -112, -100, -116)),
      pane('accent', -112, -204, -84, -204, -88, -176, -116, -174),
      pane('second', -78, -198, -50, -182, -58, -160, -84, -170),
      pane('accent', -116, -166, -90, -166, -90, -136, -106, -126),
      pane('accent', -82, -162, -60, -152, -56, -120, -84, -124),
      pane('second', -44, -172, -18, -146, -26, -120, -50, -140),
      pane('accent', -12, -138, 4, -120, -12, -110, -22, -116),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [48, -134],
      [62, -134],
    ],
    size: 22,
    iris: 'extra',
  },
  head: [44, -128],
  mouth: [58, -118],
  center: [0, -110],
  motion: motion('hover', 'swoop', 0.5, 0.04),
  anatomy: ['wings', 'floating', 'legs'],
  hook: 'stained-glass forewings: amber and white panes divided by violet veins',
  dy: -10,
});

export default {
  provenance: provenance('content/families/fanemoth/brief.ts', 'p04', 1),
  arts: growingStages([fanemoth], ['shrinewing', 1, 0.9917, 10, 11, 'm'], ['fanepip', 17, 1, 7, 12, 'xs']),
} satisfies FormArtModule;
