import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ci,
  el,
  form,
  glowRim,
  lf,
  limb,
  ln,
  lw,
  motion,
  pa,
  po,
  provenance,
  px,
  rayFrill,
  rayMarks,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'leamling';
/** Sea-glass aqua scales, a pale belly, a warm lantern glow, deep teal wings and fins. */
const palette = { base: '#6CC4B6', second: '#EEF5E4', accent: '#FFD45A', extra: '#2D6B78' };
const scales = { surface: 'glossy' } as const;
type XY = [number, number];

const leg = (hip: XY, knee: XY, ankle: XY, thigh: number, shin: number) =>
  limb({ hip, knee, ankle, thigh, shin, fill: 'base', foot: 'paw', toes: 3, claws: 'extra' });

/** A membrane wing from `root` through finger tips, scalloped between fingers, with a strut to each tip. */
function wing(root: XY, tips: XY[], saw = false) {
  const [x0, y0] = root;
  let d = `M${x0} ${y0}`;
  tips.forEach(([x, y], i) => {
    if (i === 0) d += `L${x} ${y}`;
    else {
      const [px0, py0] = tips[i - 1] as XY;
      const mx = (px0 + x) / 2 + (x0 - (px0 + x) / 2) * 0.28;
      const my = (py0 + y) / 2 + (y0 - (py0 + y) / 2) * 0.28;
      d += saw
        ? `L${Math.round(mx)} ${Math.round(my)}L${x} ${y}`
        : `Q${Math.round(mx)} ${Math.round(my)} ${x} ${y}`;
    }
  });
  return [pa('extra', `${d}Z`), ...tips.slice(1, -1).map(([x, y]) => lw(`M${x0} ${y0}L${x} ${y}`, 0.8))];
}

/** The throat lantern: a glowing throat sac with a pale core and curved glazing ribs. */
const lantern = (x: number, y: number, rad: number) => [
  el('accent', x, y, rad * 0.9, rad * 1.15),
  sub(el('second', x - rad * 0.2, y - rad * 0.1, rad * 0.32, rad * 0.5), 0.4),
  lw(`M${x - rad * 0.4} ${y - rad * 1.05}Q${x - rad * 0.62} ${y} ${x - rad * 0.4} ${y + rad * 1.05}`, 0.9),
  lw(`M${x + rad * 0.4} ${y - rad * 1.05}Q${x + rad * 0.62} ${y} ${x + rad * 0.4} ${y + rad * 1.05}`, 0.9),
  lw(`M${x - rad * 0.88} ${y + rad * 0.1}Q${x} ${y + rad * 0.34} ${x + rad * 0.88} ${y + rad * 0.1}`, 0.9),
];

/** A drake head: skull, snout with nostril and jaw seam, and two swept horns. */
const head = (x: number, y: number, s: number, tilt = 0) => [
  lf('extra', x - s * 0.6, y - s * 0.5, x - s * 1.5, y - s * 1.1 + tilt, s * 0.5, -4),
  el('base', x, y, s, s * 0.88),
  sub(el('base', x + s * 0.85, y + s * 0.3 + tilt * 0.3, s * 0.62, s * 0.42, tilt * 0.4), 0.5),
  sub(ci('extra', x + s * 1.25, y + s * 0.12 + tilt * 0.3, 7.5), 0.4),
  ln(
    `M${x + s * 1.4} ${y + s * 0.5 + tilt * 0.3}Q${x + s * 0.9} ${y + s * 0.72} ${x + s * 0.45} ${y + s * 0.55}`,
  ),
];

/** A tail ending in a teal fin. */
const tail = (pts: [number, number, number][], fin: [number, number, number, number]) => [
  pa('base', tube(pts)),
  sub(lf('extra', fin[0], fin[1], fin[2], fin[3], 30, 6), 0.45),
];

