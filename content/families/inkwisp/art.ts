import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  el,
  form,
  hollowEyes,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'inkwisp';
const batch = 'p04';
/** Lavender ink-grey, pale mist belly, indigo ink strokes, spirit cyan. */
const palette = { base: '#8E86B8', second: '#E6E4F2', accent: '#2E2A4F', extra: '#6FE3D6' };
const r = Math.round;
type XY = [number, number];

/** A fin: a leaf with rays and a pale faded (ghost) edge. */
function fin(a: XY, b: XY, w: number, bend: number, rays = 2) {
  const out = [lf('base', a[0], a[1], b[0], b[1], w, bend)];
  const tip: XY = [a[0] + (b[0] - a[0]) * 0.72, a[1] + (b[1] - a[1]) * 0.72];
  out.push(sub(lf('second', r(tip[0]), r(tip[1]), b[0], b[1], r(w * 0.55), bend * 0.5), 0.4));
  for (let i = 0; i < rays; i++) {
    const s = rays === 1 ? 0 : (i / (rays - 1) - 0.5) * 0.22;
    const e: XY = [
      a[0] + (b[0] - a[0]) * 0.6 - (b[1] - a[1]) * s,
      a[1] + (b[1] - a[1]) * 0.6 + (b[0] - a[0]) * s,
    ];
    out.push(
      lw(`M${r(a[0] + (b[0] - a[0]) * 0.12)} ${r(a[1] + (b[1] - a[1]) * 0.12)}L${r(e[0])} ${r(e[1])}`, 0.6),
    );
  }
  return out;
}

/**
 * Scale seams: rows of overlapping-scale arcs, each row one interior line from (x0, y0) to
 * (x1, y1) with `n` arcs of radius `sz`, each arc bowed towards the tail.
 */
function scales(rows: [number, number, number, number][], n: number, sz: number) {
  return rows.map(([x0, y0, x1, y1], j) => {
    let d = '';
    for (let i = 0; i < n; i++) {
      const t = (i + (j % 2) * 0.5) / n;
      const x = r(x0 + (x1 - x0) * t);
      const y = r(y0 + (y1 - y0) * t);
      d += `M${x} ${y - sz}Q${r(x - sz * 0.9)} ${y} ${x} ${y + sz}`;
    }
    return lw(d, 0.7);
  });
}

/**
 * Ghost: the rear body hangs and trails off into smoke tongues instead of a tail fin. Each tongue
 * is [x0, x1, len, sway]: rooted between x0 and x1 at `y` (hidden under the body), it hangs `len`
 * down and drifts `sway` sideways at the tip, with a pale wisp of mist along its inner edge.
 */
function smoke(y: number, tongues: [number, number, number, number][]) {
  return tongues.flatMap(([x0, x1, len, sway]) => {
    const w = x1 - x0;
    const tx = (x0 + x1) / 2 + sway;
    const ty = y + len;
    const d = `M${x0} ${y}C${r(x0 - 4)} ${r(y + len * 0.5)} ${r(tx - w * 0.5)} ${r(ty - len * 0.3)} ${r(tx - w * 0.12)} ${ty}Q${r(tx + w * 0.1)} ${r(ty + 3)} ${r(tx + w * 0.18)} ${r(ty - w * 0.3)}C${r(tx + w * 0.4)} ${r(ty - len * 0.45)} ${r(x1 + 4)} ${r(y + len * 0.4)} ${x1} ${y}Z`;
    const h = lf('second', r(x0 + w * 0.3), r(y + len * 0.2), r(tx - w * 0.06), r(ty - len * 0.16), 14, 0.2);
    return [pa('base', d), mk(h)];
  });
}

/**
 * The ink-cloud fin (the line's signature): a billowing cloud of ink rising from the back, rooted
 * along the line from `a` (rear) to `b` (front), with `n` round billows; the middle billows rise
 * highest (`h`). The root line is hidden under the body.
 */
