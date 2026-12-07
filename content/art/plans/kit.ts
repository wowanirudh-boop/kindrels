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

export function provenance(brief: string, reviewedBatch = 'pilot-a-v2', briefVersion = 1): Provenance {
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
}

/** Indices of `d` that are angles, not lengths, per primitive kind. */
const ANGLE_AT: Partial<Record<Prim['k'], number>> = { ellipse: 4, rrect: 5 };

function scalePrim(p: Prim, k: number, dx: number, dy = 0): Prim {
  if (typeof p.d === 'string') {
    let i = 0;
    const d = p.d.replace(/-?(?:\d+\.?\d*|\.\d+)/g, (m) => {
      const v = Number(m) * k + (i++ % 2 === 0 ? dx : dy);
      return String(Math.round(v * 10) / 10);
    });
    return { ...p, d };
  }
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
          pieces: s0.pieces.map((p) => ({ ...p, prims: p.prims.map((q) => scalePrim(q, k, dx, dy)) })),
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
