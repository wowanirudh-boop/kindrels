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

/**
 * Display heights, style v3: 88 × 1.2^k px (xs 88, s 106, m 127, l 152, xl 182, colossal 219). The
 * v2 table (64 × 1.25^k: 64, 80, 100, 125, 156, 195) left the MVP-level finish too small to read;
 * the MVP drew its median foe at about 175 px.
 */
export const SIZE_BASE_PX = 88;
export const SIZE_STEP = 1.2;
const px = (k: number) => Math.round(SIZE_BASE_PX * SIZE_STEP ** k);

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

/** Plans whose bodies are long and low: width may be up to 2.2× height (others 1.6×). */
export const LONG_PLANS: readonly BodyPlanId[] = [
  'serpent',
  'swimmer',
  'saurian',
  'myriapod',
  'ray',
  'pinniped',
];

/** Width ÷ height caps; long, low plans may be longer. */
export function maxAspect(plan: BodyPlanId): number {
  return LONG_PLANS.includes(plan) ? 2.2 : 1.6;
}

/**
 * Outline widths in screen px (render parameter, never authored). Icons use exactly this width.
 * Cards and the rig treat it as a cap: their outline is `OUTLINE_SHARE` of the art's drawn height,
 * never below `OUTLINE_MIN_PX` (style v3; v2 drew a fixed 2.5 px card and 3 px rig outline).
 */
export const OUTLINE_PX = { icon: 2, card: 2.2, rig: 3.5 } as const satisfies Record<ArtLod, number>;
/**
 * Outline as a share of the art's drawn height (style v3). The MVP's battle outline measured
 * 1.93% of creature height (median of 228 forms; the 14 forms the owner compared: 2.16%).
 */
export const OUTLINE_SHARE = 0.019;
export const OUTLINE_MIN_PX = 1.5;
/** Interior lines are this fraction of the outline width (v2: 0.6). */
export const INTERIOR_LINE_FACTOR = 0.5;
/** Thinnest interior line in px per level of detail: the 48 px floor stays at icon size. */
export const INTERIOR_LINE_MIN_PX = { icon: 1.5, card: 1, rig: 1 } as const satisfies Record<ArtLod, number>;

/** Box sizes in px for the composite levels of detail. */
export const LOD_BOX_PX = { icon: 64, card: 160 } as const;
export const ICON_SIZES_PX = [48, 64] as const;

/**
 * Lint caps, style v3 (§3.2 v3). v1 banned gradients, opacity and glows outright; v2 measured the
 * rendered card and capped it between pilot A and the MVP medians (creature-design §3.1); v3 raises
 * the authored and shape caps for layered sub-parts (pilot A v3 medians, 30 forms):
 *
 * | per form (card render) | pilot A v2 median | pilot A v3 median / max | MVP median | v2 cap | v3 cap |
 * |---|---|---|---|---|---|
 * | authored primitives | 11 | 25 / 52 | — | 34 | 64 |
 * | interior lines | 2 | 7 / 19 | — | 6 | 24 |
 * | patches and masks | 1 | 1 / 5 | — | 6 | 6 |
 * | SVG shapes (outline-under copies included, volume overlays not) | 37 | 63 / 139 | 99 | 72 | 160 |
 * | distinct colours | 11 | 11 / 12 | 35 | 22 | 22 |
 * | gradients | 6 | 6 / 9 | 11 | 12 | 12 |
 * | opacity layers (highlights, glows, blush) | 3 | 3 / 8 | 34 | 8 | 8 |
 * | hairlines (< 1.5 px at 48 px) | 0 | 0 | 8 | 0 | 0 |
 */
export const CAPS = {
  bones: 10,
  /** Authored primitives, sub-parts included; eyes are drawn by the renderer (v1: 24 with eyes; v2: 34). */
  primitives: 64,
  paletteSlots: 4,
  /** Authored patch and mask prims (v1 cap 4, any marks). */
  marks: 6,
  /** Pieces that carry any marking (patches or a generated marking). */
  markedPieces: 4,
  /** v2: 6. Sub-part seams, toes, feather and fin rays. */
  interiorLines: 24,
  /** Minimum feature thickness in units (about 2 px at 48 px). */
  minThickness: 10,
  /** Generated stripes, bands and spots: smallest side in units (dropped at icon size anyway). */
  minMarkUnits: 6,
  minEyeHeight: 18,
  minGap: 8,
  /** One hook plus at most two supporting features; markings count separately. */
  features: 3,
  /** The hook pieces must add at least this share of the 64 px silhouette. */
  hookSilhouetteShare: 0.02,
  /** Family art.ts source budget in bytes (v1: 6 KB; v2: 8 KB; v3 adds sub-parts). Reported, not linted. */
  familySourceBytes: 10 * 1024,
  /** Rendered card caps (table above). */
  renderShapes: 160,
  renderColours: 22,
  renderGradients: 12,
  renderOpacityLayers: 8,
} as const;

/**
 * Banned accessories (§3.1 "odd"): worn items and type stickers never; blush and whiskers only on
 * furred heads. Matched against piece ids.
 */
export const BANNED_PIECES: { rule: string; re: RegExp; unlessFur?: boolean }[] = [
  {
    rule: 'worn-item',
    re: /bracer|belt|glove|gauntlet|armband|wristband|anklet|collar|scarf|bandana|necklace|\bhat\b|bow-?tie|ribbon|sash|strap|harness/i,
  },
  { rule: 'sticker', re: /sticker|emblem|badge|forehead-?mark|bolt-?mark|type-?mark|decal/i },
  { rule: 'blush', re: /blush|cheek-?(dot|spot|patch)/i, unlessFur: true },
  { rule: 'whiskers', re: /whisker/i, unlessFur: true },
];

/**
 * Open plans: stilt legs, eight legs or folded limbs leave most of the box empty by nature, so
 * their 48 px bounding-box fill may go down to `OPEN_PLAN_MIN_FILL` (others 35%).
 */
export const OPEN_PLANS: readonly BodyPlanId[] = ['wader', 'arachnid', 'mantid'];
export const OPEN_PLAN_MIN_FILL = 0.25;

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
 * Superseded (v1) cel shade, kept for reference; style v2 shades with `SURFACE_FINISH` (finish.ts).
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
