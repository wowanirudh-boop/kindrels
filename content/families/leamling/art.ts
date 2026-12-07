import type { FormArtModule } from '../../../src/contracts/art';
import {
  ci,
  el,
  form,
  lf,
  limb,
  ln,
  lw,
  motion,
  pa,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'leamling';
/** Sea-glass aqua scales, a pale belly, a warm lantern glow, deep teal wings and fins. */
const palette = { base: '#6CC4B6', second: '#EEF5E4', accent: '#FFD45A', extra: '#2D6B78' };
const scales = { surface: 'glossy' } as const;
type XY = [number, number];

const leg = (hip: XY, knee: XY, ankle: XY, thigh: number, shin: number) =>
  limb({ hip, knee, ankle, thigh, shin, fill: 'base', foot: 'paw', toes: 3, claws: 'second' });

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
  lf('extra', x - s * 0.6, y - s * 0.5, x - s * 1.5, y - s * 1.1 + tilt, s * 0.45, -4),
  el('base', x, y, s, s * 0.88),
  sub(el('base', x + s * 0.85, y + s * 0.3 + tilt * 0.3, s * 0.62, s * 0.42, tilt * 0.4), 0.5),
  sub(ci('extra', x + s * 1.25, y + s * 0.12 + tilt * 0.3, 6.5), 0.4),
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
      ...leg([18, -62], [26, -38], [22, -12], 12, 10),
      ...leg([-50, -62], [-60, -36], [-52, -12], 13, 10),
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
      lw('M-46 -100Q-36 -108 -24 -102', 0.7),
      lw('M-20 -110Q-8 -118 4 -110', 0.7),
    ),
    px(
      'legs',
      'legFN',
      4,
      scales,
      ...leg([30, -66], [40, -38], [36, -12], 14, 11),
      ...leg([-36, -64], [-48, -36], [-38, -12], 15, 11),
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
        [-30, -132],
        [
          [-30, -262],
          [-80, -250],
          [-120, -210],
          [-136, -160],
          [-110, -124],
        ],
      ),
    ),
    px(
      'legsF',
      'legFF',
      2,
      scales,
      ...leg([22, -80], [32, -46], [26, -12], 14, 12),
      ...leg([-72, -80], [-84, -44], [-74, -12], 15, 12),
    ),
    px(
      'tail',
      'tail1',
      2,
      scales,
      ...tail(
        [
          [-80, -94, 24],
          [-130, -76, 18],
          [-150, -40, 12],
          [-130, -16, 8],
        ],
        [-130, -18, -88, -20],
      ),
    ),
    px(
      'body',
      'body',
      3,
      { ...scales, belly: { fill: 'second', depth: 0.35 } },
      el('base', -24, -100, 76, 46, -6),
      pa(
        'base',
        tube([
          [24, -110, 26],
          [50, -150, 20],
          [64, -196, 17],
        ]),
      ),
      lw('M-70 -128Q-56 -138 -40 -132', 0.7),
      lw('M-34 -138Q-20 -146 -4 -140', 0.7),
      lw('M40 -132Q48 -134 54 -128', 0.7),
    ),
    px(
      'legs',
      'legFN',
      4,
      scales,
      ...leg([36, -84], [48, -46], [42, -12], 16, 13),
      ...leg([-56, -84], [-70, -46], [-58, -12], 17, 13),
    ),
    px('lantern', 'jaw', 5, { surface: 'gel', role: 'hook' }, ...lantern(66, -142, 30)),
    px(
      'crest',
      'crest',
      5,
      { surface: 'metal', role: 'feature' },
      po('extra', 40, -228, 50, -266, 90, -266, 100, -228),
      sub(ci('accent', 70, -246, 16), 0.45),
      sub(pa('extra', 'M48 -264Q70 -292 92 -264Z'), 0.45),
    ),
    px('head', 'head', 6, scales, ...head(78, -214, 28)),
    px(
      'wing',
      'wingN',
      7,
      scales,
      ...wing(
        [-14, -124],
        [
          [0, -246],
          [-40, -250],
          [-82, -224],
          [-98, -180],
          [-80, -130],
        ],
      ),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [78, -220],
      [96, -222],
    ],
    size: 22,
    iris: 'extra',
  },
  head: [80, -214],
  mouth: [108, -198],
  center: [-24, -100],
  k: 0.84,
  dx: 12,
  motion: motion('breathe', 'swoop', 0.35, 0.03),
  anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws'],
  hook: 'a lantern throat and a lamp crest with a glowing lens on a tall drake',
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
      ...leg([40, -64], [64, -40], [62, -12], 14, 12),
      ...leg([-70, -70], [-86, -40], [-76, -12], 15, 12),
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
      ...leg([50, -70], [80, -46], [84, -12], 16, 13),
      ...leg([-50, -70], [-70, -42], [-58, -12], 17, 13),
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
  k: 0.81,
  dx: -2,
  motion: motion('breathe', 'lunge', 0.4, 0.03),
  anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws'],
  hook: 'a crackling lantern throat under a forked lightning crest, wings raised with saw-toothed edges',
});

export default {
  provenance: provenance('content/families/leamling/brief.ts', 'P08', 1),
  arts: [leamling, leamdrake, leamstorm],
} satisfies FormArtModule;
