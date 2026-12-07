import type { FormArtModule } from '../../../src/contracts/art';
import {
  ci,
  el,
  form,
  hemBand,
  hollowEyes,
  lf,
  ln,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
  wispTrail,
} from '../../art/plans/kit';

const family = 'gloamray';
const palette = { base: '#9FD8CC', second: '#2F5A5C', accent: '#A68AF0', extra: '#EFE6D2' };
const gel = { surface: 'gel' } as const;
type P = [number, number];

/** Dorsal thorns: small rounded bone nubs spaced along the midline, each with a shadow seam. */
const nubs = (pts: [number, number, number][]) =>
  pts.flatMap(([x, y, s]) => [
    sub(ci('extra', x, y, s), 0.4),
    lw(`M${x - s} ${y + s + 2}Q${x} ${y + s + 5} ${x + s} ${y + s + 2}`, 0.5),
  ]);

/** Faint cartilage fin rays fanning from the wing root. */
const rays = (root: P, tips: P[]) =>
  tips.map(([x, y]) =>
    lw(`M${root[0]} ${root[1]}Q${(root[0] + x) / 2} ${(root[1] + y) / 2 + 4} ${x} ${y}`, 0.5),
  );

/** A slate whip tail with bone vertebrae and a violet wisp at the tip. */
const tail = (pts: [number, number, number][]) => {
  const out = [pa('second', tube(pts))];
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y, w] = pts[i] as [number, number, number];
    out.push(sub(ci('extra', x, y, Math.max(6.5, w * 0.75)), 0.4));
  }
  // The tip frays into a violet ghost wisp, drifting back and down.
  const [x, y, w] = pts[pts.length - 1] as [number, number, number];
  out.unshift(
    wispTrail('accent', [x - w * 1.8, y - 10], [x + w * 2.4, y - 4], w * 5.6, {
      angle: 92,
      lobes: 2,
      curl: -0.7,
    }),
  );
  return out;
};

/** The head: a raised crown behind the rostrum, spiracles behind the eyes and a mouth line under the snout. */
const head = (x: number, y: number, s: number) => [
  sub(el('base', x, y, 26 * s, 15 * s, -6), 0.45),
  lw(`M${x - 18 * s} ${y - 12 * s}Q${x - 24 * s} ${y - 6 * s} ${x - 18 * s} ${y}`, 0.8),
  lw(`M${x - 6 * s} ${y + 2 * s}Q${x - 12 * s} ${y + 8 * s} ${x - 6 * s} ${y + 14 * s}`, 0.8),
  ln(`M${x + 2 * s} ${y + 22 * s}Q${x + 16 * s} ${y + 24 * s} ${x + 28 * s} ${y + 16 * s}`),
];

const gloamray = form({
  id: 'gloamray',
  family,
  plan: 'ray',
  cls: 's',
  palette,
  surface: 'gel',
  pieces: [
    pc(
      'wingF',
      'wingF',
      1,
      pa('base', 'M34 -128Q-8 -166 -84 -200Q-78 -160 -62 -116Z'),
      ...rays(
        [16, -128],
        [
          [-74, -186],
          [-66, -160],
          [-52, -134],
        ],
      ),
    ),
    px(
      'tail',
      'tail1',
      2,
      { ...gel, role: 'hook' },
      ...tail([
        [-60, -108, 9],
        [-90, -102, 7],
        [-112, -84, 6.5],
        [-118, -58, 6],
      ]),
    ),
    px(
      'body',
      'body',
      3,
      { ...gel, role: 'hook', belly: { fill: 'second', depth: 0.3 } },
      pa('base', 'M-70 -108Q-30 -138 40 -136Q98 -132 128 -110Q100 -88 40 -84Q-30 -80 -70 -108Z'),
      ...nubs([
        [52, -116, 6.5],
        [26, -114, 6.5],
        [0, -113, 6],
        [-24, -111, 6],
        [-46, -109, 6],
      ]),
    ),
    px(
      'wing',
      'wingN',
      4,
      gel,
      pa('base', 'M50 -96Q12 -58 -78 -26Q-58 -62 -62 -100Z'),
      ...rays(
        [36, -94],
        [
          [-66, -36],
          [-60, -58],
          [-54, -80],
          [-14, -54],
        ],
      ),
      hemBand('extra', -90, 20, -52, 40, { n: 3, h: 7 }),
    ),
    px('head', 'head', 5, gel, ...head(96, -118, 1)),
  ],
  eyes: hollowEyes({
    style: 'glow',
    at: [
      [92, -124],
      [108, -116],
    ],
    size: 21,
    iris: 'accent',
  }),
  head: [96, -116],
  mouth: [118, -98],
  center: [10, -108],
  k: 0.88,
  motion: motion('hover', 'swoop', 0.4, 0.04),
  anatomy: ['fins', 'tail', 'floating'],
  hook: 'a pale see-through skate with bone thorn nubs down its back and a vertebrae-chain tail',
  batch: 'P05',
});

