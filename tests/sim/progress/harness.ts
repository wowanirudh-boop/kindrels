/**
 * A headless overworld on the real campaign content (track FIX-PROGRESS): the game's WorldSim
 * and WorldSystems over every region's areas, triggers, quests and travel items, as the play
 * loop wires them, with a recording UI. Battles are won at once by the fake launcher.
 */
import { CONTENT } from '../../../content';
import type { AreaId } from '../../../src/contracts/ids';
import type { FlagState, WorldState } from '../../../src/contracts/world';
import { createRng } from '../../../src/engine/rng';
import { initialWorldState, startExpedition } from '../../../src/engine/world/travel';
import { capabilitiesFrom } from '../../../src/engine/world/traversal';
import { campaignWorldInputs } from '../../../src/game/campaign/play';
import { SLICE_TRIGGERS, withSlicePlacements } from '../../../src/game/slice/world';
import { contentAreaSources } from '../../../src/game/world/areas';
import { AreaCache } from '../../../src/game/world/sim/areaCache';
import { NpcWalks } from '../../../src/game/world/sim/npcWalk';
import { type Intent, WorldSim } from '../../../src/game/world/sim/worldSim';
import { createFakeLauncher } from '../../../src/game/world/systems/launcher';
import { memoryHandle, memoryInventory } from '../../../src/game/world/systems/memory';
import type { WorldUi } from '../../../src/game/world/systems/ui';
import { WorldSystems } from '../../../src/game/world/systems/WorldSystems';

export const CAMPAIGN = campaignWorldInputs();
export const CACHE = new AreaCache(withSlicePlacements(CAMPAIGN.areaSources(contentAreaSources())));
export const lookup = (id: string) => CACHE.get(id);

export type Facing = 'up' | 'down' | 'left' | 'right';

export function overworld(
  region: string,
  start: { areaId: string; x: number; y: number; facing?: Facing },
  o: { flags?: FlagState; items?: string[] } = {},
) {
  let systems: WorldSystems | null = null;
  const said: string[] = [];
  const ui: WorldUi = {
    say: async (_s, lines) => void said.push(lines.join(' ')),
    choose: async (_s, lines) => {
      said.push(lines.join(' '));
      return 0;
    },
    toast: (t) => void said.push(`toast:${t}`),
  };
  const inventory = memoryInventory(o.items ?? []);
  const caps = () => capabilitiesFrom((id) => inventory.count(id) > 0, CAMPAIGN.travelItems);
  const sim: WorldSim = new WorldSim({
    lookup: CACHE.lookup,
    start: { facing: 'down', ...start, areaId: start.areaId as AreaId },
    caps,
    gateOpen: (g) => systems?.gateOpen(g, sim.area) ?? true,
    listeners: {
      stepEnd: (e) => systems?.onStepEnd(e),
      areaChange: (e) => systems?.onAreaChange(e),
      blocked: (e) => systems?.onBlocked(e),
    },
  });
  const launcher = createFakeLauncher(async () => undefined);
  const world0 = initialWorldState({ areaId: start.areaId as AreaId, x: start.x, y: start.y });
  let booked = world0;
  try {
    booked = startExpedition(world0, region as never);
  } catch {
    // An advanced region cannot be booked from a fresh save; moving inside it needs no booking.
  }
  const world = memoryHandle<WorldState>(booked);
  const flags = memoryHandle<FlagState>({ ...o.flags });
  const walks = new NpcWalks({
    lookup: CACHE.lookup,
    occupied: (area, x, y) => sim.blockedAt(area, x, y) || sim.occupies(area.meta.id, x, y),
    claim: (area, x, y) => sim.claimTile(area, x, y),
    release: (area, x, y) => sim.releaseTile(area, x, y),
  });
  systems = new WorldSystems({
    host: {
      lookup: CACHE.lookup,
      area: () => sim.area,
      player: () => ({ x: sim.x, y: sim.y, facing: sim.facing }),
      place: (a, x, y, f) => sim.place(a, x, y, f),
      fade: async () => undefined,
      wait: async () => undefined,
      hideObject: () => undefined,
      moveNpc: (id, path) => walks.move(sim.area.meta.id, id, path) ?? Promise.resolve(),
      faceNpc: (id, dir) => void walks.face(sim.area.meta.id, id, dir),
      npcAt: (x, y) => walks.at(sim.area.meta.id, x, y),
      npcPlace: (id) => walks.place(sim.area.meta.id, id),
      walkPlayer: (path) => new Promise((resolve) => sim.walkPath(path, resolve)),
      facePlayer: (dir) => sim.turn(dir),
    },
    ui,
    launcher: launcher.start,
    world,
    flags,
    inventory,
    rng: createRng(1),
    seed: 1,
    clock: { minuteOfDay: () => 12 * 60, day: () => 0, alwaysDay: () => true },
    habitats: [],
    triggers: [...CAMPAIGN.triggers, ...(SLICE_TRIGGERS as never[])],
    quests: CAMPAIGN.quests,
    travelItems: CAMPAIGN.travelItems,
    itemName: (id) => CONTENT.items.get(id)?.name ?? id,
  });
  const settle = async () => {
    for (let i = 0; i < 20; i++) await new Promise((r) => setTimeout(r, 0));
  };
  return {
    sim,
    systems,
    said,
    inventory,
    flags,
    caps,
    async face(dir: Facing) {
      sim.turn(dir);
    },
    async interact() {
      said.length = 0;
      systems?.interact();
      await settle();
      return [...said];
    },
    /** Walks one step (holding the direction until the step ends). */
    async step(dir: Facing) {
      let held = true;
      const intent = (): Intent => ({ dir: held ? dir : null, run: false });
      for (let i = 0; i < 200; i++) {
        sim.update(1000 / 60, intent);
        if (sim.moving) held = false;
        else if (!held) break;
      }
      held = false;
      await settle();
    },
  };
}
