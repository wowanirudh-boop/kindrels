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

export const PILOT_DATE = '2026-12-07';

export function provenance(brief: string, reviewedBatch = 'pilot-a'): Provenance {
  return {
    method: 'code-vector',
    author: 'assistant',
    brief,
    briefVersion: 1,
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
  brief?: string;
  batch?: string;
  /** Uniform scale applied to all authored coordinates (lets a stage be drawn on a shared layout). */
  k?: number;
  /** Horizontal shift applied after scaling. */
  dx?: number;
}

/** Indices of `d` that are angles, not lengths, per primitive kind. */
const ANGLE_AT: Partial<Record<Prim['k'], number>> = { ellipse: 4, rrect: 5 };

function scalePrim(p: Prim, k: number, dx: number): Prim {
  if (typeof p.d === 'string') {
    let i = 0;
    const d = p.d.replace(/-?(?:\d+\.?\d*|\.\d+)/g, (m) => {
      const v = Number(m) * k + (i++ % 2 === 0 ? dx : 0);
      return String(Math.round(v * 10) / 10);
    });
    return { ...p, d };
  }
  const ang = ANGLE_AT[p.k];
  const pos = p.k === 'poly' || p.k === 'capsule' || p.k === 'leaf' ? 'xy' : 'c';
  const d = p.d.map((v, i) => {
    if (i === ang) return v;
    const isX = pos === 'xy' ? i % 2 === 0 && (p.k === 'poly' || i < 4) : i === 0;
    return Math.round((v * k + (isX ? dx : 0)) * 10) / 10;
  });
  return { ...p, d };
}

const pt = ([x, y]: [number, number], k: number, dx: number): [number, number] => [x * k + dx, y * k];

export function form(s0: FormSpec): FormArt {
  const k = s0.k ?? 1;
  const dx = s0.dx ?? 0;
  const s =
    k === 1 && dx === 0
      ? s0
      : {
          ...s0,
          pieces: s0.pieces.map((p) => ({ ...p, prims: p.prims.map((q) => scalePrim(q, k, dx)) })),
          eyes: { ...s0.eyes, at: s0.eyes.at.map((a) => pt(a, k, dx)), size: s0.eyes.size * k },
          head: pt(s0.head, k, dx),
          mouth: pt(s0.mouth, k, dx),
          center: pt(s0.center, k, dx),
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
