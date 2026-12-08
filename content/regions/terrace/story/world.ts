/**
 * Terrace's scenes as world triggers, for a game that runs scripts on the world's interpreter
 * before the story runtime is wired in. Each scene fires at its hook (`TERRACE_HOOKS`: entering
 * the area, or interacting with an object in it) once its gate holds, and marks itself seen only
 * when it plays to the end, so a scene left by a lost battle fires again. A scene that shares its
 * hook with the scene before it also fires as soon as its gate turns true, so the acolyte runs
 * straight into the confrontation and the resolution, and the championship into the handoff.
 * Wiring these into the playable slice is not this track's (planning/tracks/S5.md). The list
 * opens with the region intro, which plays once on the first entry to Barleygate.
 */
import type { EventCmd, FlagExpr } from '../../../../src/contracts/story';
import { setFlag, when, withSpeakerNames } from '../../../story/hub/script';
import { TERRACE_HOOKS } from '../world/scripts';
import { TERRACE_SCENE_HOOKS } from './hooks';
import { terraceIntroTrigger } from './intro';
import { speakerName } from './names';
import { STARTER_GATE, TERRACE_SCENES } from './spine';

/** A world trigger, in the shape of the script engine's `TriggerDef`. */
export type StoryWorldTrigger = {
  id: string;
  region: 'terrace';
  when: FlagExpr;
  script: readonly EventCmd[];
} & (
  | { on: 'enterArea'; areaId: string }
  | { on: 'interact'; areaId: string; target: string }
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

export function terraceStoryTriggers(o: StoryWorldOptions = {}): StoryWorldTrigger[] {
  // The region intro in the gate village comes first (track ENTRY-terrace; `./intro.ts`).
  const out: StoryWorldTrigger[] = [terraceIntroTrigger()];
  TERRACE_SCENES.forEach((s, i) => {
    const hookId = TERRACE_SCENE_HOOKS[s.id];
    const hook = TERRACE_HOOKS.find((h) => h.id === hookId);
    if (!hook) throw new Error(`scene "${s.id}" names an unknown hook "${hookId}"`);
    const seen = seenFlag(s.id);
    const gate = `(${s.when}) && !${seen}`;
    const script = [when(gate, [...withSpeakerNames(adjust(s.script, o), speakerName), setFlag(seen)])];
    const base = { id: `story-${s.id}`, region: 'terrace' as const, when: gate, script };
    out.push(
      hook.on === 'enterArea'
        ? { ...base, on: 'enterArea', areaId: hook.areaId }
        : { ...base, on: 'interact', areaId: hook.areaId, target: hook.target },
    );
    const prev = TERRACE_SCENES[i - 1];
    if (prev && TERRACE_SCENE_HOOKS[prev.id] === hookId)
      out.push({ ...base, id: `story-${s.id}-follow`, on: 'flag', expr: gate });
  });
  return out;
}
