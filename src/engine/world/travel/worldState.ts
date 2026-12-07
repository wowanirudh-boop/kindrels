/**
 * The `world` save slice's data (`WorldState`, src/contracts/world.ts): a fresh state and a
 * structural check. The slice definition itself is the game's (src/game/world/worldSlice.ts).
 */
import { REGION_STATUSES } from '../../../contracts/bands';
import { type AreaId, CONTENT_ID_PATTERN, isRegionId } from '../../../contracts/ids';
import type { RegionState, WorldState } from '../../../contracts/world';
import { DIRECTIONS } from '../format';

export function initialWorldState(start: {
  areaId: AreaId;
  x: number;
  y: number;
  facing?: WorldState['position']['facing'];
}): WorldState {
  return {
    regions: {},
    activeRegion: null,
    position: { areaId: start.areaId, x: start.x, y: start.y, facing: start.facing ?? 'down' },
    respawn: start.areaId,
    gameDay: 0,
    quests: {},
  };
}

const isRecord = (x: unknown): x is Record<string, unknown> =>
  typeof x === 'object' && x !== null && !Array.isArray(x);
const isNat = (x: unknown): x is number => Number.isSafeInteger(x) && (x as number) >= 0;
const isId = (x: unknown): x is string => typeof x === 'string' && CONTENT_ID_PATTERN.test(x);

function isRegionState(x: unknown): x is RegionState {
  if (!isRecord(x)) return false;
  const band = x.band;
  return (
    (REGION_STATUSES as readonly unknown[]).includes(x.status) &&
    isNat(x.completedAtEntry) &&
    isRecord(band) &&
    isNat(band.lo) &&
    isNat(band.hi) &&
    (band.lo as number) <= (band.hi as number) &&
    Array.isArray(x.visitedAreas) &&
    x.visitedAreas.every(isId)
  );
}

export function isWorldState(x: unknown): x is WorldState {
  if (!isRecord(x)) return false;
  const { regions, activeRegion, position, respawn, gameDay, quests } = x;
  if (!isRecord(regions)) return false;
  let active = 0;
  for (const [k, v] of Object.entries(regions)) {
    if (!isRegionId(k) || !isRegionState(v)) return false;
    if (v.status === 'active') {
      active++;
      if (activeRegion !== k) return false;
    }
  }
  if (active > 1) return false;
  if (activeRegion !== null && !(typeof activeRegion === 'string' && isRegionId(activeRegion))) return false;
  if (activeRegion !== null && active !== 1) return false;
  if (!isRecord(position)) return false;
  if (!isId(position.areaId) || !Number.isSafeInteger(position.x) || !Number.isSafeInteger(position.y))
    return false;
  if (!(DIRECTIONS as readonly unknown[]).includes(position.facing)) return false;
  if (!isId(respawn) || !isNat(gameDay)) return false;
  if (!isRecord(quests)) return false;
  return Object.entries(quests).every(([k, v]) => isId(k) && isNat(v));
}
