/**
 * Authoring shorthand for FormArt data. Coordinates are art units: ground at y = 0, y up is
 * negative, the form faces right. Primitive data layouts are documented in
 * src/engine/art-render/geometry.ts.
 */
import type {
  AnatomyTag,
  ArtPiece,
  BodyPlanId,
  BoneId,
  EyeSpec,
  FormArt,
  HexColour,
  MotionProfile,
  PaletteSlot,
  Prim,
  SizeClass,
  Surface,
} from '../../../src/contracts/art';
import { familyId, formId } from '../../../src/contracts/ids';
import type { Provenance } from '../../../src/contracts/provenance';

type S = PaletteSlot;
export const ci = (fill: S, cx: number, cy: number, r: number): Prim => ({
  k: 'circle',
  d: [cx, cy, r],
  fill,
});
export const el = (fill: S, ...d: number[]): Prim => ({ k: 'ellipse', d, fill });
export const ca = (fill: S, ...d: number[]): Prim => ({ k: 'capsule', d, fill });
export const rr = (fill: S, ...d: number[]): Prim => ({ k: 'rrect', d, fill });
export const lf = (fill: S, ...d: number[]): Prim => ({ k: 'leaf', d, fill });
export const po = (fill: S, ...d: number[]): Prim => ({ k: 'poly', d, fill });
export const pa = (fill: S, d: string): Prim => ({ k: 'path', d, fill });
/** An interior line: an open path stroked in the outline colour. */
export const ln = (d: string): Prim => ({ k: 'path', d, fill: 'base' });
/** A surface marking, clipped to its piece. */
export const mk = (p: Prim): Prim => ({ ...p, mark: true });
export const pc = (id: string, bone: BoneId, z: number, ...prims: Prim[]): ArtPiece => ({
  id,
  bone,
  z,
  prims,
});

/** Style v2 piece options: surface, countershading, one generated marking, feature role. */
export type PieceOpts = Pick<ArtPiece, 'surface' | 'belly' | 'marking' | 'role'>;

/** A piece with style v2 options. */
export const px = (id: string, bone: BoneId, z: number, o: PieceOpts, ...prims: Prim[]): ArtPiece => ({
  id,
  bone,
  z,
  prims,
  ...o,
});

/** An interior line with a weight (0.6–1.4 of the default interior line). */
export const lw = (d: string, w: number): Prim => ({ k: 'path', d, fill: 'base', w });

export const PILOT_DATE = '2026-12-07';

export function provenance(brief: string, reviewedBatch = 'pilot-a-v3', briefVersion = 1): Provenance {
  return {
    method: 'code-vector',
    author: 'assistant',
    brief,
    briefVersion,
    reviewedBatch,
    date: PILOT_DATE,
  };
}

export interface FormSpec {
  id: string;
  family: string;
  plan: BodyPlanId;
  cls: SizeClass;
  scale?: number;
  palette: { base: HexColour; second: HexColour; accent: HexColour; extra?: HexColour };
  pieces: ArtPiece[];
  eyes: EyeSpec;
  /** Head centre, mouth and body centre; the other sockets derive from them. */
  head: [number, number];
  mouth: [number, number];
  center: [number, number];
  motion: MotionProfile;
  anatomy: AnatomyTag[];
  hook: string;
  /** Default surface of every piece (style v2). */
  surface?: Surface;
  brief?: string;
  batch?: string;
  /** Uniform scale applied to all authored coordinates (lets a stage be drawn on a shared layout). */
  k?: number;
  /** Horizontal shift applied after scaling. */
  dx?: number;
  /** Vertical shift applied after scaling (style v2). */
  dy?: number;
  /**
   * Keep the pre-fix offset on path strings: `dx`/`dy` added to every path number by position,
   * which also shifts relative segments and the x/y alternation after H, V and A. Set only on the
   * forms whose reviewed art was drawn that way, so the fix changes no render
   * (tests/sim/art/kit-offset.test.ts lists them). Do not use it in new art.
   */
  legacyOffset?: boolean;
}

/** Indices of `d` that are angles, not lengths, per primitive kind. */
const ANGLE_AT: Partial<Record<Prim['k'], number>> = { ellipse: 4, rrect: 5 };

