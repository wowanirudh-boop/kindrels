/**
 * Exploration EP (design document §12 v0.21, v0.51; track EVO). EP comes from battles and from
 * active exploration, never from time: walking (1 EP per 300 steps, at most 10 per area per
 * region visit) and first discoveries (a new area 4, a hidden habitat 12, a first dig 2), the
 * amounts of the engine's `EXPLORATION_EP`. Every party Kindrel gains the EP. The walking
 * tracker resets when the player enters a region, as the engine's `stepEp` expects, and is kept
 * in the save (the trainer slice's `explore` field), so a reload does not reset the per-area cap.
 *
 * The world's `step`, `discover` and `enterRegion` events come in through `sink`; each gain
 * is reported through `notify`, with the Kindrels it made ready to evolve, so the game can
 * show it (a toast) and offer the evolution (v0.24).
 */
import type { KindrelUid } from '../../contracts/ids';
import type { WorldEvents } from '../../contracts/world';
import { discoveryEp, newWalkTracker, stepEp, type WalkTracker } from '../../engine/progression/ep/ep';

const isCounts = (x: unknown): boolean =>
  typeof x === 'object' &&
  x !== null &&
  !Array.isArray(x) &&
  Object.values(x).every((v) => typeof v === 'number' && Number.isFinite(v) && v >= 0);

/** A stored walking tracker is well formed. */
export function isWalkTracker(x: unknown): x is WalkTracker {
  if (typeof x !== 'object' || x === null) return false;
  const t = x as Partial<WalkTracker>;
  return isCounts(t.carry) && isCounts(t.given);
}

/** What the tracker needs from the game. */
export interface ExplorationEpGame {
  hasStarter(): boolean;
  gainExplorationEp(ep: number): KindrelUid[];
  /** The saved walking tracker; without it the tracker lives only in memory. */
  readonly walk?: { get(): WalkTracker; set(t: WalkTracker): void };
}

export interface ExplorationGain {
  ep: number;
  source: 'walk' | 'discovery';
  /** Party Kindrels that became ready to evolve with this gain. */
  readyNow: KindrelUid[];
}

export type ExplorationSink = {
  step(e: WorldEvents['step']): void;
  discover(e: WorldEvents['discover']): void;
  enterRegion(e: WorldEvents['enterRegion']): void;
};

/** The line shown for a gain. */
export function explorationEpText(g: Pick<ExplorationGain, 'ep' | 'source'>): string {
  return g.source === 'walk'
    ? `Your team gained ${g.ep} EP exploring.`
    : `Your team gained ${g.ep} EP from a discovery.`;
}

export function explorationEp(
  game: ExplorationEpGame,
  notify: (g: ExplorationGain) => void,
): ExplorationSink {
  let memory: WalkTracker = game.walk?.get() ?? newWalkTracker();
  const tracker = () => game.walk?.get() ?? memory;
  const setTracker = (t: WalkTracker) => {
    memory = t;
    game.walk?.set(t);
  };
  const give = (ep: number, source: ExplorationGain['source']) => {
    if (!(ep > 0) || !game.hasStarter()) return;
    notify({ ep, source, readyNow: game.gainExplorationEp(ep) });
  };
  return {
    step: (e) => {
      const r = stepEp(tracker(), e);
      setTracker(r.tracker);
      give(r.ep, 'walk');
    },
    discover: (e) => give(discoveryEp(e), 'discovery'),
    // A region visit starts a fresh tracker (`stepEp` wants one per visit); a reload inside the
    // region is not a new visit, so the saved tracker carries on.
    enterRegion: () => setTracker(newWalkTracker()),
  };
}
