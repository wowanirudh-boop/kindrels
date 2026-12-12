import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  el,
  form,
  lf,
  limb,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'fumarax';
/** Crimson hide, sulfur crust and belly, obsidian horns, claws and membranes, ember glow. */
const palette = { base: '#B8362C', second: '#F2D24B', accent: '#5C3A4C', extra: '#FF8A2A' };
const scales = { surface: 'glossy' } as const;
type XY = [number, number];

/** A jointed leg: haunch, shin and a clawed foot (the far legs without claws). */
const leg = (hip: XY, knee: XY, ankle: XY, t: number, near = true) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.62,
    fill: 'base',
    foot: 'paw',
    footLen: t * 2.2,
    toes: near ? 3 : 2,
    ...(near ? { claws: 'accent' as const } : {}),
  });

/** A fumarole cone: a sulfur-crusted cone with an ember throat and a puff of flame. */
const vent = (x: number, y: number, h: number, w: number) => [
  po('second', x - w, y + 10, x - w * 0.42, y - h, x + w * 0.42, y - h, x + w, y + 10),
  sub(el('extra', x, y - h, Math.max(7, w * 0.45), 7), 0.4),
  sub(lf('extra', x - 1, y - h - 2, x + 5, y - h - h * 0.7, 16, 4), 0.4),
];

/** A raised wing: arm to a wrist, finger struts to scalloped tips, membrane back to the body. */
const wing = (sh: XY, el0: XY, wr: XY, tips: XY[], end: XY, r: number, struts = true) => {
  const P = (p: XY) => `${p[0]} ${p[1]}`;
  const pts = [...tips, end];
  let d = `M${P(wr)}L${P(tips[0] as XY)}`;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1] as XY;
    const b = pts[i] as XY;
    // Scallop: the control point bows in towards the wrist.
    const cx = Math.round((a[0] + b[0]) / 2 + (wr[0] - (a[0] + b[0]) / 2) * 0.28);
    const cy = Math.round((a[1] + b[1]) / 2 + (wr[1] - (a[1] + b[1]) / 2) * 0.28);
    d += `Q${cx} ${cy} ${P(b)}`;
  }
  return [
    pa('accent', `${d}L${P(el0)}Z`),
    ...(struts ? tips.slice(1).map((t) => lw(`M${P(wr)}L${P(t)}`, 1.2)) : []),
    ca('base', sh[0], sh[1], el0[0], el0[1], r + 2, r),
    sub(ca('base', el0[0], el0[1], wr[0], wr[1], r, r * 0.8), 0.45),
  ];
};

const neck: [number, number, number][] = [
  [24, -110, 24],
  [44, -150, 16],
  [58, -184, 13],
  [80, -206, 12],
];
const tail: [number, number, number][] = [
  [-76, -106, 22],
  [-114, -96, 15],
  [-138, -74, 10],
  [-148, -44, 7],
];

const fumarax = form({
  id: 'fumarax',
  family,
  plan: 'drake',
  cls: 'l',
  palette,
  surface: 'glossy',
  pieces: [
    pc(
      'wingF',
      'wingF',
      1,
      ...wing(
        [-10, -130],
        [-6, -186],
        [-30, -232],
        [
          [-70, -246],
          [-88, -210],
          [-74, -178],
        ],
        [-44, -142],
        8.5,
        false,
      ),
    ),
    pc('earF', 'earF', 1, lf('accent', 94, -228, 56, -250, 14, -4)),
    pc(
      'legsF',
      'legFF',
      2,
      ...leg([14, -100], [26, -60], [18, -18], 17.5, false),
      ...leg([-76, -98], [-54, -60], [-74, -18], 17, false),
    ),
    px(
      'tail',
      'tail1',
      3,
      scales,
      pa('base', tube(tail)),
      po('accent', -158, -48, -138, -48, -150, -12),
      lw('M-100 -114Q-104 -104 -100 -90', 0.6),
      lw('M-126 -96Q-132 -88 -128 -76', 0.6),
    ),
    px(
      'body',
      'body',
      4,
      { ...scales, belly: { fill: 'second', depth: 0.28 } },
      el('base', -20, -100, 68, 34, -6),
      pa('base', tube(neck)),
      lw('M-56 -72L-54 -66', 0.6),
      lw('M-26 -68L-26 -62', 0.6),
      lw('M4 -72L2 -66', 0.6),
    ),
    px(
      'wing',
      'wingN',
      5,
      { role: 'feature' },
      ...wing(
        [6, -122],
        [20, -180],
        [4, -240],
        [
          [-30, -258],
          [-56, -228],
          [-60, -192],
          [-48, -160],
        ],
        [-24, -136],
        8.5,
      ),
    ),
    px(
      'vents',
      'crest',
      6,
      { surface: 'stone', role: 'hook' },
      ...vent(-70, -130, 32, 17),
      ...vent(-98, -122, 28, 15),
      ...vent(-124, -104, 22, 15),
    ),
    pc(
      'legs',
      'legFN',
      7,
      ...leg([30, -98], [44, -58], [36, -16], 17),
      ...leg([-58, -96], [-34, -58], [-56, -16], 19),
    ),
    px(
      'head',
      'head',
      8,
      scales,
      lf('accent', 84, -230, 34, -256, 16, -6),
      po('base', 72, -222, 98, -240, 128, -232, 158, -212, 154, -200, 104, -196, 72, -192),
      sub(po('base', 88, -200, 154, -202, 144, -182, 100, -176), 0.5),
      lw('M98 -198Q124 -194 150 -201', 1),
      sub(po('base', 88, -232, 122, -236, 120, -220, 92, -218), 0.5),
      sub(po('second', 136, -199, 145, -199, 140, -185), 0.4),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [108, -216],
      [124, -217],
    ],
    size: 24,
    iris: 'extra',
  },
  head: [110, -210],
  mouth: [148, -196],
  center: [-20, -100],
  k: 0.755,
  dx: 0,
  motion: motion('breathe', 'swoop', 0.35, 0.03),
  anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
  hook: 'three steaming sulfur-crusted vent cones along the spine',
});

export default {
  provenance: provenance('content/families/fumarax/brief.ts', 'p04', 1),
  arts: growingStages([fumarax], ['venthorn', 18, 0.9536, 5, 0, 'm'], ['fumeling', 14, 0.9975, 0, 0, 'xs']),
} satisfies FormArtModule;
