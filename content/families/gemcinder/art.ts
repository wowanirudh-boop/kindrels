import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  claws,
  el,
  form,
  jointLeg,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'gemcinder';
/** Ember red-orange, meteorite iron, gold sheen, white-hot glow. */
const palette = { base: '#E2512A', second: '#3A3440', accent: '#F5C442', extra: '#FFE08A' };
type XY = [number, number];

/** An iron leg: femur and tibia with knee caps and a gold tarsal hook. */
const leg = (pts: XY[], r: number, fill: 'base' | 'second' = 'base') =>
  jointLeg(fill, pts, r, { hook: 'accent', knees: true });

/** An iron crust plate clipped to the molten elytra; the gaps between plates are the glowing seams. */
const crust = (...pts: number[]) => mk(po('second', ...pts));

const gemcinder = form({
  id: 'gemcinder',
  family,
  plan: 'insect',
  cls: 'xl',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg(
        [
          [50, -80],
          [84, -58],
          [94, -6],
        ],
        9,
        'second',
      ),
      ...leg(
        [
          [-2, -70],
          [20, -46],
          [14, -6],
        ],
        9,
        'second',
      ),
      ...leg(
        [
          [-58, -70],
          [-88, -48],
          [-102, -6],
        ],
        9,
        'second',
      ),
    ),
    px(
      'shell',
      'body',
      2,
      { role: 'hook', surface: 'glossy' },
      pa(
        'base',
        'M68 -124C60 -154 -20 -160 -80 -144C-112 -134 -130 -112 -140 -90C-122 -66 -80 -52 -10 -52C40 -54 74 -72 68 -124Z',
      ),
      crust(-150, -170, -60, -170, -52, -128, -62, -106, -150, -102),
      crust(-46, -170, 2, -170, 10, -126, 0, -110, -48, -108, -40, -128),
      crust(16, -170, 90, -170, 90, -114, 12, -114, 22, -130),
      crust(-150, -90, -64, -94, -58, -70, -66, -40, -150, -40),
      crust(-52, -96, -2, -98, 4, -74, -4, -40, -54, -40, -46, -70),
      crust(12, -102, 90, -104, 90, -40, 10, -40, 16, -74),
    ),
    px(
      'thorax',
      'body',
      3,
      { surface: 'glossy' },
      el('base', 72, -106, 32, 36, 4),
      sub(lf('accent', 48, -136, 92, -76, 14, 6), 0.45),
    ),
    pc(
      'head',
      'head',
      4,
      el('base', 110, -94, 32, 22, 8),
      ...claws(
        'accent',
        [
          [124, -80],
          [116, -76],
        ],
        16,
        30,
        0.5,
      ),
    ),
    px(
      'horn',
      'crest',
      5,
      { role: 'feature' },
      pa(
        'second',
        tube([
          [108, -110, 13],
          [128, -142, 10],
          [142, -170, 8],
        ]),
      ),
      lf('base', 136, -160, 150, -196, 18, 2),
      sub(lf('extra', 139, -168, 148, -192, 13, 2), 0.4),
      lw('M114 -126L130 -122', 0.7),
    ),
    pc(
      'legs',
      'legFN',
      6,
      ...leg(
        [
          [66, -76],
          [104, -54],
          [116, -6],
        ],
        10,
      ),
      ...leg(
        [
          [14, -66],
          [38, -42],
          [32, -6],
        ],
        10,
      ),
      ...leg(
        [
          [-40, -66],
          [-72, -44],
          [-88, -6],
        ],
        10,
      ),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [104, -102],
      [124, -98],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [108, -96],
  mouth: [126, -80],
  center: [-10, -100],
  motion: motion('bob', 'slam', 0.4, 0.025),
  anatomy: ['legs', 'jaws', 'horns', 'shell'],
  hook: 'elytra of dark meteorite-iron plates split by glowing ember seams',
  k: 0.81,
  dx: -6,
  dy: -2,
  batch: 'P05',
});

export default {
  provenance: provenance('content/families/gemcinder/brief.ts', 'P05', 1),
  arts: growingStages([gemcinder], ['emberfacet', 18, 0.9607, 5, 0, 'm'], ['gemcoal', 0, 1, 5, 0, 'xs']),
} satisfies FormArtModule;
