import type { ArtPiece, FormArtModule, SizeClass } from '../../../src/contracts/art';
import { el, form, lf, ln, lw, motion, pa, po, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'siltgill';
/** Canal teal hide, a cream belly, bronze scutes; pale gold barbels. */
const palette = { base: '#2F7F8A', second: '#F0E4C4', accent: '#C2843A', extra: '#E8C77E' };
const hide = { surface: 'glossy' } as const;

const r = (v: number) => Math.round(v);
type P = [number, number, number];

interface Sturgeon {
  id: string;
  cls: SizeClass;
  /** Peduncle and head x, the head's centre-line height, the deepest half-depth. */
  x0: number;
  x1: number;
  yc: number;
  h: number;
  /** How much higher the tail end sits than the head; arch of the back; snout length. */
  tilt: number;
  arch: number;
  snout: number;
  /** Body depth profile from peduncle to head. */
  prof: number[];
  /** Dorsal scute count and size; a flank row; broad flank plates. */
  dorsal: number;
  ss: number;
  lateral: boolean;
  plates: boolean;
  eye: number;
  k: number;
  dx?: number;
}

/** Points along the body centre line from the peduncle (t = 0) to the head (t = 1). */
function spine(o: Sturgeon): P[] {
  return o.prof.map((p, i) => {
    const t = i / (o.prof.length - 1);
    return [
      r(o.x0 + (o.x1 - o.x0) * t),
      r(o.yc - o.tilt * (1 - t) - o.arch * Math.sin(Math.PI * t)),
      r(o.h * p),
    ];
  });
}

/** A point on the back (side -1), the belly (1) or between, at t along the spine. */
function along(pts: P[], t: number, side: number): [number, number] {
  const f = Math.max(0, Math.min(1, t)) * (pts.length - 1);
  const i = Math.min(pts.length - 2, Math.floor(f));
  const u = f - i;
  const a = pts[i] as P;
  const b = pts[i + 1] as P;
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + side * (a[2] + (b[2] - a[2]) * u)];
}

/** A dorsal scute: a keeled bronze shield standing up from the back, like a rivet head. */
const dorsalScute = (x: number, y: number, s: number) => [
  po(
    'accent',
    r(x - s * 0.5),
    r(y + s * 0.4),
    r(x - s * 0.36),
    r(y - s * 0.3),
    r(x + s * 0.06),
    r(y - s * 0.95),
    r(x + s * 0.42),
    r(y - s * 0.3),
    r(x + s * 0.5),
    r(y + s * 0.4),
  ),
  lw(`M${r(x + s * 0.04)} ${r(y - s * 0.8)}L${r(x)} ${r(y + s * 0.1)}`, 0.5),
];

/** A flank scute: a bronze diamond with a raised centre, as a sub-part. */
const flankScute = (x: number, y: number, s: number) =>
  sub(po('accent', r(x - s), r(y), r(x), r(y - s * 0.62), r(x + s), r(y), r(x), r(y + s * 0.62)), 0.45);

