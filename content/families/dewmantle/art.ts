import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ci,
  el,
  form,
  lf,
  limb,
  ln,
  lw,
  mk,
  motion,
  muzzle,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'dewmantle';
/** Moss green fur and mantle, a pale silver-cream hood, rhododendron pink, a charcoal face and hands. */
const palette = { base: '#5E9E4F', second: '#E6E1CC', accent: '#E0507E', extra: '#3A3946' };
const fur = { surface: 'fur' } as const;
const r = Math.round;
type XY = [number, number];

/** The moss mantle: a back line from the neck to the rump, then hanging pointed strands back to the neck. */
function mantle(top: string, from: XY, to: XY, n: number, drop: number): string {
  let d = `M${to[0]} ${to[1]}${top}L${from[0]} ${from[1]}`;
  for (let i = 0; i < n; i++) {
    const a = i / n;
    const b = (i + 1) / n;
    const ax = from[0] + (to[0] - from[0]) * a;
    const ay = from[1] + (to[1] - from[1]) * a;
    const bx = from[0] + (to[0] - from[0]) * b;
    const by = from[1] + (to[1] - from[1]) * b;
    const dd = drop * (0.75 + 0.25 * Math.sin(Math.PI * (a + 0.5 / n)));
    const mx = (ax + bx) / 2;
    const my = (ay + by) / 2 + dd;
    d += `Q${r(ax + 2)} ${r(ay + dd * 0.7)} ${r(mx)} ${r(my)}Q${r(bx - 2)} ${r(by + dd * 0.5)} ${r(bx)} ${r(by)}`;
  }
  return `${d}Z`;
}

/** A fern frond: a serrated leaf from base to tip with alternating pinnae, and its rachis. */
function fern(x0: number, y0: number, x1: number, y1: number, w: number, n: number) {
  const len = Math.hypot(x1 - x0, y1 - y0);
  const ux = (x1 - x0) / len;
  const uy = (y1 - y0) / len;
  const L: number[] = [];
  const R: number[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const hw = w * Math.sin(Math.PI * Math.min(0.95, 0.15 + t * 0.85)) * (1 - t * 0.5);
    const cx = x0 + ux * len * t;
    const cy = y0 + uy * len * t;
    const lead = len * 0.06;
    L.push(
      r(cx - uy * hw + ux * lead),
      r(cy + ux * hw + uy * lead),
      r(cx - uy * hw * 0.35),
      r(cy + ux * hw * 0.35),
    );
    R.unshift(r(cx + uy * hw * 0.35), r(cy - ux * hw * 0.35));
    R.unshift(r(cx + uy * hw + ux * lead), r(cy - ux * hw + uy * lead));
  }
  return [
    sub(po('base', x0, y0, ...L, x1, y1, ...R), 0.45),
    lw(`M${x0} ${y0}L${r(x0 + (x1 - x0) * 0.85)} ${r(y0 + (y1 - y0) * 0.85)}`, 0.6),
  ];
}

/** A rhododendron blossom: five rounded petals and a pale throat. */
function bloom(cx: number, cy: number, s: number) {
  let d = '';
  for (let i = 0; i < 5; i++) {
    const a0 = ((i * 72 - 90) * Math.PI) / 180;
    const a1 = (((i + 1) * 72 - 90) * Math.PI) / 180;
    const am = (a0 + a1) / 2;
    const p0 = [cx + Math.cos(a0) * s * 0.35, cy + Math.sin(a0) * s * 0.35];
    const p1 = [cx + Math.cos(a1) * s * 0.35, cy + Math.sin(a1) * s * 0.35];
    if (i === 0) d += `M${r(p0[0] as number)} ${r(p0[1] as number)}`;
    d += `C${r(cx + Math.cos(am - 0.5) * s * 1.6)} ${r(cy + Math.sin(am - 0.5) * s * 1.6)} ${r(cx + Math.cos(am + 0.5) * s * 1.6)} ${r(cy + Math.sin(am + 0.5) * s * 1.6)} ${r(p1[0] as number)} ${r(p1[1] as number)}`;
  }
  return [pa('accent', `${d}Z`), sub(ci('second', cx, cy, Math.max(6.5, s * 0.3)), 0.4)];
}

/** A tea leaf on the vine: a pointed leaf from the stem with a midrib seam. */
const leaf = (x: number, y: number, tx: number, ty: number, w: number, rib = true) => [
  sub(lf('base', x, y, tx, ty, w, 2), 0.45),
  ...(rib ? [lw(`M${x} ${y}L${r(x + (tx - x) * 0.75)} ${r(y + (ty - y) * 0.75)}`, 0.55)] : []),
];

