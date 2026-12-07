/**
 * The form-art bakery (creature-design §3.3, CD-2): loads family art lazily, renders it with
 * `formArtToSvg`, rasterises it and packs it into atlas pages. Engine-agnostic: the texture sink and
 * the rasteriser are injected (Phaser and the browser in the game, fakes in unit tests).
 */
import type { ArtLod, FormArt } from '../../../contracts/art';
import type { ArtModuleLoaders } from '../../../contracts/content';
import type { FamilyId, FormId } from '../../../contracts/ids';
import { formArtToSvg, LOD_BOX_PX, OUTLINE_PX } from '../../../engine/art-render';
import { type Alloc, type AtlasConfig, AtlasPool, allocKey, PAGE_BUDGETS, PAGE_SIZE_PX } from './atlas';
import type { FormArtManifest } from './manifest';
import { buildRigSheet, type RigLayout } from './rig';

/** Where baked rasters go: one texture per atlas page, with named frames. */
export interface ArtSink {
  createPage(pageKey: string, size: number): void;
  /** Draws a raster into a page (clearing the rect first). */
  draw(pageKey: string, img: CanvasImageSource, x: number, y: number, w: number, h: number): void;
  addFrame(pageKey: string, frame: string, x: number, y: number, w: number, h: number): void;
  /** Called once per page after a batch of draws (uploads it to the GPU). */
  refresh(pageKey: string): void;
  destroyPage(pageKey: string): void;
}

/** Turns SVG markup into a drawable raster of exactly w × h px. */
export type Rasterize = (svg: string, w: number, h: number) => Promise<CanvasImageSource>;

export interface BakeryOptions {
  library: ArtLibrary;
  sink: ArtSink;
  rasterize: Rasterize;
  atlas?: AtlasConfig;
  /**
   * Px scale of rig rasters relative to the 720 px reference at DPR 1, e.g. DPR × screen height
   * ÷ 720. Sprites scale the baked layers to their box, so this only sets sharpness.
   */
  rigScale?: number;
}

/** A baked form at one level of detail. */
export interface BakedArt {
  formId: FormId;
  lod: ArtLod;
  pageKey: string;
  /** The composite frame (icon, card), or the rig layer frames in draw order. */
  frames: string[];
  /** Raster px per frame px at bake scale 1 (rig only; 1 for icon and card). */
  scale: number;
  rig?: RigLayout;
}

export const pageKeyOf = (pageId: number): string => `kindrel-art-${pageId}`;

export class UnknownFormError extends Error {
  constructor(readonly ids: FormId[]) {
    super(`form art: no manifest entry for ${ids.join(', ')}`);
  }
}

/** Lazily loaded family art, shared by every bakery: one module load per family. */
export class ArtLibrary {
  private readonly arts = new Map<FormId, FormArt>();
  private readonly modules = new Map<FamilyId, Promise<void>>();

  constructor(
    readonly manifest: FormArtManifest,
    private readonly loaders: ArtModuleLoaders,
  ) {}

  /** The loaded art of a form, if its family module has loaded. */
  art(id: FormId): FormArt | undefined {
    return this.arts.get(id);
  }

  checkKnown(ids: readonly FormId[]): void {
    const unknown = ids.filter((id) => !this.manifest.forms.has(id));
    if (unknown.length) throw new UnknownFormError(unknown);
  }

  /** Loads the family art modules of these forms. */
  async load(ids: Iterable<FormId>): Promise<void> {
    const list = [...new Set(ids)];
    this.checkKnown(list);
    const fams = new Set(list.map((id) => (this.manifest.forms.get(id) as { familyId: FamilyId }).familyId));
    await Promise.all([...fams].map((f) => this.loadFamily(f)));
  }

  private loadFamily(f: FamilyId): Promise<void> {
    let p = this.modules.get(f);
    if (!p) {
      const key = this.manifest.modules.get(f);
      const loader = key ? this.loaders[key] : undefined;
      if (!loader) return Promise.reject(new Error(`form art: no art module for family ${f}`));
      p = loader().then((mod) => {
        for (const art of mod.arts) this.arts.set(art.formId, art);
      });
      p.catch(() => this.modules.delete(f));
      this.modules.set(f, p);
    }
    return p;
  }
}

interface Raster {
  id: FormId;
  img: CanvasImageSource;
  w: number;
  h: number;
  rig?: RigLayout;
  scale: number;
}

export class FormArtBakery {
  readonly atlas: AtlasPool;
  private readonly baked = new Map<string, BakedArt>();
  private readonly inflight = new Map<string, Promise<void>>();
  readonly rigScale: number;

  constructor(private readonly o: BakeryOptions) {
    this.atlas = new AtlasPool(o.atlas ?? { pageSize: PAGE_SIZE_PX, budgets: PAGE_BUDGETS.desktop });
    this.rigScale = o.rigScale ?? 1;
  }

