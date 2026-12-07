/**
 * Style constants for code-drawn creature art (planning/creature-design.md §3.2).
 * Everything here is data; the renderer and the lint read it.
 */
import type { ArtLod, BodyPlanId, SizeClass } from '../../contracts/art';
import type { TypeId } from '../../contracts/ids';

/** Authoring canvas: 256 × 256 units, ground at y = 0, y up is negative, facing right. */
export const CANVAS = { minX: -128, maxX: 128, minY: -256, maxY: 0 } as const;
/** The largest bounding-box dimension of a form, in units. */
export const LARGEST_DIM = { min: 200, max: 240 } as const;

/** Reference battle screen height in px; display heights are for the foe in singles. */
export const REFERENCE_SCREEN_H = 720;
export const DOUBLES_FACTOR = 0.85;

export interface SizeClassSpec {
  k: number;
  realHeight: string;
  /** Display height in px at the 720 px reference (singles, foe). */
  displayPx: number;
  headOverHeight: [number, number] | null;
  eyeOverHead: [number, number] | null;
  legOverHeightMax: number | null;
}

const px = (k: number) => Math.round(64 * 1.25 ** k);

export const SIZE_TABLE: Record<SizeClass, SizeClassSpec> = {
  xs: {
    k: 0,
    realHeight: '< 0.4 m',
    displayPx: px(0),
    headOverHeight: [0.45, 0.6],
    eyeOverHead: [0.22, 0.3],
    legOverHeightMax: 0.15,
  },
  s: {
    k: 1,
    realHeight: '0.4–1 m',
    displayPx: px(1),
    headOverHeight: [0.35, 0.48],
    eyeOverHead: [0.18, 0.24],
    legOverHeightMax: 0.25,
  },
  m: {
    k: 2,
    realHeight: '1–2 m',
    displayPx: px(2),
    headOverHeight: [0.28, 0.38],
    eyeOverHead: [0.14, 0.2],
    legOverHeightMax: 0.35,
  },
  l: {
    k: 3,
    realHeight: '2–4 m',
    displayPx: px(3),
    headOverHeight: [0.22, 0.3],
    eyeOverHead: [0.11, 0.16],
    legOverHeightMax: 0.4,
  },
  xl: {
    k: 4,
    realHeight: '4–10 m',
    displayPx: px(4),
    headOverHeight: [0.16, 0.26],
    eyeOverHead: [0.08, 0.13],
    legOverHeightMax: 0.45,
  },
  colossal: {
    k: 5,
    realHeight: 'legendary only',
    displayPx: px(5),
    headOverHeight: null,
    eyeOverHead: [0.08, 1],
    legOverHeightMax: null,
  },
};

/** Within-class scale range. */
export const SCALE_RANGE = { min: 0.9, max: 1.1 } as const;

/** Width ÷ height caps; serpents and swimmers may be longer. */
export function maxAspect(plan: BodyPlanId): number {
  return plan === 'serpent' || plan === 'swimmer' ? 2.2 : 1.6;
}

/** Outline widths in screen px (render parameter, never authored). */
export const OUTLINE_PX = { icon: 2, card: 2.5, rig: 3 } as const satisfies Record<ArtLod, number>;
/** Interior lines are this fraction of the outline width. */
export const INTERIOR_LINE_FACTOR = 0.6;

/** Box sizes in px for the composite levels of detail. */
export const LOD_BOX_PX = { icon: 64, card: 160 } as const;
export const ICON_SIZES_PX = [48, 64] as const;

/** Lint caps (§3.2). */
export const CAPS = {
  bones: 10,
  primitives: 24,
  paletteSlots: 4,
  marks: 4,
  interiorLines: 4,
  /** Minimum feature thickness in units (about 2 px at 48 px). */
  minThickness: 10,
  minEyeHeight: 18,
  minGap: 8,
  /** One hook plus at most two supporting features. */
  features: 3,
  /** Family art.ts source budget in bytes. */
  familySourceBytes: 6 * 1024,
} as const;

/** Silhouette rules at 48 px (§3.2). */
export const SILHOUETTE = {
  bboxFill: [0.35, 0.75] as [number, number],
  maxStageIoU: 0.85,
  neighbourFlagIoU: 0.8,
  lookAlikeDeltaE: 15,
} as const;

/** Palette rules. */
export const PALETTE_RULES = {
  baseShareMin: 0.5,
  secondShare: [0.15, 0.35] as [number, number],
  accentShareMax: 0.15,
  extraShareMax: 0.08,
  baseSecondMinDeltaL: 15,
  baseSecondMinHueDeg: 40,
  familyBaseHueSpreadDeg: 20,
} as const;

/** Fixed system colours, not counted as palette slots. */
export const SYSTEM_COLOURS = {
  eyeInk: '#1C1A24',
  eyeWhite: '#FBFAF5',
  catchlight: '#FFFFFF',
} as const;

/**
 * Cel shade: each piece (big enough) gets a crescent on its lower, rear side: the piece minus a
 * copy of itself shifted up and towards the front by these fractions of its size, darkened by
 * `darkenL` L*. Far-side limbs are drawn wholly in the shade colour.
 */
export const SHADE = { darkenL: 16, shiftX: 0.1, shiftY: 0.16, minPieceUnits: 22 } as const;
/** Outline colour: the base hue at this L*. */
export const OUTLINE_L = 18;

export interface TypeCue {
  shape: string;
  hue: string;
}

/** Type cues: shape first, colour second (§3.2). */
export const TYPE_CUES: Record<TypeId, TypeCue> = {
  normal: { shape: 'plain rounds, soft wedges', hue: 'warm neutrals' },
  fire: { shape: 'teardrop points, flame tips', hue: 'red–orange' },
  water: { shape: 'fins, drops, long curves', hue: 'blue–teal' },
  grass: { shape: 'leaf ovals, sprouts', hue: 'green' },
  electric: { shape: 'zigzags, sharp sparks', hue: 'yellow, cyan' },
  ice: { shape: 'hexagonal facets', hue: 'pale cyan, white' },
  poison: { shape: 'bulbs, drips, bubbles', hue: 'violet, acid green' },
  bug: { shape: 'segments, paired limbs', hue: 'any, with banding' },
  fighting: { shape: 'trapezoids, big fists or feet', hue: 'red, tan' },
  psychic: { shape: 'circles, symmetry', hue: 'pink–violet' },
  dark: { shape: 'crescents, hooks', hue: 'near-black, plum' },
  ghost: { shape: 'tapering wisps, no feet', hue: 'lavender, grey' },
  dragon: { shape: 'horns, triangular plates', hue: 'deep saturated' },
  terra: { shape: 'flat-bottomed mounds', hue: 'ochre, umber' },
  rock: { shape: 'angular polygons', hue: 'grey, sand' },
  air: { shape: 'swept crescents', hue: 'sky, white' },
  metal: { shape: 'straight edges, rings, bevels', hue: 'steel, brass' },
  light: { shape: 'radial star points', hue: 'gold, white' },
  astra: { shape: 'orbits, dot clusters, rings', hue: 'indigo with pale dots' },
};

/** Display height in px for a class, scale and battle format. */
export function displayHeightPx(
  cls: SizeClass,
  scale: number,
  format: 'singles' | 'doubles' = 'singles',
  refH = REFERENCE_SCREEN_H,
): number {
  const f = format === 'doubles' ? DOUBLES_FACTOR : 1;
  return SIZE_TABLE[cls].displayPx * scale * f * (refH / REFERENCE_SCREEN_H);
}