const gloamtide = form({
  id: 'gloamtide',
  family,
  plan: 'ray',
  cls: 'l',
  palette,
  surface: 'gel',
  pieces: [
    pc(
      'wingF',
      'wingF',
      1,
      pa(
        'base',
        'M44 -146Q-6 -206 -100 -240L-90 -220L-104 -208L-84 -196L-94 -180L-74 -172L-80 -156L-60 -150L-64 -134Z',
      ),
      ...rays(
        [24, -148],
        [
          [-88, -222],
          [-82, -192],
          [-70, -164],
        ],
      ),
    ),
    px(
      'tail',
      'tail1',
      2,
      { ...gel, role: 'hook' },
      ...tail([
        [-66, -124, 11],
        [-94, -120, 9],
        [-112, -104, 8],
        [-118, -80, 7],
        [-114, -58, 6],
      ]),
    ),
    px(
      'body',
      'body',
      3,
      { ...gel, role: 'hook', belly: { fill: 'second', depth: 0.3 } },
      pa('base', 'M-78 -124Q-34 -160 46 -158Q110 -152 132 -128Q106 -102 46 -98Q-34 -94 -78 -124Z'),
      mk(pa('accent', 'M74 -140Q0 -146 -66 -134Q0 -120 74 -124Z')),
      ...nubs([
        [60, -132, 7],
        [34, -131, 7],
        [8, -130, 6.5],
        [-18, -128, 6.5],
        [-42, -126, 6],
        [-62, -124, 6],
      ]),
    ),
    px(
      'wing',
      'wingN',
      4,
      gel,
      pa('base', 'M58 -112Q14 -60 -64 -14L-62 -32L-80 -28L-72 -48L-90 -50L-76 -68L-90 -80L-70 -92L-70 -116Z'),
      ...rays(
        [42, -110],
        [
          [-62, -24],
          [-76, -54],
          [-74, -84],
          [-14, -60],
        ],
      ),
      lf('accent', -62, -18, -88, 2, 13, 6),
      hemBand('extra', -100, 30, -58, 50, { n: 3, h: 8 }),
    ),
    px('head', 'head', 5, gel, ...head(102, -136, 1.1)),
  ],
  eyes: hollowEyes({
    style: 'glow',
    at: [
      [98, -144],
      [116, -134],
    ],
    size: 22,
    iris: 'accent',
  }),
  head: [102, -134],
  mouth: [126, -114],
  center: [10, -126],
  k: 0.88,
  dy: -4,
  motion: motion('hover', 'swoop', 0.3, 0.035),
  anatomy: ['fins', 'tail', 'floating'],
  hook: 'a vast ghost skate with a glowing row of bone thorns and drifting, tattered fin edges',
  batch: 'P05',
});

export default {
  provenance: provenance('content/families/gloamray/brief.ts', 'P05', 1),
  arts: [gloamray, gloamtide],
} satisfies FormArtModule;
