/**
 * Environment art kit, per-region identity (track E1; GDD §4 v0.54 line-up, planning/world-regions.md).
 * The legends give each tile its base colour; these styles add what a colour alone cannot: how
 * the region builds (walls, roofs, windows), how its trees grow, the stone of its cliffs and
 * one light grade over the whole area. A region has several biomes, so the styles stay about
 * culture and light; the biome comes from the tile keys and their colours.
 */
import type { RegionId } from '../../../src/contracts/ids';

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
}

export const REGION_STYLES: Readonly<Record<RegionId | 'hub', RegionArtStyle>> = {
  tidewater: {
    building: 'stilt',
    roof: 'thatch',
    roofColor: 0xb89a5a,
    wallColor: 0xa9784c,
    trim: 0x5a3a24,
    stone: 0x7d7468,
    accent: 0x2f9e9a,
    grade: { color: 0x6fd0c0, alpha: 0.05 },
    foliage: { color: 0x2f6a3c, mix: 0.15 },
  },
  terrace: {
    building: 'monastery',
    roof: 'tile',
    roofColor: 0xa8432e,
    wallColor: 0xeae2d2,
    trim: 0x8a2e22,
    stone: 0x8c8478,
    accent: 0xd8a23a,
    grade: { color: 0xd8e8ff, alpha: 0.05 },
    foliage: { color: 0x3f7a52, mix: 0.12 },
  },
  starwell: {
    building: 'adobe',
    roof: 'tile',
    roofColor: 0xc98a52,
    wallColor: 0xd8a872,
    trim: 0x3a5a8a,
    stone: 0xb4785a,
    accent: 0x4a6ad0,
    grade: { color: 0xffc070, alpha: 0.07 },
    foliage: { color: 0x7a8a3a, mix: 0.15 },
  },
  fjord: {
    building: 'timber',
    roof: 'turf',
    roofColor: 0x5f7a3e,
    wallColor: 0x5a3a2e,
    trim: 0xe8e0d0,
    stone: 0x6a7078,
    accent: 0xc8453a,
    grade: { color: 0x8ab0d8, alpha: 0.08 },
    foliage: { color: 0x1f4a3e, mix: 0.2 },
  },
  canopy: {
    building: 'carved',
    roof: 'leaf',
    roofColor: 0x4a7a32,
    wallColor: 0x9a9a7a,
    trim: 0x4a6a3a,
    stone: 0x7a7a62,
    accent: 0xe0a030,
    grade: { color: 0x60c070, alpha: 0.06 },
    foliage: { color: 0x1e6a3a, mix: 0.18 },
  },
  'sky-shelf': {
    building: 'lab',
    roof: 'panel',
    roofColor: 0x9ab0c8,
    wallColor: 0xe4e8f0,
    trim: 0xc8a040,
    stone: 0x9a9cb4,
    accent: 0x7a6ae0,
    grade: { color: 0xc8d0ff, alpha: 0.07 },
    foliage: { color: 0x4a8a7a, mix: 0.12 },
  },
  'iron-capital': {
    building: 'brick',
    roof: 'iron',
    roofColor: 0x4a5058,
    wallColor: 0x8a4a3a,
    trim: 0x2a2e36,
    stone: 0x6a6662,
    accent: 0xe07a2a,
    grade: { color: 0xa08a70, alpha: 0.08 },
    foliage: { color: 0x4a6a40, mix: 0.15 },
  },
  'first-wilds': {
    building: 'primal',
    roof: 'hide',
    roofColor: 0x9a7a5a,
    wallColor: 0x8a7a66,
    trim: 0x4a3a2a,
    stone: 0x7a6a5a,
    accent: 0x5ac080,
    grade: { color: 0xc0ff90, alpha: 0.05 },
    foliage: { color: 0x2a5a2a, mix: 0.2 },
  },
  hub: {
    building: 'campus',
    roof: 'slate',
    roofColor: 0x4a5a78,
    wallColor: 0xe2dccc,
    trim: 0x3a5a9a,
    stone: 0x8a8478,
    accent: 0x3a6ad0,
    grade: { color: 0xffffff, alpha: 0 },
    foliage: { color: 0x3a7a3a, mix: 0.1 },
  },
};