/** Numbers each path command takes per repeat; the scale and offset rules follow the letter. */
const PATH_ARGS: Record<string, number> = { M: 2, L: 2, T: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, A: 7, Z: 0 };
const NUMBER = /-?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/y;

/**
 * Scales a path string by k and shifts it by (dx, dy): absolute coordinates move, relative
 * segments only scale, H takes the x shift and V the y shift, and arc radii scale while the
 * rotation and flags stay as written. The text between numbers is kept as authored.
 */
export function transformPath(d: string, k: number, dx: number, dy: number): string {
  const round = (v: number) => String(Math.round(v * 10) / 10);
  let out = '';
  let cmd = 'M';
  let arg = 0;
  let i = 0;
  while (i < d.length) {
    const c = d[i] as string;
    if (/[MmLlTtHhVvCcSsQqAaZz]/.test(c)) {
      cmd = c;
      arg = 0;
      out += c;
      i++;
      continue;
    }
    NUMBER.lastIndex = i;
    const m = NUMBER.exec(d);
    if (!m || m.index !== i) {
      out += c;
      i++;
      continue;
    }
    const v = Number(m[0]);
    const up = cmd.toUpperCase();
    const n = PATH_ARGS[up] ?? 2;
    const j = n ? arg % n : 0;
    const rel = cmd !== up;
    let w: number;
    if (up === 'A') {
      // rx ry rotation large-arc sweep x y
      w = j < 2 ? v * k : j < 5 ? v : v * k + (rel ? 0 : j === 5 ? dx : dy);
    } else if (up === 'H') w = v * k + (rel ? 0 : dx);
    else if (up === 'V') w = v * k + (rel ? 0 : dy);
    else w = v * k + (rel ? 0 : j % 2 === 0 ? dx : dy);
    out += j >= 2 && j < 5 && up === 'A' ? m[0] : round(w);
    arg++;
    // After the first pair, M continues as L (m as l).
    if (up === 'M' && arg === 2) cmd = cmd === 'M' ? 'L' : 'l';
    i += m[0].length;
  }
  return out;
}

/** The pre-fix rule, kept for `legacyOffset` forms: the offset lands on every number by position. */
function legacyPath(d: string, k: number, dx: number, dy: number): string {
  let i = 0;
  return d.replace(/-?(?:\d+\.?\d*|\.\d+)/g, (m) => {
    const v = Number(m) * k + (i++ % 2 === 0 ? dx : dy);
    return String(Math.round(v * 10) / 10);
  });
}

function scalePrim(p: Prim, k: number, dx: number, dy = 0, legacy = false): Prim {
  if (typeof p.d === 'string') return { ...p, d: (legacy ? legacyPath : transformPath)(p.d, k, dx, dy) };
  const ang = ANGLE_AT[p.k];
  const pos = p.k === 'poly' || p.k === 'capsule' || p.k === 'leaf' ? 'xy' : 'c';
  const d = p.d.map((v, i) => {
    if (i === ang) return v;
    const isX = pos === 'xy' ? i % 2 === 0 && (p.k === 'poly' || i < 4) : i === 0;
    const isY = pos === 'xy' ? i % 2 === 1 && (p.k === 'poly' || i < 4) : i === 1;
    return Math.round((v * k + (isX ? dx : isY ? dy : 0)) * 10) / 10;
  });
  return { ...p, d };
}

const pt = ([x, y]: [number, number], k: number, dx: number, dy = 0): [number, number] => [
  x * k + dx,
  y * k + dy,
];

export function form(s0: FormSpec): FormArt {
  const k = s0.k ?? 1;
  const dx = s0.dx ?? 0;
  const dy = s0.dy ?? 0;
  const s =
    k === 1 && dx === 0 && dy === 0
      ? s0
      : {
          ...s0,
          pieces: s0.pieces.map((p) => ({
            ...p,
            prims: p.prims.map((q) => scalePrim(q, k, dx, dy, s0.legacyOffset === true)),
          })),
          eyes: { ...s0.eyes, at: s0.eyes.at.map((a) => pt(a, k, dx, dy)), size: s0.eyes.size * k },
          head: pt(s0.head, k, dx, dy),
          mouth: pt(s0.mouth, k, dx, dy),
          center: pt(s0.center, k, dx, dy),
        };
  return {
    formId: formId(s.id),
    familyId: familyId(s.family),
    plan: s.plan,
    size: { cls: s.cls, scale: s.scale ?? 1 },
    palette: s.palette,
    pieces: s.pieces,
    eyes: s.eyes,
    sockets: {
      ground: [0, 0],
      center: s.center,
      head: s.head,
      mouth: s.mouth,
      cast: s.mouth,
      status: [s.head[0], s.head[1] - 48],
    },
    motion: s.motion,
    anatomy: s.anatomy,
    ...(s.surface ? { surface: s.surface } : {}),
    hook: s.hook,
    provenance: provenance(s.brief ?? `content/families/${s.family}/brief.ts`, s.batch),
  };
}

