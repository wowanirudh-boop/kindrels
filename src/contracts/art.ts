/**
 * Creature art contract (planning/creature-design.md §4; REVIEW.md C17–C22).
 *
 * Every creature is simplified, code-drawn vector art: a FormArt is data, and the
 * pure renderer in src/engine/art-render turns it into SVG. Primitives name palette
 * slots, never colours. One pose per form, facing right; the foe side is mirrored
 * (art direction is owner question M2, decided at the end of the pilot).
 */
import type { FamilyId, FormId } from './ids';
import type { Provenance } from './provenance';

/** Size classes, owned by art (C17). The UI reads the class and box from the manifest. */
export const SIZE_CLASSES = ['xs', 's', 'm', 'l', 'xl', 'colossal'] as const;
export type SizeClass = (typeof SIZE_CLASSES)[number];

export const BODY_PLAN_IDS = [
  'quadruped',
  'biped',
  'avian',
  'serpent',
  'swimmer',
  'insect',
  'blob',
  'floater',
  'plant',
  'mineral',
  'drake',
  'round',
  'shelled',
  'tentacled',
  // v2 (creature-design §3.2 v2): anatomy that reads differently at 48 px.
  'saurian',
  'hopper',
  'ungulate',
  'heavy',
  'longneck',
  'theropod',
  'climber',
  'wader',
  'chiropter',
  'pinniped',
  'ray',
  'crustacean',
  'arachnid',
  'myriapod',
  'mantid',
  'moth',
  'fungus',
  'animate',
] as const;
export type BodyPlanId = (typeof BODY_PLAN_IDS)[number];

export const PALETTE_SLOTS = ['base', 'second', 'accent', 'extra'] as const;
export type PaletteSlot = (typeof PALETTE_SLOTS)[number];

export const BONE_IDS = [
  'root',
  'body',
  'head',
  'jaw',
  'eyes',
  'earN',
  'earF',
  'tail1',
  'tail2',
  'tail3',
  'legFN',
  'legFF',
  'legBN',
  'legBF',
  'armN',
  'armF',
  'wingN',
  'wingF',
  'crest',
] as const;
/** Bones; N = near side (towards the viewer), F = far side. */
export type BoneId = (typeof BONE_IDS)[number];

export const SOCKET_IDS = ['ground', 'center', 'head', 'mouth', 'cast', 'status'] as const;
export type SocketId = (typeof SOCKET_IDS)[number];

/**
 * Body features that moves may require (C21). FormDef.anatomy is the single source;
 * the art lint checks that a form's art agrees with it.
 */
export const ANATOMY_TAGS = [
  'hands',
  'claws',
  'jaws',
  'beak',
  'horns',
  'tail',
  'wings',
  'fins',
  'legs',
  'noLegs',
  'shell',
  'roots',
  'tentacles',
  'stinger',
  'floating',
] as const;
export type AnatomyTag = (typeof ANATOMY_TAGS)[number];

/**
 * Surface finish of a piece (style v2): the renderer derives volume shading, gloss and highlight
 * from it and the slot colour. Authors never place gradient stops.
 */
export const SURFACES = ['matte', 'fur', 'glossy', 'chitin', 'stone', 'gel', 'metal'] as const;
export type Surface = (typeof SURFACES)[number];

/** Generated markings (style v2), clipped to their piece. Authored `mark` prims are patches and masks. */
export const MARK_KINDS = ['stripes', 'bands', 'spots', 'dapples', 'rings'] as const;
export type MarkKind = (typeof MARK_KINDS)[number];

export interface MarkingSpec {
  kind: MarkKind;
  fill: PaletteSlot;
  /** How many stripes, bands, spots or rings (renderer default per kind). */
  n?: number;
  /** Stripe or band width, or spot radius, as a fraction of the piece's smaller side. */
  size?: number;
  /** Stripe direction in degrees (0 = vertical stripes across a level body). */
  angle?: number;
  /** Varies spot and dapple placement. */
  seed?: number;
  /** Covers only this part of the piece's box, as fractions [x0, y0, x1, y1] (default all of it). */
  area?: [number, number, number, number];
}

export type PrimKind = 'ellipse' | 'circle' | 'capsule' | 'rrect' | 'poly' | 'leaf' | 'path';

