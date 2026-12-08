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

/**
 * The region intro (track ENTRY-tidewater), wrapped around the arrival scene at the gate
 * village: a short fade and a title box with the region's name, then Wren Alder walks over
 * from her post and greets the player (the arrival scene, with the first partner when this is
 * the first region), then three plain pointers: the healer, the first hall and where to train,
 * and the first goal. Each part runs once, behind its own flag. The pointers live here, not in the
 * scene, because the story engine's scenes carry no stage directions (`moveActor`, `fade`).
 */
export const TIDEWATER_INTRO = {
  /** Set once the title box has shown. */
  titleFlag: 'tidewater-intro-title',
  /** Set once Wren's pointers have played to the end. */
  seenFlag: 'tidewater-intro-seen',
  /** The gate village, where the intro plays. */
  areaId: 'cradlewater',
  /** The title box: the region's name and one line of flavour. */
  title: {
    name: 'Tidewater Delta',
    line: 'Stilt towns, mangrove channels, and a tide that runs everything.',
  },
  /** The greeter's NPC id in Cradlewater, and the path she walks to meet the player at the gate. */
  greeter: {
    id: 'wren-alder',
    name: 'Wren Alder',
    walk: ['down', 'down'] as const,
    back: ['up', 'up'] as const,
  },
  /** Wren's pointers after the welcome: at most two short lines a box. */
  pointers: [
    ['Tired Kindrels? The healer in the mending house, just up there,', 'looks after them for free.'],
    [
      'The first hall is in Stiltmoor, next door east: Water and Grass types.',
      'Catch a friend on Glasswater Flats and train a little first.',
    ],
    ['Your first goal: walk east to Stiltmoor.', 'Get a skiff from the boatwright, then try the hall.'],
  ] as readonly (readonly string[])[],
} as const;

const I = TIDEWATER_INTRO;

/** The fade and title box, once. */
function introTitle(): EventCmd[] {
  return [
    when(`!${I.titleFlag}`, [
      { cmd: 'fade', to: 'out', ms: 300 },
      { cmd: 'fade', to: 'in', ms: 500 },
      { cmd: 'say', speaker: I.title.name, lines: [I.title.line] },
      setFlag(I.titleFlag),
    ]),
    // Wren walks over from her post beside the gate (C1b's walking NPCs).
    when(`!${I.seenFlag}`, [
      { cmd: 'moveActor', actor: I.greeter.id, path: [...I.greeter.walk] },
      { cmd: 'face', actor: I.greeter.id, dir: 'left' },
      { cmd: 'face', actor: 'player', dir: 'right' },
    ]),
  ];
}

/** Wren's pointers and her walk back to her post, once. */
function introPointers(): EventCmd[] {
  return [
    when(`!${I.seenFlag}`, [
      ...I.pointers.map((lines): EventCmd => ({ cmd: 'say', speaker: I.greeter.name, lines: [...lines] })),
      setFlag(I.seenFlag),
      { cmd: 'moveActor', actor: I.greeter.id, path: [...I.greeter.back] },
      { cmd: 'face', actor: I.greeter.id, dir: 'down' },
    ]),
  ];
}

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
    const body = [...withSpeakerNames(adjust(s.script, o), speakerName), setFlag(seen)];
    // The arrival at the gate village is the region intro's centre.
    const script =
      s.id === 'tidewater-arrival'
        ? [when(gate, [...introTitle(), ...body, ...introPointers()])]
        : [when(gate, body)];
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
