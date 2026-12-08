/**
 * Town services (track WD-CORE, owner direction v0.62): the rules every region's towns must meet.
 *
 * (a) Every town (an area of kind `town` that holds a healer, or has a mending house door) has an
 *     enterable mending house and store (`content/_lib/services.ts`): a door on the town map,
 *     an interior behind it, and inside it the healer (who heals and makes the house the respawn
 *     point) or the clerk, standing at the counter where the player can talk to them. No healer
 *     or clerk is left standing outdoors.
 * (c) The first town reached from the hub arch (the region's `hubArea`) has no hall.
 *
 * Regions not yet converted run under `it.fails`, so a region that starts to pass fails the run
 * until it is taken off its list: region tracks remove their region when they convert it
 * (`planning/wd-core/HOWTO.md`).
 */
import { describe, expect, it } from 'vitest';
import { mendingHouseId, SERVICE_DOOR, SERVICE_NPCS, storeId } from '../../../content/_lib/services';
import { TOWN_HEAL_COMMAND } from '../../../content/_lib/townsfolk';
import type { AreaId, RegionId } from '../../../src/contracts/ids';
import type { Capability } from '../../../src/contracts/world';
import type { CompiledArea } from '../../../src/engine/world/format';
import { floodFill } from '../../../src/engine/world/validate/reach';
import { regionPacks } from '../../../src/game/campaign/regions';
import { allAreas } from './allAreas';

/** Regions whose towns still have outdoor healers and shops (rule a). Remove a region once converted. */
const SERVICES_NOT_YET: readonly string[] = [
  'canopy',
  'first-wilds',
  'fjord',
  'iron-capital',
  'sky-shelf',
  'starwell',
  'terrace',
];

/** Regions whose hub-arch town still has a hall (rule c). Remove a region once fixed. */
const HALL_IN_FIRST_TOWN: readonly string[] = [];

const ALL_CAPS = new Set<Capability>(['water', 'climb', 'light', 'sand', 'dig', 'dive']);
const areas = allAreas();
const area = (id: string) => areas.get(id as AreaId);
const NEAR = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
] as const;

type Trigger = {
  areaId?: unknown;
  target?: unknown;
  on?: unknown;
  role?: unknown;
  script: readonly unknown[];
};
const cmds = (t: Trigger) => t.script as readonly { cmd?: string; [k: string]: unknown }[];

/** Tiles of `a` the player can reach from its spawn, inside the area. */
function reachedIn(a: CompiledArea): Set<number> {
  const id = a.meta.id as AreaId;
  return (
    floodFill({ areaId: id, x: a.spawn.x, y: a.spawn.y }, areas, ALL_CAPS, (x) => x.meta.id === id).get(id) ??
    new Set()
  );
}

/** Whether a person at (x, y) can be talked to: a reached tile next to them. */
const talkable = (a: CompiledArea, reached: Set<number>, x: number, y: number) =>
  NEAR.some(([dx, dy]) => reached.has((y + dy) * a.width + x + dx));

interface TownCheck {
  town: string;
  problems: string[];
}

/** Rule (a) for one town: the problems found (empty when it passes). */
function checkTown(town: CompiledArea, triggers: readonly Trigger[]): string[] {
  const id = town.meta.id;
  const out: string[] = [];
  const outdoors = triggers.filter((t) => t.areaId === id && (t.role === 'healer' || t.role === 'shop'));
  for (const t of outdoors) out.push(`${String(t.role)} "${String(t.target)}" stands outdoors`);
  const reachedTown = reachedIn(town);
  for (const [kind, inside, npc, role] of [
    ['care', mendingHouseId(id), SERVICE_NPCS.healer, 'healer'],
    ['store', storeId(id), SERVICE_NPCS.clerk, 'shop'],
  ] as const) {
    const door = town.warps.find((w) => w.id === SERVICE_DOOR[kind]);
    if (!door || door.to.areaId !== inside) {
      out.push(`no ${kind} door into ${inside}`);
      continue;
    }
    if (!talkable(town, reachedTown, door.x, door.y)) out.push(`${kind} door cannot be reached`);
    const room = area(inside);
    if (!room) {
      out.push(`no area ${inside}`);
      continue;
    }
    if (room.meta.kind !== 'interior') out.push(`${inside} is not an interior`);
    const back = room.warps.find((w) => w.to.areaId === id && w.to.warpId === SERVICE_DOOR[kind]);
    if (!back) out.push(`${inside} has no door back out`);
    const t = triggers.find((x) => x.areaId === inside && x.target === npc && x.role === role);
    if (!t) {
      out.push(`${inside}: no ${role} trigger on "${npc}"`);
      continue;
    }
    const o = room.objects.find((x) => x.kind === 'npc' && x.id === npc);
    if (!o) out.push(`${inside}: no NPC "${npc}"`);
    else if (!talkable(room, reachedIn(room), o.x, o.y)) out.push(`${inside}: "${npc}" cannot be reached`);
    if (role === 'healer') {
      if (!cmds(t).some((c) => c.cmd === TOWN_HEAL_COMMAND)) out.push(`${inside}: the healer does not heal`);
      if (!cmds(t).some((c) => c.cmd === 'setRespawn' && c.area === inside))
        out.push(`${inside}: the healer does not set the respawn to the house`);
    } else if (!cmds(t).some((c) => c.cmd === 'shop' && c.shop === id))
      out.push(`${inside}: the clerk does not open the town's shop`);
  }
  return out;
}

const packs = regionPacks();
const REGIONS = [...packs.keys()].sort() as RegionId[];

/** The towns of a region rule (a) covers. */
function townsOf(region: RegionId): CompiledArea[] {
  const triggers = (packs.get(region)?.triggers ?? []) as readonly Trigger[];
  const healerAreas = new Set(triggers.filter((t) => t.role === 'healer').map((t) => String(t.areaId)));
  return [...areas.values()].filter(
    (a) =>
      a.meta.regionId === region &&
      a.meta.kind === 'town' &&
      (healerAreas.has(a.meta.id) || a.warps.some((w) => w.id === SERVICE_DOOR.care)),
  );
}

describe('town services (rule a)', () => {
  it('lists only real regions as not yet converted', () => {
    for (const r of [...SERVICES_NOT_YET, ...HALL_IN_FIRST_TOWN]) expect(REGIONS).toContain(r);
  });

  for (const region of REGIONS) {
    const run = SERVICES_NOT_YET.includes(region) ? it.fails : it;
    run(`${region}: every town has a mending house and a store, with the healer and clerk inside`, () => {
      const triggers = (packs.get(region)?.triggers ?? []) as readonly Trigger[];
      const towns = townsOf(region);
      expect(towns.length, `${region} has no towns`).toBeGreaterThan(0);
      const results: TownCheck[] = towns.map((t) => ({ town: t.meta.id, problems: checkTown(t, triggers) }));
      expect(results.filter((r) => r.problems.length > 0)).toEqual([]);
    });
  }
});

describe('the first town past the hub arch (rule c)', () => {
  for (const region of REGIONS) {
    const run = HALL_IN_FIRST_TOWN.includes(region) ? it.fails : it;
    run(`${region}: has no hall`, () => {
      const first = packs.get(region)?.def.hubArea;
      expect(first, region).toBeDefined();
      const a = area(String(first));
      expect(a, String(first)).toBeDefined();
      const halls = (a?.warps ?? []).filter((w) => area(w.to.areaId)?.meta.kind === 'hall');
      expect(halls.map((w) => w.to.areaId)).toEqual([]);
      expect(a?.meta.kind).not.toBe('hall');
    });
  }
});
