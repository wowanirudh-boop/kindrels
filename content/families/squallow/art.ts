import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  feathers,
  form,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  rr,
  sub,
} from '../../art/plans/kit';

const family = 'squallow';
/** Sooty slate plumage, a white rump band and cloud wisps, sea-cyan spray, a pale grey wing bar. */
const palette = { base: '#454B57', second: '#F2F2EE', accent: '#6FB8D8', extra: '#AEB6C0' };
const soft = { surface: 'fur' } as const;
type XY = [number, number];

/** A rain-cloud wisp trailing behind a wing tip at (x, y): lumpy puffs on a flat base, two rain streaks below. */
const wisp = (x: number, y: number, r: number) => [
  sub(lf('accent', x - r * 0.5, y + r * 0.4, x - r * 0.9, y + r * 1.5, 20, 0), 0.4),
  sub(lf('accent', x + r * 0.4, y + r * 0.4, x + r * 0.05, y + r * 1.4, 20, 0), 0.4),
  sub(el('second', x, y + r * 0.2, r * 1.3, r * 0.4), 0.45),
  sub(ci('second', x - r * 0.75, y, r * 0.48), 0.45),
  sub(ci('second', x + r * 0.7, y + r * 0.02, r * 0.44), 0.45),
  sub(ci('second', x - r * 0.1, y - r * 0.25, r * 0.62), 0.45),
];

/** A splash crown where a webbed foot slaps the wave top. */
const splash = (x: number, w: number) => [
  pa(
    'accent',
    `M${x - w} 0Q${x - w * 0.9} -${w * 0.5} ${x - w * 0.6} -${w * 0.9}Q${x - w * 0.45} -${w * 0.4} ${x - w * 0.2} -${w * 0.55}Q${x} -${w * 1.1} ${x + w * 0.2} -${w * 0.55}Q${x + w * 0.45} -${w * 0.4} ${x + w * 0.6} -${w * 0.9}Q${x + w * 0.9} -${w * 0.5} ${x + w} 0Z`,
  ),
  sub(ci('accent', x - w * 0.95, -w * 1.15, 11), 0.4),
  sub(ci('accent', x + w * 0.9, -w * 1.2, 11), 0.4),
];

/** A dangling leg ending in a webbed foot pointing down at the water. */
const leg = (hip: XY, ankle: XY) => [
  ca('base', hip[0], hip[1], ankle[0], ankle[1], 14, 12),
  sub(lf('base', ankle[0] - 4, ankle[1] - 2, ankle[0] + 18, ankle[1] + 36, 30, 0), 0.5),
  lw(`M${ankle[0] + 2} ${ankle[1] + 4}L${ankle[0] + 8} ${ankle[1] + 24}`, 0.5),
];

const squallow = form({
  id: 'squallow',
  family,
  plan: 'avian',
  cls: 'l',
  palette,
  pieces: [
    // Far wing, long and pointed, raised high and back in the V, a rain-cloud wisp trailing its tip.
    px(
      'wingF',
      'wingF',
      0,
      soft,
      ...wisp(-232, -350, 40),
      pa('base', 'M20 -196C-20 -250 -110 -320 -220 -372C-170 -318 -110 -240 -60 -170Z'),
      ...feathers('base', [-90, -268], 196, 214, 3, 100, 24, { shrink: 0.3 }),
      mk(lf('extra', -6, -204, -100, -286, 28, -6)),
      lw('M8 -200Q-90 -286 -210 -366', 0.6),
    ),
    // Short square tail.
    px(
      'tail',
      'tail1',
      1,
      soft,
      rr('base', -112, -136, 66, 52, 8, 14),
      lw('M-140 -148L-90 -136', 0.5),
      lw('M-138 -128L-88 -118', 0.5),
    ),
    // Splashes on the wave tops where the feet patter.
    pc('splash', 'root', 1, ...splash(-44, 48), ...splash(44, 44)),
    pc('legs', 'legFN', 2, ...leg([-16, -104], [-40, -50]), ...leg([16, -100], [34, -46])),
    // Sooty body tilted up at the front, a white band across the rump (hook).
    px(
      'body',
      'body',
      3,
      { ...soft, role: 'hook' },
      el('base', -4, -150, 108, 72, -14),
      mk(ca('second', -76, -208, -56, -90, 24)),
    ),
    // Head with a hooked bill topped by a tube nostril.
    px(
      'head',
      'head',
      4,
      soft,
      ci('base', 86, -196, 50),
      sub(
        pa(
          'base',
          'M112 -210C140 -214 162 -204 168 -186C170 -172 162 -168 156 -178C144 -184 128 -184 114 -180Z',
        ),
        0.5,
      ),
      sub(ca('base', 114, -214, 146, -208, 12, 10), 0.45),
      lw('M118 -194L156 -184', 0.6),
    ),
    // Near wing, long and pointed, raised high over the back, pale bar, a rain-cloud wisp at its tip.
    px(
      'wing',
      'wingN',
      5,
      { ...soft, role: 'feature' },
      ...wisp(-108, -404, 40),
      pa('base', 'M-34 -160C-64 -230 -80 -330 -84 -430C-40 -360 20 -280 50 -206C56 -180 40 -160 20 -152Z'),
      ...feathers('base', [-40, -280], 220, 236, 3, 92, 24, { shrink: 0.3 }),
      mk(lf('extra', 30, -186, -40, -300, 30, 6)),
      lw('M34 -172Q-24 -280 -80 -418', 0.6),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [84, -206],
      [106, -208],
    ],
    size: 40,
    iris: 'accent',
  },
  head: [84, -194],
  mouth: [166, -180],
  center: [-4, -148],
  motion: motion('hover', 'swoop', 0.45, 0.03),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a sooty storm-petrel pattering on the waves, wings raised in a V, a white rump band and webbed feet in the spray',
  batch: 'P13',
  k: 0.52,
  dx: 22,
  dy: 0,
});

export default {
  provenance: provenance('content/families/squallow/brief.ts', 'P13', 2),
  arts: [squallow],
} satisfies FormArtModule;
