import type { FormArtModule } from '../../../src/contracts/art';
import { ci, el, form, ln, mk, motion, pa, pc, provenance } from '../../art/plans/kit';

const family = 'sandsift';
const palette = { base: '#D8B27A', second: '#8C5A3C', accent: '#4E5BA6', extra: '#F3E9C6' };
const mo = motion('slither', 'strike', 0.5, 0.04);

/** A tube along a smooth (Catmull-Rom) centre line through [x, y, radius] points. */
function tube(pts: [number, number, number][]): string {
  const c: [number, number, number][] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)] as [number, number, number];
    const p1 = pts[i] as [number, number, number];
    const p2 = pts[i + 1] as [number, number, number];
    const p3 = pts[Math.min(pts.length - 1, i + 2)] as [number, number, number];
    for (let j = 0; j < 6; j++) {
      const t = j / 6;
      const cr = (a: number, b: number, d: number, e: number) =>
        0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t);
      c.push([cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1]), p1[2] + (p2[2] - p1[2]) * t]);
    }
  }
  c.push(pts[pts.length - 1] as [number, number, number]);
  const left: string[] = [];
  const right: string[] = [];
  const f = (v: number) => Math.round(v);
  for (let i = 0; i < c.length; i++) {
    const [x, y, r] = c[i] as [number, number, number];
    const [ax, ay] = c[Math.max(0, i - 1)] as [number, number, number];
    const [bx, by] = c[Math.min(c.length - 1, i + 1)] as [number, number, number];
    const len = Math.hypot(bx - ax, by - ay) || 1;
    const nx = -(by - ay) / len;
    const ny = (bx - ax) / len;
    left.push(`${f(x + nx * r)} ${f(y + ny * r)}`);
    right.push(`${f(x - nx * r)} ${f(y - ny * r)}`);
  }
  return `M${left.join('L')}L${right.reverse().join('L')}Z`;
}

const sandsift = form({
  id: 'sandsift',
  family,
  plan: 'serpent',
  cls: 's',
  palette,
  pieces: [
    pc(
      'body',
      'body',
      1,
      pa('base', tube([[-100, -8, 7], [-66, -16, 15], [-28, -22, 21], [10, -23, 23], [44, -28, 23], [62, -60, 22], [48, -96, 21], [54, -120, 20]])),
      mk(ci('second', -40, -26, 11)),
      mk(ci('second', 58, -66, 11)),
    ),
    pc('head', 'head', 2, el('base', 80, -130, 42, 28, -8), mk(el('extra', 92, -112, 32, 10, -8))),
  ],
  eyes: { style: 'round', at: [[84, -140], [104, -143]], size: 20 },
  head: [80, -130],
  mouth: [118, -118],
  center: [0, -40],
  motion: mo,
  anatomy: ['noLegs', 'jaws', 'tail'],
  hook: 'a raised S-curve neck over a short sand body',
});

const duneloop = form({
  id: 'duneloop',
  family,
  plan: 'serpent',
  cls: 'm',
  palette,
  pieces: [
    pc(
      'body',
      'body',
      1,
      pa(
        'base',
        tube([[-52, -58, 7], [-76, -76, 10], [-106, -56, 13], [-104, -22, 16], [-70, -17, 18], [-26, -21, 21], [16, -22, 22], [50, -28, 22], [70, -66, 21], [52, -106, 20], [58, -138, 19]]),
      ),
      mk(ci('second', -104, -40, 11)),
      mk(ci('second', -10, -26, 11)),
      mk(ci('second', 64, -76, 11)),
    ),
    pc('head', 'head', 2, el('base', 84, -150, 42, 28, -8), mk(el('extra', 96, -132, 32, 10, -8))),
  ],
  eyes: { style: 'round', at: [[88, -160], [108, -163]], size: 20 },
  head: [84, -150],
  mouth: [122, -138],
  center: [-10, -50],
  motion: mo,
  anatomy: ['noLegs', 'jaws', 'tail'],
  hook: 'a raised S-curve neck and a tail curled into a loop',
  k: 0.94,
  dx: -2,
});

const starwinder = form({
  id: 'starwinder',
  family,
  plan: 'serpent',
  cls: 'l',
  palette,
  pieces: [
    pc(
      'body',
      'body',
      1,
      pa(
        'base',
        tube([[-44, -86, 8], [-70, -108, 11], [-108, -88, 15], [-110, -38, 19], [-80, -21, 21], [-34, -23, 23], [12, -24, 24], [48, -32, 24], [72, -78, 23], [54, -126, 21], [60, -162, 20]]),
      ),
      mk(el('accent', -84, -72, 44, 52)),
    ),
    pc(
      'stars',
      'crest',
      2,
      ci('extra', -66, -108, 7),
      ci('extra', -104, -86, 7),
      ci('extra', -106, -42, 7),
      ci('extra', -70, -22, 7),
      ln('M-66 -108L-104 -86L-106 -42L-70 -22'),
    ),
    pc('head', 'head', 3, el('base', 84, -176, 44, 30, -8), mk(el('extra', 96, -157, 34, 11, -8))),
  ],
  eyes: { style: 'keen', at: [[88, -186], [108, -189]], size: 20.5 },
  head: [84, -176],
  mouth: [124, -162],
  center: [-10, -60],
  motion: motion('slither', 'strike', 0.4, 0.03),
  anatomy: ['noLegs', 'jaws', 'tail'],
  hook: 'a tail coil turned night-blue with linked pale stars',
  k: 0.9,
  dx: 0,
});

export default {
  provenance: provenance('content/families/sandsift/brief.ts'),
  arts: [sandsift, duneloop, starwinder],
} satisfies FormArtModule;
