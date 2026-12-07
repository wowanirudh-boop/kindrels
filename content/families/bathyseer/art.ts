import type { FormArtModule } from '../../../src/contracts/art';
import {
  ci,
  el,
  form,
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
  tubeBelly,
} from '../../art/plans/kit';

const family = 'bathyseer';
/** Violet mantle, pale orchid skirt and underside, gold eye-spots and eyes, plum zebra bands. */
const palette = { base: '#9B4F9E', second: '#EED8EC', accent: '#F4C542', extra: '#4A2357' };
const r = (v: number) => Math.round(v);

/** Mantle ellipse (centre, radii, tilt in degrees). */
const M = { cx: -34, cy: -160, rx: 88, ry: 42, rot: -6 };
const onMantle = (t: number, pad: number): [number, number] => {
  const a = (M.rot * Math.PI) / 180;
  const x = (M.rx + pad) * Math.cos(t);
  const y = (M.ry + pad) * Math.sin(t);
  return [M.cx + x * Math.cos(a) - y * Math.sin(a), M.cy + x * Math.sin(a) + y * Math.cos(a)];
};

/** The rippling fin skirt: scallops around the mantle rim from the top front, round the back, to the bottom front. */
function skirt(n: number, pad: number) {
  const t0 = -0.3 * Math.PI;
  const t1 = -1.72 * Math.PI;
  const [sx, sy] = onMantle(t0, -6);
  let d = `M${r(M.cx)} ${r(M.cy)}L${r(sx)} ${r(sy)}`;
  const rays = [];
  for (let i = 0; i < n; i++) {
    const ta = t0 + ((t1 - t0) * i) / n;
    const tb = t0 + ((t1 - t0) * (i + 1)) / n;
    const [cx, cy] = onMantle((ta + tb) / 2, pad + 9);
    const [bx, by] = onMantle(tb, pad - 2);
    d += `Q${r(cx)} ${r(cy)} ${r(bx)} ${r(by)}`;
    if (i % 2 === 1 && i < n - 1) {
      const [ix, iy] = onMantle(tb, 2);
      const [ox, oy] = onMantle(tb, pad - 4);
      rays.push(lw(`M${r(ix)} ${r(iy)}L${r(ox)} ${r(oy)}`, 0.6));
    }
  }
  const [ex, ey] = onMantle(t1, -6);
  d += `L${r(ex)} ${r(ey)}Z`;
  return [pa('second', d), ...rays];
}

/** An eye-spot lobe of the crown, fanned from the head centre at `deg` (svg angle, -90 = up). */
function lobe(hx: number, hy: number, deg: number, len: number, w: number) {
  const a = (deg * Math.PI) / 180;
  const x0 = hx + Math.cos(a) * 26;
  const y0 = hy + Math.sin(a) * 26;
  const x1 = hx + Math.cos(a) * len;
  const y1 = hy + Math.sin(a) * len;
  const sx = hx + Math.cos(a) * (len - w * 0.62);
  const sy = hy + Math.sin(a) * (len - w * 0.62);
  return [
    lf('base', r(x0), r(y0), r(x1), r(y1), w, 0),
    mk(ci('accent', r(sx), r(sy), r(w * 0.4))),
    sub(ci('extra', r(sx), r(sy), Math.max(6, r(w * 0.2))), 0.4),
  ];
}

/** A clubbed feeding tentacle: a thin tube ending in a sucker club with a seam. */
function tentacle(pts: [number, number, number][], club: [number, number, number, number]) {
  const [x0, y0, x1, y1] = club;
  return [
    pa('base', tube(pts)),
    sub(lf('second', x0, y0, x1, y1, 16, 3), 0.5),
    lw(
      `M${r(x0 + (x1 - x0) * 0.2)} ${r(y0 + (y1 - y0) * 0.2 + 2)}L${r(x1 - (x1 - x0) * 0.15)} ${r(y1 - (y1 - y0) * 0.15 + 2)}`,
      0.6,
    ),
  ];
}

