import type { ArtPiece, FormArtModule, Prim, SizeClass } from '../../../src/contracts/art';
import { ca, el, form, lf, lw, motion, pa, po, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'shoalgill';
/** Canal teal hide, a pale silt-green belly that blends into it, bronze scutes. */
const palette = { base: '#2F7F8A', second: '#A9CFC3', accent: '#C2843A' };
const hide = { surface: 'glossy' } as const;

const r = (v: number) => Math.round(v);
type P = [number, number, number];
type XY = [number, number];

interface Sturgeon {
  id: string;
  cls: SizeClass;
  /** Peduncle and head x, the head's centre-line height, the deepest half-depth. */
  x0: number;
  x1: number;
  yc: number;
  h: number;
  /** How much higher the tail end sits than the head; arch of the back (a hump when large). */
  tilt: number;
  arch: number;
  /** Snout length and the head's pitch in degrees (positive tips the snout down). */
  snout: number;
  pitch: number;
  /** Body depth profile from peduncle to head. */
  prof: number[];
  /** Upper tail lobe length (× depth) and how far it sweeps up (degrees above the body line). */
  lobe: number;
  /** Pectoral fin length (× depth), its angle (degrees, 90 = straight down) and width. */
  pec: [number, number, number];
  /** A far-side pectoral fin, seen under the belly. */
  farPec: boolean;
  /** Dorsal scute count and size; a flank row; broad flank plates; a belly row. */
  dorsal: number;
  ss: number;
  lateral: boolean;
  plates: boolean;
  ventral: boolean;
  /** The small toothless mouth under the head pushes out as a short tube (adults). */
  tubeMouth: boolean;
  /** Barbel length. */
  barbel: number;
  eye: number;
  k: number;
  dx?: number;
  dy?: number;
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
function along(pts: P[], t: number, side: number): XY {
  const f = Math.max(0, Math.min(1, t)) * (pts.length - 1);
  const i = Math.min(pts.length - 2, Math.floor(f));
  const u = f - i;
  const a = pts[i] as P;
  const b = pts[i + 1] as P;
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + side * (a[2] + (b[2] - a[2]) * u)];
}

/** A dorsal scute: a keeled bronze shield standing up from the back, like a rivet head. */
const dorsalScute = (x: number, y: number, s: number, lean: number) => [
  po(
    'accent',
    r(x - s * 0.5),
    r(y + s * 0.4),
    r(x - s * 0.36),
    r(y - s * 0.3),
    r(x + s * lean),
    r(y - s * 0.95),
    r(x + s * 0.42),
    r(y - s * 0.3),
    r(x + s * 0.5),
    r(y + s * 0.4),
  ),
  lw(`M${r(x + s * lean * 0.8)} ${r(y - s * 0.8)}L${r(x)} ${r(y + s * 0.1)}`, 0.5),
];

/** A flank scute: a bronze diamond (or a broad plate) with a raised centre, as a sub-part. */
const flankScute = (x: number, y: number, s: number, tall = 0.62) =>
  sub(po('accent', r(x - s), r(y), r(x), r(y - s * tall), r(x + s), r(y), r(x), r(y + s * tall)), 0.45);

/**
 * A rayed fin: a stiff leading edge from the root to the tip, a concave trailing edge back to a
 * second root point `w` along the body, with two ray lines.
 */
function fin(root: XY, tip: XY, w: number, back: 1 | -1 = -1): Prim[] {
  const R2: XY = [root[0] + back * w, root[1] - 2];
  const mid: XY = [(tip[0] + R2[0]) / 2, (tip[1] + R2[1]) / 2];
  const lead: XY = [(root[0] + tip[0]) / 2, (root[1] + tip[1]) / 2];
  const nx = tip[1] - root[1];
  const ny = -(tip[0] - root[0]);
  const nl = Math.hypot(nx, ny) || 1;
  const bulge = -back * 0.12;
  const c: XY = [lead[0] + (nx / nl) * w * bulge * 4, lead[1] + (ny / nl) * w * bulge * 4];
  const cv: XY = [mid[0] + (root[0] - mid[0]) * 0.2, mid[1] + (root[1] - mid[1]) * 0.2];
  const ray = (t: number) =>
    lw(
      `M${r(root[0] + (R2[0] - root[0]) * t)} ${r(root[1] + (R2[1] - root[1]) * t)}L${r(tip[0] + (R2[0] - tip[0]) * (t + 0.1))} ${r(tip[1] + (R2[1] - tip[1]) * (t + 0.1))}`,
      0.55,
    );
  return [
    pa(
      'base',
      `M${r(root[0])} ${r(root[1])}Q${r(c[0])} ${r(c[1])} ${r(tip[0])} ${r(tip[1])}Q${r(cv[0])} ${r(cv[1])} ${r(R2[0])} ${r(R2[1])}Z`,
    ),
    ray(0.3),
    ray(0.62),
  ];
}

function sturgeon(o: Sturgeon, hook: string) {
  const pts = spine(o);
  const [tx, ty] = [(pts[0] as P)[0], (pts[0] as P)[1]];
  const H = o.h;
  const hx = o.x1;
  const hy = (pts[pts.length - 1] as P)[1];
  const S = o.snout;
  const a = (o.pitch * Math.PI) / 180;
  /** A point in the head frame (u forward along the snout, v down), pitched about the nape. */
  const hp = (u: number, v: number): XY => [
    hx + u * Math.cos(a) - v * Math.sin(a),
    hy + u * Math.sin(a) + v * Math.cos(a),
  ];
  const Q = (u: number, v: number) => {
    const [x, y] = hp(u, v);
    return `${r(x)} ${r(y)}`;
  };
  const pieces: ArtPiece[] = [];

  // Heterocercal tail: the long upper lobe carries the spine on, the lower lobe is short.
  const L = o.lobe;
  const up = (o.tilt > 0 ? 0.15 : 0) + 1;
  pieces.push(
    px(
      'tail',
      'tail2',
      1,
      hide,
      pa(
        'base',
        `M${r(tx + 12)} ${r(ty - H * 0.18)}Q${r(tx - H * 0.55 * L)} ${r(ty - H * 0.45 * L * up)} ${r(tx - H * L)} ${r(ty - H * 0.9 * L * up)}Q${r(tx - H * 0.75 * L)} ${r(ty - H * 0.1)} ${r(tx - H * 0.45)} ${r(ty + H * 0.06)}Q${r(tx - H * 0.75)} ${r(ty + H * 0.45)} ${r(tx - H * 0.72)} ${r(ty + H * 0.86)}Q${r(tx - H * 0.15)} ${r(ty + H * 0.42)} ${r(tx + 12)} ${r(ty + H * 0.2)}Z`,
      ),
      lw(`M${r(tx - H * 0.1)} ${r(ty - H * 0.1)}L${r(tx - H * 0.75 * L)} ${r(ty - H * 0.62 * L * up)}`, 0.6),
      lw(`M${r(tx - H * 0.15)} ${r(ty + H * 0.12)}L${r(tx - H * 0.55)} ${r(ty + H * 0.5)}`, 0.6),
    ),
  );

  // Far-side pectoral fin, under the belly.
  const [fx, fy] = along(pts, 0.86, 0.5);
  const pecTip = (len: number, ang: number, dx = 0): XY => {
    const t = (ang * Math.PI) / 180;
    return [fx + dx - Math.cos(t) * H * len * 0.55, fy + Math.sin(t) * H * len];
  };
  if (o.farPec) {
    const [px1, py1] = pecTip(o.pec[0] * 0.8, o.pec[1] + 12, 14);
    pieces.push(px('finF', 'wingN', 0, hide, ...fin([fx + 14, fy], [px1, py1], o.pec[2] * 0.8)));
  }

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

  // Body tube and the head: a rounded gill cover behind a long, flat shovel snout.
  pieces.push(
    px('body', 'body', 2, { ...hide, belly: { fill: 'second', depth: 0.16 } }, pa('base', tube(pts))),
  );

  // Near pectoral fin with rays, under the gill cover.
  const [p1x, p1y] = pecTip(o.pec[0], o.pec[1]);
  pieces.push(px('fin', 'wingN', 4, hide, ...fin([fx, fy], [p1x, p1y], o.pec[2])));

  // Head details: mouth pad, gill-cover seam, snout ridge, optional tube mouth.
  const face: Prim[] = [
    pa(
      'base',
      `M${Q(-H * 0.55, -H * 0.86)}C${Q(S * 0.1, -H * 0.86)} ${Q(S * 0.55, -H * 0.5)} ${Q(S, -H * 0.12)}Q${Q(S + 5, H * 0.02)} ${Q(S * 0.9, H * 0.1)}C${Q(S * 0.6, H * 0.2)} ${Q(S * 0.25, H * 0.42)} ${Q(-H * 0.1, H * 0.84)}L${Q(-H * 0.55, H * 0.86)}Q${Q(-H * 0.95, 0)} ${Q(-H * 0.55, -H * 0.86)}Z`,
    ),
    // A small, toothless mouth set well back under the head, behind the barbels.
    sub(el('second', ...hp(S * 0.04, H * 0.66).map(r), r(Math.max(7, H * 0.18)), r(Math.max(5.5, H * 0.1)), o.pitch), 0.45),
    lw(`M${Q(-H * 0.12, -H * 0.62)}Q${Q(H * 0.15, 0)} ${Q(-H * 0.14, H * 0.64)}`, 0.8),
    lw(`M${Q(S * 0.3, -H * 0.5)}Q${Q(S * 0.7, -H * 0.26)} ${Q(S * 0.94, -H * 0.04)}`, 0.6),
  ];
  if (o.tubeMouth) {
    // The short protruded tube: pale soft lips, no teeth, pointing down at the silt.
    const [m0x, m0y] = hp(S * 0.04, H * 0.66);
    const [m2x, m2y] = hp(S * 0.02, H * 0.9);
    face.push(sub(ca('second', r(m0x), r(m0y), r(m2x), r(m2y), r(Math.max(5.5, H * 0.12)), r(Math.max(5.5, H * 0.14))), 0.45));
    face.push(lw(`M${r(m2x - H * 0.1)} ${r(m2y + 1)}Q${r(m2x)} ${r(m2y + H * 0.08)} ${r(m2x + H * 0.1)} ${r(m2y)}`, 0.7));
  }
  pieces.push(px('face', 'head', 5, { ...hide, belly: { fill: 'second', depth: 0.22 } }, ...face));

  // Four fine barbels hang from under the snout, in front of the mouth.
  const bar = (u: number, len: number) => {
    const [bx, by] = hp(S * u, H * (0.4 - u * 0.36));
    return lw(`M${r(bx)} ${r(by)}Q${r(bx - 2)} ${r(by + len * 0.6)} ${r(bx - 7)} ${r(by + len)}`, 1.2);
  };
  const B = o.barbel;
  pieces.push(
    px('barbels', 'jaw', 7, hide, bar(0.36, B), bar(0.46, B * 1.1), bar(0.58, B), bar(0.68, B * 0.8)),
  );

  // Scute rows: keeled shields along the back, rivet diamonds along the flank and belly.
  const sc: Prim[] = [];
  for (let i = 0; i < o.dorsal; i++) {
    const t = 0.12 + (0.8 * i) / Math.max(1, o.dorsal - 1);
    const [x, y] = along(pts, t, -0.86);
    sc.push(...dorsalScute(x, y, o.ss * (0.7 + 0.4 * Math.sin(Math.PI * t)), o.plates ? 0.16 : 0.06));
  }
  const flank = (side: number, n: number, s0: number, tall?: number) => {
    for (let i = 0; i < n; i++) {
      const t = 0.08 + (0.8 * i) / Math.max(1, n - 1);
      const [x, y] = along(pts, t, side);
      sc.push(flankScute(x, y, s0 * (0.75 + 0.35 * Math.sin(Math.PI * t)), tall));
    }
  };
  if (o.lateral)
    flank(-0.12, o.plates ? o.dorsal : o.dorsal, o.ss * (o.plates ? 0.46 : 0.36), o.plates ? 0.78 : 0.62);
  if (o.ventral) flank(0.55, o.dorsal - 1, o.ss * 0.26);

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
      at: [hp(S * 0.06, -H * 0.36).map(r) as XY, hp(S * 0.24, -H * 0.42).map(r) as XY],
      size: o.eye,
      iris: 'accent',
    },
    head: [r(hx), r(hy)],
    mouth: hp(S * 0.1, H * 0.6).map(r) as XY,
    center: [r((o.x0 + o.x1) / 2), r(o.yc)],
    k: o.k,
    dx: o.dx ?? 0,
    dy: o.dy ?? 0,
    motion: motion('swim', 'lunge', 0.4, 0.03),
    anatomy: ['fins', 'tail', 'noLegs'],
    hook,
    batch: 'P13',
  });
}

