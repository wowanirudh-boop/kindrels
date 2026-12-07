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

/** A tail streamer: a long tapering slate quill trailing back, ending in a falling rain drop. */
function streamer(pts: [number, number, number][], r: number) {
  const [x, y] = pts[pts.length - 1] as [number, number, number];
  const [x0, y0] = pts[pts.length - 2] as [number, number, number];
  const l = Math.hypot(x - x0, y - y0);
  const ux = (x - x0) / l;
  const uy = (y - y0) / l;
  const ang = (Math.atan2(-uy, -ux) * 180) / Math.PI;
  return [pa('base', tube(pts)), drop(R(x + ux * r * 1.2), R(y + uy * r * 1.2), r, ang)];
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
      pa(
        'base',
        'M20 -290C-4 -370 -90 -452 -200 -498C-164 -430 -140 -380 -124 -332C-104 -290 -62 -268 -10 -258Z',
      ),
      ...feathers('base', [-106, -384], 218, 236, 4, 126, 36, { shrink: 0.2 }),
      sub(ca('accent', -150, -420, -84, -326, 12, 11.5), 0.4),
      sub(pa('base', 'M8 -288C-14 -330 -60 -370 -118 -392C-94 -350 -66 -308 -20 -276Z'), 0.5),
      lw('M-8 -294Q-80 -392 -190 -486', 0.7),
    ),
    // Hook: the forked tail, two long rain streamers trailing behind, ending in drops.
    px(
      'tail',
      'tail1',
      1,
      { surface: 'glossy', role: 'hook' },
      ...feathers('base', [-60, -262], 164, 196, 4, 124, 46),
      ...streamer(
        [
          [-60, -278, 24],
          [-130, -298, 18],
          [-190, -316, 14],
          [-236, -330, 11.5],
        ],
        22,
      ),
      ...streamer(
        [
          [-60, -248, 24],
          [-130, -232, 18],
          [-190, -220, 14],
          [-236, -210, 11.5],
        ],
        22,
      ),
      lw('M-70 -270Q-120 -262 -160 -264', 0.6),
    ),
    pc(
      'feet',
      'legFN',
      1,
      ca('base', 30, -214, 40, -186, 13, 12),
      ca('base', 56, -216, 66, -190, 13, 12),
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
      el('base', 18, -252, 108, 54, 10),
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
      pa(
        'second',
        'M104 -312Q74 -326 64 -300Q38 -296 46 -270Q24 -258 40 -238Q22 -220 44 -204Q38 -180 66 -178Q80 -162 102 -176L130 -200L130 -300Z',
      ),
      lw('M64 -300Q76 -292 78 -280', 0.6),
      lw('M46 -270Q58 -264 62 -252', 0.6),
      lw('M40 -238Q52 -232 58 -222', 0.6),
      lw('M44 -204Q56 -200 62 -190', 0.6),
    ),
    // Head: slate cap, rust forehead and throat, a short wide beak.
    px(
      'head',
      'head',
      4,
      gloss,
      ci('base', 142, -240, 56),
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
      pa('base', 'M50 -258C20 -176 -86 -100 -214 -52C-172 -98 -142 -150 -120 -196C-92 -236 -46 -262 0 -286Z'),
      ...feathers('base', [-100, -150], 138, 156, 4, 132, 38, { shrink: 0.18 }),
      sub(ca('accent', -190, -92, -106, -192, 12, 11), 0.4),
      sub(pa('base', 'M40 -258C20 -214 -24 -176 -74 -150C-60 -190 -36 -228 -2 -262Z'), 0.5),
      sub(pa('base', 'M20 -236C0 -200 -60 -150 -120 -122C-100 -160 -70 -196 -30 -226Z'), 0.5),
      lw('M30 -256Q-60 -150 -206 -66', 0.7),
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
  k: 0.46,
  dx: 8,
  dy: 22,
});

export default {
  provenance: provenance('content/families/squallow/brief.ts', 'P13', 1),
  arts: [squallow],
} satisfies FormArtModule;
