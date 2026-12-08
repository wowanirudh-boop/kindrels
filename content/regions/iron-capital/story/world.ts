/**
 * Iron Capital's scenes as world triggers, for a game that runs scripts on the world's
 * interpreter before the story runtime is wired in. Each scene fires when the player enters its
 * hook's area (`IRON_CAPITAL_HOOKS`, all `enterArea`) once its gate holds, and marks itself seen
 * only when it plays to the end, so a scene left by a lost battle fires again. A scene that
 * shares its hook with the scene before it also fires as soon as its gate turns true, so the
 * championship runs straight into the handoff.
 */
import type { EventCmd, FlagExpr } from '../../../../src/contracts/story';
import { setFlag, when, withSpeakerNames } from '../../../story/hub/script';
import { IRON_CAPITAL_HOOKS } from '../world/scripts';
import { IRON_CAPITAL_SCENE_HOOKS } from './hooks';
import { IRON_CAPITAL_INTRO, type IronCapitalIntroTrigger } from './intro';
import { speakerName } from './names';
import { IRON_CAPITAL_SCENES } from './spine';

/** A world trigger, in the shape of the script engine's `TriggerDef`. */
export type IronCapitalWorldTrigger = {
  id: string;
  region: 'iron-capital';
  when: FlagExpr;
  script: readonly EventCmd[];
} & ({ on: 'enterArea'; areaId: string } | { on: 'flag'; expr: FlagExpr });

/** The flag a scene sets when it has played to its end (the story runtime's `<id>-seen`). */
const seenFlag = (id: string) => `${id}-seen`;

/**
 * The region's world triggers: the region intro first (Cinder Gate, once), then every scene at
 * its hook.
 */
export function ironCapitalStoryTriggers(): (IronCapitalWorldTrigger | IronCapitalIntroTrigger)[] {
  const out: (IronCapitalWorldTrigger | IronCapitalIntroTrigger)[] = [IRON_CAPITAL_INTRO];
  IRON_CAPITAL_SCENES.forEach((s, i) => {
    const hookId = IRON_CAPITAL_SCENE_HOOKS[s.id];
    const hook = IRON_CAPITAL_HOOKS.find((h) => h.id === hookId);
    if (!hook) throw new Error(`scene "${s.id}" names an unknown hook "${hookId}"`);
    const seen = seenFlag(s.id);
    const gate = `(${s.when}) && !${seen}`;
    const script = [when(gate, [...withSpeakerNames(s.script, speakerName), setFlag(seen)])];
    const base = { id: `story-${s.id}`, region: 'iron-capital' as const, when: gate, script };
    out.push({ ...base, on: 'enterArea', areaId: hook.areaId });
    const prev = IRON_CAPITAL_SCENES[i - 1];
    if (prev && IRON_CAPITAL_SCENE_HOOKS[prev.id] === hookId)
      out.push({ ...base, id: `story-${s.id}-follow`, on: 'flag', expr: gate });
  });
  return out;
}
