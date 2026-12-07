/**
 * The playable Tidewater slice (track T21): the university hub, the travel desk, the gate and
 * the Tidewater areas, with T16's world systems. `?scene=slice`, with optional
 * `&area=<id>&x=<n>&y=<n>` (start elsewhere; a Tidewater start books the expedition first),
 * `&seed=<n>`, `&story=<scene id>` (play one story scene), `&hour=<0-23>`, `&day=<n>`, `&items=<id,id>` (items to start with) and
 * `&quiet=1` (the Hush Charm on: no wild encounters, for walking tests and screenshots).
 *
 * Saves are in memory and battles go to the fake launcher until the save flow and the battle
 * scene are wired into the world. Loaded on demand by main.ts, so it stays out of the main chunk.
 */
import type Phaser from 'phaser';
import { CONTENT } from '../../../content';
import { HUB_TRIGGERS, TIDEWATER_BOOKED_FLAG } from '../../../content/hub/world/scripts';
import { REGION_EXCAVATION } from '../../../content/items/excavation';
import { HUSH_CHARM_ID } from '../../../content/items/traversal';
import { TIDEWATER_HABITATS } from '../../../content/regions/tidewater/habitats/slice';
import { TIDEWATER_REGION } from '../../../content/regions/tidewater/region';
import { sliceSceneScript } from '../../../content/regions/tidewater/story';
import { TIDEWATER_TRIGGERS } from '../../../content/regions/tidewater/world/scripts';
import type { AreaId, ItemId } from '../../contracts/ids';
import type { FlagState, WorldState } from '../../contracts/world';
import { createRng } from '../../engine/rng';
import { initialWorldState, startExpedition } from '../../engine/world/travel';
import { capabilitiesFrom, type DigTable } from '../../engine/world/traversal';
import { contentAreaSources } from './areas';
import { AreaCache } from './sim/areaCache';
import { createKitUi } from './systems/kitUi';
import { createFakeLauncher } from './systems/launcher';
import { memoryHandle, memoryInventory } from './systems/memory';
import { installWorldSystemsTestApi } from './systems/testApi';
import { WorldSystems } from './systems/WorldSystems';
import { WORLD_SCENE_KEY, WorldScene, type WorldSceneData } from './WorldScene';

export const SLICE_SCENE_FLAG = 'slice';
export const SLICE_START_AREA = 'campus';
/** How long a fake battle lasts in the slice (ms). */
export const SLICE_BATTLE_MS = 600;
/** `&quiet=1` switches on the Hush Charm (encounter rate 0). */
const HUSH_CHARM = HUSH_CHARM_ID as ItemId;

/** A read-only window hook for the slice's browser checks. */
export interface SliceTestApi {
  world(): WorldState;
  flags(): FlagState;
  items(): Record<string, number>;
}

declare global {
  interface Window {
    __kindrelsSlice?: SliceTestApi;
  }
}

export async function startSlice(game: Phaser.Game, params: URLSearchParams): Promise<void> {
  const int = (k: string, d: number) => {
    const v = Number(params.get(k));
    return params.has(k) && Number.isInteger(v) ? v : d;
  };
  const cache = new AreaCache(contentAreaSources());
  const areaId = params.get('area') ?? SLICE_START_AREA;
  const area = cache.get(areaId);
  if (!area) throw new Error(`unknown area "${areaId}"`);
  const start = {
    areaId: area.meta.id as AreaId,
    x: int('x', area.spawn.x),
    y: int('y', area.spawn.y),
    facing: area.spawn.facing,
  };

  const seed = int('seed', 1) >>> 0;
  const hour = int('hour', 12);
  const day = int('day', 0);
  const flags = memoryHandle<FlagState>({});
  let world0 = initialWorldState(start);
  if (area.meta.regionId === TIDEWATER_REGION.id) {
    world0 = startExpedition(world0, TIDEWATER_REGION.id);
    flags.value[TIDEWATER_BOOKED_FLAG as never] = true;
  }
  const world = memoryHandle<WorldState>(world0);
  const inventory = memoryInventory((params.get('items') ?? '').split(',').filter(Boolean));
  const quiet = params.get('quiet') === '1';
  if (quiet) {
    inventory.add(HUSH_CHARM, 1);
    (inventory.active() as Set<ItemId>).add(HUSH_CHARM);
  }
  const story = params.get('story');
  const travelItems = TIDEWATER_REGION.travelItems;
  const caps = () => capabilitiesFrom((id) => inventory.count(id) > 0, travelItems);

  if (__TEST_HOOKS__ && typeof window !== 'undefined')
    window.__kindrelsSlice = {
      world: () => structuredClone(world.value),
      flags: () => ({ ...flags.value }),
      items: () => Object.fromEntries(inventory.items),
    };

  const data: WorldSceneData = {
    cache,
    start,
    caps,
    flags: () => flags.value,
    systems: (host) => {
      const launcher = createFakeLauncher((ms) => host.wait(ms), SLICE_BATTLE_MS);
      const systems = new WorldSystems({
        host,
        ui: createKitUi(),
        launcher: launcher.start,
        world,
        flags,
        inventory,
        rng: createRng(seed),
        seed,
        clock: { minuteOfDay: () => hour * 60, day: () => day, alwaysDay: () => false },
        habitats: TIDEWATER_HABITATS,
        triggers: [...HUB_TRIGGERS, ...TIDEWATER_TRIGGERS],
        travelItems,
        hushCharmId: HUSH_CHARM,
        itemName: (id) => CONTENT.items.get(id)?.name ?? id,
        digTable: () => REGION_EXCAVATION[TIDEWATER_REGION.id] as DigTable,
      });
      if (__TEST_HOOKS__) installWorldSystemsTestApi(systems, launcher.requests);
      if (__TEST_HOOKS__ && story) playSliceScene(systems, story);
      return systems;
    },
  };
  const go = () => {
    for (const s of game.scene.getScenes(true)) game.scene.stop(s.scene.key);
    if (!game.scene.getScene(WORLD_SCENE_KEY)) game.scene.add(WORLD_SCENE_KEY, WorldScene, false);
    game.scene.start(WORLD_SCENE_KEY, data);
  };
  if (game.isBooted) go();
  else game.events.once('ready', go);
}

/**
 * `&story=<scene id>` plays one chapter 0 or Tidewater scene once, for checks (track T22),
 * until the story runtime is wired into the world. The story's own commands do nothing here:
 * clues, regard and rival slots belong to the story runtime.
 */
function playSliceScene(systems: WorldSystems, id: string): void {
  const s = sliceSceneScript(id);
  if (!s) throw new Error(`unknown story scene "${id}"`);
  for (const name of ['story.clue', 'story.regard', 'story.rivalSlot'])
    systems.scripts.registerCommand(name, () => {});
  void systems.scripts.run(s.script, { region: s.region, source: `story:${id}` });
}
