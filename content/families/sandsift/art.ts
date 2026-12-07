import type { ArtPiece, FormArtModule } from '../../../src/contracts/art';
import {
  ci,
  el,
  form,
  ln,
  lw,
  mk,
  motion,
  pa,
  provenance,
  px,
  sub,
  tube,
  tubeBelly,
} from '../../art/plans/kit';

const family = 'sandsift';
/** Terracotta scales, umber saddles, a cream belly; the night-blue star band arrives last. */
const palette = { base: '#D27A45', second: '#7A3B2A', accent: '#4C59C9', extra: '#FFF1D2' };
const scales = { surface: 'glossy' } as const;

type P = [number, number, number];
/** The upper half of a body tube: a stripe along the back (drawn as a mark, clipped to the body). */
const band = (pts: P[]): P[] => pts.map(([x, y, r]) => [x, y - r * 0.55, Math.max(6, r * 0.4)]);
const mo = motion('slither', 'strike', 0.5, 0.04);

/** The cream belly band with scute seams, drawn over the body tube (style v3). */
function belly(pts: P[], from: number): ArtPiece {
  const b = tubeBelly(pts.slice(from), 0.3, 1);
  const prim = { ...pa('extra', tube(b.band)), noOutline: true };
  return px('belly', 'body', 1.5, scales, prim, ...b.scutes.map((d) => lw(d, 0.6)));
}

/** A serpent head: skull, a cream lower jaw and a mouth seam. */
const head = (x: number, y: number, rx: number, ry: number, rot: number) => [
  el('base', x, y, rx, ry, rot),
  sub(el('extra', x + rx * 0.26, y + ry * 0.64, rx * 0.62, ry * 0.3, rot), 0.45),
  ln(
    `M${Math.round(x + rx * 0.35)} ${Math.round(y + ry * 0.48)}Q${Math.round(x + rx * 0.7)} ${Math.round(y + ry * 0.45)} ${Math.round(x + rx * 0.98)} ${Math.round(y + ry * 0.05)}`,
  ),
];

const SAND: P[] = [
  [-98, -8, 7],
  [-66, -16, 15],
  [-30, -22, 21],
  [8, -23, 23],
  [40, -28, 23],
  [58, -60, 22],
  [44, -94, 21],
  [50, -112, 20],
];
const sandsift = form({
  id: 'sandsift',
  family,
  plan: 'serpent',
  cls: 's',
  palette,
  pieces: [
    px(
      'body',
      'body',
      1,
      {
        ...scales,
        marking: { kind: 'spots', fill: 'second', n: 9, size: 0.15, seed: 3, area: [0, 0, 1, 0.8] },
      },
      pa('base', tube(SAND)),
    ),
    px('head', 'head', 2, { ...scales, role: 'hook' }, ...head(78, -124, 46, 30, -6)),
    belly(SAND, 1),
  ],
  eyes: {
    style: 'slit',
    at: [
      [76, -132],
      [100, -135],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [76, -128],
  mouth: [116, -112],
  center: [0, -40],
  motion: mo,
  anatomy: ['noLegs', 'jaws', 'tail'],
  hook: 'a raised S-curve neck over a short sand body',
  k: 0.98,
  dx: -3,
});

const LOOP: P[] = [
  [-52, -58, 7],
  [-76, -78, 10],
  [-106, -58, 13],
  [-104, -22, 16],
  [-70, -17, 18],
  [-26, -21, 21],
  [16, -22, 22],
  [50, -30, 22],
  [72, -72, 21],
  [54, -112, 20],
  [60, -142, 19],
];
const duneloop = form({
  id: 'duneloop',
  family,
  plan: 'serpent',
  cls: 'm',
  palette,
  pieces: [
    px(
      'body',
      'body',
      1,
      {
        ...scales,
        marking: { kind: 'spots', fill: 'second', n: 11, size: 0.13, seed: 5, area: [0, 0, 1, 0.85] },
      },
      pa('base', tube(LOOP)),
    ),
    px('head', 'head', 2, { ...scales, role: 'hook' }, ...head(88, -154, 40, 26, -8)),
    belly(LOOP, 4),
  ],
  eyes: {
    style: 'slit',
    at: [
      [86, -161],
      [106, -164],
    ],
    size: 20,
    iris: 'accent',
    lid: 0.15,
    tilt: 0.4,
  },
  head: [86, -156],
  mouth: [120, -142],
  center: [-10, -50],
  motion: mo,
  anatomy: ['noLegs', 'jaws', 'tail'],
  hook: 'a raised S-curve neck and a tail curled into a loop',
  k: 0.92,
  dx: -2,
});

const STAR: P[] = [
  [-40, -73, 8],
  [-60, -99, 11],
  [-100, -91, 15],
  [-108, -47, 19],
  [-80, -24, 21],
  [-36, -26, 23],
  [8, -29, 24],
  [40, -49, 24],
  [50, -99, 23],
  [28, -143, 22],
  [36, -187, 20],
  [62, -207, 19],
];
const starwinder = form({
  id: 'starwinder',
  family,
  plan: 'serpent',
  cls: 'l',
  palette,
  pieces: [
    px(
      'body',
      'body',
      1,
      { ...scales, role: 'hook' },
      pa('base', tube(STAR)),
      mk(pa('accent', tube(band(STAR)))),
      mk(ci('extra', -100, -64, 7)),
      mk(ci('extra', -50, -40, 7)),
      mk(ci('extra', 14, -46, 7)),
      mk(ci('extra', 38, -112, 7)),
    ),
    px('head', 'head', 3, scales, ...head(90, -210, 42, 28, -8)),
    belly(STAR, 4),
  ],
  eyes: {
    style: 'slit',
    at: [
      [88, -216],
      [108, -219],
    ],
    size: 20,
    iris: 'accent',
    lid: 0.2,
    tilt: 0.5,
  },
  head: [88, -212],
  mouth: [124, -198],
  center: [-10, -60],
  motion: motion('slither', 'strike', 0.4, 0.03),
  anatomy: ['noLegs', 'jaws', 'tail'],
  hook: 'rears tall; a night-blue stripe with pale stars runs down its back',
  k: 0.9,
  dx: 2,
});

export default {
  provenance: provenance('content/families/sandsift/brief.ts', 'pilot-a-v3', 2),
  arts: [sandsift, duneloop, starwinder],
} satisfies FormArtModule;
