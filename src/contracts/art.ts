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

export type PrimKind = 'ellipse' | 'circle' | 'capsule' | 'rrect' | 'poly' | 'leaf' | 'path';

/** One drawing primitive in art units. `d` is numbers for shapes, an SVG path string for 'path'. */
export interface Prim {
  k: PrimKind;
  d: number[] | string;
  fill: PaletteSlot;
  noOutline?: boolean;
  /** A marking (stripe, spot) drawn inside its parent's outline. */
  mark?: boolean;
}

export interface ArtPiece {
  id: string;
  bone: BoneId;
  /** Draw order; higher is nearer the viewer. */
  z: number;
  prims: Prim[];
}

export interface EyeSpec {
  style: 'round' | 'oval' | 'keen' | 'sleepy' | 'bead' | 'visor' | 'mono';
  at: [number, number][];
  size: number;
  iris?: PaletteSlot;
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
