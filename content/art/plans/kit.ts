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
}

export function form(s: FormSpec): FormArt {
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
