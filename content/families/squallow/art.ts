import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  feathers,
  form,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'squallow';
/** Slate-blue storm back, cloud-white breast and ruff, sky-cyan rain, rust throat. */
const palette = { base: '#3E5C8A', second: '#F4F1EA', accent: '#86D4F2', extra: '#C2552E' };
const gloss = { surface: 'glossy' } as const;
const R = (v: number) => Math.round(v);

/** A rain drop trailing from a streamer: round at (x, y), its point aimed `ang` degrees back up the streamer. */
function drop(x: number, y: number, r: number, ang: number) {
  const a = (ang * Math.PI) / 180;
  const dx = Math.cos(a);
  const dy = Math.sin(a);
  const l = r * 2.4;
  const P = (u: number, v: number) => `${R(x + dx * u - dy * v)} ${R(y + dy * u + dx * v)}`;
  return sub(
    pa(
      'accent',
      `M${P(l, 0)}Q${P(l * 0.4, r * 1.1)} ${P(0, r)}Q${P(-r * 1.1, r * 0.9)} ${P(-r, 0)}Q${P(-r * 1.1, -r * 0.9)} ${P(0, -r)}Q${P(l * 0.4, -r * 1.1)} ${P(l, 0)}Z`,
    ),
    0.45,
  );
}

/** A tail streamer: a long tapering slate quill with a sky-cyan rain streak, ending in a trailing drop. */
function streamer(pts: [number, number, number][], streak: [number, number, number][], d: [number, number, number]) {
  return [pa('base', tube(pts)), sub(pa('accent', tube(streak)), 0.4), drop(d[0], d[1], d[2], 0 - 12)];
}

const squallow = form({
  id: 'squallow',
  family,
  plan: 'avian',
  cls: 'l',
  palette,
  pieces: [
    // Far wing: a long scimitar raised up and back.
    px(
      'wingF',
      'wingF',
      0,
      gloss,
      pa('base', 'M14 -292C-10 -364 -104 -444 -250 -478C-176 -426 -134 -372 -112 -324C-92 -292 -52 -272 -10 -262Z'),
      ...feathers('base', [-120, -378], 206, 220, 3, 140, 34, { shrink: 0.2 }),
      sub(pa('base', 'M8 -288C-14 -330 -60 -370 -118 -392C-94 -350 -66 -308 -20 -276Z'), 0.5),
      lw('M-8 -294Q-90 -392 -232 -468', 0.7),
    ),
    // Hook: the forked tail, two long rain streamers trailing behind, ending in drops.
    px(
      'tail',
      'tail1',
      1,
      { surface: 'glossy', role: 'hook' },
      ...feathers('base', [-66, -262], 168, 196, 3, 96, 36),
      ...streamer(
        [
          [-60, -276, 24],
          [-140, -304, 19],
          [-214, -326, 14],
          [-266, -334, 11],
        ],
        [
          [-110, -298, 11],
          [-170, -316, 10],
          [-236, -330, 10],
        ],
        [-292, -334, 22],
      ),
      ...streamer(
        [
          [-60, -246, 24],
          [-140, -232, 19],
          [-214, -228, 14],
          [-266, -234, 11],
        ],
        [
          [-110, -236, 11],
          [-170, -230, 10],
          [-236, -230, 10],
        ],
        [-292, -238, 22],
      ),
    ),
    pc(
      'feet',
      'legFN',
      1,
      ca('base', 30, -214, 40, -186, 12, 10),
      ca('base', 56, -216, 66, -190, 12, 10),
      ...claws(
        'second',
        [
          [40, -184],
          [66, -188],
        ],
        20,
        60,
        0.3,
      ),
    ),
    // Streamlined body in a shallow dive, cloud-white below.
    px(
      'body',
      'body',
      2,
      { surface: 'glossy', belly: { fill: 'second', depth: 0.42 } },
      el('base', 20, -252, 104, 46, 12),
      lw('M10 -214Q20 -204 32 -212', 0.6),
      lw('M44 -208Q54 -198 66 -206', 0.6),
      lw('M-24 -222Q-14 -212 -2 -220', 0.6),
    ),
    // Legendary touch: a storm-cloud ruff billowing round the neck.
    px(
      'ruff',
      'body',
      3,
      { surface: 'matte', role: 'feature' },
      ci('second', 88, -288, 26),
      ci('second', 104, -258, 28),
      ci('second', 98, -224, 28),
      ci('second', 74, -202, 24),
      sub(ci('second', 80, -248, 22), 0.45),
      lw('M84 -268Q96 -262 100 -250', 0.6),
    ),
    // Head: slate cap, rust forehead and throat, a short wide beak.
    px(
      'head',
      'head',
      4,
      gloss,
      ci('base', 146, -238, 52),
      mk(el('extra', 160, -204, 40, 24, -10)),
      mk(el('extra', 186, -258, 16, 18, 20)),
      sub(po('base', 186, -250, 232, -228, 188, -214), 0.5),
      lw('M194 -230L226 -229', 0.8),
    ),
    // Near wing: banked down and back, a huge scimitar with layered primaries and a rain-streaked trailing edge.
    px(
      'wing',
      'wingN',
      5,
      { surface: 'glossy', role: 'feature' },
      pa('base', 'M44 -262C14 -190 -100 -108 -262 -66C-182 -116 -134 -166 -104 -208C-74 -242 -34 -262 0 -280Z'),
      ...feathers('base', [-112, -150], 150, 164, 3, 158, 36, { shrink: 0.18 }),
      sub(
        pa(
          'accent',
          'M-250 -74C-176 -118 -130 -166 -100 -206C-70 -240 -32 -260 0 -276L12 -258C-22 -242 -56 -218 -84 -186C-114 -148 -168 -104 -250 -74Z',
        ),
        0.4,
      ),
      sub(pa('base', 'M40 -258C20 -214 -24 -176 -74 -150C-60 -190 -36 -228 -2 -262Z'), 0.5),
      sub(pa('base', 'M20 -236C0 -200 -60 -150 -120 -122C-100 -160 -70 -196 -30 -226Z'), 0.5),
      lw('M30 -256Q-60 -150 -240 -76', 0.7),
      lw('M-40 -200Q-110 -140 -200 -98', 0.6),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [154, -246],
      [180, -248],
    ],
    size: 40,
    iris: 'accent',
  },
  head: [146, -238],
  mouth: [226, -229],
  center: [20, -252],
  motion: motion('hover', 'swoop', 0.35, 0.03),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a forked tail of two long rain streamers trailing behind, ending in drops',
  batch: 'P13',
  k: 0.5,
  dx: 14,
  dy: 30,
});

export default {
  provenance: provenance('content/families/squallow/brief.ts', 'P13', 1),
  arts: [squallow],
} satisfies FormArtModule;