function sturgeon(o: Sturgeon, hook: string) {
  const pts = spine(o);
  const [tx, ty] = [(pts[0] as P)[0], (pts[0] as P)[1]];
  const H = o.h;
  const hx = o.x1;
  const hy = (pts[pts.length - 1] as P)[1];
  const S = o.snout;
  const pieces: ArtPiece[] = [];
  // Heterocercal tail: the long upper lobe carries the spine on, the lower lobe is short.
  pieces.push(
    px(
      'tail',
      'tail2',
      1,
      hide,
      pa(
        'base',
        `M${r(tx + 12)} ${r(ty - H * 0.18)}Q${r(tx - H * 0.9)} ${r(ty - H * 0.6)} ${r(tx - H * 1.65)} ${r(ty - H * 1.2)}Q${r(tx - H * 1.2)} ${r(ty - H * 0.2)} ${r(tx - H * 0.6)} ${r(ty + H * 0.06)}Q${r(tx - H * 0.95)} ${r(ty + H * 0.5)} ${r(tx - H * 0.9)} ${r(ty + H * 0.8)}Q${r(tx - H * 0.2)} ${r(ty + H * 0.45)} ${r(tx + 12)} ${r(ty + H * 0.2)}Z`,
      ),
      lw(`M${r(tx - H * 0.1)} ${r(ty - H * 0.1)}L${r(tx - H * 1.2)} ${r(ty - H * 0.82)}`, 0.6),
      lw(`M${r(tx - H * 0.2)} ${r(ty + H * 0.12)}L${r(tx - H * 0.7)} ${r(ty + H * 0.52)}`, 0.6),
    ),
  );
  // Dorsal, anal and pelvic fins set far back, as in sturgeons.
  const [dx0, dy0] = along(pts, 0.14, -0.9);
  const [ax0, ay0] = along(pts, 0.18, 0.9);
  const [vx0, vy0] = along(pts, 0.45, 0.9);
  pieces.push(
    px(
      'fins',
      'crest',
      1,
      hide,
      lf('base', r(dx0 + H * 0.3), r(dy0 + 4), r(dx0 - H * 0.5), r(dy0 - H * 0.6), r(H * 0.44), -4),
      lf('base', r(ax0 + H * 0.2), r(ay0 - 4), r(ax0 - H * 0.45), r(ay0 + H * 0.5), r(H * 0.4), 4),
      lf('base', r(vx0 + H * 0.2), r(vy0 - 4), r(vx0 - H * 0.4), r(vy0 + H * 0.46), r(H * 0.38), 4),
    ),
  );
  pieces.push(
    px(
      'body',
      'body',
      2,
      { ...hide, belly: { fill: 'second', depth: 0.26 } },
      pa('base', tube(pts)),
      pa(
        'base',
        `M${r(hx - H * 0.5)} ${r(hy - H * 0.84)}C${r(hx + S * 0.1)} ${r(hy - H * 0.86)} ${r(hx + S * 0.55)} ${r(hy - H * 0.5)} ${r(hx + S)} ${r(hy - H * 0.12)}Q${r(hx + S + 5)} ${r(hy + H * 0.02)} ${r(hx + S * 0.9)} ${r(hy + H * 0.1)}C${r(hx + S * 0.6)} ${r(hy + H * 0.2)} ${r(hx + S * 0.25)} ${r(hy + H * 0.42)} ${r(hx - H * 0.1)} ${r(hy + H * 0.84)}L${r(hx - H * 0.5)} ${r(hy + H * 0.86)}Q${r(hx - H * 0.9)} ${r(hy)} ${r(hx - H * 0.5)} ${r(hy - H * 0.84)}Z`,
      ),
    ),
  );
  // Pectoral fin with rays, under the gill cover.
  const [fx, fy] = [hx - H * 0.7, hy + H * 0.56];
  pieces.push(
    px(
      'fin',
      'wingN',
      4,
      hide,
      lf('base', r(fx), r(fy), r(fx - H * 1.1), r(fy + H * 0.6), r(H * 0.54), 6),
      lw(`M${r(fx - H * 0.2)} ${r(fy + H * 0.06)}L${r(fx - H * 0.85)} ${r(fy + H * 0.48)}`, 0.6),
      lw(`M${r(fx - H * 0.1)} ${r(fy + H * 0.2)}L${r(fx - H * 0.7)} ${r(fy + H * 0.6)}`, 0.6),
    ),
  );
  // The head: a rounded gill cover behind a long, flat shovel snout tipped slightly up.
  pieces.push(
    px(
      'face',
      'head',
      5,
      hide,
      ...(o.plates
        ? [
            sub(
              po(
                'base',
                r(hx - H * 0.44),
                r(hy - H * 0.82),
                r(hx + S * 0.12),
                r(hy - H * 0.86),
                r(hx + S * 0.08),
                r(hy - H * 0.52),
                r(hx - H * 0.3),
                r(hy - H * 0.44),
              ),
              0.45,
            ),
            sub(
              po(
                'base',
                r(hx + S * 0.16),
                r(hy - H * 0.84),
                r(hx + S * 0.6),
                r(hy - H * 0.52),
                r(hx + S * 0.48),
                r(hy - H * 0.4),
                r(hx + S * 0.14),
                r(hy - H * 0.54),
              ),
              0.45,
            ),
            sub(
              po(
                'base',
                r(hx - H * 0.36),
                r(hy - H * 0.3),
                r(hx + S * 0.02),
                r(hy - H * 0.2),
                r(hx + S * 0.04),
                r(hy + H * 0.2),
                r(hx - H * 0.3),
                r(hy + H * 0.3),
              ),
              0.45,
            ),
          ]
        : []),
      sub(
        el(
          'second',
          r(hx + S * 0.06),
          r(hy + H * 0.62),
          r(Math.max(10, S * 0.15)),
          r(Math.max(6, H * 0.12)),
          -20,
        ),
        0.45,
      ),
      lw(
        `M${r(hx - H * 0.1)} ${r(hy - H * 0.6)}Q${r(hx + H * 0.15)} ${r(hy)} ${r(hx - H * 0.12)} ${r(hy + H * 0.62)}`,
        0.8,
      ),
      lw(
        `M${r(hx + S * 0.3)} ${r(hy - H * 0.5)}Q${r(hx + S * 0.7)} ${r(hy - H * 0.26)} ${r(hx + S * 0.94)} ${r(hy - H * 0.04)}`,
        0.6,
      ),
    ),
  );
  // Two short barbels hang from under the snout, in front of the mouth.
  const bar = (u: number, lean: number) => {
    const bx = hx + S * u;
    const by = hy + H * (0.46 - u * 0.36);
    return lf('extra', r(bx), r(by - 6), r(bx + lean), r(by + 20), 12, 0);
  };
  pieces.push(px('barbels', 'jaw', 7, hide, bar(0.3, -10), bar(0.54, -8)));
  // Scute rows: keeled shields along the back, rivet diamonds along the flank.
  const sc = [];
  for (let i = 0; i < o.dorsal; i++) {
    const t = 0.12 + (0.8 * i) / Math.max(1, o.dorsal - 1);
    const [x, y] = along(pts, t, -0.86);
    sc.push(...dorsalScute(x, y, o.ss * (0.7 + 0.4 * Math.sin(Math.PI * t))));
  }
  const flank = (side: number, n: number, s0: number) => {
    for (let i = 0; i < n; i++) {
      const t = 0.1 + (0.76 * i) / Math.max(1, n - 1);
      const [x, y] = along(pts, t, side);
      sc.push(flankScute(x, y, s0 * (0.75 + 0.35 * Math.sin(Math.PI * t))));
    }
  };
  if (o.lateral) flank(-0.12, o.dorsal, o.ss * (o.plates ? 0.56 : 0.4));

  pieces.push(px('scutes', 'body', 6, { surface: 'metal', role: 'hook' }, ...sc));
  return form({
    id: o.id,
    family,
    plan: 'swimmer',
    surface: 'glossy',
    cls: o.cls,
    palette,
    pieces,
    eyes: {
      style: 'keen',
      at: [
        [r(hx + S * 0.02), r(hy - H * 0.3)],
        [r(hx + S * 0.3), r(hy - H * 0.26)],
      ],
      size: o.eye,
      iris: 'accent',
    },
    head: [r(hx), r(hy)],
    mouth: [r(hx + S * 0.1), r(hy + H * 0.6)],
    center: [r((o.x0 + o.x1) / 2), r(o.yc)],
    k: o.k,
    dx: o.dx ?? 0,
    motion: motion('swim', 'lunge', 0.4, 0.03),
    anatomy: ['fins', 'tail', 'noLegs'],
    hook,
    batch: 'P13',
  });
}

