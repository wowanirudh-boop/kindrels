/**
 * Town building helpers for the Terrace Highlands (track TOWNLIFE-terrace). The towns are drawn
 * by hand, buildings included, in each town's `ground` layer; these helpers only derive what
 * follows from the drawing, so a town file stays a picture:
 *
 * - `roofsOver(ground)`: the overhead layer. Every building wall gets its roof, except the
 *   bottom row of each building, so the facade and its door stay visible (as `withServices`
 *   in `content/_lib/services.ts` does for the shared 5 × 4 buildings).
 * - `serviceDoors(...)`: the mending house and store door warps, with the ids, interiors and
 *   signs the shared services use (`SERVICE_DOOR`, `mendingHouseId`, `storeId`), so the
 *   healer, the clerk, fast travel and the respawn work as in every other region. Unlike
 *   `withServices`, the buildings may have any footprint; the door is still on the bottom row
 *   and opens south, where fast travel lands.
 * - `homeDoor(...)`: the door warp of any other enterable building (a home, a workshop, a
 *   landmark), into its interior's `entrance` warp.
 */

import type { AreaObjectSource, WarpSource } from '../../../../src/contracts/area';
import { mendingHouseId, SERVICE_DOOR, SERVICE_ENTRANCE, storeId } from '../../../_lib/services';

/** Building wall characters → the roof drawn over them (`legend.ts`). */
const ROOF_OF: Readonly<Record<string, string>> = {
  H: 'r',
  G: 'r',
  K: 'r',
  j: 'r',
  L: 'r',
  R: '^',
  E: '=',
};
/** Doors a building's facade may hold. */
const DOORS = new Set(['D', '!']);

/** The overhead layer for a hand-drawn ground: roofs over every building but its front row. */
export function roofsOver(ground: readonly string[]): string[] {
  const rows = ground.map((r) => [...r]);
  return rows.map((row, y) =>
    row
      .map((ch, x) => {
        const roof = ROOF_OF[ch];
        if (!roof) return ' ';
        const below = rows[y + 1]?.[x] ?? '';
        return below === ch || DOORS.has(below) ? roof : ' ';
      })
      .join(''),
  );
}

export interface DoorSpot {
  /** The door tile (on the building's bottom row). */
  x: number;
  y: number;
  /** Where the building's sign stands (default: the tile right of the front step). */
  sign?: { x: number; y: number };
}

/**
 * The mending house's and the store's door warps and signs, for a town whose buildings are
 * drawn on its map (doors `!`, `legend.ts`).
 */
export function serviceDoors(
  town: { id: string; name: string },
  care: DoorSpot,
  store: DoorSpot,
): { warps: WarpSource[]; signs: AreaObjectSource[] } {
  const warps: WarpSource[] = [
    {
      id: SERVICE_DOOR.care,
      x: care.x,
      y: care.y,
      to: { areaId: mendingHouseId(town.id), warpId: SERVICE_ENTRANCE },
      exit: 'down',
    },
    {
      id: SERVICE_DOOR.store,
      x: store.x,
      y: store.y,
      to: { areaId: storeId(town.id), warpId: SERVICE_ENTRANCE },
      exit: 'down',
    },
  ];
  const at = (d: DoorSpot) => d.sign ?? { x: d.x + 1, y: d.y + 1 };
  const signs: AreaObjectSource[] = [
    {
      kind: 'sign',
      id: 'mending-house-sign',
      ...at(care),
      text: `${town.name} mending house. Free rest for every Kindrel.`,
    },
    {
      kind: 'sign',
      id: 'store-house-sign',
      ...at(store),
      text: `${town.name} store. Orbs, salves and charms.`,
    },
  ];
  return { warps, signs };
}

/** The door warp of an enterable building into its interior (`entrance`, `./rooms.ts`). */
export function homeDoor(id: string, x: number, y: number, interior: string): WarpSource {
  return { id, x, y, to: { areaId: interior, warpId: SERVICE_ENTRANCE }, exit: 'down' };
}
