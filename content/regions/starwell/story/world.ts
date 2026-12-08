/**
 * Starwell's scenes as world triggers, for a game that runs scripts on the world's interpreter
 * before the story runtime is wired in (the playable slice; wiring them in is not this track's).
 * Each scene fires at its hook (`STARWELL_STORY_HOOKS`: entering the area, or facing an object
 * in it) once its gate holds, and marks itself seen only when it plays to the end, so a scene
 * left by a lost battle fires again. A scene that shares its hook with the scene before it also
 * fires as soon as its gate turns true, so the confrontation runs straight into the resolution,
 * and the championship into the handoff. The list starts with the region intro (`STARWELL_INTRO`),
 * which plays once on the first entry to Wayspring, the gate village.
 */
import type { EventCmd, FlagExpr } from '../../../../src/contracts/story';
import { setFlag, when, withSpeakerNames } from '../../../story/hub/script';
import { STARWELL_ROUTE_EVENTS } from '../world/events';
import { STARWELL_INTRO, STARWELL_STORY_HOOKS } from '../world/scripts';
import { STARWELL_SCENE_HOOKS } from './hooks';
import { speakerName } from './names';
import { STARTER_GATE, STARWELL_SCENES } from './spine';

/** A world trigger, in the shape of the script engine's `TriggerDef`. */
export type StoryWorldTrigger = {
  id: string;
  region: 'starwell';
  when: FlagExpr;
  script: readonly EventCmd[];
} & (
  | { on: 'enterArea'; areaId: string }
  | { on: 'enterTile'; areaId: string; rect: readonly [number, number, number, number] }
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

export function starwellStoryTriggers(o: StoryWorldOptions = {}): StoryWorldTrigger[] {
  // The region intro at the gate village (track ENTRY-starwell) rides with the story's world
  // triggers: the region loader keeps only the region's `interact` triggers.
  const out: StoryWorldTrigger[] = [...STARWELL_INTRO];
  // Something happens on every route (track TOWNLIFE-starwell, `../world/events.ts`); these are
  // world triggers too, as the region loader keeps only `interact` triggers.
  out.push(...STARWELL_ROUTE_EVENTS);
  STARWELL_SCENES.forEach((s, i) => {
    const hookId = STARWELL_SCENE_HOOKS[s.id];
    const hook = STARWELL_STORY_HOOKS.find((h) => h.id === hookId);
    if (!hook) throw new Error(`scene "${s.id}" names an unknown hook "${hookId}"`);
    const seen = seenFlag(s.id);
    const gate = `(${s.when}) && !${seen}`;
    const script = [when(gate, [...withSpeakerNames(adjust(s.script, o), speakerName), setFlag(seen)])];
    const base = { id: `story-${s.id}`, region: 'starwell' as const, when: gate, script };
    out.push(
      hook.on === 'enterArea'
        ? { ...base, on: 'enterArea', areaId: hook.areaId }
        : { ...base, on: 'interact', areaId: hook.areaId, target: hook.target },
    );
    const prev = STARWELL_SCENES[i - 1];
    if (prev && STARWELL_SCENE_HOOKS[prev.id] === hookId)
      out.push({ ...base, id: `story-${s.id}-follow`, on: 'flag', expr: gate });
  });
  return out;
}
