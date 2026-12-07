/**
 * Compiled areas on demand. Entering an area preloads its neighbours (seams, warps, gates),
 * so a transition never waits on the compiler (world-regions draft §3.1).
 */
import type { AreaId } from '../../../contracts/ids';
import {
  type AreaLookup,
  type AreaSource,
  type CompiledArea,
  compileAreaOrThrow,
} from '../../../engine/world/format';

export class AreaCache {
  private readonly compiled = new Map<string, CompiledArea>();

  constructor(private readonly sources: ReadonlyMap<string, AreaSource>) {}

  has(id: string): boolean {
    return this.sources.has(id);
  }

  get(id: string): CompiledArea | undefined {
    const hit = this.compiled.get(id);
    if (hit) return hit;
    const src = this.sources.get(id);
    if (!src) return undefined;
    const area = compileAreaOrThrow(src);
    this.compiled.set(id, area);
    return area;
  }

  /** The ids an area links to. */
  neighbours(area: CompiledArea): AreaId[] {
    return [
      ...new Set([
        ...area.seams.map((s) => s.areaId),
        ...area.warps.map((w) => w.to.areaId),
        ...area.gates.map((g) => g.to.areaId),
      ]),
    ];
  }

  preloadNeighbours(id: string): void {
    const area = this.get(id);
    if (area) for (const n of this.neighbours(area)) this.get(n);
  }

  isCompiled(id: string): boolean {
    return this.compiled.has(id);
  }

  readonly lookup: AreaLookup = (id) => this.get(id);
}
