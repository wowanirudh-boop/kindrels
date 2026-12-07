/**
 * Area registration (world-regions draft §3.2): every `*.area.ts` module registers itself by
 * exporting an `AreaSource` named `AREA`; no index to edit. Region content
 * (`content/regions/<id>/world/**`) and the engine fixtures are collected separately, so the
 * game never ships fixtures by accident: the fixture scene asks for them explicitly.
 */
import type { AreaSource } from '../../engine/world/format';

function collect(modules: Record<string, unknown>): Map<string, AreaSource> {
  const out = new Map<string, AreaSource>();
  for (const path of Object.keys(modules).sort()) {
    const mod = modules[path] as { AREA?: AreaSource } | undefined;
    const area = mod?.AREA;
    if (!area) continue;
    if (out.has(area.id)) throw new Error(`area "${area.id}" is defined twice (${path})`);
    out.set(area.id, area);
  }
  return out;
}

/** Areas authored under content/ (none until the region tracks land). */
export function contentAreaSources(): Map<string, AreaSource> {
  return collect(import.meta.glob('../../../content/**/*.area.ts', { eager: true }));
}

/** The engine fixtures (src/game/world/fixtures), loaded lazily so they stay out of the main chunk. */
export async function fixtureAreaSources(): Promise<Map<string, AreaSource>> {
  const loaders = import.meta.glob('./fixtures/*.area.ts');
  const entries = await Promise.all(
    Object.entries(loaders).map(async ([path, load]) => [path, await load()] as const),
  );
  return collect(Object.fromEntries(entries));
}