const leamling = form({
  id: 'leamling',
  family,
  plan: 'drake',
  cls: 's',
  palette,
  surface: 'glossy',
  pieces: [
    px(
      'wingF',
      'wingF',
      1,
      scales,
      ...wing(
        [-18, -104],
        [
          [-40, -170],
          [-70, -160],
          [-88, -130],
          [-80, -102],
        ],
      ),
    ),
    px(
      'legsF',
      'legFF',
      2,
      scales,
      ...leg([20, -64], [10, -38], [24, -12], 14, 10),
      ...leg([-52, -64], [-36, -38], [-52, -12], 18, 10),
    ),
    px(
      'tail',
      'tail1',
      2,
      scales,
      ...tail(
        [
          [-50, -70, 20],
          [-92, -56, 15],
          [-112, -30, 10],
          [-96, -14, 7],
        ],
        [-96, -16, -60, -16],
      ),
    ),
    px(
      'body',
      'body',
      3,
      { ...scales, belly: { fill: 'second', depth: 0.35 } },
      el('base', -12, -76, 58, 44),
      glowRim('accent', -12, -76, 58, 44, 11, 215, 335),
      lw('M-46 -100Q-36 -108 -24 -102', 0.7),
      lw('M-20 -110Q-8 -118 4 -110', 0.7),
    ),
    px(
      'legs',
      'legFN',
      4,
      scales,
      ...leg([32, -68], [22, -40], [38, -12], 15, 11),
      ...leg([-38, -66], [-18, -38], [-34, -12], 20, 11),
    ),
    px(
      'frill',
      'head',
      5,
      { surface: 'glossy', role: 'feature' },
      rayFrill('accent', [34, -150], 36, 80, 195, 335, 4),
      sub(rayFrill('second', [34, -150], 28, 50, 200, 330, 4), 0.35),
    ),
    px('lantern', 'jaw', 5, { surface: 'gel', role: 'hook' }, ...lantern(46, -96, 22)),
    px('head', 'head', 6, scales, ...head(52, -144, 38)),
    px(
      'wing',
      'wingN',
      7,
      scales,
      ...wing(
        [-6, -98],
        [
          [-12, -164],
          [-44, -170],
          [-64, -144],
          [-56, -112],
        ],
      ),
      ...rayMarks('accent', [-6, -98], 22, 64, 212, 254, 2, 20),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [50, -152],
      [74, -154],
    ],
    size: 28,
    iris: 'extra',
  },
  head: [54, -144],
  mouth: [88, -122],
  center: [-12, -78],
  dx: 10,
  dy: -2,
  motion: motion('breathe', 'swoop', 0.45, 0.035),
  anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws'],
  hook: 'a glowing lighthouse lantern in the throat, with glazing bars',
});

const leamdrake = form({
  id: 'leamdrake',
  family,
  plan: 'drake',
  cls: 'l',
  palette,
  surface: 'glossy',
  pieces: [
    px(
      'wingF',
      'wingF',
      1,
      scales,
      ...wing(
        [-40, -150],
        [
          [-24, -306],
          [-84, -300],
          [-140, -252],
          [-164, -196],
          [-120, -142],
        ],
      ),
    ),
    px(
      'legsF',
      'legFF',
      2,
      scales,
      ...leg([4, -118], [16, -74], [8, -12], 15, 12),
      ...leg([-84, -94], [-62, -56], [-82, -12], 20, 12),
    ),
    px(
      'tail',
      'tail1',
      2,
      scales,
      ...tail(
        [
          [-90, -92, 24],
          [-136, -62, 18],
          [-160, -30, 12],
          [-140, -12, 8],
        ],
        [-140, -14, -98, -16],
      ),
    ),
    px(
      'body',
      'body',
      3,
      { ...scales, belly: { fill: 'second', depth: 0.35 } },
      el('base', -34, -112, 72, 44, -26),
      glowRim('accent', -34, -112, 72, 44, 12, 200, 330),
      pa(
        'base',
        tube([
          [14, -144, 26],
          [34, -192, 20],
          [40, -236, 17],
          [54, -262, 15],
        ]),
      ),
      lw('M-80 -118Q-64 -138 -46 -140', 0.7),
      lw('M-40 -146Q-24 -162 -6 -164', 0.7),
    ),
    px(
      'legs',
      'legFN',
      4,
      scales,
      ...leg([20, -124], [50, -108], [46, -78], 15, 12),
      ...leg([-58, -92], [-34, -54], [-56, -12], 24, 13),
    ),
    px(
      'frill',
      'head',
      5,
      { surface: 'glossy', role: 'feature' },
      rayFrill('accent', [50, -250], 44, 84, 150, 290, 4),
    ),
    px('lantern', 'jaw', 5, { surface: 'gel', role: 'hook' }, ...lantern(52, -190, 28)),
    px(
      'crest',
      'crest',
      8,
      { surface: 'glossy', role: 'feature' },
      pa('second', 'M86 -290Q62 -310 18 -336Q28 -310 38 -300Q16 -300 4 -308Q18 -280 62 -264Z'),
      sub(ci('accent', 60, -292, 18), 0.45),
      sub(ci('second', 55, -297, 7.5), 0.4),
      lw('M30 -320Q50 -304 62 -306', 0.6),
    ),
    px('head', 'head', 6, scales, ...head(78, -272, 30)),
    px(
      'wing',
      'wingN',
      7,
      scales,
      ...wing(
        [-28, -140],
        [
          [-14, -294],
          [-62, -304],
          [-114, -266],
          [-136, -210],
          [-100, -148],
        ],
      ),
      ...rayMarks('accent', [-28, -140], 34, 110, 210, 252, 2, 34),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [78, -278],
      [96, -280],
    ],
    size: 26,
    iris: 'extra',
  },
  head: [80, -272],
  mouth: [108, -256],
  center: [-34, -112],
  k: 0.7,
  dx: 20,
  dy: -2,
  motion: motion('breathe', 'swoop', 0.35, 0.03),
  anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws'],
  hook: 'a lantern throat on a rearing drake, with a glowing lens set in a bony swept crest',
});

