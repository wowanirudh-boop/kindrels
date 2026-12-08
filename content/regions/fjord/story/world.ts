/**
 * Fjord's scenes as world triggers, for a game that runs scripts on the world's interpreter
 * before the story runtime is wired in (the playable slice). Each scene fires at its hook
 * (`FJORD_STORY_HOOKS`: entering the area, or facing the hook's object and confirming) once its
 * gate holds, and marks itself seen only when it plays to the end, so a scene left by a lost
 * battle fires again. A scene that shares its hook with the scene before it also fires as soon
 * as its gate turns true, so the confrontation on the beacon runs straight into the resolution,
 * and the championship into the handoff.
 */
import type { EventCmd, FlagExpr } from '../../../../src/contracts/story';
import { setFlag, when, withSpeakerNames } from '../../../story/hub/script';
import { FJORD_INTRO_TRIGGER, FJORD_STORY_HOOKS } from '../world/scripts';
import { FJORD_SCENE_HOOKS } from './hooks';
import { speakerName } from './names';
import { FJORD_ROUTE_TRIGGERS } from './routes';
import { FJORD_SCENES, STARTER_GATE } from './spine';

/** A world trigger, in the shape of the script engine's `TriggerDef`. */
export type FjordStoryWorldTrigger = {
  id: string;
  region: 'fjord';
  when: FlagExpr;
  script: readonly EventCmd[];
} & (
  | { on: 'enterArea'; areaId: string }
  | { on: 'interact'; areaId: string; target: string }
  | { on: 'flag'; expr: FlagExpr }
  | { on: 'enterTile'; areaId: string; rect: readonly [number, number, number, number] }
);

export interface FjordStoryWorldOptions {
  /**
   * A flag the game sets once the first partner is chosen elsewhere (the slice's title screen);
   * while it is set, the arrival skips its first-partner lines.
   */
  starterChosenFlag?: string;
}

/** The flag a scene sets when it has played to its end (the story runtime's `<id>-seen`). */
const seenFlag = (id: string) => `${id}-seen`;

function adjust(script: readonly EventCmd[], o: FjordStoryWorldOptions): EventCmd[] {
  return script.map((c) =>
    c.cmd === 'if' && c.when === STARTER_GATE && o.starterChosenFlag
      ? { ...c, when: `${STARTER_GATE} && !${o.starterChosenFlag}` }
      : c,
  );
}

export function fjordStoryTriggers(o: FjordStoryWorldOptions = {}): FjordStoryWorldTrigger[] {
  // The region intro at the gate village (track ENTRY-fjord) plays first, once.
  const out: FjordStoryWorldTrigger[] = [{ ...FJORD_INTRO_TRIGGER, script: [...FJORD_INTRO_TRIGGER.script] }];
  FJORD_SCENES.forEach((s, i) => {
    const hookId = FJORD_SCENE_HOOKS[s.id];
    const hook = FJORD_STORY_HOOKS.find((h) => h.id === hookId);
    if (!hook) throw new Error(`scene "${s.id}" names an unknown hook "${hookId}"`);
    const seen = seenFlag(s.id);
    const gate = `(${s.when}) && !${seen}`;
    const script = [when(gate, [...withSpeakerNames(adjust(s.script, o), speakerName), setFlag(seen)])];
    const base = { id: `story-${s.id}`, region: 'fjord' as const, when: gate, script };
    out.push(
      hook.objectId
        ? { ...base, on: 'interact', areaId: hook.areaId, target: hook.objectId }
        : { ...base, on: 'enterArea', areaId: hook.areaId },
    );
    const prev = FJORD_SCENES[i - 1];
    if (prev && FJORD_SCENE_HOOKS[prev.id] === hookId)
      out.push({ ...base, id: `story-${s.id}-follow`, on: 'flag', expr: gate });
  });
  // Story on the way (track TOWNLIFE-fjord): a scene on every route, and the church roadblock.
  for (const t of FJORD_ROUTE_TRIGGERS) out.push({ ...t, script: [...t.script] });
  return out;
}
