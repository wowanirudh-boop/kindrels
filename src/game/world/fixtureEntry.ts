/**
 * Starts the overworld on the engine fixtures (`?scene=world-fixture`, optionally
 * `&area=<id>&x=<n>&y=<n>`; track FIX-MOVEMENT: `&alwaysRun=1` turns on "Always run",
 * `&exitPause=<ms>` the campaign's exit brake). Loaded on demand by main.ts, so fixtures stay out of the main chunk.
 */
import type Phaser from 'phaser';
import type { AreaId } from '../../contracts/ids';
import type { Capability } from '../../contracts/world';
import { fixtureAreaSources } from './areas';
import { AreaCache } from './sim/areaCache';
import { WORLD_SCENE_KEY, WorldScene, type WorldSceneData } from './WorldScene';

export const WORLD_FIXTURE_FLAG = 'world-fixture';
export const DEFAULT_FIXTURE_AREA = 'fx-meadow';

export async function startWorldFixture(game: Phaser.Game, params: URLSearchParams): Promise<void> {
  const cache = new AreaCache(await fixtureAreaSources());
  const areaId = params.get('area') ?? DEFAULT_FIXTURE_AREA;
  const area = cache.get(areaId);
  if (!area) throw new Error(`unknown fixture area "${areaId}"`);
  const num = (k: string, d: number) => {
    const v = Number(params.get(k));
    return params.has(k) && Number.isInteger(v) ? v : d;
  };
  const caps = new Set<Capability>();
  const data: WorldSceneData = {
    cache,
    start: {
      areaId: area.meta.id as AreaId,
      x: num('x', area.spawn.x),
      y: num('y', area.spawn.y),
      facing: area.spawn.facing,
    },
    caps: () => caps,
    ...(params.get('alwaysRun') === '1' ? { alwaysRun: () => true } : {}),
    ...(num('exitPause', 0) > 0 ? { exitPauseMs: num('exitPause', 0) } : {}),
  };
  const go = () => {
    for (const s of game.scene.getScenes(true)) game.scene.stop(s.scene.key);
    if (!game.scene.getScene(WORLD_SCENE_KEY)) game.scene.add(WORLD_SCENE_KEY, WorldScene, false);
    game.scene.start(WORLD_SCENE_KEY, data);
  };
  if (game.isBooted) go();
  else game.events.once('ready', go);
}
