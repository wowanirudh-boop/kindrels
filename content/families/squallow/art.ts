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

/** A rain-cloud wisp: flat overlapping puffs round (x, y), trailing off a wing tip, a sea-cyan rain streak below. */
const wisp = (x: number, y: number, r: number) => [
  sub(el('second', x - r * 1.1, y + r * 0.15, r * 0.95, r * 0.55), 0.45),
  sub(el('second', x + r * 0.7, y + r * 0.2, r * 0.85, r * 0.5), 0.45),
  sub(el('second', x - r * 0.1, y - r * 0.3, r * 0.9, r * 0.62), 0.45),
  sub(lf('accent', x - r * 0.6, y + r * 0.5, x - r * 1.1, y + r * 1.9, 20, 0), 0.4),
  sub(lf('accent', x + r * 0.4, y + r * 0.55, x - r * 0.1, y + r * 1.8, 20, 0), 0.4),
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
    // Far wing, raised high and back in the V, pale bar across the coverts, a cloud wisp at its tip.
    px(
      'wingF',
      'wingF',
      0,
      soft,
      ...wisp(-196, -380, 34),
      pa('base', 'M14 -196C-34 -262 -100 -320 -160 -356C-150 -310 -120 -246 -60 -172Z'),
      ...feathers('base', [-120, -320], 206, 250, 4, 92, 26, { shrink: 0.25 }),
      mk(lf('extra', -10, -206, -110, -290, 30, -6)),
      lw('M2 -200Q-80 -280 -150 -346', 0.6),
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
    pc('splash', 'root', 1, ...splash(-40, 40), ...splash(42, 36)),
    pc('legs', 'legFN', 2, ...leg([-16, -104], [-40, -50]), ...leg([16, -100], [34, -46])),
    // Sooty body tilted up at the front, a white band across the rump (hook).
    px(
      'body',
      'body',
      3,
      { ...soft, role: 'hook' },
      el('base', -4, -148, 104, 62, -14),
      mk(ca('second', -76, -208, -56, -90, 24)),
    ),
    // Head with a hooked bill topped by a tube nostril.
    px(
      'head',
      'head',
      4,
      soft,
      ci('base', 84, -194, 46),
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
    // Near wing, raised high in the V with the pale bar and a cloud wisp at its tip.
    px(
      'wing',
      'wingN',
      5,
      { ...soft, role: 'feature' },
      ...wisp(-6, -404, 34),
      pa('base', 'M-20 -172C-50 -240 -50 -310 -24 -370C10 -330 52 -270 72 -214C74 -190 58 -168 40 -160Z'),
      ...feathers('base', [-10, -320], 236, 282, 4, 92, 28, { shrink: 0.25 }),
      mk(lf('extra', 46, -186, -6, -300, 30, 8)),
      lw('M48 -176Q10 -280 -20 -360', 0.6),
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
  k: 0.53,
  dx: 20,
  dy: 0,
});

export default {
  provenance: provenance('content/families/squallow/brief.ts', 'P13', 2),
  arts: [squallow],
} satisfies FormArtModule;
