import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  feathers,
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
  tuft,
} from '../../art/plans/kit';

const family = 'dirgewind';
/** Rust breast and legs, slate wings and tail, pale sky streamers, a red eye ring. */
const palette = { base: '#D9783F', second: '#3E4552', accent: '#CFE6EE', extra: '#D8352E' };
const plume = { surface: 'fur' } as const;
type XY = [number, number];
const r = Math.round;

/**
 * A raised wing: the leading edge from the shoulder to the tip, the trailing edge back to the body
 * cut into fingered primaries; coverts as a layered sub-part, shafts as seams, and pale wind-torn
 * streamers trailing from the tip.
 */
function wing(S: XY, T: XY, B: XY, n: number, streamers: [number, number][]) {
  const ex = T[0] - B[0];
  const ey = T[1] - B[1];
  const len = Math.hypot(ex, ey);
  // Outward normal of the trailing edge (away from the shoulder).
  let nx = -ey / len;
  let ny = ex / len;
  if ((S[0] - B[0]) * nx + (S[1] - B[1]) * ny > 0) {
    nx = -nx;
    ny = -ny;
  }
  let d = `M${S[0]} ${S[1]}Q${r((S[0] + T[0]) / 2 - nx * 16)} ${r((S[1] + T[1]) / 2 - ny * 16)} ${T[0]} ${T[1]}`;
  const lines = [];
  for (let i = 1; i <= n; i++) {
    const t = i / (n + 1);
    const bx = T[0] - ex * t;
    const by = T[1] - ey * t;
    const f = 26 * (1 - t * 0.6);
    d += `L${r(bx + nx * f - (ex / len) * 8)} ${r(by + ny * f - (ey / len) * 8)}L${r(bx)} ${r(by)}`;
    if (i <= 3)
      lines.push(
        lw(`M${r(bx - nx * 12)} ${r(by - ny * 12)}L${r(bx + nx * f * 0.8)} ${r(by + ny * f * 0.8)}`, 0.6),
      );
  }
  d += `L${B[0]} ${B[1]}Z`;
  const m: XY = [S[0] + (T[0] - S[0]) * 0.5, S[1] + (T[1] - S[1]) * 0.5];
  return [
    pa('second', d),
    sub(lf('second', S[0], S[1], m[0] + nx * 6, m[1] + ny * 6, 30, -6), 0.5),
    ...feathers(
      'second',
      [S[0] - 4, S[1] + 4],
      160 + (T[1] < -240 ? 40 : 0),
      200 + (T[1] < -240 ? 40 : 0),
      3,
      40,
      14,
    ),
    ...lines,
    ...streamers.map(([dx, dy], i) => {
      const x = T[0] - ex * 0.1 * i;
      const y = T[1] - ey * 0.1 * i;
      return pa(
        'accent',
        tube([
          [x, y, 7],
          [x + dx * 0.35 + 3, y + dy * 0.35 - 4, 6.5],
          [x + dx * 0.7 - 3, y + dy * 0.7 + 4, 6.5],
          [x + dx, y + dy, 6.5],
        ]),
      );
    }),
  ];
}

const dirgewind = form({
  id: 'dirgewind',
  family,
  plan: 'avian',
  cls: 'xl',
  palette,
  pieces: [
    px(
      'wingF',
      'wingN',
      1,
      plume,
      ...wing([10, -150], [-24, -266], [-24, -128], 4, [
        [-50, 8],
        [-44, 34],
      ]),
    ),
    px('tail', 'tail1', 2, plume, ...feathers('second', [-14, -86], 136, 152, 4, 116, 18, { shrink: 0.12 })),
    pc(
      'legs',
      'legFN',
      3,
      ca('second', 10, -40, 12, -7, 7, 6),
      ca('second', 34, -40, 38, -7, 7, 6),
      ...claws(
        'second',
        [
          [14, -10],
          [40, -10],
        ],
        18,
        10,
        0.3,
      ),
      sub(el('base', 8, -52, 16, 22, 10), 0.5),
      sub(el('base', 32, -54, 16, 22, 10), 0.5),
    ),
    px(
      'body',
      'body',
      4,
      plume,
      el('base', 16, -112, 42, 60, 36),
      sub(tuft('base', [44, -84], [48, -60], 4, 30), 0.45),
      lw('M44 -132Q52 -112 46 -96', 0.6),
      lw('M20 -100Q28 -94 36 -100', 0.6),
      lw('M10 -120Q18 -114 26 -120', 0.6),
      lw('M24 -80Q32 -74 40 -80', 0.6),
    ),
    px(
      'wing',
      'wingN',
      5,
      { ...plume, role: 'hook' },
      ...wing([8, -144], [-124, -212], [-44, -104], 5, [
        [-48, 10],
        [-46, 36],
        [-30, 58],
      ]),
    ),
    px(
      'head',
      'head',
      6,
      plume,
      ca('base', 34, -142, 58, -178, 20, 16),
      ci('base', 66, -186, 22),
      mk(pa('second', 'M52 -196L90 -192L88 -182L50 -184Z')),
      sub(tuft('second', [84, -176], [86, -150], 3, 14), 0.45),
      sub(pa('second', 'M76 -198C94 -202 108 -192 108 -174C104 -178 98 -180 92 -178L78 -178Z'), 0.45),
      ln('M82 -184L102 -182'),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [62, -190],
      [78, -192],
    ],
    size: 22,
    iris: 'extra',
  },
  head: [66, -186],
  mouth: [104, -178],
  center: [6, -112],
  motion: motion('bob', 'swoop', 0.3, 0.025),
  anatomy: ['beak', 'wings', 'legs', 'claws', 'tail'],
  hook: 'long slate wings raised high, their tips torn into trailing pale wind streamers',
  batch: 'p03',
  k: 0.84,
  dx: 22,
});

export default {
  provenance: provenance('content/families/dirgewind/brief.ts', 'p03', 1),
  arts: [dirgewind],
} satisfies FormArtModule;
