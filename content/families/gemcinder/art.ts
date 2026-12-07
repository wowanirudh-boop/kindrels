import type { FormArtModule } from '../../../src/contracts/art';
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
      ...leg([[50, -80], [84, -58], [94, -6]], 9, 'second'),
      ...leg([[-2, -70], [20, -46], [14, -6]], 9, 'second'),
      ...leg([[-58, -70], [-88, -48], [-102, -6]], 9, 'second'),
    ),
    px(
      'shell',
      'body',
      2,
      { role: 'hook', surface: 'glossy' },
      el('base', -20, -100, 94, 50, -6),
      crust(-130, -170, -58, -170, -50, -128, -60, -104, -130, -100),
      crust(-48, -170, 4, -170, 12, -126, 2, -108, -50, -106, -42, -128),
      crust(14, -170, 90, -170, 90, -112, 10, -112, 20, -130),
      crust(-130, -92, -62, -96, -56, -70, -64, -40, -130, -40),
      crust(-54, -98, 0, -100, 6, -74, -2, -40, -56, -40, -48, -70),
      crust(10, -104, 90, -106, 90, -40, 8, -40, 14, -74),
    ),
    px(
      'thorax',
      'body',
      3,
      { surface: 'glossy' },
      el('base', 72, -106, 32, 36, 4),
      sub(lf('accent', 48, -136, 92, -76, 12, 6), 0.45),
    ),
    pc(
      'head',
      'head',
      4,
      el('base', 108, -96, 26, 24),
      ...claws('accent', [[124, -80], [116, -76]], 16, 30, 0.5),
    ),
    px(
      'horn',
      'crest',
      5,
      { role: 'feature' },
      pa('second', tube([[108, -110, 13], [128, -142, 10], [142, -170, 8]])),
      lf('base', 136, -160, 150, -196, 18, 2),
      sub(lf('extra', 139, -168, 148, -192, 12, 2), 0.4),
      lw('M114 -126L130 -122', 0.7),
    ),
    pc(
      'legs',
      'legFN',
      6,
      ...leg([[66, -76], [104, -54], [116, -6]], 10),
      ...leg([[14, -66], [38, -42], [32, -6]], 10),
      ...leg([[-40, -66], [-72, -44], [-88, -6]], 10),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [106, -102],
      [120, -100],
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
  k: 0.85,
  dx: -16,
  dy: -2,
  batch: 'P05',
});

export default {
  provenance: provenance('content/families/gemcinder/brief.ts', 'P05', 1),
  arts: [gemcinder],
} satisfies FormArtModule;
