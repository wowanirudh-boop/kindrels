/**
 * Atlas pages for baked creature art (architecture-tooling §3.6): rasters are packed into large
 * square pages; when a pool is at its page budget, the least-recently-used page is evicted whole,
 * except pages holding a pinned form, which are never evicted. Pure bookkeeping, no DOM.
 */
import type { ArtLod } from '../../../contracts/art';
import type { FormId } from '../../../contracts/ids';

/** Icons share their own pages; card and rig rasters share the detail pages. */
export type PoolId = 'icon' | 'detail';
export const poolOf = (lod: ArtLod): PoolId => (lod === 'icon' ? 'icon' : 'detail');

export const PAGE_SIZE_PX = 2048;
/** Page budgets (architecture-tooling §3.6): desktop 8 pages, phone 3 detail pages + 1 icon page. */
export const PAGE_BUDGETS = {
  desktop: { icon: 1, detail: 7 },
  phone: { icon: 1, detail: 3 },
} as const satisfies Record<string, Record<PoolId, number>>;
/** Empty px between packed rects, so filtering never bleeds a neighbour in. */
export const PACK_GAP_PX = 2;

export interface AtlasConfig {
  pageSize: number;
  budgets: Readonly<Record<PoolId, number>>;
}

export interface Alloc {
  key: string;
  formId: FormId;
  lod: ArtLod;
  pageId: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Shelf {
  y: number;
  h: number;
  x: number;
}

export interface Page {
  id: number;
  pool: PoolId;
  shelves: Shelf[];
  used: number;
  keys: Set<string>;
  lastUsed: number;
}

export interface AllocResult {
  alloc: Alloc;
  /** A page created for this allocation. */
  created?: Page;
  /** Pages evicted to make room; every allocation on them is gone. */
  evicted: { page: Page; allocs: Alloc[] }[];
}

export const allocKey = (id: FormId, lod: ArtLod): string => `${id}@${lod}`;

export class AtlasPool {
  readonly pages = new Map<number, Page>();
  private readonly allocs = new Map<string, Alloc>();
  private readonly pins = new Map<FormId, number>();
  private nextPage = 1;
  private clock = 0;
  /** How many times a page was created over budget because every page was pinned or in use. */
  overBudget = 0;

  constructor(readonly config: AtlasConfig) {}

  get(key: string): Alloc | undefined {
    return this.allocs.get(key);
  }

  /** Marks the page holding `key` as just used; returns the allocation. */
  touch(key: string): Alloc | undefined {
    const a = this.allocs.get(key);
    if (a) (this.pages.get(a.pageId) as Page).lastUsed = ++this.clock;
    return a;
  }

  pin(id: FormId): void {
    this.pins.set(id, (this.pins.get(id) ?? 0) + 1);
  }

  unpin(id: FormId): void {
    const n = (this.pins.get(id) ?? 0) - 1;
    if (n > 0) this.pins.set(id, n);
    else this.pins.delete(id);
  }

  isPinned(id: FormId): boolean {
    return this.pins.has(id);
  }

  pageCount(pool: PoolId): number {
    let n = 0;
    for (const p of this.pages.values()) if (p.pool === pool) n++;
    return n;
  }

  private fit(page: Page, w: number, h: number): [number, number] | null {
    const size = this.config.pageSize;
    const gw = w + PACK_GAP_PX;
    const gh = h + PACK_GAP_PX;
    let best: Shelf | null = null;
    for (const s of page.shelves) if (s.h >= gh && s.x + gw <= size && (!best || s.h < best.h)) best = s;
    if (best) {
      const at: [number, number] = [best.x, best.y];
      best.x += gw;
      return at;
    }
    const top = page.shelves.reduce((t, s) => Math.max(t, s.y + s.h), 0);
    if (top + gh > size || gw > size) return null;
    page.shelves.push({ y: top, h: gh, x: gw });
    return [0, top];
  }

  private pinnedOn(page: Page): boolean {
    for (const k of page.keys) if (this.pins.has((this.allocs.get(k) as Alloc).formId)) return true;
    return false;
  }

  /**
   * Places a raster of w × h px. Pages in `protect` (those holding forms of the current request)
   * are never evicted. Throws if the raster is larger than a page.
   */
  allocate(
    id: FormId,
    lod: ArtLod,
    w: number,
    h: number,
    protect: ReadonlySet<number> = new Set(),
  ): AllocResult {
    const size = this.config.pageSize;
    if (w + PACK_GAP_PX > size || h + PACK_GAP_PX > size)
      throw new Error(`atlas: ${id} at ${lod} (${w}×${h}) is larger than a page`);
    const key = allocKey(id, lod);
    if (this.allocs.has(key)) throw new Error(`atlas: ${key} is already baked`);
    const pool = poolOf(lod);
    const evicted: AllocResult['evicted'] = [];
    let created: Page | undefined;
    // Most recently used pages first: keeps a request's rasters together.
    const candidates = [...this.pages.values()]
      .filter((p) => p.pool === pool)
      .sort((a, b) => b.lastUsed - a.lastUsed);
    let page: Page | undefined;
    let at: [number, number] | null = null;
    for (const p of candidates) {
      at = this.fit(p, w, h);
      if (at) {
        page = p;
        break;
      }
    }
    if (!page || !at) {
      while (this.pageCount(pool) >= this.config.budgets[pool]) {
        const victim = [...this.pages.values()]
          .filter((p) => p.pool === pool && !protect.has(p.id) && !this.pinnedOn(p))
          .sort((a, b) => a.lastUsed - b.lastUsed)[0];
        if (!victim) {
          this.overBudget++;
          break;
        }
        evicted.push({ page: victim, allocs: this.evict(victim) });
      }
      page = { id: this.nextPage++, pool, shelves: [], used: 0, keys: new Set(), lastUsed: 0 };
      this.pages.set(page.id, page);
      created = page;
      at = this.fit(page, w, h) as [number, number];
    }
    const alloc: Alloc = { key, formId: id, lod, pageId: page.id, x: at[0], y: at[1], w, h };
    page.keys.add(key);
    page.used += w * h;
    page.lastUsed = ++this.clock;
    this.allocs.set(key, alloc);
    return created ? { alloc, created, evicted } : { alloc, evicted };
  }

  private evict(page: Page): Alloc[] {
    const gone: Alloc[] = [];
    for (const k of page.keys) {
      gone.push(this.allocs.get(k) as Alloc);
      this.allocs.delete(k);
    }
    this.pages.delete(page.id);
    return gone;
  }
}
