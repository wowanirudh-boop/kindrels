/**
 * Quests (world-regions draft §3.8): staged objectives over flags, variables and event counters.
 * `WorldState.quests[id]` is the stage reached: absent before the quest starts, 0 once it has
 * started (working on stage 0), n once n stages are done; `stages.length` means complete.
 */
import type { QuestId, RegionId } from '../../contracts/ids';
import type { FlagExpr } from '../../contracts/story';
import type { FlagState } from '../../contracts/world';
import { evalScriptExpr, eventCountFlag, numberOf, scopedVar } from './expr';

export type QuestObjective =
  /** A flag expression (`$name` reads the quest region's variables). */
  | { flag: FlagExpr }
  /** An event emitted at least `count` times. */
  | { event: string; count: number }
  /** A region variable at least `atLeast`. */
  | { var: string; atLeast: number };

export interface QuestStage {
  /** A label for the quest log. */
  label: string;
  objective: QuestObjective;
}

export interface QuestDef {
  id: QuestId;
  region: RegionId | 'hub';
  /** Starts the quest on its own when met; otherwise a `quest` command starts it. */
  startWhen?: QuestObjective;
  stages: readonly QuestStage[];
}

export type QuestProgress = Partial<Record<QuestId, number>>;

export function objectiveMet(o: QuestObjective, flags: FlagState, region: RegionId | 'hub'): boolean {
  if ('flag' in o) return evalScriptExpr(o.flag, flags, region);
  if ('event' in o) return numberOf(flags[eventCountFlag(o.event)]) >= o.count;
  return numberOf(flags[scopedVar(region, o.var)]) >= o.atLeast;
}

export function isQuestComplete(def: QuestDef, progress: QuestProgress): boolean {
  return (progress[def.id] ?? -1) >= def.stages.length;
}

/**
 * Advances every quest as far as its objectives allow. Returns the new progress and each stage
 * reached, in order (a quest can pass several stages at once).
 */
export function advanceQuests(
  defs: readonly QuestDef[],
  progress: QuestProgress,
  flags: FlagState,
): { progress: QuestProgress; reached: { questId: QuestId; stage: number }[] } {
  const out: QuestProgress = { ...progress };
  const reached: { questId: QuestId; stage: number }[] = [];
  for (const def of defs) {
    let stage = out[def.id];
    if (stage === undefined) {
      if (!def.startWhen || !objectiveMet(def.startWhen, flags, def.region)) continue;
      stage = 0;
      reached.push({ questId: def.id, stage });
    }
    for (;;) {
      const s = def.stages[stage];
      if (!s || !objectiveMet(s.objective, flags, def.region)) break;
      stage++;
      reached.push({ questId: def.id, stage });
    }
    out[def.id] = stage;
  }
  return { progress: out, reached };
}
