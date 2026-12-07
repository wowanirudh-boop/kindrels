import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  form,
  lf,
  lw,
  motion,
  muzzle,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'yorelume';
/** Ivory hide, warm dawn-rose underside and pads, sunrise-gold markings, a halo of pale light. */
const palette = { base: '#E8D9A8', second: '#D9967C', accent: '#EFA93A', extra: '#FFF8DC' };
const r = Math.round;
type XY = [number, number];

/** A column leg: a thick straight pillar with a knee seam, a round foot pad and three toenails. */
const column = (x: number, top: number, w: number, fill: 'base' | 'second') => [
  ca(fill, x, top, x + 2, r(-w * 0.92 - 6), w, w * 0.92),
  lw(
    `M${r(x - w * 0.7)} ${r(top * 0.45)}Q${r(x)} ${r(top * 0.45 + 6)} ${r(x + w * 0.7)} ${r(top * 0.45)}`,
    0.6,
  ),
  sub(el(fill, x + 4, -11, r(w * 1.18), 11), 0.5),
  sub(ci('second', x + w * 0.9, -9, 8), 0.4),
  sub(ci('second', x + w * 0.2, -8, 8), 0.4),
];

/**
 * The antler-halo: one beam of pale living antler grows from the back of the skull and curls up
 * and back round a centre `c` into an almost-closed ring, with tines raying outward like sunrise
 * and a short brow tine forward.
 */
function halo(c: XY, rad: number) {
  const pt = (deg: number, k = 1): XY => {
    const t = (deg * Math.PI) / 180;
    return [r(c[0] + rad * k * Math.cos(t)), r(c[1] - rad * k * Math.sin(t))];
  };
  const arc = [-50, -5, 45, 95, 145, 195, 228];
  const out = [
    pa('extra', tube(arc.map((d, i) => [...pt(d), Math.max(7.5, 13 - i)] as [number, number, number]))),
  ];
  for (const d of [8, 52, 96, 140, 184]) {
    const a = pt(d);
    const b = pt(d + 4, 1.62);
    out.push(sub(lf('extra', a[0], a[1], b[0], b[1], 16, 0), 0.45));
  }
  return out;
}

const yorelume = form({
  id: 'yorelume',
  family,
  plan: 'longneck',
  cls: 'colossal',
  palette,
  pieces: [
    pc('legsF', 'legFF', 1, ...column(56, -100, 20, 'second'), ...column(-74, -100, 21, 'second')),
    px(
      'tail',
      'tail1',
      2,
      {
        belly: { fill: 'second', depth: 0.3 },
        marking: { kind: 'bands', fill: 'accent', n: 2, size: 0.16, angle: 40, area: [0.2, 0, 0.7, 0.6] },
      },
      pa(
        'base',
        tube([
          [-96, -118, 34],
          [-140, -100, 22],
          [-168, -70, 13],
          [-176, -40, 8],
        ]),
      ),
    ),
    px(
      'body',
      'body',
      3,
      {
        belly: { fill: 'second', depth: 0.26 },
        marking: { kind: 'bands', fill: 'accent', n: 3, size: 0.1, angle: 10, area: [0.15, 0, 0.85, 0.5] },
      },
      el('base', -14, -132, 102, 68, -4),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...column(34, -104, 23, 'base'),
      ...column(-52, -104, 24, 'base'),
      sub(el('base', 30, -96, 26, 32, 6), 0.5),
      sub(el('base', -54, -100, 30, 36, -8), 0.5),
    ),
    pc(
      'neck',
      'head',
      2,
      pa(
        'base',
        tube([
          [10, -132, 46],
          [62, -174, 32],
          [96, -210, 23],
          [114, -238, 18],
        ]),
      ),
    ),
    px('halo', 'crest', 5, { role: 'hook' }, ...halo([98, -288], 46)),
    pc(
      'head',
      'head',
      6,
      el('base', 128, -248, 30, 20, 14),
      ...muzzle('base', 150, -232, 16, 12, { rot: 26 }),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [124, -254],
      [140, -250],
    ],
    size: 29,
    iris: 'accent',
    lid: 0.3,
  },
  head: [128, -248],
  mouth: [160, -228],
  center: [-14, -126],
  motion: motion('sway', 'strike', 0.25, 0.02),
  anatomy: ['legs', 'tail', 'jaws', 'horns'],
  hook: 'a halo of pale living antler crowning the small head at the top of a towering neck',
  batch: 'p15',
  k: 0.65,
  dx: 4,
});

export default {
  provenance: provenance('content/families/yorelume/brief.ts', 'p15', 1),
  arts: [yorelume],
} satisfies FormArtModule;