/** The neutral grey used by every yardstick. */
export const YARD = { base: '#9C9AA6', second: '#D4D2DA', accent: '#6E6C7A' } as const;

export const motion = (
  idle: MotionProfile['idle'],
  attack: MotionProfile['attack'],
  tempo = 0.4,
  amp = 0.03,
): MotionProfile => ({ idle, tempo, amp, attack });

/** A tube along a smooth (Catmull-Rom) centre line through [x, y, radius] points. */
export function tube(pts: [number, number, number][]): string {
  const c: [number, number, number][] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)] as [number, number, number];
    const p1 = pts[i] as [number, number, number];
    const p2 = pts[i + 1] as [number, number, number];
    const p3 = pts[Math.min(pts.length - 1, i + 2)] as [number, number, number];
    for (let j = 0; j < 6; j++) {
      const t = j / 6;
      const cr = (a: number, b: number, d: number, e: number) =>
        0.5 *
        (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t);
      c.push([cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1]), p1[2] + (p2[2] - p1[2]) * t]);
    }
  }
  c.push(pts[pts.length - 1] as [number, number, number]);
  const left: string[] = [];
  const right: string[] = [];
  const f = (v: number) => Math.round(v);
  for (let i = 0; i < c.length; i++) {
    const [x, y, r] = c[i] as [number, number, number];
    const [ax, ay] = c[Math.max(0, i - 1)] as [number, number, number];
    const [bx, by] = c[Math.min(c.length - 1, i + 1)] as [number, number, number];
    const len = Math.hypot(bx - ax, by - ay) || 1;
    const nx = -(by - ay) / len;
    const ny = (bx - ax) / len;
    left.push(`${f(x + nx * r)} ${f(y + ny * r)}`);
    right.push(`${f(x - nx * r)} ${f(y - ny * r)}`);
  }
  return `M${left.join('L')}L${right.reverse().join('L')}Z`;
}

/* ------------------------------------------------------------------------------------------------
 * Style v3 sub-part helpers (creature-design §3.2 v3). Each returns plain prims: a form builds its
 * anatomy from overlapping parts (thigh and shin, toes and claws, tufts, layered feathers, a
 * muzzle) instead of one fill per piece. Sub-parts (`inner`) sit over their piece with a finer
 * outline; at icon size they merge into the piece. None of these adds a plan parameter.
 * --------------------------------------------------------------------------------------------- */

type XY = [number, number];
const rd = (v: number) => Math.round(v * 10) / 10;
const deg = (a: XY, b: XY) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
const dist = (a: XY, b: XY) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/** A sub-part: drawn over its piece with a finer outline (`w`, a fraction of the outline). */
export const sub = (p: Prim, w = 0.5): Prim => ({ ...p, inner: w });

export interface LimbOpts {
  hip: XY;
  knee: XY;
  ankle: XY;
  /** Haunch (thigh) half-thickness. */
  thigh: number;
  /** Shin radius at the knee (it tapers to 0.75 of this at the ankle). */
  shin: number;
  fill: S;
  /** The haunch as a sub-part over the body, with a fine seam (default true). */
  haunch?: boolean;
  /** Foot: a paw (round), a hoof (in `hoofFill`) or a long sole; none for a plain stump. */
  foot?: 'paw' | 'hoof' | 'sole' | 'none';
  footLen?: number;
  footFill?: S;
  /** Toe seams on the paw (count of toes; default 3 on paws). */
  toes?: number;
  /** Claw slot: small claws at the front of the paw. */
  claws?: S;
  /** 1 faces right (default), -1 left. */
  dir?: 1 | -1;
  /** Where the sole rests: the ground line (0) by default when the ankle is near it. */
  ground?: number;
}

