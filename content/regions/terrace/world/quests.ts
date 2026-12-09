/**
 * Town quests of the Terrace Highlands (track TOWNLIFE-terrace). Every town has a local
 * problem that a townsperson asks the player to help with. The shared `sideQuest` builder
 * (`content/_lib/sideQuest.ts`) covers "find an item" and "talk to someone"; these quests also
 * need a battle, a catch or a story gate, so they use this small builder on the same pieces:
 * the script engine's `quest` command and flag-objective stages (`src/engine/script/quests.ts`),
 * which the goal tracker shows as a side goal, exactly as for `sideQuest`.
 *
 * A quest has two stages: the find (its flag is set by the find's script, by a trainer battle
 * the game records, or by a pickup), then going back to the giver, who takes back an item if
 * the quest says so, thanks the player, gives the reward and sets the done flag.
 *
 * The flags are the region's own: `terrace-quest-<id>-started`, `-found`, `-done`.
 */
import type { RegionId } from '../../../../src/contracts/ids';
import type { EventCmd, FlagExpr } from '../../../../src/contracts/story';
import type { SideQuestDef } from '../../../_lib/sideQuest';
import type { Box, TownTrigger } from '../../../_lib/townsfolk';

const region: RegionId = 'terrace';

const say = (speaker: string, box: Box): EventCmd => ({ cmd: 'say', speaker, lines: [...box] });
export const sayAll = (speaker: string, boxes: readonly Box[]): EventCmd[] =>
  boxes.map((b) => say(speaker, b));
/** An `if` command (shorthand `then`: a `then:` key reads as a thenable to the linter). */
export const ifCmd = (when: FlagExpr, then: EventCmd[], otherwise: EventCmd[]): EventCmd => ({
  cmd: 'if',
  when,
  then,
  else: otherwise,
});

export const questFlags = (id: string) => ({
  started: `${region}-quest-${id}-started`,
  found: `${region}-quest-${id}-found`,
  done: `${region}-quest-${id}-done`,
});

/** Where the find happens: a person or an object the player talks to, with its own script. */
export interface QuestFind {
  area: string;
  /** The NPC or sign object's id. */
  target: string;
  /** Runs while the quest is open and not yet found; it must set `flags.found` when it succeeds. */
  script: (flags: ReturnType<typeof questFlags>) => EventCmd[];
  /** What the target says (or does) at any other time. */
  otherwise: EventCmd[];
}

export interface LocalQuestSpec {
  /** Short id, unique in the region; the quest id becomes `terrace-<id>`. */
  id: string;
  title: string;
  giver: { area: string; npc: string; speaker: string };
  /** The giver's lines before the quest is offered and after it is over. */
  idle?: readonly Box[];
  /** A story step: the quest is offered only once this holds; until then `notYet`. */
  opensWhen?: FlagExpr;
  notYet?: readonly Box[];
  ask: readonly Box[];
  reminder: readonly Box[];
  /** The first stage: its label, and its flag when the find is not scripted here (a trainer). */
  findLabel: string;
  foundFlag?: FlagExpr;
  find?: QuestFind;
  returnLabel: string;
  /** Taken back on return (a fetch); without it the reminder plays and nothing is given. */
  takeBack?: { item: string; count?: number };
  thanks: readonly Box[];
  reward: { item: string; qty?: number };
  after: readonly Box[];
}

export interface LocalQuest {
  quest: SideQuestDef;
  triggers: TownTrigger[];
  flags: { started: string; found: string; done: string };
}

/** Builds a town quest: its definition, the giver's trigger and the find's trigger. */
export function localQuest(q: LocalQuestSpec): LocalQuest {
  const questId = `${region}-${q.id}`;
  const own = questFlags(q.id);
  const found = q.foundFlag ?? own.found;
  const flags = { started: own.started, found, done: own.done };
  const g = q.giver;
  const reminder = sayAll(g.speaker, q.reminder);
  const reward: EventCmd[] = [
    ...(q.takeBack
      ? [{ cmd: 'take', item: q.takeBack.item, count: q.takeBack.count ?? 1, else: reminder }]
      : []),
    ...sayAll(g.speaker, q.thanks),
    { cmd: 'give', item: q.reward.item, count: q.reward.qty ?? 1 },
    { cmd: 'setFlag', flag: own.done },
    ...sayAll(g.speaker, q.after),
  ];
  const ask: EventCmd[] = [
    { cmd: 'emote', actor: g.npc, emote: '!' },
    ...sayAll(g.speaker, q.ask),
    { cmd: 'setFlag', flag: own.started },
    { cmd: 'quest', quest: questId, start: true },
  ];
  const offer = q.opensWhen ? [ifCmd(q.opensWhen, ask, sayAll(g.speaker, q.notYet ?? q.idle ?? []))] : ask;
  const giver: TownTrigger = {
    id: `${g.area}-${g.npc}`,
    on: 'interact',
    areaId: g.area,
    target: g.npc,
    region,
    role: 'townsfolk',
    script: [
      ifCmd(own.done, sayAll(g.speaker, q.after), [
        ifCmd(`${own.started} && (${found})`, reward, [ifCmd(own.started, reminder, offer)]),
      ]),
    ],
  };
  const triggers = [giver];
  if (q.find) {
    const f = q.find;
    triggers.push({
      id: `${f.area}-${f.target}`,
      on: 'interact',
      areaId: f.area,
      target: f.target,
      region,
      role: 'townsfolk',
      script: [ifCmd(`${own.started} && !${own.found}`, f.script(own), f.otherwise)],
    });
  }
  return {
    quest: {
      id: questId,
      region,
      side: true,
      title: q.title,
      giver: { area: q.giver.area, npc: q.giver.npc, speaker: q.giver.speaker },
      stages: [
        { label: q.findLabel, objective: { flag: `${own.started} && (${found})` } },
        { label: q.returnLabel, objective: { flag: own.done } },
      ],
    },
    triggers,
    flags,
  };
}