const limbArm = (hip: XY, knee: XY, ankle: XY, t: number, s: number) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: s,
    fill: 'second',
    foot: 'paw',
    footFill: 'extra',
    toes: 3,
    footLen: s * 3,
  });

const vine: [number, number, number][] = [
  [-60, -104, 9],
  [-98, -106, 8],
  [-120, -134, 7],
  [-122, -176, 6],
  [-100, -206, 6],
  [-70, -208, 6],
  [-56, -188, 5],
  [-66, -170, 5],
];

const dewmantle = form({
  id: 'dewmantle',
  family,
  plan: 'climber',
  cls: 'xl',
  palette,
  surface: 'fur',
  pieces: [
    pc('armF', 'armF', 1, ...limbArm([30, -164], [54, -100], [50, -22], 18, 13)),
    pc(
      'legsF',
      'legBF',
      1,
      ...limb({
        hip: [-64, -94],
        knee: [-26, -64],
        ankle: [-58, -14],
        thigh: 22,
        shin: 13,
        fill: 'second',
        foot: 'sole',
        footFill: 'extra',
        footLen: 40,
      }),
    ),
    px(
      'tail',
      'tail1',
      2,
      { surface: 'matte', role: 'hook' },
      pa('extra', tube(vine)),
      ...leaf(-104, -110, -118, -90, 12),
      ...leaf(-120, -150, -136, -136, 12),
      ...leaf(-116, -192, -134, -206, 12),
      ...leaf(-86, -210, -90, -234, 12),
      ...leaf(-60, -200, -40, -212, 12, false),
      ...leaf(-80, -104, -78, -84, 12, false),
      ...bloom(-66, -168, 10),
    ),
    px('body', 'body', 3, fur, el('base', -12, -126, 64, 50, -38), mk(el('second', 46, -132, 22, 34, -30))),
    pc(
      'legs',
      'legBN',
      4,
      ...limb({
        hip: [-40, -90],
        knee: [2, -58],
        ankle: [-30, -14],
        thigh: 27,
        shin: 14,
        fill: 'second',
        foot: 'sole',
        footFill: 'extra',
        footLen: 46,
      }),
    ),
    px(
      'mantle',
      'body',
      5,
      { surface: 'fur', role: 'feature' },
      pa('base', mantle('C34 -206 0 -200 -32 -184C-66 -166 -84 -140 -86 -96', [-86, -88], [58, -168], 8, 40)),
      ...fern(-30, -186, -60, -230, 13, 4),
      ...fern(4, -198, 14, -238, 12, 4),
      lw('M-54 -140Q-60 -118 -56 -98', 0.6),
      lw('M-20 -160Q-22 -136 -18 -116', 0.6),
      lw('M16 -176Q18 -156 20 -140', 0.6),
    ),
    px(
      'blooms',
      'crest',
      7,
      { surface: 'matte', role: 'feature' },
      ...bloom(30, -178, 17),
      ...bloom(4, -192, 15),
      ...bloom(56, -144, 15),
    ),
    pc(
      'arm',
      'armN',
      6,
      ...limbArm([58, -160], [98, -104], [86, -22], 20, 15),
      sub(tuft('second', [86, -114], [76, -82], 3, 18), 0.45),
    ),
    px(
      'head',
      'head',
      8,
      fur,
      ci('second', 86, -184, 38),
      sub(tuft('second', [76, -212], [66, -238], 3, 26), 0.45),
      sub(el('extra', 100, -176, 22, 26, -10), 0.5),
      ...muzzle('second', 112, -158, 15, 11, { nose: 'extra', rot: -12 }),
      sub(tuft('second', [72, -168], [62, -138], 3, 20), 0.45),
      sub(tuft('second', [96, -196], [134, -206], 2, 12), 0.45),
      ln('M96 -150Q102 -144 110 -146'),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [98, -180],
      [116, -182],
    ],
    size: 22,
    iris: 'base',
    lidFill: 'extra',
  },
  head: [92, -178],
  mouth: [118, -152],
  center: [-6, -126],
  motion: motion('sway', 'pounce', 0.3, 0.025),
  anatomy: ['legs', 'tail', 'hands', 'jaws'],
  hook: 'a long tail curling up behind it as a tea vine in leaf, with a moss mantle and rhododendrons',
  batch: 'p03',
  k: 0.88,
  dx: 2,
});

export default {
  provenance: provenance('content/families/dewmantle/brief.ts', 'p03', 1),
  arts: growingStages([dewmantle], ['mistcape', 1, 0.9795, 0, -1, 'm'], ['dewdot', 18, 0.9955, 2, -1, 'xs']),
} satisfies FormArtModule;
