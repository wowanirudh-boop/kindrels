/**
 * World systems on T6's fixture areas, for the browser checks and for trying the systems out:
 * `?scene=world-fixture&systems=<seed>`, with optional `&hour=<0-23>`, `&day=<n>`,
 * `&items=<id,id>` (travel items to start with). Battles go to the fake launcher. Loaded on
 * demand by the world scene, so it stays out of the main chunk.
 */

import type { FlagState, WorldState } from '../../../contracts/world';
import { createRng } from '../../../engine/rng';
import { initialWorldState, startExpedition } from '../../../engine/world/travel';
import { FIXTURE_HABITATS, FIXTURE_QUESTS, FIXTURE_TRANSPORT, FIXTURE_TRIGGERS } from './fixtureData';
import type { WorldSystemsHook } from './host';
import { createKitUi } from './kitUi';
import { createFakeLauncher } from './launcher';
import { memoryHandle, memoryInventory } from './memory';
import { installWorldSystemsTestApi } from './testApi';
import { type WorldHost, WorldSystems } from './WorldSystems';

/** How long the fake launcher's "battle" lasts in the fixture (ms). */
export const FIXTURE_BATTLE_MS = 600;

export function createFixtureSystems(host: WorldHost, params: URLSearchParams): WorldSystemsHook {
  const int = (k: string, d: number) => {
    const v = Number(params.get(k));
    return params.has(k) && Number.isInteger(v) ? v : d;
  };
  const seed = int('systems', 0) >>> 0;
  const hour = int('hour', 12);
  const day = int('day', 0);
  const area = host.area();
  const p = host.player();
  const start = initialWorldState({ areaId: area.meta.id as never, x: p.x, y: p.y, facing: p.facing });
  const world = memoryHandle<WorldState>(startExpedition(start, 'tidewater'));
  const items = (params.get('items') ?? '').split(',').filter(Boolean);
  const launcher = createFakeLauncher((ms) => host.wait(ms), FIXTURE_BATTLE_MS);
  const systems = new WorldSystems({
    host,
    ui: createKitUi(),
    launcher: launcher.start,
    world,
    flags: memoryHandle<FlagState>({}),
    inventory: memoryInventory(items),
    rng: createRng(seed),
    seed,
    clock: { minuteOfDay: () => hour * 60, day: () => day, alwaysDay: () => false },
    habitats: FIXTURE_HABITATS,
    triggers: FIXTURE_TRIGGERS,
    quests: FIXTURE_QUESTS,
    transport: FIXTURE_TRANSPORT,
  });
  installWorldSystemsTestApi(systems, launcher.requests);
  return systems;
}
