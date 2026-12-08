/**
 * The regional starter trios (owner direction v0.63; track STARTERS-DATA): every region's
 * `content/regions/<r>/starters.ts`, read by path so the tests need no region-pack wiring.
 */
import type { FormId, RegionId } from '../../src/contracts/ids';

export interface RegionStarters {
  regionId: RegionId;
  level: number;
  choices: readonly FormId[];
}

const mods = import.meta.glob('../../content/regions/*/starters.ts', { eager: true }) as Record<
  string,
  { STARTERS?: { regionId: string; level: number; choices: readonly string[] } }
>;

/** The region folder a glob path names. */
const folderOf = (path: string): string => /\/regions\/([^/]+)\/starters\.ts$/.exec(path)?.[1] ?? '';

/** Every region's trio, keyed by the folder it was read from (the region id). */
export const REGION_STARTERS: ReadonlyMap<string, RegionStarters> = new Map(
  Object.entries(mods).flatMap(([path, mod]) =>
    mod.STARTERS
      ? [
          [
            folderOf(path),
            {
              regionId: mod.STARTERS.regionId as RegionId,
              level: mod.STARTERS.level,
              choices: mod.STARTERS.choices as readonly FormId[],
            },
          ] as const,
        ]
      : [],
  ),
);