/** A jointed leg: haunch, shin and foot, with toe seams and claws (style v3). */
export function limb(o: LimbOpts): Prim[] {
  const dir = o.dir ?? 1;
  const out: Prim[] = [];
  const tl = dist(o.hip, o.knee);
  const thigh = el(
    o.fill,
    rd((o.hip[0] + o.knee[0]) / 2),
    rd((o.hip[1] + o.knee[1]) / 2),
    rd(tl / 2 + o.thigh * 0.45),
    rd(o.thigh),
    rd(deg(o.hip, o.knee)),
  );
  const shin = ca(o.fill, o.knee[0], o.knee[1], o.ankle[0], o.ankle[1], o.shin, rd(o.shin * 0.75));
  const foot = o.foot ?? 'paw';
  const fl = o.footLen ?? o.shin * 2.6;
  const ff = o.footFill ?? o.fill;
  out.push(shin);
  out.push(o.haunch === false ? thigh : sub(thigh, 0.55));
  const gy = o.ground ?? (o.ankle[1] > -40 ? 0 : o.ankle[1] + o.shin * 0.75);
  if (foot === 'paw' || foot === 'sole') {
    const h = foot === 'paw' ? Math.max(11, o.shin * 1.25) : Math.max(10, o.shin * 0.95);
    const cx = o.ankle[0] + dir * fl * (foot === 'paw' ? 0.22 : 0.3);
    out.push(sub(el(ff, rd(cx), rd(gy - h / 2), rd(fl / 2), rd(h / 2)), 0.5));
    const n = o.toes ?? (foot === 'paw' ? 3 : 0);
    const front = cx + (dir * fl) / 2;
    for (let i = 1; i < n; i++) {
      const x = front - dir * (fl * 0.16 * i + fl * 0.04);
      out.push(
        lw(
          `M${rd(x)} ${rd(gy - h * 0.92)}Q${rd(x + dir * 2)} ${rd(gy - h * 0.5)} ${rd(x)} ${rd(gy - 1)}`,
          0.7,
        ),
      );
    }
    if (o.claws) {
      const cl = Math.max(11, h * 0.7);
      const pts: XY[] = [];
      for (let i = 0; i < Math.max(2, Math.min(3, n || 3)); i++)
        pts.push([front - dir * (fl * 0.18 * i + 3), gy - h * 0.6 + i * 1.2]);
      out.push(...claws(o.claws, pts, cl, dir === 1 ? 2 : 178, dir === 1 ? 0.15 : -0.15));
    }
  } else if (foot === 'hoof') {
    const w = o.shin * 0.75 + 3;
    const x = o.ankle[0];
    const top = Math.min(gy - 14, o.ankle[1] + 2);
    out.push(
      sub(
        po(ff, rd(x - w), rd(gy), rd(x - w + 2), rd(top), rd(x + w + 1), rd(top), rd(x + w + 5), rd(gy)),
        0.55,
      ),
    );
    out.push(lw(`M${rd(x + 2)} ${rd(top + 2)}L${rd(x + 3)} ${rd(gy - 1)}`, 0.7));
  }
  return out;
}

/**
 * A fur tuft (ruff, cheek fluff, forelock, fetlock): `n` locks fanning from a base line of width
 * `spread` towards `tip`. Locks have curved flanks and pointed ends (`soft` rounds the notches).
 */