const leamstorm = form({
  id: 'leamstorm',
  family,
  plan: 'drake',
  cls: 'l',
  palette,
  surface: 'glossy',
  pieces: [
    px(
      'wingF',
      'wingF',
      1,
      scales,
      ...wing(
        [-40, -118],
        [
          [-90, -246],
          [-124, -214],
          [-136, -170],
          [-134, -126],
          [-98, -110],
        ],
        true,
      ),
    ),
    px(
      'legsF',
      'legFF',
      2,
      scales,
      ...leg([40, -66], [52, -40], [66, -12], 16, 12),
      ...leg([-72, -72], [-52, -42], [-76, -12], 20, 12),
    ),
    px(
      'tail',
      'tail1',
      2,
      scales,
      ...tail(
        [
          [-80, -84, 22],
          [-116, -100, 17],
          [-134, -136, 12],
          [-124, -168, 8],
        ],
        [-124, -164, -132, -206],
      ),
    ),
    px(
      'body',
      'body',
      3,
      { ...scales, belly: { fill: 'second', depth: 0.35 } },
      el('base', -16, -82, 74, 40, 4),
      pa(
        'base',
        tube([
          [30, -98, 26],
          [60, -110, 20],
          [86, -110, 17],
        ]),
      ),
      lw('M-62 -110Q-48 -120 -32 -114', 0.7),
      lw('M-26 -118Q-12 -124 4 -118', 0.7),
    ),
    px(
      'legs',
      'legFN',
      4,
      scales,
      ...leg([52, -72], [74, -44], [88, -12], 18, 13),
      ...leg([-50, -72], [-28, -44], [-50, -12], 23, 13),
    ),
    px('lantern', 'jaw', 5, { surface: 'gel', role: 'hook' }, ...lantern(68, -86, 28)),
    px(
      'crest',
      'crest',
      5,
      { surface: 'glossy', role: 'feature' },
      po('accent', 84, -136, 66, -172, 84, -170, 72, -210, 108, -160, 92, -160, 104, -136),
      po('accent', 106, -140, 110, -180, 122, -164, 138, -196, 132, -140),
    ),
    px('head', 'head', 6, scales, ...head(108, -118, 28, 8)),
    px(
      'wing',
      'wingN',
      7,
      scales,
      ...wing(
        [-20, -112],
        [
          [-46, -250],
          [-86, -236],
          [-112, -196],
          [-118, -150],
          [-84, -112],
        ],
        true,
      ),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [108, -126],
      [126, -126],
    ],
    size: 24,
    iris: 'extra',
  },
  head: [110, -118],
  mouth: [140, -100],
  center: [-16, -84],
  k: 0.79,
  dx: -2,
  motion: motion('breathe', 'lunge', 0.4, 0.03),
  anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws'],
  hook: 'a crackling lantern throat under a forked lightning crest, wings raised with saw-toothed edges',
});

export default {
  provenance: provenance('content/families/leamling/brief.ts', 'P08', 1),
  arts: growingStages([leamling, leamdrake, leamstorm], ['leamglint', 4, 1, -3, 0, 'm']),
} satisfies FormArtModule;
