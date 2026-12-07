/**
 * Every compiled area of the hub and all region worlds (regions integration), so a region's
 * test can check the hub's links in full: the campus has one gate per region, and each gate's
 * far side lives in another region's directory.
 */
import type { AreaSource } from '../../../src/contracts/area';
import type { AreaId } from '../../../src/contracts/ids';
import { type CompiledArea, compileArea } from '../../../src/engine/world/format';

const modules = import.meta.glob<{ AREA: AreaSource }>(
  ['../../../content/hub/world/*.area.ts', '../../../content/regions/*/world/*.area.ts'],
  { eager: true },
);

let cached: Map<AreaId, CompiledArea> | undefined;

/** All hub and region areas by id. Throws on a duplicate id or an area that does not compile. */
export function allAreas(): ReadonlyMap<AreaId, CompiledArea> {
  if (cached) return cached;
  const out = new Map<AreaId, CompiledArea>();
  for (const [path, mod] of Object.entries(modules)) {
    const { area, issues } = compileArea(mod.AREA);
    if (!area || issues.length > 0) throw new Error(`${path} does not compile`);
    const id = area.meta.id as AreaId;
    if (out.has(id)) throw new Error(`area id "${id}" is used twice (${path})`);
    out.set(id, area);
  }
  cached = out;
  return out;
}