/** Fry: stubby and round-bellied, a short up-tipped snout, paddle fins held out, level in the water. */
const shoalgill = sturgeon(
  {
    id: 'shoalgill',
    cls: 's',
    x0: -36,
    x1: 28,
    yc: -56,
    h: 40,
    tilt: 0,
    arch: 4,
    snout: 38,
    pitch: -10,
    prof: [0.3, 0.62, 0.88, 1, 0.98],
    lobe: 1.25,
    pec: [1.05, 58, 26],
    farPec: false,
    dorsal: 4,
    ss: 18,
    lateral: false,
    plates: false,
    ventral: false,
    tubeMouth: false,
    barbel: 16,
    eye: 21,
    k: 1.33,
    dx: 6,
    dy: -4,
  },
  'a stubby young canal sturgeon with a short up-tipped snout and a row of bronze keeled scutes along its back',
);

/** Long and lean, diving nose-down to the silt; long snout and barbels, fins swept back like a glider. */
const sluicegill = sturgeon(
  {
    id: 'sluicegill',
    cls: 'm',
    x0: -74,
    x1: 22,
    yc: -46,
    h: 39,
    tilt: 20,
    arch: 2,
    snout: 76,
    pitch: 20,
    prof: [0.22, 0.42, 0.64, 0.84, 0.96, 1, 0.94],
    lobe: 1.7,
    pec: [1.9, 18, 32],
    farPec: false,
    dorsal: 6,
    ss: 14,
    lateral: true,
    plates: false,
    ventral: false,
    tubeMouth: false,
    barbel: 18,
    eye: 19,
    k: 0.96,
    dx: 24,
    dy: -14,
  },
  'long and lean, diving nose-down to the silt, with a second row of bronze rivet scutes along the flank',
);

/**
 * A long, low giant cruising level over the silt: a long pointed rostrum with dangling barbels, a
 * small toothless tube mouth set back underneath, broad flank plates, a belly row and wide pectorals.
 */
const sterngill = sturgeon(
  {
    id: 'sterngill',
    cls: 'xl',
    x0: -84,
    x1: 30,
    yc: -54,
    h: 35,
    tilt: 6,
    arch: 4,
    snout: 70,
    pitch: -6,
    prof: [0.24, 0.42, 0.62, 0.8, 0.94, 1, 1, 0.96, 0.9],
    lobe: 1.6,
    pec: [1.7, 50, 34],
    farPec: true,
    dorsal: 8,
    ss: 15,
    lateral: true,
    plates: true,
    ventral: true,
    tubeMouth: true,
    barbel: 22,
    eye: 21,
    k: 0.9,
    dx: 4,
    dy: 0,
  },
  'a long, low giant canal sturgeon with a long pointed rostrum, dangling barbels and rows of broad bony plates',
);

export default {
  provenance: provenance('content/families/shoalgill/brief.ts', 'P13', 3),
  arts: [shoalgill, sluicegill, sterngill],
} satisfies FormArtModule;
