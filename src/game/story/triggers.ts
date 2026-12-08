/**
 * Every region's story scenes as world triggers (track I7), the way Tidewater's are wired in
 * the slice: each fires at its hook in its own region's areas once its gate holds, so the whole
 * list can be registered at once and only the region the player is in ever fires. The standard
 * regions' arrivals lose their own first-partner block: since owner direction v0.63 every
 * region's three partners come from the regional welcome (src/game/slice/welcome.ts).
 */
import { canopyStoryTriggers } from '../../../content/regions/canopy/story';
import { firstWildsStoryTriggers } from '../../../content/regions/first-wilds/story';
import { fjordStoryTriggers } from '../../../content/regions/fjord/story';
import { ironCapitalStoryTriggers } from '../../../content/regions/iron-capital/story';
import { skyShelfStoryTriggers } from '../../../content/regions/sky-shelf/story';
import { starwellStoryTriggers } from '../../../content/regions/starwell/story';
import { terraceStoryTriggers } from '../../../content/regions/terrace/story';
import type { RegionId } from '../../contracts/ids';
import type { EventCmd } from '../../contracts/story';
import type { TriggerDef } from '../../engine/script';
import { STARTER_FLAG } from '../slice/game';
import { sliceStoryTriggers, withoutStarterOffer } from '../slice/story';
import { withChampionshipRegistrar } from './championship';
import { pipStoryTriggers } from './pipTriggers';

/**
 * One region's story triggers, as the game runs them: the championship scene's marker battle
 * runs the venue's registrar (`./championship`).
 */
export function regionStoryTriggers(regionId: RegionId | string): TriggerDef[] {
  return authoredStoryTriggers(regionId).map((t) => ({
    ...t,
    script: withChampionshipRegistrar(t.script as EventCmd[]) as TriggerDef['script'],
  }));
}

/** One region's story triggers as its track exports them. */
function authoredStoryTriggers(regionId: RegionId | string): TriggerDef[] {
  const o = { starterChosenFlag: STARTER_FLAG };
  const offer = <T extends { script: readonly unknown[] }>(ts: readonly T[]): TriggerDef[] =>
    ts.map((t) => ({ ...t, script: withoutStarterOffer(t.script as never) })) as unknown as TriggerDef[];
  switch (regionId) {
    case 'tidewater':
      return sliceStoryTriggers() as unknown as TriggerDef[];
    case 'terrace':
      return offer(terraceStoryTriggers(o));
    case 'starwell':
      return offer(starwellStoryTriggers(o));
    case 'fjord':
      return offer(fjordStoryTriggers(o));
    case 'canopy':
      return offer(canopyStoryTriggers(o));
    case 'sky-shelf':
      return skyShelfStoryTriggers() as unknown as TriggerDef[];
    case 'iron-capital':
      return ironCapitalStoryTriggers() as unknown as TriggerDef[];
    case 'first-wilds':
      return firstWildsStoryTriggers() as unknown as TriggerDef[];
    default:
      return [];
  }
}

const ALL: readonly RegionId[] = [
  'tidewater',
  'terrace',
  'starwell',
  'fjord',
  'canopy',
  'sky-shelf',
  'iron-capital',
  'first-wilds',
] as RegionId[];

/** Every region's story triggers (each bound to its own region's areas). */
export function gameStoryTriggers(): TriggerDef[] {
  // Pip's thread (track STORY2) plays after the scenes it follows.
  return [...ALL.flatMap(regionStoryTriggers), ...pipStoryTriggers()];
}
