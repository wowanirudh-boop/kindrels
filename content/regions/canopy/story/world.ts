/**
 * Canopy's scenes as world triggers, for a game that runs scripts on the world's interpreter
 * before the story runtime is wired in (the playable slice). Each scene fires at its hook
 * (`CANOPY_STORY_HOOKS`: entering the town, or interacting with the hook's target) once its gate
 * holds, and marks itself seen only when it plays to the end, so a scene left by a lost battle
 * fires again. A scene that shares its hook with the scene before it also fires as soon as its
 * gate turns true, so the inscription runs straight into the guardian, and the championship
 * into the handoff. The same shape as Tidewater's world triggers.
 *
 * The arrival also carries the region intro (track ENTRY-canopy): on the first entry to Mossgate
 * the screen fades to a title card with the region's name and one line of flavour, then the gate
 * ranger walks up to the player and the arrival scene plays as the greeting. The card runs once,
 * behind its own flag, even if the arrival is left unfinished.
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

/** Set once the region's title card has shown (it never shows again). */
export const CANOPY_INTRO_FLAG = 'canopy-intro-seen';

/** The title card: the region's name and one line of flavour. */
export const CANOPY_TITLE_CARD = {
  title: 'The Canopy Ruins',
  line: 'Old stone, giant trees, and a roof of leaves over everything.',
} as const;

/** How long the village shows before the title card fades in. */
const INTRO_SETTLE_MS = 1000;

/** The greeter, where the player steps in from the hub (Mossgate's `hub-gate`, exit right: x 1, y 12). */
const GREETER = 'ranger-fenn';
/** From the ranger's post (3, 10) to the tile beside the player (2, 12). */
const GREETER_WALK = ['down', 'down', 'left'] as const;

/** The world-only opening of the arrival, first entry only: title card, then the greeter walks up. */
export function canopyIntro(): EventCmd[] {
  return [
    when(`!${CANOPY_INTRO_FLAG}`, [
      // A beat in the village first. It also lets the world's own entry fade-in (after its
      // shader warm-up) finish: a fade started under it would be overridden and never complete.
      { cmd: 'wait', ms: INTRO_SETTLE_MS },
      { cmd: 'fade', to: 'out', ms: 400 },
      { cmd: 'say', speaker: CANOPY_TITLE_CARD.title, lines: [CANOPY_TITLE_CARD.line] },
      { cmd: 'fade', to: 'in', ms: 400 },
      setFlag(CANOPY_INTRO_FLAG),
      { cmd: 'moveActor', actor: GREETER, path: [...GREETER_WALK] },
      { cmd: 'face', actor: GREETER, dir: 'left' },
      { cmd: 'face', actor: 'player', dir: 'right' },
    ]),
  ];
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
    const opening = s.id === 'canopy-arrival' ? canopyIntro() : [];
    const script = [
      when(gate, [...opening, ...withSpeakerNames(adjust(s.script, o), canopySpeakerName), setFlag(seen)]),
    ];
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
