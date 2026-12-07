import type { ArtPiece, FormArtModule, Prim, SizeClass } from '../../../src/contracts/art';
import { ci, el, form, lf, ln, lw, motion, pa, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'sheenink';
/** Rose-magenta skin, a pale pink skirt and underside, violet chromatophore rings, an iridescent cyan core. */
const palette = { base: '#D46A9A', second: '#F6DCE8', accent: '#5E2E8C', extra: '#7FE3E6' };
const skin = { surface: 'glossy' } as const;

const r = (v: number) => Math.round(v * 10) / 10;
type XY = [number, number];

/** A hypnotic chromatophore ring set: alternating violet and rose rings around a cyan core. */
function bullseye(x: number, y: number, rad: number, bands = 2): Prim[] {
  const out: Prim[] = [];
  for (let i = 0; i < bands; i++) {
    const k = 1 - i / bands;
    out.push(sub(ci('accent', r(x), r(y), r(Math.max(6.6, rad * k))), 0.35));
    out.push(sub(ci('base', r(x), r(y), r(Math.max(6.2, rad * k - (rad * 0.22) / bands))), 0.3));
  }
  out.push(sub(ci('extra', r(x), r(y), r(Math.max(6.2, rad * 0.22))), 0.35));
  return out;
}

/** The fin skirt: an undulating frill along the mantle's upper and lower edges. */
function skirt(cx: number, cy: number, rx: number, ry: number, rot: number, waves: number, amp: number) {
  const a = (rot * Math.PI) / 180;
  const pts: string[] = [];
  const N = 72;
  for (let i = 0; i <= N; i++) {
    const t = (i / N) * Math.PI * 2;
    const w = amp * (0.6 + 0.4 * Math.cos(waves * t));
    const x = Math.cos(t) * (rx + w);
    const y = Math.sin(t) * (ry + w);
    pts.push(`${r(cx + x * Math.cos(a) - y * Math.sin(a))} ${r(cy + x * Math.sin(a) + y * Math.cos(a))}`);
  }
  return pa('second', `M${pts.join('L')}Z`);
}

interface Cuttle {
  id: string;
  cls: SizeClass;
  /** Mantle centre, radii and tilt (degrees; negative lifts the front). */
  m: XY;
  rx: number;
  ry: number;
  rot: number;
  /** Head centre and radius. */
  h: XY;
  hr: number;
  /** The arm cone: its reach past the head and its droop (degrees, positive down); far arm tips. */
  reach: number;
  droop: number;
  arms: XY[];
  armR: number;
  /** Ring sets on the mantle: [x, y, radius, bands]. */
  rings: [number, number, number, number][];
  /** Two hunting tentacles: centre lines ending in clubs. */
  tentacles?: [number, number, number][][];
  waves: number;
  eye: number;
  k: number;
  dx?: number;
  dy?: number;
}

/** An arm: a tapering tube from the head that curls up at its tip. */
function arm(from: XY, to: XY, rad: number) {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  return tube([
    [from[0], from[1], rad],
    [from[0] + dx * 0.45, from[1] + dy * 0.5, rad * 0.8],
    [from[0] + dx * 0.85, from[1] + dy * 0.92, Math.max(5, rad * 0.6)],
    [to[0], to[1] - 8, 5],
  ]);
}

/** The arms held together in a cone ahead of the head, their tips just parted, with seams between. */
function armCone(o: Cuttle): Prim[] {
  const [hx, hy] = o.h;
  const T: XY = [hx + o.hr * 0.5, hy - o.hr * 0.62];
  const B: XY = [hx + o.hr * 0.36, hy + o.hr * 0.8];
  const a = (o.droop * Math.PI) / 180;
  const d: XY = [Math.cos(a), Math.sin(a)];
  const n: XY = [-d[1], d[0]];
  const M: XY = [(T[0] + B[0]) / 2, (T[1] + B[1]) / 2];
  const at = (u: number, v: number): string =>
    `${r(M[0] + d[0] * u + n[0] * v)} ${r(M[1] + d[1] * u + n[1] * v)}`;
  const R = o.reach;
  const w = o.hr * 0.7;
  const path =
    `M${r(T[0])} ${r(T[1])}` +
    `Q${at(R * 0.5, -w * 0.9)} ${at(R, -w * 0.34)}` +
    `L${at(R * 0.8, -w * 0.12)}L${at(R * 1.06, w * 0.06)}` +
    `L${at(R * 0.82, w * 0.24)}L${at(R * 0.92, w * 0.5)}` +
    `Q${at(R * 0.45, w * 1.05)} ${r(B[0])} ${r(B[1])}Z`;
  return [
    pa('base', path),
    lw(`M${at(R * 0.2, -w * 0.2)}Q${at(R * 0.55, -w * 0.18)} ${at(R * 0.8, -w * 0.12)}`, 0.6),
    lw(`M${at(R * 0.2, w * 0.3)}Q${at(R * 0.55, w * 0.3)} ${at(R * 0.82, w * 0.24)}`, 0.6),
    sub(
      pa(
        'second',
        `M${at(R * 0.15, w * 0.62)}Q${at(R * 0.5, w * 0.7)} ${at(R * 0.88, w * 0.46)}L${at(R * 0.5, w * 0.42)}Z`,
      ),
      0.35,
    ),
  ];
}

function cuttle(o: Cuttle, hook: string) {
  const [hx, hy] = o.h;
  const a = (o.rot * Math.PI) / 180;
  const pieces: ArtPiece[] = [];
  const root: XY = [hx + o.hr * 0.6, hy + o.hr * 0.25];
  // Far arms, darker and behind.
  if (o.arms.length)
    pieces.push(
      px(
        'armsF',
        'armF',
        1,
        skin,
        ...o.arms.map(([x, y]) => pa('base', arm([root[0] - 4, root[1] + 4], [x, y], o.armR))),
      ),
    );
  if (o.tentacles)
    pieces.push(
      px(
        'tentacles',
        'tail2',
        1.5,
        { ...skin, role: 'feature' },
        ...o.tentacles.flatMap((c) => {
          const end = c[c.length - 1] as [number, number, number];
          const prev = c[c.length - 2] as [number, number, number];
          const dx = end[0] - prev[0];
          const dy = end[1] - prev[1];
          const l = Math.hypot(dx, dy) || 1;
          return [
            pa('base', tube(c)),
            lf(
              'base',
              r(end[0] - (dx / l) * 6),
              r(end[1] - (dy / l) * 6),
              r(end[0] + (dx / l) * 30),
              r(end[1] + (dy / l) * 30),
              18,
              3,
            ),
            sub(
              lf(
                'second',
                r(end[0]),
                r(end[1] + 2),
                r(end[0] + (dx / l) * 24),
                r(end[1] + (dy / l) * 24 + 2),
                12,
                3,
              ),
              0.4,
            ),
          ];
        }),
      ),
    );
  pieces.push(
    px(
      'mantle',
      'body',
      3,
      { ...skin, role: 'hook', belly: { fill: 'second', depth: 0.22 } },
      skirt(o.m[0] + o.rx * 0.04, o.m[1], o.rx * 0.9, o.ry, o.rot, o.waves, 22),
      el('base', r(o.m[0]), r(o.m[1]), r(o.rx), r(o.ry), o.rot),
      ...o.rings.filter((q) => q[2] > 0).flatMap(([x, y, rad, b]) => bullseye(x, y, rad, b)),
    ),
  );
  pieces.push(
    px(
      'head',
      'head',
      4,
      skin,
      el('base', r(hx), r(hy), r(o.hr), r(o.hr * 1.04)),
      ln(
        `M${r(hx - o.hr * 0.5)} ${r(hy - o.hr * 0.86)}Q${r(hx - o.hr * 0.9)} ${r(hy)} ${r(hx - o.hr * 0.5)} ${r(hy + o.hr * 0.86)}`,
      ),
    ),
  );
  // Near arms, each a tapering arm with a pale sucker side.
  pieces.push(px('arms', 'armN', 5, skin, ...armCone(o)));
  return form({
    id: o.id,
    family,
    plan: 'tentacled',
    surface: 'glossy',
    cls: o.cls,
    palette,
    pieces,
    eyes: {
      style: 'wide',
      at: [
        [r(hx - o.hr * 0.12), r(hy - o.hr * 0.3)],
        [r(hx + o.hr * 0.5), r(hy - o.hr * 0.38)],
      ],
      size: o.eye,
      iris: 'accent',
    },
    head: [r(hx), r(hy)],
    mouth: root,
    center: o.m,
    k: o.k,
    dx: o.dx ?? 0,
    dy: o.dy ?? 0,
    motion: motion('sway', 'strike', 0.45, 0.03),
    anatomy: o.tentacles ? ['tentacles', 'noLegs', 'fins'] : ['tentacles', 'noLegs', 'fins'],
    hook,
    batch: 'P13',
  });
}

const sheenink = cuttle(
  {
    id: 'sheenink',
    cls: 'xs',
    m: [-34, -96],
    rx: 62,
    ry: 58,
    rot: -6,
    h: [42, -86],
    hr: 36,
    reach: 62,
    droop: 32,
    arms: [],
    armR: 10,
    rings: [[-38, -100, 34, 3]],
    waves: 6,
    eye: 32,
    k: 1,
    dy: 10,
  },
  'a little rose cuttlefish with one pulsing ring of violet chromatophores on its mantle',
);

const swirlink = cuttle(
  {
    id: 'swirlink',
    cls: 's',
    m: [-30, -104],
    rx: 68,
    ry: 55,
    rot: -22,
    h: [42, -138],
    hr: 34,
    reach: 70,
    droop: 34,
    arms: [],
    armR: 10,
    rings: [
      [-22, -110, 30, 3],
      [-76, -86, 18, 2],
    ],
    waves: 8,
    eye: 28,
    k: 1,
    dy: 30,
  },
  'longer and rising, with a second ring set pulsing along the mantle',
);

const sigilink = cuttle(
  {
    id: 'sigilink',
    cls: 'm',
    m: [-52, -116],
    rx: 58,
    ry: 62,
    rot: -12,
    h: [26, -128],
    hr: 36,
    reach: 56,
    droop: 2,
    arms: [],
    armR: 10,
    rings: [
      [-54, -117, 30, 3],
      [-94, -107, 13, 2],
      [-15, -125, 12, 2],
    ],
    tentacles: [
      [
        [52, -108, 6],
        [84, -100, 5.5],
        [102, -126, 5.5],
        [94, -160, 5.5],
      ],
      [
        [46, -98, 6],
        [60, -62, 5.5],
        [82, -34, 5.5],
        [106, -34, 5.5],
        [118, -54, 5.5],
      ],
    ],
    waves: 10,
    eye: 26,
    k: 0.9,
    dy: 2,
  },
  'two long clubbed hunting tentacles and a ring-sigil of three hypnotic eye-rings on the mantle',
);

export default {
  provenance: provenance('content/families/sheenink/brief.ts', 'P13', 1),
  arts: [sheenink, swirlink, sigilink],
} satisfies FormArtModule;