export function tuft(fill: S, base: XY, tip: XY, n: number, spread: number, soft = true): Prim {
  if (soft) {
    const len = dist(base, tip);
    const a = Math.atan2(tip[1] - base[1], tip[0] - base[0]);
    const ux = Math.cos(a);
    const uy = Math.sin(a);
    const nx = -uy;
    const ny = ux;
    const half = spread / 2;
    const at = (off: number, l: number): XY => [base[0] + nx * off + ux * l, base[1] + ny * off + uy * l];
    const P = (p: XY) => `${rd(p[0])} ${rd(p[1])}`;
    let d = `M${P(at(half, -2))}`;
    for (let i = 0; i < n; i++) {
      const t = n === 1 ? 0.5 : i / (n - 1);
      const off = half - spread * t;
      const l = len * (0.78 + 0.22 * Math.sin(Math.PI * t));
      const tipP = at(off - spread * 0.06, l);
      d += `Q${P(at(off + spread * 0.12, l * 0.6))} ${P(tipP)}`;
      if (i < n - 1) {
        const off2 = half - spread * ((i + 0.5) / (n - 1));
        d += `Q${P(at(off2 + spread * 0.02, l * 0.62))} ${P(at(off2, l * 0.45))}`;
      }
    }
    d += `Q${P(at(-half - spread * 0.1, len * 0.35))} ${P(at(-half, -2))}Z`;
    return pa(fill, d);
  }
  // Base is the root centre; tip is the direction and length of the middle point.
  const len = dist(base, tip);
  const a = Math.atan2(tip[1] - base[1], tip[0] - base[0]);
  const nx = -Math.sin(a);
  const ny = Math.cos(a);
  const pts: number[] = [];
  const half = spread / 2;
  pts.push(rd(base[0] + nx * half), rd(base[1] + ny * half));
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0.5 : i / (n - 1);
    const off = half - spread * t;
    const l = len * (0.75 + 0.25 * Math.sin(Math.PI * t));
    pts.push(rd(base[0] + nx * off + Math.cos(a) * l), rd(base[1] + ny * off + Math.sin(a) * l));
    if (i < n - 1) {
      const t2 = (i + 0.5) / (n - 1);
      const off2 = half - spread * t2;
      pts.push(
        rd(base[0] + nx * off2 + Math.cos(a) * l * 0.42),
        rd(base[1] + ny * off2 + Math.sin(a) * l * 0.42),
      );
    }
  }
  pts.push(rd(base[0] - nx * half), rd(base[1] - ny * half));
  return po(fill, ...pts);
}

/**
 * Layered feathers: `n` overlapping leaf feathers fanning from `root` between angles a0 and a1
 * (degrees, 0 = right, 90 = down), each `len` long and `w` wide; drawn back to front as sub-parts
 * so each overlap shows a fine seam.
 */
export function feathers(
  fill: S,
  root: XY,
  a0: number,
  a1: number,
  n: number,
  len: number,
  w: number,
  o: { shrink?: number; bend?: number; line?: number } = {},
): Prim[] {
  const out: Prim[] = [];
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0 : i / (n - 1);
    const a = ((a0 + (a1 - a0) * t) * Math.PI) / 180;
    const l = len * (1 - (o.shrink ?? 0) * t);
    out.push(
      sub(
        lf(
          fill,
          root[0],
          root[1],
          rd(root[0] + Math.cos(a) * l),
          rd(root[1] + Math.sin(a) * l),
          w,
          o.bend ?? 0,
        ),
        o.line ?? 0.45,
      ),
    );
  }
  return out;
}

/** A muzzle: a snout pad with a nose and a mouth seam (`dir` 1 faces right). */
export function muzzle(
  fill: S,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  o: { nose?: S; rot?: number; mouth?: boolean; dir?: 1 | -1 } = {},
): Prim[] {
  const dir = o.dir ?? 1;
  const out: Prim[] = [sub(el(fill, cx, cy, rx, ry, o.rot ?? 0), 0.5)];
  if (o.nose)
    out.push(
      sub(
        el(
          o.nose,
          rd(cx + dir * rx * 0.72),
          rd(cy - ry * 0.45),
          rd(Math.max(8, rx * 0.32)),
          rd(Math.max(6.5, ry * 0.34)),
        ),
        0.4,
      ),
    );
  if (o.mouth !== false)
    out.push(
      lw(
        `M${rd(cx + dir * rx * 0.85)} ${rd(cy + ry * 0.05)}Q${rd(cx + dir * rx * 0.3)} ${rd(cy + ry * 0.55)} ${rd(cx - dir * rx * 0.25)} ${rd(cy + ry * 0.3)}`,
        0.8,
      ),
    );
  return out;
}

/** An ear: an outer leaf with an inner-ear mark (clipped) in another slot. */
export function earLeaf(outer: S, inner: S, base: XY, tip: XY, w: number, bend = 0): Prim[] {
  const mid: XY = [base[0] + (tip[0] - base[0]) * 0.12, base[1] + (tip[1] - base[1]) * 0.12];
  return [
    lf(outer, base[0], base[1], tip[0], tip[1], w, bend),
    mk(lf(inner, mid[0], mid[1], tip[0], tip[1], w * 0.55, bend)),
  ];
}

