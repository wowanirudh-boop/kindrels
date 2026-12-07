/**
 * Phaser and browser glue for the bakery: atlas pages are canvas textures, SVG is rasterised by
 * the browser's image decoder. One bakery per texture manager (that is, per game).
 */
import type Phaser from 'phaser';
import type { ArtLod } from '../../../contracts/art';
import type { FormId } from '../../../contracts/ids';
import type { AtlasConfig } from './atlas';
import { PAGE_BUDGETS, PAGE_SIZE_PX } from './atlas';
import { type ArtLibrary, type ArtSink, FormArtBakery, type Rasterize } from './bakery';
import { gameArtLibrary } from './library';

/** Rasterises SVG with an <img> (decoded off the main thread where the browser can). */
export const browserRasterize: Rasterize = async (svg, w, h) => {
  const img = new Image(w, h);
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    img.src = url;
    await img.decode();
  } finally {
    URL.revokeObjectURL(url);
  }
  return img;
};

/** Atlas pages as Phaser textures backed by 2D canvases. */
export function phaserSink(textures: Phaser.Textures.TextureManager): ArtSink {
  const ctxs = new Map<string, CanvasRenderingContext2D>();
  return {
    createPage(key, size) {
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('form art: no 2D canvas');
      ctxs.set(key, ctx);
      if (textures.exists(key)) textures.remove(key);
      textures.create(key, canvas, size, size);
    },
    draw(key, img, x, y, w, h) {
      const ctx = ctxs.get(key) as CanvasRenderingContext2D;
      ctx.clearRect(x, y, w, h);
      ctx.drawImage(img, x, y, w, h);
    },
    addFrame(key, frame, x, y, w, h) {
      textures.get(key).add(frame, 0, x, y, w, h);
    },
    refresh(key) {
      textures.get(key).source[0]?.update();
    },
    destroyPage(key) {
      ctxs.delete(key);
      if (textures.exists(key)) textures.remove(key);
    },
  };
}

/** Phones get fewer detail pages (architecture-tooling §3.6). */
export function defaultAtlasConfig(): AtlasConfig {
  const phone = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
  return { pageSize: PAGE_SIZE_PX, budgets: phone ? PAGE_BUDGETS.phone : PAGE_BUDGETS.desktop };
}

const bakeries = new WeakMap<Phaser.Textures.TextureManager, FormArtBakery>();

export interface BakeryOverrides {
  library?: ArtLibrary;
  atlas?: AtlasConfig;
  rigScale?: number;
}

/** The bakery of a game's texture manager, created on first use. */
export function bakeryFor(textures: Phaser.Textures.TextureManager, o: BakeryOverrides = {}): FormArtBakery {
  let b = bakeries.get(textures);
  if (!b) {
    b = new FormArtBakery({
      library: o.library ?? gameArtLibrary(),
      sink: phaserSink(textures),
      rasterize: browserRasterize,
      atlas: o.atlas ?? defaultAtlasConfig(),
      rigScale: o.rigScale ?? Math.min(2, globalThis.devicePixelRatio || 1),
    });
    bakeries.set(textures, b);
  }
  return b;
}

/** creature-design §4: loads, renders and bakes forms at a level of detail. */
export function ensureFormArt(
  textures: Phaser.Textures.TextureManager,
  ids: Iterable<FormId>,
  lod: ArtLod,
): Promise<void> {
  return bakeryFor(textures).ensure(ids, lod);
}

/** creature-design §4: starts loading the forms' art modules (no baking; `lod` is advisory). */
export function prefetchFormArt(ids: Iterable<FormId>, _lod: ArtLod): void {
  gameArtLibrary()
    .load(ids)
    .catch((e: unknown) => console.warn('form art prefetch failed', e));
}
