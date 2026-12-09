/**
 * Tidewater errands (track TOWNLIFE-tidewater): side quests whose middle step is something other
 * than picking up an item or talking to someone. The shared builder
 * (`content/_lib/sideQuest.ts`) covers those two kinds; this file adds:
 *
 * - `wild`: a wild Kindrel at a spot (a sign the player inspects). `win` decides what counts:
 *   `'caught'` means only a catch finishes the step; `'beaten'` means beating it or catching it.
 * - `trainer`: a placed route trainer to beat. The step is done by the trainer's own defeated
 *   flag, so it also counts when the trainer was beaten before the quest started.
 *
 * The quest uses the same shape and flag names as `sideQuest`
 * (`tidewater-quest-<id>-started/-found/-done`), so it shows in the goal tracker in the same way.
 * The giver's script follows the same order as `sideQuest`: done, then found, then started,
 * then ask.
 */
import type { EventCmd, FlagExpr } from '../../../../src/contracts/story';
import type { SideQuestDef } from '../../../_lib/sideQuest';
import { type Box, type TownTrigger, trainerBeaten } from '../../../_lib/townsfolk';

const REGION = 'tidewater' as const;

const say = (speaker: string, box: Box): EventCmd => ({ cmd: 'say', speaker, lines: [...box] });
const sayAll = (speaker: string, boxes: readonly Box[]): EventCmd[] => boxes.map((b) => say(speaker, b));
/** A line with no speaker: what the player sees at a spot. */
const note = (boxes: readonly Box[]): EventCmd[] => boxes.map((b) => ({ cmd: 'say', lines: [...b] }));
const ifCmd = (when: FlagExpr, then: EventCmd[], otherwise: EventCmd[]): EventCmd => ({
  cmd: 'if',
  when,
  then,
  else: otherwise,
});

export type ErrandStep =
  | {
      kind: 'wild';
      /** The spot: a sign in `area` the player inspects. */
      area: string;
      spot: string;
      /** What the spot says before the battle, and after the step is done (or with no errand open). */
      before: readonly Box[];
      idle: readonly Box[];
      form: string;
      /** Per mille of the region's band, like a habitat slot. */
      relLevel: readonly [number, number];
      win: 'caught' | 'beaten';
      /**
       * Shown when the battle ends without the step done: the Kindrel fled, or was beaten when a
       * catch was needed. A lost battle ends the script as usual (the player wakes at the healer).
       */
      retry: readonly Box[];
      label: string;
    }
  | {
      kind: 'trainer';
      /** The placed trainer's id; beating them finishes the step. */
      trainer: string;
      label: string;
    };

export interface ErrandSpec {
  id: string;
  title: string;
  giver: { area: string; npc: string; speaker: string };
  ask: readonly Box[];
  reminder: readonly Box[];
  step: ErrandStep;
  returnLabel: string;
  thanks: readonly Box[];
  reward: { item: string; qty?: number };
  after: readonly Box[];
}

export interface Errand {
  quest: SideQuestDef;
  /** The giver's trigger, and the wild spot's when there is one. */
  triggers: TownTrigger[];
  flags: { started: string; found: string; done: string };
}

export function errand(q: ErrandSpec): Errand {
  const questId = `${REGION}-${q.id}`;
  const started = `${REGION}-quest-${q.id}-started`;
  const done = `${REGION}-quest-${q.id}-done`;
  const s = q.step;
  const found = s.kind === 'trainer' ? trainerBeaten(s.trainer) : `${REGION}-quest-${q.id}-found`;
  const g = q.giver;
  const reward: EventCmd[] = [
    ...sayAll(g.speaker, q.thanks),
    { cmd: 'give', item: q.reward.item, count: q.reward.qty ?? 1 },
    { cmd: 'setFlag', flag: done },
    ...sayAll(g.speaker, q.after),
  ];
  const ask: EventCmd[] = [
    { cmd: 'emote', actor: g.npc, emote: '!' },
    ...sayAll(g.speaker, q.ask),
    { cmd: 'setFlag', flag: started },
    { cmd: 'quest', quest: questId, start: true },
  ];
  // A trainer beaten before the errand was asked: the giver still asks first, then thanks.
  const giverScript: EventCmd[] = [
    ifCmd(done, sayAll(g.speaker, q.after), [
      ifCmd(`${started} && ${found}`, reward, [ifCmd(started, sayAll(g.speaker, q.reminder), ask)]),
    ]),
  ];
  const triggers: TownTrigger[] = [
    {
      id: `${g.area}-${g.npc}`,
      on: 'interact',
      areaId: g.area,
      target: g.npc,
      region: REGION,
      role: 'townsfolk',
      script: giverScript,
    },
  ];
  if (s.kind === 'wild') {
    const finish: EventCmd[] = [{ cmd: 'setFlag', flag: found }];
    const retry = note(s.retry);
    const battle: EventCmd = {
      cmd: 'wildBattle',
      form: s.form,
      relLevel: [...s.relLevel],
      caught: finish,
      win: s.win === 'beaten' ? finish : retry,
      fled: retry,
    };
    triggers.push({
      id: `${s.area}-${s.spot}`,
      on: 'interact',
      areaId: s.area,
      target: s.spot,
      region: REGION,
      role: 'townsfolk',
      script: [ifCmd(`${started} && !${found}`, [...note(s.before), battle], note(s.idle))],
    });
  }
  return {
    quest: {
      id: questId,
      region: REGION,
      side: true,
      title: q.title,
      giver: { ...g },
      stages: [
        { label: s.label, objective: { flag: found } },
        { label: q.returnLabel, objective: { flag: done } },
      ],
    },
    triggers,
    flags: { started, found, done },
  };
}
