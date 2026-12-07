/**
 * The playable slice (tracks T21, R1–R8): the university hub, the travel desk, the gates and
 * all eight region worlds, with T16's world systems. `?scene=slice`, with optional
 * `&area=<id>&x=<n>&y=<n>` (start elsewhere; a start inside a region books its expedition first),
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
import { CANOPY_HABITATS } from '../../../content/regions/canopy/habitats/stand-ins';
import { CANOPY_REGION } from '../../../content/regions/canopy/region';
import { CANOPY_TRIGGERS } from '../../../content/regions/canopy/world/scripts';
import { FIRST_WILDS_HABITATS } from '../../../content/regions/first-wilds/habitats/first-wilds';
import { FIRST_WILDS_REGION } from '../../../content/regions/first-wilds/region';
import { FJORD_HABITATS } from '../../../content/regions/fjord/habitats/habitats';
import { FJORD_REGION } from '../../../content/regions/fjord/region';
import { FJORD_TRIGGERS } from '../../../content/regions/fjord/world/scripts';
import { IRON_CAPITAL_HABITATS } from '../../../content/regions/iron-capital/habitats/habitats';
import { IRON_CAPITAL_REGION } from '../../../content/regions/iron-capital/region';
import { SKY_SHELF_HABITATS } from '../../../content/regions/sky-shelf/habitats/sky-shelf';
import { SKY_SHELF_REGION } from '../../../content/regions/sky-shelf/region';
import { STARWELL_HABITATS } from '../../../content/regions/starwell/habitats/stand-ins';
import { STARWELL_REGION } from '../../../content/regions/starwell/region';
import { STARWELL_TRIGGERS } from '../../../content/regions/starwell/world/scripts';
import { TERRACE_HABITATS } from '../../../content/regions/terrace/habitats/terrace';
import { TERRACE_REGION } from '../../../content/regions/terrace/region';
import { TERRACE_TRIGGERS } from '../../../content/regions/terrace/world/scripts';
import { TIDEWATER_HABITATS } from '../../../content/regions/tidewater/habitats/tidewater';
import { TIDEWATER_REGION } from '../../../content/regions/tidewater/region';
import { sliceSceneScript } from '../../../content/regions/tidewater/story';
import { TIDEWATER_TRIGGERS } from '../../../content/regions/tidewater/world/scripts';
import type { AreaId, ItemId } from '../../contracts/ids';
import type { FlagState, RegionDef, WorldState } from '../../contracts/world';
import { createRng } from '../../engine/rng';
import { initialWorldState, regionStatus, startExpedition } from '../../engine/world/travel';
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

/**
 * The eight region worlds (tracks R1–R8): a start area inside one of them books that region's
 * expedition, and every region's habitats, item counters and travel items are live, so
 * `&area=<id>` works in any region. Story hooks stay unwired (story tracks).
 */
const SLICE_REGIONS: readonly RegionDef[] = [
  TIDEWATER_REGION,
  TERRACE_REGION,
  STARWELL_REGION,
  FJORD_REGION,
  CANOPY_REGION,
  SKY_SHELF_REGION,
  IRON_CAPITAL_REGION,
  FIRST_WILDS_REGION,
];
const SLICE_HABITATS = [
  ...TIDEWATER_HABITATS,
  ...TERRACE_HABITATS,
  ...STARWELL_HABITATS,
  ...FJORD_HABITATS,
  ...CANOPY_HABITATS,
  ...SKY_SHELF_HABITATS,
  ...IRON_CAPITAL_HABITATS,
  ...FIRST_WILDS_HABITATS,
];
const SLICE_TRIGGERS = [
  ...HUB_TRIGGERS,
  ...TIDEWATER_TRIGGERS,
  ...TERRACE_TRIGGERS,
  ...STARWELL_TRIGGERS,
  ...FJORD_TRIGGERS,
  ...CANOPY_TRIGGERS,
];
/** Every region's travel items, once per item (the regions share the traversal item ids). */
const SLICE_TRAVEL_ITEMS: RegionDef['travelItems'] = [
  ...new Map(
    SLICE_REGIONS.flatMap((r) => r.travelItems).map((t) => [`${t.itemId}:${t.capability}`, t]),
  ).values(),
];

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
  const startRegion = SLICE_REGIONS.find((r) => r.id === area.meta.regionId);
  // A fresh save can book only a standard region; an advanced one stays locked until the five
  // standard regions are complete, so a start there renders the area with no expedition.
  if (startRegion && regionStatus(world0, startRegion.id) === 'available') {
    world0 = startExpedition(world0, startRegion.id);
    if (startRegion === TIDEWATER_REGION) flags.value[TIDEWATER_BOOKED_FLAG as never] = true;
  }
  const world = memoryHandle<WorldState>(world0);
  const inventory = memoryInventory((params.get('items') ?? '').split(',').filter(Boolean));
  const quiet = params.get('quiet') === '1';
  if (quiet) {
    inventory.add(HUSH_CHARM, 1);
    (inventory.active() as Set<ItemId>).add(HUSH_CHARM);
  }
  const story = params.get('story');
  const travelItems = SLICE_TRAVEL_ITEMS;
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
        habitats: SLICE_HABITATS,
        triggers: SLICE_TRIGGERS,
        travelItems,
        hushCharmId: HUSH_CHARM,
        itemName: (id) => CONTENT.items.get(id)?.name ?? id,
        digTable: (id) => {
          const regionId = cache.get(id)?.meta.regionId;
          return REGION_EXCAVATION[
            (SLICE_REGIONS.find((r) => r.id === regionId) ?? TIDEWATER_REGION).id
          ] as DigTable;
        },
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
