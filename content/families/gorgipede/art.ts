import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  form,
  jointLeg,
  lf,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  rr,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'gorgipede';
/** Violet armour, dark plum legs and underside, acid-green venom, pale lilac carving. */
const palette = { base: '#8E3FA8', second: '#2E1838', accent: '#9BEF3C', extra: '#D9B8E8' };
type P3 = [number, number, number];

/** The body's centre line: tail at the left, the neck rearing up at the right. */
const spine: P3[] = [
  [-124, -46, 14],
  [-96, -56, 20],
  [-66, -64, 24],
  [-34, -68, 26],
  [-2, -70, 27],
  [28, -78, 26],
  [52, -100, 24],
  [66, -128, 21],
  [74, -150, 19],
];

/** A segment plate: a rounded block along the body, raised on the back, with a carved lintel seam. */
function plate(i: number) {
  const [x, y, r] = spine[i] as P3;
  const [ax, ay] = spine[Math.max(0, i - 1)] as P3;
  const [bx, by] = spine[Math.min(spine.length - 1, i + 1)] as P3;
  const a = Math.atan2(by - ay, bx - ax);
  const [ux, uy, nx, ny] = [Math.cos(a), Math.sin(a), Math.sin(a), -Math.cos(a)];
  const cx = Math.round(x + nx * 4);
  const cy = Math.round(y + ny * 4);
  const L = (t: number, h: number) =>
    `${Math.round(cx + ux * t + nx * h)} ${Math.round(cy + uy * t + ny * h)}`;
  const len = r * 1.5 + 6;
  return [
    sub(rr('base', cx, cy, len, r * 2 + 6, 7, Math.round((a * 180) / Math.PI)), 0.55),
    lw(`M${L(-len * 0.36, r * 0.42)}L${L(len * 0.36, r * 0.42)}`, 0.8),
  ];
}

/** Legs under segments, splayed: front legs reach forward, rear legs back; raised ones dangle. */
function legs(from: number, to: number, shift: number, fill: 'base' | 'second') {
  const out = [];
  for (let i = from; i <= to; i++) {
    const [x, y, r] = spine[i] as P3;
    const up = y < -90;
    const d = i >= 4 ? 1 : -1;
    const hip: [number, number] = [x + shift, y + r * 0.4];
    const knee: [number, number] = [hip[0] + d * 12, up ? hip[1] + 14 : hip[1] + 6];
    const foot: [number, number] = [hip[0] + d * 30, up ? hip[1] + 36 : -3];
    out.push(...jointLeg(fill, [hip, knee, foot], 8.6));
  }
  return out;
}

/** A forcipule: a slim sickle fang from under the head, curling down at the tip. */
const fang = (x: number, y: number, len: number, curl: number, w: number) =>
  pa(
    'extra',
    `M${x} ${y - w}Q${x + len * 0.95} ${y - w * 1.6} ${x + len} ${y + len * curl}Q${x + len * 0.55} ${y + w * 0.4} ${x} ${y + w}Z`,
  );

const gorgipede = form({
  id: 'gorgipede',
  family,
  plan: 'myriapod',
  cls: 'colossal',
  palette,
  surface: 'chitin',
  pieces: [
    pc('legsF', 'legFF', 1, ...legs(1, 6, -14, 'base')),
    px(
      'body',
      'body',
      2,
      { belly: { fill: 'second', depth: 0.3 } },
      pa('base', tube(spine)),
      ca('second', -124, -46, -152, -30, 8, 7),
      ca('second', -120, -40, -142, -10, 8, 7),
      ...[1, 2, 3, 4, 5, 6, 7].flatMap(plate),
    ),
    pc('legs', 'legFN', 3, ...legs(1, 6, 0, 'second')),
    px(
      'antenna',
      'earN',
      4,
      { role: 'feature' },
      ca('base', 84, -184, 58, -208, 8, 7),
      sub(ca('base', 58, -208, 18, -216, 7, 7), 0.45),
      sub(ca('base', 18, -216, -24, -208, 7, 7), 0.45),
      ca('base', 98, -186, 84, -216, 8, 7),
      sub(ca('base', 84, -216, 50, -232, 7, 7), 0.45),
      sub(ca('base', 50, -232, 10, -234, 7, 7), 0.45),
      sub(ci('accent', -24, -208, 10), 0.5),
      sub(ci('accent', 8, -234, 10), 0.5),
    ),
    px(
      'head',
      'head',
      5,
      {},
      el('base', 94, -166, 38, 22, -8),
      sub(po('base', 62, -170, 78, -192, 124, -184, 128, -168), 0.5),
      lw('M76 -180L122 -176', 0.8),
    ),
    px(
      'fangs',
      'jaw',
      6,
      { role: 'hook' },
      fang(92, -146, 44, 0.95, 9),
      sub(fang(104, -152, 54, 0.66, 10), 0.6),
      lf('accent', 136, -106, 136, -80, 14, 0),
      lf('accent', 158, -118, 158, -92, 14, 0),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [98, -174],
      [116, -176],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [94, -166],
  mouth: [130, -140],
  center: [-10, -60],
  motion: motion('slither', 'strike', 0.5, 0.02),
  anatomy: ['legs', 'jaws'],
  hook: 'huge curved forcipule fangs dripping acid-green venom under a raised head',
  k: 0.74,
  dy: -3,
  batch: 'P05',
});

export default {
  provenance: provenance('content/families/gorgipede/brief.ts', 'P05', 1),
  arts: [gorgipede],
} satisfies FormArtModule;
