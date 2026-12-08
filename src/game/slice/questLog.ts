/**
 * The quest log (track TOWNLIFE-CORE, owner direction v0.69 ruling 4): the player can always see
 * the quests under way, the step they are on and who gave them. Pure: the menu draws it
 * (`./menu.ts`), and tests read it without the game.
 *
 * A quest shows only the steps reached so far, the current one marked; later steps stay hidden,
 * as the next errand is the giver's to tell.
 */
import type { RegionQuest } from '../campaign/regions';

export interface QuestLogStep {
  label: string;
  state: 'done' | 'now';
}

export interface QuestLogEntry {
  id: string;
  title: string;
  region: string;
  /** The local story it comes from, when the quest tells one. */
  story?: string;
  /** Who gave it and where they are ("Net mender, Stiltmoor"). */
  giver?: { speaker: string; where?: string };
  steps: readonly QuestLogStep[];
  /** The current step's label (absent once the quest is complete). */
  now?: string;
}

export interface QuestLog {
  /** Started, not finished: the player's region first, then in the order the quests are defined. */
  active: readonly QuestLogEntry[];
  done: readonly QuestLogEntry[];
}

/**
 * The log from the quest definitions and the progress (`WorldState.quests`: the stage reached,
 * absent before the start). `areaName` names the giver's area; `here` is the player's region.
 */
export function questLog(
  defs: readonly RegionQuest[],
  progress: Readonly<Record<string, number | undefined>>,
  areaName: (id: string) => string | undefined,
  here?: string,
): QuestLog {
  const active: QuestLogEntry[] = [];
  const done: QuestLogEntry[] = [];
  for (const q of defs) {
    const stage = progress[q.id];
    if (stage === undefined) continue;
    const finished = stage >= q.stages.length;
    const reached = Math.min(stage, q.stages.length - 1);
    const steps: QuestLogStep[] = q.stages
      .slice(0, finished ? q.stages.length : reached + 1)
      .map((s, i) => ({ label: s.label, state: finished || i < stage ? 'done' : 'now' }));
    const where = q.giver ? areaName(q.giver.area) : undefined;
    const now = finished ? undefined : q.stages[reached]?.label;
    const entry: QuestLogEntry = {
      id: q.id,
      title: q.title,
      region: q.region as string,
      ...(q.story ? { story: q.story } : {}),
      ...(q.giver ? { giver: { speaker: q.giver.speaker, ...(where ? { where } : {}) } } : {}),
      steps,
      ...(now ? { now } : {}),
    };
    (finished ? done : active).push(entry);
  }
  if (here) active.sort((a, b) => Number(b.region === here) - Number(a.region === here));
  return { active, done };
}

/** The giver line: "From Net mender, Stiltmoor". */
export function giverLine(e: QuestLogEntry): string | undefined {
  if (!e.giver) return undefined;
  return `From ${e.giver.speaker}${e.giver.where ? `, ${e.giver.where}` : ''}`;
}