  get library(): ArtLibrary {
    return this.o.library;
  }

  /** The baked art of a form at a level of detail (marks its page as used), if baked. */
  get(id: FormId, lod: ArtLod): BakedArt | undefined {
    const key = allocKey(id, lod);
    if (!this.atlas.touch(key)) return undefined;
    return this.baked.get(key);
  }

  pin(id: FormId): void {
    this.atlas.pin(id);
  }

  unpin(id: FormId): void {
    this.atlas.unpin(id);
  }

  /** Loads, renders and bakes the forms at a level of detail; already baked forms cost nothing. */
  async ensure(ids: Iterable<FormId>, lod: ArtLod): Promise<void> {
    const list = [...new Set(ids)];
    this.o.library.checkKnown(list);
    const waits: Promise<void>[] = [];
    const todo: FormId[] = [];
    for (const id of list) {
      const key = allocKey(id, lod);
      if (this.baked.has(key)) continue;
      const running = this.inflight.get(key);
      if (running) waits.push(running);
      else todo.push(id);
    }
    if (todo.length) {
      const job = this.bake(todo, lod);
      const settled = job.finally(() => {
        for (const id of todo) this.inflight.delete(allocKey(id, lod));
      });
      for (const id of todo) this.inflight.set(allocKey(id, lod), settled);
      waits.push(settled);
    }
    await Promise.all(waits);
    // Touch every requested form so a request's pages count as recently used.
    for (const id of list) this.atlas.touch(allocKey(id, lod));
  }

  private async bake(ids: FormId[], lod: ArtLod): Promise<void> {
    await this.o.library.load(ids);
    const rasters = await Promise.all(ids.map((id) => this.rasterise(id, lod)));
    const protect = new Set<number>();
    for (const id of ids) {
      for (const l of ['icon', 'card', 'rig'] as const) {
        const a = this.atlas.get(allocKey(id, l));
        if (a) protect.add(a.pageId);
      }
    }
    const dirty = new Set<string>();
    for (const r of rasters) {
      const res = this.atlas.allocate(r.id, lod, r.w, r.h, protect);
      for (const { page, allocs } of res.evicted) {
        for (const a of allocs) this.baked.delete(a.key);
        const pk = pageKeyOf(page.id);
        dirty.delete(pk);
        this.o.sink.destroyPage(pk);
      }
      if (res.created) this.o.sink.createPage(pageKeyOf(res.created.id), this.atlas.config.pageSize);
      protect.add(res.alloc.pageId);
      this.place(r, res.alloc, lod);
      dirty.add(pageKeyOf(res.alloc.pageId));
    }
    for (const pk of dirty) this.o.sink.refresh(pk);
  }

  private async rasterise(id: FormId, lod: ArtLod): Promise<Raster> {
    const art = this.o.library.art(id);
    if (!art) throw new Error(`form art: ${id} is in the manifest but not in its family's art module`);
    if (lod === 'rig') {
      const sheet = buildRigSheet(art);
      const s = this.rigScale;
      const w = Math.ceil(sheet.layout.sheetW * s);
      const h = Math.ceil(sheet.layout.sheetH * s);
      return { id, img: await this.o.rasterize(sheet.svg(s), w, h), w, h, rig: sheet.layout, scale: s };
    }
    const box = LOD_BOX_PX[lod];
    const svg = formArtToSvg(art, lod, OUTLINE_PX[lod]);
    return { id, img: await this.o.rasterize(svg, box, box), w: box, h: box, scale: 1 };
  }

  private place(r: Raster, a: Alloc, lod: ArtLod): void {
    const pk = pageKeyOf(a.pageId);
    this.o.sink.draw(pk, r.img, a.x, a.y, r.w, r.h);
    const frames: string[] = [];
    if (r.rig) {
      const s = r.scale;
      r.rig.layers.forEach((l, i) => {
        const f = `${a.key}#${i}`;
        // Snap to whole raster px inside the allocation.
        const x0 = Math.floor(l.sx * s);
        const y0 = Math.floor(l.sy * s);
        const x1 = Math.min(r.w, Math.ceil((l.sx + l.w) * s));
        const y1 = Math.min(r.h, Math.ceil((l.sy + l.h) * s));
        this.o.sink.addFrame(pk, f, a.x + x0, a.y + y0, x1 - x0, y1 - y0);
        frames.push(f);
      });
    } else {
      this.o.sink.addFrame(pk, a.key, a.x, a.y, r.w, r.h);
      frames.push(a.key);
    }
    const baked: BakedArt = { formId: r.id, lod, pageKey: pk, frames, scale: r.scale };
    if (r.rig) baked.rig = r.rig;
    this.baked.set(a.key, baked);
  }
}
