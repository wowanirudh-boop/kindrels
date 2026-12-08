/**
 * Sky Shelf's scenes as world triggers, for a game that runs scripts on the world's interpreter
 * before the story runtime is wired in. Each scene fires at its hook (`SKY_SHELF_HOOKS`: entering
 * the area, or talking to the hook's target) once its gate holds, and marks itself seen only when
 * it plays to the end, so a scene left by a lost battle fires again. A scene that shares its hook
 * with the scene before it also fires as soon as its gate turns true, so the confrontation runs
 * straight into the resolution, and the championship into the handoff. The region intro
 * (`./intro`) is added as one more `enterArea` trigger, on the gate village.
 */
import type { EventCmd, FlagExpr } from '../../../../src/contracts/story';
import { setFlag, when, withSpeakerNames } from '../../../story/hub/script';
import { SKY_SHELF_HOOKS } from '../world/scripts';
import { SKY_SHELF_SCENE_HOOKS } from './hooks';
import { SKY_SHELF_INTRO_AREA, SKY_SHELF_INTRO_FLAG, skyShelfIntroScript } from './intro';
import { speakerName } from './names';
import { SKY_SHELF_SCENES } from './spine';

/** A world trigger, in the shape of the script engine's `TriggerDef`. */
export type SkyShelfWorldTrigger = {
  id: string;
  region: 'sky-shelf';
  when: FlagExpr;
  script: readonly EventCmd[];
} & (
  | { on: 'enterArea'; areaId: string }
  | { on: 'interact'; areaId: string; target: string }
  | { on: 'flag'; expr: FlagExpr }
);

/** The flag a scene sets when it has played to its end (the story runtime's `<id>-seen`). */
const seenFlag = (id: string) => `${id}-seen`;

export function skyShelfStoryTriggers(): SkyShelfWorldTrigger[] {
  const out: SkyShelfWorldTrigger[] = [];
  SKY_SHELF_SCENES.forEach((s, i) => {
    const hookId = SKY_SHELF_SCENE_HOOKS[s.id];
    const hook = SKY_SHELF_HOOKS.find((h) => h.id === hookId);
    if (!hook) throw new Error(`scene "${s.id}" names an unknown hook "${hookId}"`);
    const seen = seenFlag(s.id);
    const gate = `(${s.when}) && !${seen}`;
    const script = [when(gate, [...withSpeakerNames(s.script, speakerName), setFlag(seen)])];
    const base = { id: `story-${s.id}`, region: 'sky-shelf' as const, when: gate, script };
    out.push(
      hook.on === 'enterArea'
        ? { ...base, on: 'enterArea', areaId: hook.areaId }
        : { ...base, on: 'interact', areaId: hook.areaId, target: hook.target },
    );
    const prev = SKY_SHELF_SCENES[i - 1];
    if (prev && SKY_SHELF_SCENE_HOOKS[prev.id] === hookId)
      out.push({ ...base, id: `story-${s.id}-follow`, on: 'flag', expr: gate });
  });
  // The region intro (./intro): once, on the first step into the gate village.
  const intro = `!${SKY_SHELF_INTRO_FLAG}`;
  out.push({
    id: 'sky-shelf-intro',
    on: 'enterArea',
    areaId: SKY_SHELF_INTRO_AREA,
    region: 'sky-shelf',
    when: intro,
    script: [when(intro, skyShelfIntroScript())],
  });
  return out;
}
