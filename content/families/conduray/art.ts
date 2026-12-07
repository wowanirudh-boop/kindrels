import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ci, form, lf, lw, mk, motion, pa, pc, po, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'conduray';
/** Electric gold hide, a pale underside, cyan organ glow and sparks, bronze marbling. */
const palette = {
  base: '#E2B23A',
  second: '#FFF2CF',
  accent: '#3FD3EC',
  extra: '#8A5A1E',
};
type XY = [number, number];
const r = Math.round;

/*
 * Seen nearly from above as it glides: a round torpedo disc (centre CX, CY; radii RX × RY, a touch
 * foreshortened), its front edge a little squared off and its pectoral margin gently undulating.
 */
const CX = 26;
const CY = -102;
const RX = 80;
const RY = 74;
/** A point on the disc margin at angle a (degrees; 0 = nose, 90 = near side), scaled by k. */
const rim = (a: number, k = 1, dy = 0): XY => {
  const t = (a * Math.PI) / 180;
  const wave = 1 + 0.035 * Math.sin(t * 6) - 0.07 * Math.max(0, Math.cos(t)) ** 6;
  return [r(CX + Math.cos(t) * RX * wave * k), r(CY + Math.sin(t) * RY * wave * k + dy)];
};
const disc = (dy = 0) => {
  const pts: string[] = [];
  for (let a = 0; a < 360; a += 7.5) pts.push(rim(a, 1, dy).join(' '));
  return `M${pts.join('L')}Z`;
};

/** A zigzag spark: a polyline with mitred joins, half-width tapering from w0 to w1. */
function spark(pts: XY[], w0: number, w1: number): Prim {
  const left: number[] = [];
  const right: XY[] = [];
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const [x, y] = pts[i] as XY;
    const [ax, ay] = pts[Math.max(0, i - 1)] as XY;
    const [bx, by] = pts[Math.min(n - 1, i + 1)] as XY;
    const l = Math.hypot(bx - ax, by - ay) || 1;
    const w = (w0 + ((w1 - w0) * i) / (n - 1)) / 2;
    const nx = (-(by - ay) / l) * w;
    const ny = ((bx - ax) / l) * w;
    left.push(r(x + nx), r(y + ny));
    right.unshift([r(x - nx), r(y - ny)]);
  }
  return po('accent', ...left, ...right.flat());
}

/** A spark crackling along the margin between angles a0 and a1, clipped to the disc. */
const edgeSpark = (a0: number, a1: number) =>
  mk(spark([0, 1, 2, 3, 4].map((i) => rim(a0 + ((a1 - a0) * i) / 4, i % 2 ? 0.88 : 0.98)), 11, 10));

/**
 * A kidney-shaped electric organ beside the head (s = -1 far side, 1 near side): a cyan glow
 * along the body axis, its notch towards the midline, divided into zigzag cell columns.
 */
function organ(x: number, y: number, s: number): Prim[] {
  const P = (u: number, v: number) => `${r(x + u)} ${r(y + v * s)}`;
  const cells: Prim[] = [];
  for (const u of [-14, 0, 14])
    cells.push(lw(`M${P(u - 4, -11)}L${P(u + 3, -4)}L${P(u - 3, 3)}L${P(u + 4, 10)}`, 0.45));
  return [
    mk(pa('accent', `M${P(-28, 0)}C${P(-28, 20)} ${P(28, 20)} ${P(28, 0)}C${P(28, -14)} ${P(12, -16)} ${P(0, -8)}C${P(-12, -16)} ${P(-28, -14)} ${P(-28, 0)}Z`)),
    ...cells,
  ];
}

/** Fine fin rays near the pectoral margin, between angles a0 and a1. */
const rays = (a0: number, a1: number, n: number) =>
  Array.from({ length: n }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / (n - 1);
    return lw(`M${rim(a, 0.78).join(' ')}L${rim(a, 0.93).join(' ')}`, 0.45);
  });

const conduray = form({
  id: 'conduray',
  family,
  plan: 'ray',
  cls: 'm',
  palette,
  surface: 'glossy',
  batch: 'P02',
  pieces: [
    pc(
      'pelvicF',
      'wingF',
      1,
      pa('base', 'M-34 -142C-60 -150 -76 -138 -70 -120C-62 -110 -44 -114 -34 -122Z'),
      lw('M-42 -130L-64 -132', 0.45),
    ),
    pc(
      'tail',
      'tail1',
      2,
      pa(
        'base',
        tube([
          [-40, -102, 21],
          [-72, -102, 17],
          [-98, -102, 13],
          [-112, -102, 11],
        ]),
      ),
      sub(lf('base', -66, -112, -86, -128, 15, 3), 0.45),
      sub(lf('base', -92, -110, -108, -124, 12, 2), 0.45),
      sub(pa('base', 'M-108 -110C-114 -134 -134 -134 -134 -102C-134 -70 -114 -70 -108 -94Z'), 0.45),
      lw('M-112 -104L-128 -122', 0.45),
      lw('M-112 -100L-128 -82', 0.45),
    ),
    pc('pelvicN', 'wingN', 3, pa('base', 'M-34 -62C-60 -54 -76 -66 -70 -84C-62 -94 -44 -90 -34 -82Z'), lw('M-42 -74L-64 -72', 0.45)),
    pc('rim', 'body', 4, pa('second', disc(9))),
    px(
      'disc',
      'body',
      5,
      { surface: 'matte' },
      pa('base', disc()),
      ...organ(36, -134, -1),
      ...organ(36, -70, 1),
      edgeSpark(-130, -100),
      edgeSpark(100, 130),
      ...rays(-150, -105, 4),
      ...rays(105, 150, 4),
      lw('M-44 -102Q20 -100 64 -102', 0.4),
      lw('M68 -110l-7 -3', 0.7),
      lw('M68 -94l-7 3', 0.7),
    ),
    pc('head', 'head', 6, sub(ci('base', 78, -102, 12), 0.35)),
  ],
  eyes: {
    style: 'round',
    at: [
      [80, -111],
      [80, -93],
    ],
    size: 18,
    iris: 'extra',
  },
  head: [78, -102],
  mouth: [100, -100],
  center: [CX, CY],
  motion: motion('swim', 'swoop', 0.45, 0.04),
  anatomy: ['fins', 'tail', 'floating'],
  hook: 'twin kidney organs glowing cyan through a flat round golden disc, sparks crackling along its rim, a short straight paddle-finned tail',
  dx: -2,
});

export default {
  provenance: provenance('content/families/conduray/brief.ts', 'T23d', 3),
  arts: [conduray],
} satisfies FormArtModule;