const H: [number, number] = [70, -150];
/** The front arm, with a pale sucker row along its inner curl. */
const ARM: [number, number, number][] = [
  [86, -130, 16],
  [92, -96, 11],
  [84, -62, 8],
  [68, -42, 6],
  [50, -40, 5],
  [44, -54, 5],
  [54, -60, 5],
];
const suck = tubeBelly(ARM.slice(1, 5), 0.42, 1);
/** The outer arm, also with suckers, curling back at the tip. */
const ARM2: [number, number, number][] = [
  [100, -134, 15],
  [118, -106, 10],
  [124, -76, 7],
  [116, -52, 5],
  [102, -50, 5],
  [100, -62, 5],
];
const suck2 = tubeBelly(ARM2.slice(1, 4), 0.42, 1);
/** A W-shaped cuttlefish pupil laid over the gold eye at (x, y). */
const pupil = (x: number, y: number) =>
  pa(
    'extra',
    tube([
      [x - 10, y - 3, 5.2],
      [x - 5, y + 2, 5.2],
      [x, y - 1, 5.2],
      [x + 5, y + 2, 5.2],
      [x + 10, y - 3, 5.2],
    ]),
  );

const bathyseer = form({
  id: 'bathyseer',
  family,
  plan: 'tentacled',
  cls: 'xl',
  palette,
  surface: 'glossy',
  pieces: [
    pc(
      'tentacleF',
      'tail2',
      1,
      ...tentacle(
        [
          [72, -126, 7],
          [46, -84, 6],
          [6, -54, 6],
          [-36, -50, 5],
          [-62, -62, 5],
        ],
        [-58, -62, -92, -78],
      ),
    ),
    pc(
      'armsF',
      'armF',
      2,
      pa(
        'base',
        tube([
          [74, -132, 12],
          [72, -98, 8],
          [60, -70, 6],
          [44, -62, 5],
          [38, -72, 5],
        ]),
      ),
      pa(
        'base',
        tube([
          [94, -134, 12],
          [110, -106, 8],
          [114, -78, 6],
          [106, -62, 5],
          [96, -66, 5],
        ]),
      ),
    ),
    px('skirt', 'body', 3, { surface: 'gel' }, ...skirt(11, 12)),
    px(
      'mantle',
      'body',
      4,
      {
        belly: { fill: 'second', depth: 0.32 },
        marking: { kind: 'stripes', fill: 'extra', n: 6, size: 0.12, angle: 8, area: [0, 0, 0.82, 1] },
      },
      el('base', M.cx, M.cy, M.rx, M.ry, M.rot),
    ),
    px(
      'crown',
      'crest',
      5,
      { role: 'hook' },
      ...lobe(H[0], H[1], -156, 88, 28),
      ...lobe(H[0], H[1], -126, 100, 30),
      ...lobe(H[0], H[1], -96, 104, 30),
      ...lobe(H[0], H[1], -66, 96, 28),
    ),
    px(
      'head',
      'head',
      6,
      { belly: { fill: 'second', depth: 0.3 } },
      el('base', H[0] + 2, H[1], 44, 35, -4),
      ln('M56 -176Q74 -186 94 -178'),
      lw('M36 -130Q40 -150 34 -172', 0.7),
    ),
    pc(
      'arms',
      'armN',
      7,
      pa('base', tube(ARM)),
      { ...pa('second', tube(suck.band)), noOutline: true },
      ...suck.scutes.map((d) => lw(d, 0.6)),
      sub(pa('base', tube(ARM2)), 0.5),
      { ...pa('second', tube(suck2.band)), noOutline: true },
      ...suck2.scutes.map((d) => lw(d, 0.6)),
      sub(
        pa(
          'base',
          tube([
            [80, -128, 13],
            [70, -98, 9],
            [54, -80, 6],
            [36, -80, 5],
            [30, -92, 5],
            [40, -98, 5],
          ]),
        ),
        0.5,
      ),
    ),
    pc('pupils', 'eyes', 9, { ...pupil(64, -152), noOutline: true }, { ...pupil(96, -154), noOutline: true }),
    pc(
      'tentacle',
      'tail1',
      8,
      ...tentacle(
        [
          [92, -126, 7],
          [96, -76, 6],
          [80, -26, 6],
          [44, -10, 5],
          [6, -14, 5],
        ],
        [10, -14, -26, -24],
      ),
    ),
  ],
  eyes: {
    style: 'bar',
    at: [
      [64, -156],
      [96, -158],
    ],
    size: 40,
    iris: 'accent',
  },
  head: H,
  mouth: [100, -124],
  center: [-30, -150],
  motion: motion('sway', 'strike', 0.3, 0.03),
  anatomy: ['tentacles', 'noLegs', 'fins', 'floating'],
  hook: 'a raised crown of gold eye-spot lobes fanned over the head of a banded cuttlefish',
  k: 0.88,
  dx: 2,
  batch: 'P01',
});

export default {
  provenance: provenance('content/families/bathyseer/brief.ts', 'P01', 1),
  arts: [bathyseer],
} satisfies FormArtModule;
