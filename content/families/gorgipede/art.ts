import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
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
  [-96, -56, 22],
  [-66, -64, 26],
  [-34, -68, 28],
  [-2, -70, 29],
  [28, -78, 28],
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

/** Jointed legs splayed from under the given plates: rear legs reach back, front legs forward;
 * the raised neck's legs dangle. Each has a knee cap and a tarsal hook. */
function legs(at: number[], shift: number, fill: 'extra' | 'second') {
  return at.flatMap((i) => {
    const [x, y, r] = spine[i] as P3;
    const up = y < -90;
    const d = i >= 4 ? 1 : -1;
    const hip: [number, number] = [x + shift, y + r * 0.5];
    const knee: [number, number] = [hip[0] + d * 18, hip[1] + (up ? 14 : 8)];
    const foot: [number, number] = [hip[0] + d * 38, up ? hip[1] + 40 : -3];
    return jointLeg(fill, [hip, knee, foot], 9.6, { hook: 'second', knees: true });
  });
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
    pc('legsF', 'legFF', 1, ...legs([2, 4, 6], -6, 'second')),
    px(
      'body',
      'body',
      2,
      { belly: { fill: 'second', depth: 0.3 } },
      pa('base', tube(spine)),
      ca('second', -124, -46, -140, -24, 8, 7),
      ca('second', -118, -40, -132, -8, 8, 7),
      ...[1, 2, 3, 4, 5, 6, 7].flatMap(plate),
    ),
    pc('legs', 'legFN', 3, ...legs([1, 3, 5], 0, 'extra')),
    px(
      'antenna',
      'earN',
      4,
      { role: 'feature' },
      ca('second', 78, -192, 24, -222, 7.2, 7),
      sub(ca('second', 24, -222, -36, -226, 7, 7), 0.45),
      ca('second', 94, -196, 62, -230, 7.2, 7),
      sub(ca('second', 62, -230, -8, -238, 7, 7), 0.45),
    ),
    px(
      'head',
      'head',
      5,
      {},
      el('base', 100, -166, 46, 28, -8),
      sub(po('base', 56, -168, 70, -200, 136, -196, 146, -172, 110, -160), 0.55),
      lw('M72 -190L134 -186', 0.8),
      lw('M100 -196L104 -164', 0.7),
    ),
    px(
      'fangs',
      'jaw',
      6,
      { role: 'hook' },
      fang(96, -146, 44, 0.95, 9),
      sub(fang(110, -150, 54, 0.66, 10), 0.6),
      lf('accent', 140, -106, 140, -80, 14, 0),
      lf('accent', 164, -116, 164, -90, 14, 0),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [104, -178],
      [126, -180],
    ],
    size: 29,
    iris: 'accent',
  },
  head: [100, -166],
  mouth: [130, -140],
  center: [-10, -60],
  motion: motion('slither', 'strike', 0.5, 0.02),
  anatomy: ['legs', 'jaws'],
  hook: 'huge curved forcipule fangs dripping acid-green venom under a raised head',
  k: 0.72,
  dy: -3,
  batch: 'P05',
});

export default {
  provenance: provenance('content/families/gorgipede/brief.ts', 'P05', 1),
  arts: growingStages([gorgipede], ['mailpede', 0, 1, -8, -1, 'm'], ['gorgling', 0, 1, -8, -8, 'xs']),
} satisfies FormArtModule;
