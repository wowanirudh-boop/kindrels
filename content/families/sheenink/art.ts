import type { ArtPiece, FormArtModule, Prim, SizeClass } from '../../../src/contracts/art';
import { ci, el, form, lf, ln, mk, motion, pa, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'sheenink';
/**
 * Deep harbour-teal skin, a pale aqua fin skirt and sucker undersides, violet chromatophore bands
 * and rings, a gold sheen core. Dark and blue-green, so it stays apart from the pale pink sepiro
 * cuttlefish at 48 px.
 */
const palette = { base: '#23727E', second: '#D6F0EA', accent: '#5B2D91', extra: '#FFD25C' };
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
  /** The arm fan: arm length and the fan's middle direction (degrees, positive down). */
  reach: number;
  droop: number;
  /** Ring sets on the mantle: [x, y, radius, bands]. */
  rings: [number, number, number, number][];
  /** Two hunting tentacles: centre lines ending in clubs. */
  tentacles?: [number, number, number][][];
  waves: number;
  /** Fin skirt depth: the skirt widens at every stage. */
  amp: number;
  /** Mantle pattern: one oval band (hatchling), zebra bands (stage 2) or the band sigil (final). */
  pattern: 'oval' | 'zebra' | 'sigil';
  /** Skin papillae raised as two horn-like flaps over the eyes (the final's hunting display). */
  papillae?: boolean;
  eye: number;
  k: number;
  dx?: number;
  dy?: number;
}

/**
 * Short arms fanning forward and down from under the head: each a tapering tube that curls a
 * little at its tip; near arms show a pale sucker underside.
 */
function armFan(o: Cuttle, near: boolean): Prim[] {
  const [hx, hy] = o.h;
  const root: XY = [hx + o.hr * 0.42, hy + o.hr * 0.42];
  const out: Prim[] = [];
  const n = 6;
  const tip = 6.4;
  for (let i = 0; i < n; i++) {
    if ((i % 2 === 0) !== near) continue;
    const t = i / (n - 1);
    const ang = ((o.droop - 40 + 80 * t) * Math.PI) / 180;
    const L = o.reach * (0.86 + 0.24 * Math.sin(Math.PI * t));
    const d: XY = [Math.cos(ang), Math.sin(ang)];
    const nrm: XY = [-d[1], d[0]];
    const at = (u: number, v: number): [number, number] => [
      root[0] + d[0] * L * u + nrm[0] * v,
      root[1] + d[1] * L * u + nrm[1] * v,
    ];
    const curl = -L * 0.12;
    const pts: [number, number, number][] = [
      [...at(0, 0), 12],
      [...at(0.45, 0), 10],
      [...at(0.82, curl * 0.3), 7.5],
      [...at(1, curl), tip],
    ];
    out.push(pa('base', tube(pts)));
    if (near) {
      const [ax, ay] = at(0.32, 5);
      const [bx, by] = at(0.9, curl * 0.5 + 4);
      out.push(sub(lf('second', r(ax), r(ay), r(bx), r(by), 13, 0), 0.35));
    }
  }
  return out;
}

/** Chromatophore bands: oval bands following the mantle, inside it (clipped marks). */
function bands(o: Cuttle): Prim[] {
  const [cx, cy] = o.m;
  if (o.pattern === 'zebra') {
    // Passing-cloud display: three broad dark bands across the mantle.
    const a = (o.rot * Math.PI) / 180;
    const ux = Math.cos(a);
    const uy = Math.sin(a);
    return [-0.5, 0, 0.5].map((t) => {
      const x = cx + ux * o.rx * t;
      const y = cy + uy * o.rx * t;
      return mk(el('accent', r(x), r(y), r(o.rx * 0.11), r(o.ry * 1.2), o.rot));
    });
  }
  return [
    mk(el('accent', r(cx), r(cy), r(o.rx * 0.88), r(o.ry * 0.8), o.rot)),
    mk(el('base', r(cx), r(cy), r(o.rx * 0.74), r(o.ry * 0.64), o.rot)),
  ];
}

