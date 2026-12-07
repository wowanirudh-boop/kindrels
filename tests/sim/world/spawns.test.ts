/**
 * Every person stands on ground (track TOWNS2): each NPC object in every hub and region map, and
 * each trainer placement the region loader reads, sits inside its area on a tile with no SOLID,
 * WATER or CLIMB flag, alone on that tile. Two layouts are deliberate and checked separately:
 * a clerk standing in a counter or desk row is served across it (Stiltmoor's boatwright), and an
 * NPC id that names a thing (a tent, an inscription) is a marker, not a person. Either way a
 * walkable tile must lie next to it, so the player can reach it.
 */
import { describe, expect, it } from 'vitest';
import { IRON_CAPITAL_HALL_DEFS } from '../../../content/regions/iron-capital/trainers/halls';
import type { AreaId } from '../../../src/contracts/ids';
import { TILE_FLAGS } from '../../../src/engine/world/format';
import { regionPacks } from '../../../src/game/campaign/regions';
import { isPerson } from '../../../src/game/world/render/actors/resolve';
import { allAreas } from './allAreas';

const BLOCKED = TILE_FLAGS.SOLID | TILE_FLAGS.WATER | TILE_FLAGS.CLIMB;
const areas = allAreas();
/** Tiles a clerk may stand in, served across by the player. */
const SERVICE_TILES = new Set(['counter', 'desk']);
const NEIGHBOURS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
] as const;

function problem(areaId: string, x: number, y: number, who: string): string | null {
  const a = areas.get(areaId as AreaId);
  if (!a) return `${who}: no area "${areaId}"`;
  if (x < 0 || y < 0 || x >= a.width || y >= a.height) return `${who}: (${x},${y}) is outside ${areaId}`;
  const f = a.flags[y * a.width + x] ?? 0;
  if (f & BLOCKED)
    return `${who}: (${x},${y}) in ${areaId} is not walkable ground (${a.tiles[(a.ground[y * a.width + x] ?? 0)]?.key})`;
  return null;
}

describe('every NPC and trainer spawn', () => {
  it('puts each NPC object on walkable ground', () => {
    const issues: string[] = [];
    for (const a of areas.values())
      for (const o of a.objects) {
        if (o.kind !== 'npc') continue;
        const key = a.tiles[a.ground[o.y * a.width + o.x] ?? 0]?.key ?? '';
        if (SERVICE_TILES.has(key) || !isPerson(o.id)) {
          const open = NEIGHBOURS.some(([dx, dy]) => problem(a.meta.id, o.x + dx, o.y + dy, '') === null);
          if (!open) issues.push(`npc ${o.id}: no walkable tile next to (${o.x},${o.y}) in ${a.meta.id}`);
          continue;
        }
        const p = problem(a.meta.id, o.x, o.y, `npc ${o.id}`);
        if (p) issues.push(p);
      }
    expect(issues).toEqual([]);
  });

  it('puts each placed trainer on walkable ground, alone on the tile', () => {
    const issues: string[] = [];
    for (const pack of regionPacks().values())
      for (const t of pack.placements) {
        if (t.x === undefined || t.y === undefined) continue; // the game picks a free tile
        const p = problem(t.areaId, t.x, t.y, `trainer ${t.trainerId}`);
        if (p) issues.push(p);
        const a = areas.get(t.areaId as AreaId);
        // A placement with `npcId` is that NPC (Moreno at the prospector boss), not a second figure.
        const other = a?.objects.find(
          (o) => o.x === t.x && o.y === t.y && o.id !== t.trainerId && o.id !== t.npcId,
        );
        if (other)
          issues.push(`trainer ${t.trainerId}: shares (${t.x},${t.y}) in ${t.areaId} with ${other.id}`);
      }
    expect(issues).toEqual([]);
  });
});

describe('Iron Capital hall interiors', () => {
  it('are tinted with the theme of the T24 hall that stands in them', () => {
    for (const h of IRON_CAPITAL_HALL_DEFS) {
      const a = areas.get(h.areaId);
      const theme = String(h.id)
        .replace(/^iron-capital-/, '')
        .replace(/^hall-/, '');
      expect(a, h.areaId).toBeDefined();
      expect(
        a?.tiles.some((t) => t.key === `hall-wall-${theme}`),
        `${h.areaId}: ${theme}`,
      ).toBe(true);
    }
  });
});
