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
import { STARTER_GATE, TIDEWATER_SCENES, TW } from './spine';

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

/**
 * Route beats (track TOWNLIFE-tidewater): a short scene the first time the player walks through
 * a spot on each route, so that every leg of the journey shows something of the delta's trouble.
 * They are not spine scenes. Each plays once (`tidewater-beat-<id>-seen`). They only say lines
 * and show emotes: no choices and no battles, so they never change what a story run asks of
 * the player. Each one reads only Tidewater flags.
 */
export interface RouteBeat {
  id: string;
  areaId: string;
  rect: Rect;
  when: FlagExpr;
  script: readonly EventCmd[];
}

const note = (...lines: string[]): EventCmd => ({ cmd: 'say', lines });
const line = (speaker: string, ...lines: string[]): EventCmd => ({ cmd: 'say', speaker, lines });
const mark = (actor: string, emote = '!'): EventCmd => ({ cmd: 'emote', actor, emote });

export const TIDEWATER_ROUTE_BEATS: readonly RouteBeat[] = [
  {
    // Glasswater Flats: the reed-packers' leavings by the lagoon (the gate-reeds quest's witness).
    id: 'reed-twine',
    areaId: 'glasswater-flats',
    rect: [28, 7, 3, 7],
    when: TW.arrived,
    script: [
      note('Snapped reeds float at the lagoon’s edge, tied in bundles with tar twine.'),
      mark('reed-cutter'),
      line(
        'Reed cutter Tam',
        'Hoy! Those aren’t mine. I cut reeds, I don’t snap them.',
        'Somebody bundles them out here at night.',
      ),
    ],
  },
  {
    // Rootwater Mangrove: hatchlings crossing to the shallows; the nests are fewer every year.
    id: 'hatchlings',
    areaId: 'rootwater-mangrove',
    rect: [12, 14, 3, 4],
    when: TW.arrived,
    script: [
      note('A line of hatchlings waddles across the path, heading for the shallows.'),
      mark('nest-counter'),
      line(
        'Nest counter Juna',
        'Mind them! Fewer nests every spring, so every one counts.',
        'Less silt, fewer nests. That’s the sum.',
      ),
    ],
  },
  {
    // Fogreed Maze: someone is lost in the reeds (Lantern Market's quest).
    id: 'humming',
    areaId: 'fogreed-maze',
    rect: [0, 22, 3, 2],
    when: TW.arrived,
    script: [note('Somewhere deep in the fog, someone is humming. Badly.', 'The reeds swallow the sound.')],
  },
  {
    // Eveningtide Flats: the reed-packers' tracks lead into the customs cellars.
    id: 'cellar-tracks',
    areaId: 'eveningtide-flats',
    rect: [9, 22, 4, 4],
    when: `${TW.guildMet} && !${TW.orderMet}`,
    script: [
      note(
        'Fresh boot prints in the mud lead down to the old customs house.',
        'Reed fibres stick in every print.',
      ),
    ],
  },
  {
    // Ricegrass Floodplain: the broken dike.
    id: 'dike-breach',
    areaId: 'ricegrass-floodplain',
    rect: [44, 14, 8, 3],
    when: TW.arrived,
    script: [
      note('A stretch of dike lies broken. Behind it, a paddy is still half sea.'),
      mark('dike-farmer'),
      line(
        'Dike farmer Ana',
        'The spring tide did that. The next one is weeks away.',
        'Gates or silt, somebody had better decide.',
      ),
    ],
  },
  {
    // Headwater Pass: the Ministry measures the meltwater too.
    id: 'survey-stake',
    areaId: 'headwater-pass',
    rect: [30, 12, 3, 3],
    when: TW.arrived,
    script: [
      note('A survey stake stands in the snow, freshly painted: MINISTRY OF WORKS.'),
      note(
        'Somebody is measuring how much meltwater reaches the delta.',
        'A long way up, for a ferry berth.',
      ),
    ],
  },
  {
    // Cinderfen: the guild's gate pins, snapped.
    id: 'gate-pins',
    areaId: 'cinderfen',
    rect: [20, 22, 6, 2],
    when: TW.arrived,
    script: [
      note('A cart of kiln-fired gate pins waits for a skiff to the market.'),
      note('Three are snapped clean through. Too clean for an accident.'),
    ],
  },
  {
    // Leeward Dunes: the old delta mouth under the sand.
    id: 'old-mouth',
    areaId: 'leeward-dunes',
    rect: [41, 10, 4, 4],
    when: TW.arrived,
    script: [
      note(
        'An old channel marker leans out of the dune.',
        'The sea reached this far once. The silt built the land since.',
      ),
    ],
  },
];

/** The flag a route beat sets when it has played. */
export const routeBeatSeen = (id: string): string => `tidewater-beat-${id}-seen`;

/** The route beats as world triggers: once each, on walking into the spot. */
export function tidewaterRouteBeatTriggers(): StoryWorldTrigger[] {
  return TIDEWATER_ROUTE_BEATS.map((b) => {
    const seen = routeBeatSeen(b.id);
    const gate = `(${b.when}) && !${seen}`;
    return {
      id: `tidewater-beat-${b.id}`,
      region: 'tidewater' as const,
      on: 'enterTile' as const,
      areaId: b.areaId,
      rect: b.rect,
      when: gate,
      script: [when(gate, [...b.script, setFlag(seen)])],
    };
  });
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
  return [...out, ...tidewaterRouteBeatTriggers()];
}
