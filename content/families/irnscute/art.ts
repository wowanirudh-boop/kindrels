import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ca, form, lf, lw, motion, pa, pc, po, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'irnscute';
const batch = 'p04';
/** Blue-black hide, iron-grey belly and scutes, pale scute highlights, dark red gill and eyes. */
const palette = { base: '#3A4256', second: '#8E96A8', accent: '#C9CED8', extra: '#B8425A' };
const r = Math.round;
type XY = [number, number];

/**
 * A row of diamond scutes along a line from `a` to `b`: `n` plates of half-length `hl` and
 * half-height `hh`, each with a keel ridge as a sub-part in the highlight slot. `lift` raises
 * the keel point (dorsal scutes stand up as spikes).
 */
function scutes(a: XY, b: XY, n: number, hl: number, hh: number, lift = 0, keel = true): Prim[] {
  const out: Prim[] = [];
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0.5 : i / (n - 1);
    const s = 1 - 0.35 * t;
    const x = a[0] + (b[0] - a[0]) * t;
    const y = a[1] + (b[1] - a[1]) * t;
    const L = hl * s;
    const H = hh * s;
    out.push(
      sub(
        po(
          'second',
          r(x + L),
          r(y),
          r(x + L * 0.1),
          r(y - H - lift * s),
          r(x - L),
          r(y),
          r(x + L * 0.1),
          r(y + H),
        ),
        0.5,
      ),
    );
    if (keel)
      out.push(
        sub(
          po('accent', r(x + L * 0.6), r(y), r(x + L * 0.1), r(y - H * 0.5 - lift * s), r(x - L * 0.6), r(y)),
          0.35,
        ),
      );
  }
  return out;
}

const irnscute = form({
  id: 'irnscute',
  family,
  batch,
  plan: 'swimmer',
  cls: 'l',
  palette,
  surface: 'glossy',
  pieces: [
    px(
      'tail',
      'tail2',
      1,
      {},
      po('base', -84, -84, -112, -114, -134, -154, -122, -100, -112, -70, -124, -40, -102, -54, -84, -62),
      lw('M-90 -76L-120 -126', 0.6),
      lw('M-96 -66L-114 -50', 0.6),
    ),
    pc('finF', 'wingN', 1, lf('base', 18, -56, -24, -34, 20, 4)),
    pc('dorsal', 'crest', 2, lf('base', -40, -100, -78, -126, 22, -4), lw('M-46 -104L-70 -120', 0.6)),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.34 } },
      pa(
        'base',
        tube([
          [58, -80, 26],
          [20, -82, 30],
          [-24, -80, 27],
          [-64, -76, 18],
          [-92, -74, 11],
        ]),
      ),
      lf('base', -26, -58, -64, -42, 16, 3),
      lf('base', -62, -62, -90, -50, 13, 3),
    ),
    pc(
      'barbels',
      'jaw',
      3,
      ca('base', 84, -60, 80, -50, 5.5, 5.5),
      ca('base', 95, -62, 92, -51, 5.5, 5.5),
      ca('base', 106, -66, 104, -54, 5.5, 5.5),
      ca('base', 116, -70, 115, -58, 5.5, 5.5),
    ),
    px(
      'head',
      'head',
      4,
      { belly: { fill: 'second', depth: 0.32 } },
      pa('base', 'M34 -108Q76 -104 128 -82Q130 -74 122 -70Q86 -58 34 -54Z'),
      lw('M48 -104Q36 -82 48 -58', 1),
      sub(ca('extra', 42, -94, 38, -66, 5.5, 5.5), 0.4),
      lw('M90 -64Q98 -60 104 -64', 0.7),
    ),
    px(
      'scutes',
      'crest',
      5,
      { surface: 'metal', role: 'hook' },
      ...scutes([40, -106], [-60, -92], 6, 13, 9, 12),
      ...scutes([46, -82], [-70, -76], 6, 12, 8, 0, false),
      ...scutes([30, -60], [-50, -64], 5, 10, 6, 0, false),
    ),
    px('fin', 'wingN', 6, {}, lf('base', 30, -60, -20, -28, 24, 6), lw('M24 -56L-6 -36', 0.6)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [70, -86],
      [86, -86],
    ],
    size: 20,
    iris: 'extra',
  },
  head: [74, -80],
  mouth: [100, -62],
  center: [0, -80],
  motion: motion('swim', 'lunge', 0.3, 0.025),
  anatomy: ['fins', 'tail', 'noLegs'],
  hook: 'three rows of iron diamond scutes, the dorsal row standing up in keeled spikes',
  k: 0.91,
});

export default {
  provenance: provenance('content/families/irnscute/brief.ts', 'p04', 1),
  arts: growingStages([irnscute], ['mailplate', 0, 0.9969, 3, 25, 'm'], ['irnchip', 0, 0.9969, 3, 19, 'xs']),
} satisfies FormArtModule;
