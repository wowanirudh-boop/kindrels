/**
 * The stub playthrough driver (S1 acceptance): plays the whole story in a given standard
 * region order, winning every battle and taking the first option of every choice. In each
 * place it plays every eligible scene until none is left, then travels on: the five standard
 * regions in the given order, then the advanced regions in play order, returning to the hub
 * between expeditions. It reports where the story stalls and which objectives never closed.
 */
import type { RegionId, SceneId } from '../../contracts/ids';
import { evalFlagExpr } from './flagExpr';
import type { Objective } from './objectives';
import {
  newStoryState,
  type StoryContext,
  type StoryEngine,
  type StoryEvent,
  type StoryHost,
} from './runtime';

export interface StuckReport {
  where: RegionId | 'hub';
  reason: string;
  objective: Objective | null;
}

export interface PlaythroughResult {
  reachedEpilogue: boolean;
  stuck: StuckReport | null;
  events: StoryEvent[];
  context: StoryContext;
  /** Objectives that were active at some point and are not done at the end. */
  objectivesLeftOpen: string[];
  /** Chapter scenes that never played (their gate was false when the chapter ran). */
  chapterScenesUnplayed: SceneId[];
}

/** A host that wins every battle and takes the first option. */
export function stubHost(events: StoryEvent[]): StoryHost {
  return {
    choose: () => 0,
    battle: () => 'won',
    event: (e) => events.push(e),
  };
}

export function playthrough(engine: StoryEngine, standardOrder: readonly RegionId[]): PlaythroughResult {
  const data = engine.data;
  if (
    standardOrder.length !== data.standardRegions.length ||
    !data.standardRegions.every((r) => standardOrder.includes(r))
  )
    throw new Error(`the order must list each standard region once: ${standardOrder.join(', ')}`);

  const events: StoryEvent[] = [];
  const host = stubHost(events);
  const ctx: StoryContext = { flags: {}, story: newStoryState(), count: 0, location: 'hub', index: null };
  const seenActive = new Set<string>();
  const track = () => {
    const o = engine.objective(ctx);
    if (o) seenActive.add(o.id);
    return o;
  };
  const finish = (stuck: StuckReport | null): PlaythroughResult => {
    const view = engine.view(ctx);
    const objectivesLeftOpen = data.objectives
      .filter((o) => seenActive.has(o.id) && !evalFlagExpr(o.done, view))
      .map((o) => o.id);
    const chapterScenesUnplayed = data.chapters
      .filter((c) => ctx.story.chaptersSeen.includes(c.chapter))
      .flatMap((c) => c.sceneIds)
      .filter((id) => !engine.isSeen(ctx, id));
    return {
      reachedEpilogue: engine.isEpilogueSeen(ctx),
      stuck,
      events,
      context: ctx,
      objectivesLeftOpen,
      chapterScenesUnplayed,
    };
  };

  let standardDone = 0;
  engine.enterHub(ctx, host);
  for (const region of [...standardOrder, ...data.advancedRegions]) {
    if (!track()) return finish({ where: 'hub', reason: 'no objective before travelling', objective: null });
    const standard = data.standardRegions.includes(region);
    engine.enterRegion(ctx, region, standard ? standardDone + 1 : null);
    track();
    for (;;) {
      const next = engine.eligibleScenes(ctx)[0];
      if (!next) break;
      if (engine.playScene(ctx, next.id, host) !== 'played')
        return finish({ where: region, reason: `scene "${next.id}" did not finish`, objective: track() });
      track();
    }
    if (!engine.isRegionStoryDone(ctx, region))
      return finish({
        where: region,
        reason: 'no scene left to play and the region is not done',
        objective: track(),
      });
    ctx.count++;
    if (standard) standardDone++;
    engine.enterHub(ctx, host);
    track();
  }
  if (!engine.isEpilogueSeen(ctx))
    return finish({
      where: 'hub',
      reason: 'every region is done but the epilogue has not played',
      objective: track(),
    });
  return finish(null);
}
