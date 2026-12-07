/**
 * Canopy's scenes as world triggers, for a game that runs scripts on the world's interpreter
 * before the story runtime is wired in (the playable slice). Each scene fires at its hook
 * (`CANOPY_STORY_HOOKS`: entering the town, or interacting with the hook's target) once its gate
 * holds, and marks itself seen only when it plays to the end, so a scene left by a lost battle
 * fires again. A scene that shares its hook with the scene before it also fires as soon as its
 * gate turns true, so the inscription runs straight into the guardian, and the championship
 * into the handoff. The same shape as Tidewater's world triggers.
 */
import type { EventCmd, FlagExpr } from '../../../../src/contracts/story';
import { setFlag, when, withSpeakerNames } from '../../../story/hub/script';
import { CANOPY_STORY_HOOKS } from '../world/scripts';
import { CANOPY_SCENE_HOOKS } from './hooks';
import { canopySpeakerName } from './names';
import { CANOPY_SCENES, CANOPY_STARTER_GATE } from './spine';

/** A world trigger, in the shape of the script engine's `TriggerDef`. */
export type CanopyWorldTrigger = {
  id: string;
  region: 'canopy';
  when: FlagExpr;
  script: readonly EventCmd[];
} & (
  | { on: 'enterArea'; areaId: string }
  | { on: 'interact'; areaId: string; target: string }
  | { on: 'flag'; expr: FlagExpr }
);

export interface CanopyWorldOptions {
  /**
   * A flag the game sets once the first partner is chosen elsewhere (the slice's title screen);
   * while it is set, the arrival skips its first-partner lines.
   */
  starterChosenFlag?: string;
}

/** The flag a scene sets when it has played to its end (the story runtime's `<id>-seen`). */
const seenFlag = (id: string) => `${id}-seen`;

function adjust(script: readonly EventCmd[], o: CanopyWorldOptions): EventCmd[] {
  return script.map((c) =>
    c.cmd === 'if' && c.when === CANOPY_STARTER_GATE && o.starterChosenFlag
      ? { ...c, when: `${CANOPY_STARTER_GATE} && !${o.starterChosenFlag}` }
      : c,
  );
}

export function canopyStoryTriggers(o: CanopyWorldOptions = {}): CanopyWorldTrigger[] {
  const out: CanopyWorldTrigger[] = [];
  CANOPY_SCENES.forEach((s, i) => {
    const hookId = CANOPY_SCENE_HOOKS[s.id];
    const hook = CANOPY_STORY_HOOKS.find((h) => h.id === hookId);
    if (!hook) throw new Error(`scene "${s.id}" names an unknown hook "${hookId}"`);
    const seen = seenFlag(s.id);
    const gate = `(${s.when}) && !${seen}`;
    const script = [when(gate, [...withSpeakerNames(adjust(s.script, o), canopySpeakerName), setFlag(seen)])];
    const base = { id: `story-${s.id}`, region: 'canopy' as const, when: gate, script };
    out.push(
      hook.on === 'enterArea'
        ? { ...base, on: 'enterArea', areaId: hook.areaId }
        : { ...base, on: 'interact', areaId: hook.areaId, target: hook.target },
    );
    const prev = CANOPY_SCENES[i - 1];
    if (prev && CANOPY_SCENE_HOOKS[prev.id] === hookId)
      out.push({ ...base, id: `story-${s.id}-follow`, on: 'flag', expr: gate });
  });
  return out;
}
