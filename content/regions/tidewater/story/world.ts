/**
 * Tidewater's scenes as world triggers, for a game that runs scripts on the world's interpreter
 * before the story runtime is wired in (the playable slice). Each scene fires at its hook
 * (`TIDEWATER_HOOKS`: entering the area, or a tile rectangle in it) once its gate holds, and
 * marks itself seen only when it plays to the end, so a scene left by a lost battle fires again.
 * A scene that shares its hook with the scene before it also fires as soon as its gate turns
 * true, so the confrontation runs straight into the resolution, and the championship into the
 * handoff.
 */
import type { Rect } from '../../../../src/contracts/area';
import type { EventCmd, FlagExpr } from '../../../../src/contracts/story';
import { setFlag, when, withSpeakerNames } from '../../../story/hub/script';
import { TIDEWATER_HOOKS } from '../world/scripts';
import { TIDEWATER_SCENE_HOOKS } from './hooks';
import { speakerName } from './names';
import { STARTER_GATE, TIDEWATER_SCENES } from './spine';

/** A world trigger, in the shape of the script engine's `TriggerDef`. */
export type StoryWorldTrigger = {
  id: string;
  region: 'tidewater';
  when: FlagExpr;
  script: readonly EventCmd[];
} & (
  | { on: 'enterArea'; areaId: string }
  | { on: 'enterTile'; areaId: string; rect: Rect }
  | { on: 'flag'; expr: FlagExpr }
);

export interface StoryWorldOptions {
  /**
   * A flag the game sets once the first partner is chosen elsewhere (the slice's title screen);
   * while it is set, the arrival skips its first-partner lines.
   */
  starterChosenFlag?: string;
}

/** The flag a scene sets when it has played to its end (the story runtime's `<id>-seen`). */
const seenFlag = (id: string) => `${id}-seen`;

function adjust(script: readonly EventCmd[], o: StoryWorldOptions): EventCmd[] {
  return script.map((c) =>
    c.cmd === 'if' && c.when === STARTER_GATE && o.starterChosenFlag
      ? { ...c, when: `${STARTER_GATE} && !${o.starterChosenFlag}` }
      : c,
  );
}

export function tidewaterStoryTriggers(o: StoryWorldOptions = {}): StoryWorldTrigger[] {
  const out: StoryWorldTrigger[] = [];
  TIDEWATER_SCENES.forEach((s, i) => {
    const hookId = TIDEWATER_SCENE_HOOKS[s.id];
    const hook = TIDEWATER_HOOKS.find((h) => h.id === hookId);
    if (!hook) throw new Error(`scene "${s.id}" names an unknown hook "${hookId}"`);
    const seen = seenFlag(s.id);
    const gate = `(${s.when}) && !${seen}`;
    const script = [when(gate, [...withSpeakerNames(adjust(s.script, o), speakerName), setFlag(seen)])];
    const base = { id: `story-${s.id}`, region: 'tidewater' as const, when: gate, script };
    out.push(
      hook.where === 'area'
        ? { ...base, on: 'enterArea', areaId: hook.areaId }
        : { ...base, on: 'enterTile', areaId: hook.areaId, rect: hook.where },
    );
    const prev = TIDEWATER_SCENES[i - 1];
    if (prev && TIDEWATER_SCENE_HOOKS[prev.id] === hookId)
      out.push({ ...base, id: `story-${s.id}-follow`, on: 'flag', expr: gate });
  });
  return out;
}
