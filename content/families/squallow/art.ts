import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  el,
  feathers,
  form,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  rr,
  sub,
} from '../../art/plans/kit';

const family = 'squallow';
/** Sooty slate plumage, a white rump band, sea-cyan water, a pale grey wing bar. */
const palette = { base: '#454B57', second: '#F2F2EE', accent: '#6FB8D8', extra: '#AEB6C0' };
const soft = { surface: 'fur' } as const;
type XY = [number, number];

/** A dangling leg ending in a webbed foot that just touches the water. */
const leg = (hip: XY, ankle: XY) => [
  ca('base', hip[0], hip[1], ankle[0], ankle[1], 14, 12),
  sub(lf('base', ankle[0] - 6, ankle[1] - 2, ankle[0] + 30, -2, 30, 0), 0.5),
];

/**
 * A long, narrow, pointed wing from the shoulder `s` to the tip `t`, `w` wide at the base, its
 * trailing edge notched by primaries, with a pale grey bar across the coverts.
 */
function wing(s: XY, t: XY, w: number, bar: boolean) {
  const r = Math.round;
  const m: XY = [r(s[0] + (t[0] - s[0]) * 0.55), r(s[1] + (t[1] - s[1]) * 0.55)];
  const a = (Math.atan2(t[1] - s[1], t[0] - s[0]) * 180) / Math.PI;
  return [
    ...feathers('base', m, a + 4, a + 22, 3, r(Math.hypot(t[0] - m[0], t[1] - m[1]) * 0.9), 22, {
      shrink: 0.3,
    }),
    lf('base', s[0], s[1], t[0], t[1], w, -10),
    ...(bar ? [mk(lf('extra', s[0] - 6, s[1] + 4, m[0], m[1], w * 0.45, -6))] : []),
    lw(`M${s[0]} ${s[1] - 8}Q${m[0]} ${m[1] - 14} ${t[0] + 10} ${t[1] + 4}`, 0.6),
  ];
}

const squallow = form({
  id: 'squallow',
  family,
  plan: 'avian',
  cls: 'l',
  palette,
  pieces: [
    // Far wing, partly behind the near one in the shallow V.
    px('wingF', 'wingF', 0, soft, ...wing([16, -156], [-50, -336], 56, true)),
    // Short square tail.
    px(
      'tail',
      'tail1',
      1,
      soft,
      rr('base', -124, -130, 58, 40, 8, -6),
      lw('M-158 -132L-104 -138', 0.5),
      lw('M-156 -116L-102 -122', 0.5),
    ),
    // One small ripple ring where the feet touch the water.
    pc('splash', 'root', 1, sub(el('accent', -10, -10, 60, 12), 0.5)),
    pc('legs', 'legFN', 2, ...leg([-18, -100], [-46, -34]), ...leg([10, -98], [-12, -30])),
    // Horizontal sooty body gliding over the water, a white band across the rump (hook).
    px(
      'body',
      'body',
      3,
      { ...soft, role: 'hook' },
      el('base', -6, -130, 106, 54, -2),
      mk(ca('second', -86, -186, -82, -74, 22)),
    ),
    // Head with a hooked bill topped by a tube nostril.
    px(
      'head',
      'head',
      4,
      soft,
      ci('base', 100, -152, 46),
      sub(
        pa(
          'base',
          'M128 -162C154 -166 174 -158 180 -142C182 -130 174 -126 168 -134C156 -140 140 -140 128 -136Z',
        ),
        0.5,
      ),
      sub(ca('base', 128, -166, 156, -160, 12, 10), 0.45),
      lw('M132 -148L168 -140', 0.6),
    ),
    // Near wing, long and narrow, raised up and back in the shallow V, pale bar across it.
    px('wing', 'wingN', 5, { ...soft, role: 'feature' }, ...wing([30, -142], [-180, -252], 62, true)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [100, -160],
      [120, -162],
    ],
    size: 40,
    iris: 'accent',
  },
  head: [100, -150],
  mouth: [178, -136],
  center: [-6, -128],
  motion: motion('hover', 'swoop', 0.45, 0.03),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a sooty storm-petrel gliding low over the water, wings raised in a shallow V, a white rump band and webbed feet touching the sea',
  batch: 'P13',
  k: 0.66,
  dx: -4,
  dy: -2,
});

export default {
  provenance: provenance('content/families/squallow/brief.ts', 'P13', 2),
  arts: growingStages([squallow], ['squallfin', 2, 1, 4, 0, 'm'], ['squabbit', 18, 0.9849, 6, 0, 'xs']),
} satisfies FormArtModule;