function cuttle(o: Cuttle, hook: string) {
  const [hx, hy] = o.h;
  const pieces: ArtPiece[] = [];
  const root: XY = [hx + o.hr * 0.6, hy + o.hr * 0.25];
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
                13,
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
      skirt(o.m[0] + o.rx * 0.02, o.m[1] + o.ry * 0.14, o.rx * 0.96, o.ry * 0.94, o.rot, o.waves, o.amp),
      el('base', r(o.m[0]), r(o.m[1]), r(o.rx), r(o.ry), o.rot),
      ...bands(o),
      ...o.rings.filter((q) => q[2] > 0).flatMap(([x, y, rad, b]) => bullseye(x, y, rad, b)),
    ),
  );
  pieces.push(
    px(
      'head',
      'head',
      4,
      skin,
      ...(o.papillae
        ? [
            lf(
              'base',
              r(hx - o.hr * 0.05),
              r(hy - o.hr * 0.6),
              r(hx + o.hr * 0.3),
              r(hy - o.hr * 1.85),
              r(o.hr * 0.36),
              8,
            ),
            lf(
              'base',
              r(hx + o.hr * 0.45),
              r(hy - o.hr * 0.55),
              r(hx + o.hr * 1.0),
              r(hy - o.hr * 1.55),
              r(o.hr * 0.34),
              8,
            ),
          ]
        : []),
      el('base', r(hx), r(hy), r(o.hr), r(o.hr * 1.04)),
      ln(
        `M${r(hx - o.hr * 0.5)} ${r(hy - o.hr * 0.86)}Q${r(hx - o.hr * 0.9)} ${r(hy)} ${r(hx - o.hr * 0.5)} ${r(hy + o.hr * 0.86)}`,
      ),
    ),
  );
  // Short arms fanning from under the head: far ones behind the head, near ones in front.
  pieces.push(px('armsF', 'armF', 3.5, skin, ...armFan(o, false)));
  pieces.push(px('arms', 'armN', 5, skin, ...armFan(o, true)));
  return form({
    id: o.id,
    family,
    plan: 'tentacled',
    surface: 'glossy',
    cls: o.cls,
    palette,
    pieces,
    eyes: {
      style: 'slit',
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
    anatomy: ['tentacles', 'noLegs', 'fins'],
    hook,
    batch: 'art2-d',
  });
}

/** Stage 1: a round juvenile hovering low on hanging arms, big head, one small focal ring set back. */
const sheenink = cuttle(
  {
    id: 'sheenink',
    cls: 'xs',
    m: [-26, -98],
    rx: 52,
    ry: 48,
    rot: 8,
    h: [36, -84],
    hr: 38,
    reach: 54,
    droop: 82,
    rings: [[-40, -98, 15, 1]],
    waves: 6,
    amp: 12,
    pattern: 'oval',
    eye: 34,
    k: 1.16,
    dx: 7,
    dy: 6,
  },
  'a little rose cuttlefish whose mantle pulses with oval chromatophore bands around one hypnotic ring',
);

/** Stage 2: a longer mantle tipped steeply up as it rises, arms trailing down under the head. */
const swashink = cuttle(
  {
    id: 'swashink',
    cls: 's',
    m: [-20, -116],
    rx: 76,
    ry: 46,
    rot: -52,
    h: [46, -184],
    hr: 32,
    reach: 92,
    droop: 100,
    rings: [
      [-18, -116, 20, 2],
      [-50, -72, 11, 1],
    ],
    waves: 8,
    amp: 22,
    pattern: 'zebra',
    eye: 26,
    k: 1.1,
    dx: -10,
    dy: 31,
  },
  'longer and rising, with a second ring pulsing near the tail of its banded mantle',
);

/**
 * Stage 3: a long streamlined mantle held high and level, the head lowered to hunt, arms fanned
 * forward, one clubbed tentacle raised and one lashing out ahead.
 */
const sigilink = cuttle(
  {
    id: 'sigilink',
    cls: 'm',
    m: [-44, -150],
    rx: 84,
    ry: 52,
    rot: 8,
    h: [36, -118],
    hr: 38,
    reach: 78,
    droop: 66,
    rings: [
      [-44, -150, 22, 2],
      [-96, -158, 11, 1],
      [6, -140, 11, 1],
    ],
    tentacles: [
      [
        [54, -122, 7.5],
        [84, -150, 7],
        [96, -180, 7],
        [86, -206, 7],
      ],
      [
        [56, -98, 7.5],
        [94, -90, 7],
        [120, -68, 7],
        [130, -44, 7],
      ],
    ],
    waves: 12,
    amp: 30,
    pattern: 'sigil',
    papillae: true,
    eye: 30,
    k: 0.8,
    dx: 2,
    dy: 12,
  },
  'two long clubbed hunting tentacles and a ring-sigil of three hypnotic eye-rings on the mantle',
);

export default {
  provenance: provenance('content/families/sheenink/brief.ts', 'art2-d', 2),
  arts: [sheenink, swashink, sigilink],
} satisfies FormArtModule;
