/**
 * Overworld character looks (track C1): plain data, built from a small set of parts so many
 * NPCs come from few parts. The painter (`src/game/world/render/actors/`) interprets a look;
 * nothing here draws.
 *
 * A look is a body, a hair style, an outfit (itself data: cut, sleeves, legs, collar, panel),
 * one headwear, one accessory and a palette. Colours are 0xRRGGBB numbers.
 */

/** Body build: height and width of the figure inside its 32 × 48 cell. */
export type BodyId = 'adult' | 'stout' | 'tall' | 'youth' | 'elder';

/** Hair styles the painter knows. `bald` draws only the scalp. */
export type HairId =
  | 'crop'
  | 'tousled'
  | 'bob'
  | 'long'
  | 'ponytail'
  | 'bun'
  | 'braids'
  | 'curls'
  | 'topknot'
  | 'swept'
  | 'spiky'
  | 'bald';

/** Headwear the painter knows; it sits over the hair. */
export type HeadwearId =
  | 'none'
  | 'straw-hat'
  | 'wide-hat'
  | 'cap'
  | 'peaked-cap'
  | 'beanie'
  | 'hood'
  | 'headwrap'
  | 'headband'
  | 'helmet'
  | 'pith-hat'
  | 'sou-wester'
  | 'kerchief'
  | 'circlet'
  | 'goggles'
  | 'visor';

/** One carried or worn extra the painter knows. */
export type AccessoryId =
  | 'none'
  | 'satchel'
  | 'backpack'
  | 'scarf'
  | 'sash'
  | 'cape'
  | 'rope-coil'
  | 'lantern'
  | 'glasses'
  | 'staff'
  | 'tool-belt'
  | 'badge'
  | 'net'
  | 'book'
  | 'mantle';

/**
 * An outfit as data. The painter draws a torso to `hem`, sleeves, legwear and the details named
 * here; colours come from the look's palette slots (`main`, `second`, `accent`, `trim`).
 */
export interface OutfitDef {
  /** How far the garment reaches: `waist` (jacket), `hip` (tunic), `knee` (coat, smock), `ankle` (robe). */
  hem: 'waist' | 'hip' | 'knee' | 'ankle';
  /** Flared skirt line below the waist (robes, coats) or straight (tunics). */
  flare: 0 | 1 | 2;
  sleeves: 'none' | 'short' | 'long' | 'wide';
  /** Legwear under the garment. */
  legs: 'trousers' | 'shorts' | 'wraps' | 'boots';
  collar: 'none' | 'round' | 'v' | 'high' | 'hood' | 'cowl';
  /** A front detail in `accent` or `second`. */
  panel:
    | 'none'
    | 'apron'
    | 'striped-apron'
    | 'vest'
    | 'stripe'
    | 'buttons'
    | 'zip'
    | 'cross'
    | 'bib'
    | 'hem-band';
  /** A belt or sash line at the waist, in `trim`. */
  belt: boolean;
  /** Shoulder pieces (uniforms), in `trim`. */
  epaulettes?: boolean;
}

export interface CharacterPalette {
  skin: number;
  hair: number;
  /** The garment's main colour. */
  main: number;
  /** Legwear and secondary cloth. */
  second: number;
  /** Panels, headwear and accessories. */
  accent: number;
  /** Belts, trims, buttons and metal. */
  trim: number;
  /** Shoes and boots. */
  shoes: number;
}

export interface CharacterLook {
  id: string;
  body: BodyId;
  hair: HairId;
  /** An outfit id from `OUTFITS`. */
  outfit: string;
  headwear: HeadwearId;
  accessory: AccessoryId;
  palette: CharacterPalette;
  /**
   * A rank marker shared across regions so leaders outrank trainers at a glance: `master` (hall
   * masters) wears a long cape in the accent colour with shoulder pieces; `council` (the High
   * Council and champions) wears it in the second colour, full length, trimmed.
   */
  rank?: 'master' | 'council';
}

/** A look before its skin and hair colours are chosen (varied per NPC by the resolver). */
export type LookTemplate = Omit<CharacterLook, 'id' | 'palette' | 'rank'> & {
  palette: Omit<CharacterPalette, 'skin' | 'hair'> & { skin?: number; hair?: number };
};
