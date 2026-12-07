/** Environment art kit: the shape of a region's art style (track E1). */
import type { CaveLook, HallLook, HallMotif } from './interiors';

export type BuildingStyle =
  | 'stilt' // timber on piles, woven panels (Tidewater)
  | 'monastery' // whitewashed stone, red timber trim (Terrace)
  | 'adobe' // rounded mud brick, deep window wells (Starwell)
  | 'timber' // dark tarred boards, turf eaves (Fjord)
  | 'carved' // mossy carved stone, vine-hung (Canopy)
  | 'lab' // pale panels, gold seams, glass (Sky Shelf)
  | 'brick' // soot-dark brick, iron frames (Iron Capital)
  | 'primal' // rough stone and bone, hide awnings (First Wilds)
  | 'campus'; // pale stone with blue trim (the hub)

export type RoofStyle = 'thatch' | 'tile' | 'slate' | 'turf' | 'leaf' | 'panel' | 'iron' | 'hide';

export interface RegionArtStyle {
  building: BuildingStyle;
  roof: RoofStyle;
  /** Roof colour when the legend's `roof` colour is the generic brown. */
  roofColor: number;
  /** Wall plaster or board colour of generic `house` tiles. */
  wallColor: number;
  /** Trim, shutters and door frames. */
  trim: number;
  /** Cliff and rock-face stone. */
  stone: number;
  /** The region's accent (banners, lamps, gate markings). */
  accent: number;
  /** A light grade over the area: tint colour and strength (0–0.2). */
  grade: { color: number; alpha: number };
  /** Foliage tint mixed into tree canopies (0 keeps the tile colour). */
  foliage: { color: number; mix: number };
  /** Set by the composer in an underground area: its cave look (climate plus region). */
  cave?: CaveLook;
  /** Set by the composer in a hall: its region's materials and its type's accent. */
  hall?: HallLook & { type: string; color: number; motif: HallMotif };
}
