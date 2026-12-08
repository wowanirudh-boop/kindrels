/**
 * First Wilds' scenes as world triggers, for a game that runs scripts on the world's
 * interpreter before the story runtime is wired in (the same shape as Tidewater's). Each scene
 * fires on entering its hook's area once its gate holds, and marks itself seen only when it
 * plays to the end, so a scene left by a lost battle fires again. A scene that shares its hook
 * with the scene before it also fires as soon as its gate turns true, so the origin tree runs
 * from Rootstock to the resolution, and the championship into the handoff.
 *
 * The region intro (`FIRST_WILDS_INTRO`, the gate village's title card and greeter) comes
 * first in the list. It is not a story scene: it reads no story flag and plays once.
 */
import type { EventCmd, FlagExpr } from '../../../../src/contracts/story';
import { setFlag, when, withSpeakerNames } from '../../../story/hub/script';
import { FIRST_WILDS_HOOKS, FIRST_WILDS_INTRO } from '../world/scripts';
import { FIRST_WILDS_SCENE_HOOKS } from './hooks';
import { speakerName } from './names';
import { FIRST_WILDS_SCENES } from './spine';

/** A world trigger, in the shape of the script engine's `TriggerDef`. */
export type FirstWildsWorldTrigger = {
  id: string;
  region: 'first-wilds';
  when: FlagExpr;
  script: readonly EventCmd[];
} & ({ on: 'enterArea'; areaId: string } | { on: 'flag'; expr: FlagExpr });

/** The flag a scene sets when it has played to its end (the story runtime's `<id>-seen`). */
const seenFlag = (id: string) => `${id}-seen`;

export function firstWildsStoryTriggers(): FirstWildsWorldTrigger[] {
  const out: FirstWildsWorldTrigger[] = [{ ...FIRST_WILDS_INTRO, region: 'first-wilds' }];
  FIRST_WILDS_SCENES.forEach((s, i) => {
    const hookId = FIRST_WILDS_SCENE_HOOKS[s.id];
    const hook = FIRST_WILDS_HOOKS.find((h) => h.id === hookId);
    if (!hook) throw new Error(`scene "${s.id}" names an unknown hook "${hookId}"`);
    const seen = seenFlag(s.id);
    const gate = `(${s.when}) && !${seen}`;
    const script = [when(gate, [...withSpeakerNames(s.script, speakerName), setFlag(seen)])];
    const base = { id: `story-${s.id}`, region: 'first-wilds' as const, when: gate, script };
    out.push({ ...base, on: 'enterArea', areaId: hook.areaId });
    const prev = FIRST_WILDS_SCENES[i - 1];
    if (prev && FIRST_WILDS_SCENE_HOOKS[prev.id] === hookId)
      out.push({ ...base, id: `story-${s.id}-follow`, on: 'flag', expr: gate });
  });
  return out;
}
