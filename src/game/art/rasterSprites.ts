/**
 * Pre-rendered WebP creature sprite lookup and browser/Phaser loader (GDD v0.80).
 * Forms present in `RASTER_SPRITES` load from `./sprites/<formId>.webp` (battle) and
 * `./sprites/icons/<formId>.webp` (menus); forms not yet generated fall back to the SVG bakery.
 */
import type Phaser from 'phaser';
import type { FormId } from '../../contracts/ids';
import { RASTER_SPRITES } from './rasterSprites.generated';

export interface RasterSpriteInfo {
  readonly formId: FormId;
  readonly width: number;
  readonly height: number;
  readonly url: string;
  readonly iconUrl: string;
  readonly textureKey: string;
}

const pending = new Map<string, Promise<boolean>>();

/** Returns raster sprite metadata if `formId` has a generated WebP sprite, else null. */
export function rasterSpriteOf(formId: FormId): RasterSpriteInfo | null {
  const dims = RASTER_SPRITES[formId];
  if (!dims) return null;
  const [width, height] = dims;
  return {
    formId,
    width,
    height,
    url: `./sprites/${formId}.webp`,
    iconUrl: `./sprites/icons/${formId}.webp`,
    textureKey: `kindrel-webp-${formId}`,
  };
}

/** Loads a raster sprite into Phaser's texture manager once; resolves false if loading fails. */
export function ensureRasterTexture(
  textures: Phaser.Textures.TextureManager,
  info: RasterSpriteInfo,
): Promise<boolean> {
  if (textures.exists(info.textureKey)) return Promise.resolve(true);
  const existing = pending.get(info.textureKey);
  if (existing) return existing;
  const p = new Promise<boolean>((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (!textures.exists(info.textureKey)) textures.addImage(info.textureKey, img);
      pending.delete(info.textureKey);
      resolve(true);
    };
    img.onerror = () => {
      pending.delete(info.textureKey);
      resolve(false);
    };
    img.src = info.url;
  });
  pending.set(info.textureKey, p);
  return p;
}