function inkCloud(a: XY, b: XY, n: number, h: number) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u: XY = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  const up: XY = [u[1], -u[0]];
  const step = len / n;
  const P = (t: number, lift: number): XY => [
    r(a[0] + u[0] * len * t + up[0] * lift),
    r(a[1] + u[1] * len * t + up[1] * lift),
  ];
  const lift = (t: number) => h * Math.sin(Math.PI * Math.min(1, Math.max(0, t))) ** 0.8;
  let d = `M${P(0, -6).join(' ')}L${P(0, lift(0.02) * 0.6).join(' ')}`;
  for (let i = 0; i < n; i++) {
    const t0 = i / n;
    const t1 = (i + 1) / n;
    const hb = step * (0.75 + 0.2 * Math.sin(Math.PI * ((i + 0.5) / n)));
    const s0 = lift(t0) * 0.75;
    const s1 = i === n - 1 ? 0 : lift(t1) * 0.75;
    const c1 = P(t0 - 0.12 / n, s0 + hb);
    const c2 = P(t1 + 0.12 / n, s1 + hb);
    d += `C${c1.join(' ')} ${c2.join(' ')} ${P(t1, s1).join(' ')}`;
  }
  d += `L${P(1, -6).join(' ')}Z`;
  // A curl of ink inside the biggest billow.
  const c = P(0.5, lift(0.5) * 0.7);
  return [
    pa('accent', d),
    lw(
      `M${r(c[0] - step * 0.3)} ${r(c[1] + 4)}Q${r(c[0] - step * 0.1)} ${r(c[1] - step * 0.3)} ${r(c[0] + step * 0.25)} ${r(c[1] - 2)}`,
      0.7,
    ),
  ];
}

/** A carp head: skull, a gill cover seam, round lips and two barbels. */
function carpHead(x: number, y: number, s: number, barbel: number) {
  return [
    el('base', x, y, r(44 * s), r(38 * s), -6),
    sub(el('second', r(x + 38 * s), r(y + 14 * s), r(11 * s), r(10 * s), -10), 0.5),
    lw(`M${r(x + 48 * s)} ${r(y + 15 * s)}L${r(x + 34 * s)} ${r(y + 17 * s)}`, 0.8),
    lw(`M${r(x - 16 * s)} ${r(y - 32 * s)}Q${r(x - 34 * s)} ${r(y)} ${r(x - 14 * s)} ${r(y + 34 * s)}`, 1),
    pa(
      'base',
      tube([
        [r(x + 36 * s), r(y + 20 * s), 6.5],
        [r(x + 30 * s), r(y + 20 * s + barbel * 0.3), 6],
        [r(x + 14 * s - barbel * 0.2), r(y + 20 * s + barbel * 0.45), 5.5],
        [r(x - barbel * 0.55), r(y + 20 * s + barbel * 0.5), 5.5],
        [r(x - barbel * 0.8), r(y + 20 * s + barbel * 0.7), 5.5],
      ]),
    ),
  ];
}

