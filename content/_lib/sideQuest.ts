/**
 * Side quests (track NPC-CORE): one small fetch or deliver errand, built on the script engine's
 * `quest` command and its staged quests (`src/engine/script/quests.ts`). An NPC asks; something
 * appears on a route (an item to pick up, or a person to talk to); the player goes back to the
 * NPC for a reward. While it runs, the goal tracker shows the current step as a side goal.
 *
 *   // world/scripts.ts
 *   export const FLOAT_QUEST = sideQuest('tidewater', {
 *     id: 'lucky-float', title: 'The lucky float',
 *     giver: { area: 'cradlewater', npc: 'float-fisher', speaker: 'Fisher' },
 *     ask: [['I lost my lucky float on Glasswater Flats.', 'Could you look for it?']],
 *     reminder: [['Any sign of my float? Try the Flats.']],
 *     find: { kind: 'item', area: 'glasswater-flats', x: 20, y: 9, item: 'lucky-float',
 *             label: 'Find the fisher’s float on Glasswater Flats.' },
 *     returnLabel: 'Take the float back to the fisher in Cradlewater.',
 *     thanks: [['My float! Take these for your trouble.']],
 *     reward: { item: 'keen-orb', qty: 2 },
 *     after: [['The fish bite again. Must be the float.']],
 *   });
 *   export const TIDEWATER_QUESTS = [FLOAT_QUEST.quest];          // the region loader reads *_QUESTS
 *   export const TIDEWATER_QUEST_FOLK = [...FLOAT_QUEST.triggers]; // the giver (and a talk find)
 *   // glasswater-flats.area.ts: objects: [..., FLOAT_QUEST.pickup]  (an item find only)
 *
 * The giver and a talk find get their whole script from here: give those NPCs no other trigger.
 */
import type { RegionId } from '../../src/contracts/ids';
import type { EventCmd, FlagExpr } from '../../src/contracts/story';
import { type PickupSource, pickup, pickupTaken } from './pickups';
import { type Box, type Lines, type TownTrigger, townsfolkFor } from './townsfolk';

/** A quest stage as the engine's `QuestDef` reads it (a flag objective). */
export interface SideQuestStage {
  label: string;
  objective: { flag: FlagExpr };
}

/** A side quest's definition: the engine's `QuestDef` shape plus what the goal tracker shows. */
export interface SideQuestDef {
  id: string;
  region: RegionId;
  /** Side quests start from the giver's `quest` command. */
  side: true;
  title: string;
  stages: readonly SideQuestStage[];
  /** Who gave it, for the quest log (track TOWNLIFE-CORE). */
  giver: { area: string; npc: string; speaker: string };
}

export type SideQuestFind =
  /** An item on a route, there once the quest has started (visible unless `hidden`). */
  | { kind: 'item'; area: string; x: number; y: number; item: string; hidden?: boolean; label: string }
  /**
   * A person to talk to on a route. With `deliver`, the giver hands that item over when asking
   * and this person takes it. `otherwise` is what the person says when no errand is open.
   */
  | {
      kind: 'talk';
      area: string;
      npc: string;
      speaker: string;
      lines: readonly Box[];
      otherwise: Lines;
      deliver?: string;
      label: string;
    };

export interface SideQuestSpec {
  /** Short id, unique in the region; the quest id becomes `<region>-<id>`. */
  id: string;
  title: string;
  giver: { area: string; npc: string; speaker: string };
  ask: readonly Box[];
  reminder: readonly Box[];
  find: SideQuestFind;
  /** The goal tracker's line once the find is done. */
  returnLabel: string;
  thanks: readonly Box[];
  reward: { item: string; qty?: number };
  /** What the giver says once it is all done. */
  after: readonly Box[];
}

export interface SideQuest {
  quest: SideQuestDef;
  /** The giver's trigger, and the talk find's when there is one. */
  triggers: TownTrigger[];
  /** The item find, for the route area's `objects` (absent for a talk find). */
  pickup?: PickupSource;
  flags: { started: string; found: string; done: string };
}

const say = (speaker: string, box: Box): EventCmd => ({ cmd: 'say', speaker, lines: [...box] });
const sayAll = (speaker: string, boxes: readonly Box[]): EventCmd[] => boxes.map((b) => say(speaker, b));
const ifCmd = (when: FlagExpr, then: EventCmd[], otherwise: EventCmd[]): EventCmd => ({
  cmd: 'if',
  when,
  then,
  else: otherwise,
});

/** The pickup's object id for an item find. */
export const questPickupId = (id: string): string => `quest-${id}`;

/** Builds a side quest: its definition, the giver's trigger and the find. */
export function sideQuest(region: RegionId, q: SideQuestSpec): SideQuest {
  const questId = `${region}-${q.id}`;
  const started = `${region}-quest-${q.id}-started`;
  const done = `${region}-quest-${q.id}-done`;
  const f = q.find;
  const pick =
    f.kind === 'item'
      ? pickup(f.x, f.y, f.item, {
          id: questPickupId(q.id),
          when: started,
          ...(f.hidden ? { hidden: true } : {}),
        })
      : undefined;
  const found = pick && f.kind === 'item' ? pickupTaken(f.area, pick.id) : `${region}-quest-${q.id}-found`;
  const g = q.giver;
  const reminder = sayAll(g.speaker, q.reminder);
  const reward: EventCmd[] = [
    ...(f.kind === 'item' ? [{ cmd: 'take', item: f.item, count: 1, else: reminder }] : []),
    ...sayAll(g.speaker, q.thanks),
    { cmd: 'give', item: q.reward.item, count: q.reward.qty ?? 1 },
    { cmd: 'setFlag', flag: done },
    ...sayAll(g.speaker, q.after),
  ];
  const ask: EventCmd[] = [
    ...sayAll(g.speaker, q.ask),
    ...(f.kind === 'talk' && f.deliver ? [{ cmd: 'give', item: f.deliver, count: 1 }] : []),
    { cmd: 'setFlag', flag: started },
    { cmd: 'quest', quest: questId, start: true },
  ];
  const giver: TownTrigger = {
    id: `${g.area}-${g.npc}`,
    on: 'interact',
    areaId: g.area,
    target: g.npc,
    region,
    role: 'townsfolk',
    script: [
      ifCmd(done, sayAll(g.speaker, q.after), [
        ifCmd(found, reward, [
          ifCmd(started, reminder, [{ cmd: 'emote', actor: g.npc, emote: '!' }, ...ask]),
        ]),
      ]),
    ],
  };
  const triggers = [giver];
  if (f.kind === 'talk') {
    const T = townsfolkFor(region);
    const otherwise = T.folk(f.area, f.npc, f.speaker, f.otherwise).script as EventCmd[];
    const errand: EventCmd[] = [
      ...(f.deliver ? [{ cmd: 'take', item: f.deliver, count: 1, else: otherwise }] : []),
      ...sayAll(f.speaker, f.lines),
      { cmd: 'setFlag', flag: found },
    ];
    triggers.push({
      id: `${f.area}-${f.npc}`,
      on: 'interact',
      areaId: f.area,
      target: f.npc,
      region,
      role: 'townsfolk',
      script: [ifCmd(`${started} && !${found}`, errand, otherwise)],
    });
  }
  return {
    quest: {
      id: questId,
      region,
      side: true,
      title: q.title,
      giver: { ...q.giver },
      stages: [
        { label: f.label, objective: { flag: found } },
        { label: q.returnLabel, objective: { flag: done } },
      ],
    },
    triggers,
    ...(pick ? { pickup: pick } : {}),
    flags: { started, found, done },
  };
}