/** Curved claws or talons, as sub-parts: one per point, each `len` long, hooking towards `angle`. */
export function claws(fill: S, at: XY[], len: number, angle = 0, hook = 0.35): Prim[] {
  const a = (angle * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  const w = Math.max(5.5, len * 0.3);
  const P = (x: number, y: number) => `${rd(x)} ${rd(y)}`;
  return at.map(([x, y]) => {
    // Local frame: along (c, s), across (-s, c); the claw curls towards +across.
    const L = (u: number, v: number): [number, number] => [x + c * u - s * v, y + s * u + c * v];
    const b1 = L(0, -w);
    const b2 = L(0, w);
    const tip = L(len, len * hook);
    const c1 = L(len * 0.7, -w * 0.9);
    const c2 = L(len * 0.55, w * 0.6 + len * hook * 0.3);
    return sub(pa(fill, `M${P(...b1)}Q${P(...c1)} ${P(...tip)}Q${P(...c2)} ${P(...b2)}Z`), 0.4);
  });
}

/**
 * Overlapping scales or plates (pangolin, cone, armour) covering an ellipse (cx, cy, rx, ry):
 * `rows` × `cols` rounded scales of size `s`, free edges pointing back (towards -x when `dir` is 1)
 * and down; drawn from the tail forward so each overlap shows a fine seam. Scales on the rim reach
 * past the ellipse, which scallops the silhouette.
 */
export function shingles(
  fill: S,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  rows: number,
  cols: number,
  s: number,
  o: { dir?: 1 | -1; tilt?: number; skip?: (x: number, y: number) => boolean } = {},
): Prim[] {
  const dir = o.dir ?? 1;
  const out: Prim[] = [];
  for (let c = 0; c < cols; c++) {
    // Rear column first.
    const u = cols === 1 ? 0 : -1 + (2 * c) / (cols - 1);
    for (let r = 0; r < rows; r++) {
      const v = rows === 1 ? 0 : -1 + (2 * r) / (rows - 1);
      const stagger = r % 2 ? 0.5 / Math.max(1, cols - 1) : 0;
      const x = cx + dir * (u + stagger) * rx * 0.86;
      const y = cy + v * ry * 0.8;
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 > 1) continue;
      if (o.skip?.(x, y)) continue;
      const ang = (dir === 1 ? 180 : 0) - dir * (o.tilt ?? 30) - dir * v * 18;
      const a = (ang * Math.PI) / 180;
      out.push(
        sub(
          lf(
            fill,
            rd(x + Math.cos(a) * -s * 0.25),
            rd(y + Math.sin(a) * -s * 0.25),
            rd(x + Math.cos(a) * s),
            rd(y + Math.sin(a) * s),
            rd(s * 0.95),
            0,
          ),
          0.45,
        ),
      );
    }
  }
  return out;
}

/**
 * Shingled plates over an ellipse (cx, cy, rx, ry): `n` bands stacked from the free end forward,
 * each with a scalloped trailing edge (`scale` units per scallop) that overlaps the band behind
 * it, as a pangolin's or a cone's scales. `to` is where the free edges point: 'back' (towards -x)
 * or 'down'. `span` limits the bands to part of the ellipse ([0, 1] along the stacking axis).
 * Each band is a sub-part, so every overlap shows a fine seam; the rim scallops stand `rim` past
 * the ellipse and serrate the silhouette.
 */