/** One drawing primitive in art units. `d` is numbers for shapes, an SVG path string for 'path'. */
export interface Prim {
  k: PrimKind;
  d: number[] | string;
  fill: PaletteSlot;
  noOutline?: boolean;
  /** A marking (patch, mask) drawn inside its parent's outline. */
  mark?: boolean;
  /** Interior lines only: weight as a fraction of the default interior line (0.6–1.4). */
  w?: number;
  /**
   * A sub-part (style v3: a thigh, toe, claw, tuft, feather or muzzle): drawn over its piece's own
   * fills with a finer outline of this weight, as a fraction of the outline (0.3–0.8). Where it
   * reaches past the piece it still carries the full outer outline.
   */
  inner?: number;
}

export interface ArtPiece {
  id: string;
  bone: BoneId;
  /** Draw order; higher is nearer the viewer. */
  z: number;
  prims: Prim[];
  /** Surface finish (style v2); defaults to the form's `surface`. */
  surface?: Surface;
  /** Countershading: the lower part of the piece in another slot, clipped to it (style v2). */
  belly?: { fill: PaletteSlot; depth?: number };
  /** One generated marking family per piece (style v2). */
  marking?: MarkingSpec;
  /** Feature role for the three-feature rule and the hook-in-silhouette check (style v2). */
  role?: 'hook' | 'feature';
}

/** Eye styles; v2 adds the house eye's lid shapes and pupil kinds (creature-design §3.2 v2). */
export const EYE_STYLES = [
  'round',
  'oval',
  'keen',
  'sleepy',
  'bead',
  'visor',
  'mono',
  'wide',
  'stern',
  'gentle',
  'slit',
  'bar',
  'compound',
  'glow',
] as const;
export type EyeStyle = (typeof EYE_STYLES)[number];

export interface EyeSpec {
  style: EyeStyle;
  at: [number, number][];
  size: number;
  iris?: PaletteSlot;
  /** Lid closure 0–0.7 over the style's default (style v2). */
  lid?: number;
  /** Lid slope: positive lowers the lid towards the front (style v2). */
  tilt?: number;
  /** Slot of the lid skin (style v2; default base). */
  lidFill?: PaletteSlot;
}

export interface MotionProfile {
  idle: 'breathe' | 'bob' | 'hover' | 'sway' | 'slither' | 'swim' | 'pulse';
  tempo: number;
  amp: number;
  attack: 'lunge' | 'pounce' | 'swoop' | 'strike' | 'slam';
}

/** A colour as #rrggbb. */
export type HexColour = string;

export interface FormArt {
  formId: FormId;
  familyId: FamilyId;
  plan: BodyPlanId;
  size: { cls: SizeClass; scale: number };
  palette: Record<'base' | 'second' | 'accent', HexColour> & { extra?: HexColour };
  pieces: ArtPiece[];
  eyes: EyeSpec;
  sockets: Record<SocketId, [number, number]>;
  motion: MotionProfile;
  anatomy: AnatomyTag[];
  /** Default surface finish of every piece (style v2; default matte). */
  surface?: Surface;
  /** The one-line design hook from the family brief. */
  hook: string;
  provenance: Provenance;
}

/** Levels of detail (C19): menu icon, card, and the animated battle rig. */
export const ART_LODS = ['icon', 'card', 'rig'] as const;
export type ArtLod = (typeof ART_LODS)[number];

export type ClipId =
  | 'enter'
  | 'attackPhysical'
  | 'attackSpecial'
  | 'status'
  | 'hit'
  | 'hitCritical'
  | 'faint'
  | 'switchOut'
  | 'evolveGlow'
  | 'capture';

/** Status looks; 'frostbitten' matches combat's frostbite status (C22). */
export type StatusLook = 'none' | 'poisoned' | 'burned' | 'frostbitten' | 'asleep' | 'paralyzed' | 'confused';

/** What the UI and battle view read without loading the art itself (C18). */
export interface FormArtManifestEntry {
  familyId: FamilyId;
  cls: SizeClass;
  /** Bounding box in art units, [width, height]. */
  bbox: [number, number];
  /** Ground contact point in art units. */
  anchor: [number, number];
  /** Dominant colour for placeholders and list tints. */
  colour: HexColour;
}

/** One family's art module: content/families/<id>/art.ts exports this. */
export interface FormArtModule {
  provenance: Provenance;
  arts: FormArt[];
}