const inkwisp = form({
  id: 'inkwisp',
  family,
  batch,
  plan: 'floater',
  cls: 's',
  palette,
  surface: 'glossy',
  pieces: [
    pc('finF', 'armF', 1, ...fin([40, -100], [56, -62], 24, -4, 1)),
    px(
      'mist',
      'tail1',
      2,
      { surface: 'gel', role: 'hook' },
      ...smoke(-116, [
        [-52, -20, 80, -18],
        [-28, 4, 66, -14],
        [-4, 22, 48, -10],
      ]),
      pa(
        'base',
        tube([
          [-20, -148, 22],
          [-52, -160, 16],
          [-78, -180, 12.5],
          [-80, -206, 10],
          [-60, -218, 8.5],
          [-44, -204, 7],
          [-54, -192, 6],
          [-64, -198, 5.5],
        ]),
      ),
    ),
    px('dorsal', 'crest', 3, { role: 'feature' }, ...inkCloud([-40, -176], [56, -188], 4, 42)),
    px(
      'body',
      'body',
      4,
      { belly: { fill: 'second', depth: 0.36 } },
      pa(
        'base',
        'M100 -126C98 -162 64 -184 22 -184C-10 -184 -34 -166 -44 -140C-42 -118 -30 -100 -8 -94C26 -84 84 -90 100 -126Z',
      ),
      ...scales(
        [
          [-14, -162, 60, -164],
          [-22, -140, 60, -140],
          [-14, -118, 56, -116],
        ],
        5,
        11,
      ),
    ),
    px('head', 'head', 5, {}, ...carpHead(78, -134, 0.9, 26)),
    px('fin', 'armN', 6, {}, ...fin([28, -100], [58, -52], 30, 6, 2)),
  ],
  eyes: hollowEyes(
    {
      style: 'glow',
      at: [
        [80, -146],
        [100, -148],
      ],
      size: 22,
      iris: 'extra',
    },
    'extra',
  ),
  head: [78, -134],
  mouth: [116, -120],
  center: [10, -130],
  motion: motion('hover', 'swoop', 0.4, 0.04),
  anatomy: ['floating', 'noLegs', 'fins'],
  hook: 'a short carp spirit whose tail dissolves into three ink-mist curls',
});

const inkwraith = form({
  id: 'inkwraith',
  family,
  batch,
  plan: 'floater',
  cls: 'm',
  palette,
  surface: 'glossy',
  pieces: [
    pc('finF', 'armF', 1, ...fin([44, -140], [40, -84], 26, 8, 1)),
    px(
      'mist',
      'tail1',
      2,
      { surface: 'gel', role: 'hook' },
      pa(
        'base',
        tube([
          [-44, -110, 18],
          [-76, -118, 14],
          [-100, -146, 11],
          [-98, -182, 9],
          [-74, -200, 8],
          [-50, -190, 7],
          [-46, -166, 6],
          [-60, -156, 6],
          [-72, -168, 5.5],
        ]),
      ),
      ...smoke(-112, [
        [-76, -40, 92, -22],
        [-48, -14, 76, -18],
        [-20, 8, 56, -12],
      ]),
    ),
    px('dorsal', 'crest', 3, { role: 'feature' }, ...inkCloud([-12, -152], [78, -214], 5, 58)),
    px(
      'body',
      'body',
      4,
      { belly: { fill: 'second', depth: 0.34 } },
      pa(
        'base',
        tube([
          [100, -170, 32],
          [64, -170, 38],
          [30, -150, 36],
          [0, -124, 30],
          [-28, -108, 22],
          [-52, -110, 15],
        ]),
      ),
      ...scales(
        [
          [58, -196, 12, -160],
          [62, -176, 6, -136],
          [44, -150, 0, -116],
        ],
        4,
        11,
      ),
    ),
    px('veil', 'wingN', 5, {}, ...fin([4, -104], [-24, -62], 26, 10, 1)),
    px('head', 'head', 6, {}, ...carpHead(100, -174, 0.84, 56)),
    px('fin', 'armN', 7, {}, ...fin([62, -138], [80, -76], 32, -8, 2)),
  ],
  eyes: hollowEyes(
    {
      style: 'glow',
      at: [
        [100, -186],
        [120, -188],
      ],
      size: 22,
      iris: 'extra',
    },
    'extra',
  ),
  head: [100, -174],
  mouth: [132, -162],
  center: [10, -140],
  motion: motion('hover', 'swoop', 0.3, 0.04),
  anatomy: ['floating', 'noLegs', 'fins'],
  hook: 'a long sinuous ghost carp whose tail winds into a big ink-mist spiral',
  k: 0.88,
  dx: -4,
});

export default {
  provenance: provenance('content/families/inkwisp/brief.ts', 'p04', 1),
  arts: growingStages([inkwisp, inkwraith], ['inkhaze', 2, 0.9991, -14, 35, 'm']),
} satisfies FormArtModule;