const siltgill = sturgeon(
  {
    id: 'siltgill',
    cls: 's',
    x0: -34,
    x1: 34,
    yc: -60,
    h: 40,
    tilt: 0,
    arch: 8,
    snout: 62,
    prof: [0.24, 0.5, 0.76, 0.94, 1],
    dorsal: 4,
    ss: 17,
    lateral: false,
    plates: false,
    eye: 25,
    k: 1.06,
  },
  'a stubby young canal sturgeon with a row of bronze keeled scutes along its back',
);
const sluicegill = sturgeon(
  {
    id: 'sluicegill',
    cls: 'm',
    x0: -60,
    x1: 36,
    yc: -56,
    h: 34,
    tilt: 26,
    arch: 6,
    snout: 76,
    prof: [0.22, 0.44, 0.66, 0.84, 0.97, 1, 0.96],
    dorsal: 5,
    ss: 17,
    lateral: true,
    plates: false,
    eye: 21,
    k: 1,
  },
  'long and lean, swimming upward, with a second row of bronze rivet scutes along the flank',
);
const sterngill = sturgeon(
  {
    id: 'sterngill',
    cls: 'xl',
    x0: -58,
    x1: 44,
    yc: -66,
    h: 50,
    tilt: 24,
    arch: 6,
    snout: 70,
    prof: [0.22, 0.46, 0.74, 0.94, 1, 0.98, 0.86],
    dorsal: 6,
    ss: 18,
    lateral: true,
    plates: true,
    eye: 21,
    k: 0.9,
  },
  'a deep-bodied giant canal sturgeon with broad flank plates and a bony plated head',
);

export default {
  provenance: provenance('content/families/siltgill/brief.ts', 'P13', 1),
  arts: [siltgill, sluicegill, sterngill],
} satisfies FormArtModule;