export function scaleRows(
  fill: S,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  n: number,
  scale: number,
  o: { to?: 'back' | 'down'; span?: [number, number]; depth?: number; rim?: number } = {},
): Prim[] {
  const down = o.to === 'down';
  // Local frame: u runs from the free end (low) to the anchored end (high); v across.
  const cu = down ? -cy : cx;
  const cv = down ? cx : cy;
  const ru = down ? ry : rx;
  const rv = down ? rx : ry;
  const toWorld = (u: number, v: number): XY => (down ? [v, -u] : [u, v]);
  const P = (u: number, v: number) => {
    const [x, y] = toWorld(u, v);
    return `${rd(x)} ${rd(y)}`;
  };
  const hv = (u: number) => rv * Math.sqrt(Math.max(0, 1 - ((u - cu) / ru) ** 2));
  const [s0, s1] = o.span ?? [0.06, 1];
  const depth = o.depth ?? scale * 0.42;
  const rim = o.rim ?? 3;
  const out: Prim[] = [];
  for (let i = 0; i < n; i++) {
    const u0 = cu - ru + 2 * ru * (s0 + ((s1 - s0) * i) / n);
    const u1 = Math.min(cu + ru, cu - ru + 2 * ru * (s0 + ((s1 - s0) * (i + 1)) / n) + depth * 1.4);
    const top0 = cv - hv(u0) - rim;
    const bot0 = cv + hv(u0) + rim;
    let d = `M${P(u1, cv - hv(u1) - rim)}`;
    for (let k = 1; k <= 4; k++) {
      const u = u1 + ((u0 - u1) * k) / 4;
      d += `L${P(u, cv - hv(u) - rim)}`;
    }
    const m = Math.max(2, Math.round((bot0 - top0) / scale));
    for (let j = 0; j < m; j++) {
      const va = top0 + ((bot0 - top0) * j) / m;
      const vb = top0 + ((bot0 - top0) * (j + 1)) / m;
      d += `Q${P(u0 - depth * 2, (va + vb) / 2)} ${P(u0, vb)}`;
    }
    for (let k = 1; k <= 4; k++) {
      const u = u0 + ((u1 - u0) * k) / 4;
      d += `L${P(u, cv + hv(u) + rim)}`;
    }
    out.push(sub(pa(fill, `${d}Z`), 0.45));
  }
  return out;
}

/**
 * Belly of a body tube (serpents, eels, grubs): a band inside the tube along the right-hand side
 * of the centre line (below for a body running right, the throat for a neck rising), and scute
 * seams across it every `every` points. Draw the band as its own unoutlined piece over the body.
 */
export function tubeBelly(
  pts: [number, number, number][],
  share = 0.5,
  every = 2,
): { band: [number, number, number][]; scutes: string[] } {
  const band: [number, number, number][] = [];
  const scutes: string[] = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)] as [number, number, number];
    const b = pts[Math.min(pts.length - 1, i + 1)] as [number, number, number];
    const [x, y, r] = pts[i] as [number, number, number];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / len;
    const ny = (b[0] - a[0]) / len;
    const off = r * (1 - share) - 0.5;
    band.push([rd(x + nx * off), rd(y + ny * off), rd(Math.max(5, r * share))]);
    if (i > 0 && i < pts.length - 1 && i % every === 0)
      scutes.push(
        `M${rd(x + nx * r * (1 - 2 * share + 0.08))} ${rd(y + ny * r * (1 - 2 * share + 0.08))}L${rd(x + nx * r * 0.92)} ${rd(y + ny * r * 0.92)}`,
      );
  }
  return { band, scutes };
}

/**
 * A jointed arthropod leg: femur and tibia capsules through `pts` (hip, knee, …, foot) of radius
 * `r` tapering towards the foot, each joint a fine seam (optionally a knee cap), and a tarsal hook.
 */
export function jointLeg(fill: S, pts: XY[], r: number, o: { hook?: S; knees?: boolean } = {}): Prim[] {
  const out: Prim[] = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i] as XY;
    const b = pts[i + 1] as XY;
    const r0 = rd(r * (1 - 0.1 * i));
    const seg = ca(fill, a[0], a[1], b[0], b[1], Math.max(5, r0), Math.max(5, rd(r0 * 0.9)));
    // Each later segment overlaps the one before with a fine seam at the joint.
    out.push(i === 0 ? seg : sub(seg, 0.45));
  }
  if (o.knees)
    for (let i = 1; i + 1 < pts.length; i++) {
      const k = pts[i] as XY;
      out.push(sub(ci(fill, k[0], k[1], rd(Math.max(5.5, r * (1.08 - 0.15 * (i - 1))))), 0.45));
    }
  if (o.hook) {
    const f = pts[pts.length - 1] as XY;
    const p = pts[pts.length - 2] as XY;
    const dir = f[0] >= p[0] ? 1 : -1;
    out.push(
      ...claws(
        o.hook,
        [[f[0], f[1] - r * 0.5]],
        Math.max(10, r * 1.5),
        dir === 1 ? 0 : 180,
        dir === 1 ? 0.2 : -0.2,
      ),
    );
  }
  return out;
}
