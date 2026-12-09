/**
 * Something happens on every Starwell route (track TOWNLIFE-starwell; owner direction
 * 2026-12-09, goal B). Each route has one short scene that plays the first time the player
 * crosses a line on its main path, tied to the region's story ("Stone Rush"):
 *
 * | route             | scene                                                            |
 * | ----------------- | ---------------------------------------------------------------- |
 * | Glass Dunes       | a blast tremor rolls over the dunes                              |
 * | Slot Canyon       | the red wall sheds a rock at your feet; the stone pocket is shut |
 * | Steppe Road       | a herd bolts across the road; one runs into the meadow           |
 * | Salt Lake Shore   | a Duneward driver shows where the shore used to be               |
 * | Gallery Forest    | an airship passes over, crates swinging, every one marked “S.”   |
 * | Fog Coast         | the fog comes in, and a girl calls out for the bell              |
 * | Ember Fields      | a claim lookout holds you back while a charge goes off           |
 * | Observatory Range | the Director's surveyors stake her no-digging line               |
 *
 * The blasting scenes stop once the charges are pulled (`starwell-guardian-calmed`), the survey
 * line once the charter is signed. Each scene plays once (`starwell-beat-<route>`). Lines are on
 * plain path tiles, never in wild grass, so a walk to the grass or to a trainer is not
 * interrupted. The Slot Canyon's stone pocket stays shut until the stone-shover is dealt with
 * (`./quests.ts`): a hidden side area with an in-world reason.
 */
import type { Rect } from '../../../../src/contracts/area';
import type { EventCmd, FlagExpr } from '../../../../src/contracts/story';
import { emote, walk } from '../../../_lib/townsfolk';
import { questFlags } from './quests';

const R = 'starwell';
const CALMED = 'starwell-guardian-calmed';
const STORY_DONE = 'starwell-story-done';

/** An `enterTile` trigger, in the shape of the script engine's `TriggerDef`. */
export interface RouteEvent {
  id: string;
  on: 'enterTile';
  region: 'starwell';
  areaId: string;
  rect: Rect;
  when: FlagExpr;
  script: readonly EventCmd[];
}

/** The flag a route scene sets when it has played. */
export const beatFlag = (route: string): string => `${R}-beat-${route}`;

const say = (speaker: string | undefined, ...lines: string[]): EventCmd =>
  speaker === undefined ? { cmd: 'say', lines } : { cmd: 'say', speaker, lines };

function beat(route: string, rect: Rect, script: readonly EventCmd[], gate?: FlagExpr): RouteEvent {
  const flag = beatFlag(route);
  return {
    id: `starwell-beat-${route}`,
    on: 'enterTile',
    region: R,
    areaId: route,
    rect,
    when: gate ? `!${flag} && ${gate}` : `!${flag}`,
    // The flag is set first, so a scene left half-way never plays twice.
    script: [{ cmd: 'setFlag', flag }, ...script],
  };
}

export const STARWELL_ROUTE_BEATS: readonly RouteEvent[] = [
  beat(
    'glass-dunes',
    [27, 12, 1, 3],
    [
      say(undefined, 'The sand hums under your feet.', 'Far to the east, a dull boom rolls over the dunes.'),
      emote('dune-hiker'),
      say('Hiker Rosa', 'Another blast at the crater.', 'You feel those all the way from Oasis Rest now.'),
    ],
    `!${CALMED}`,
  ),
  beat(
    'slot-canyon',
    [15, 8, 2, 12],
    [
      say(undefined, 'A crack, high up. Stones bounce down the red wall', 'and land a step in front of you.'),
      emote('canyon-hiker'),
      say('Hiker Mateo', 'Every blast at the crater shakes more loose.', 'Keep an eye on the rim.'),
    ],
    `!${CALMED}`,
  ),
  beat(
    'steppe-road',
    [18, 22, 4, 1],
    [
      say(
        undefined,
        'The ground shudders. A herd of Gazkin thunders over the road',
        'and scatters into the grass.',
      ),
      emote('herd-boy'),
      say(
        'Herd boy Tam',
        'Not again! The young one ran into the meadow.',
        'Mum will be worried sick in Grassreach.',
      ),
    ],
    `!${CALMED}`,
  ),
  beat(
    'salt-lake-shore',
    [14, 3, 12, 1],
    [
      emote('wagon-driver'),
      say('Driver Yusuf', 'See those old stakes up here? That was the shore', 'when I was a boy.'),
      say(
        'Driver Yusuf',
        'Now look how far down the water sits.',
        'Duneward moves again tomorrow. Third time this year.',
      ),
    ],
  ),
  beat(
    'gallery-forest',
    [12, 13, 1, 4],
    [
      say(
        undefined,
        'A shadow slides over the canopy: an airship, low and slow,',
        'heading inland. Crates swing under it.',
      ),
      emote('forest-walker', '?'),
      say(
        'Forest walker Ode',
        'Every crate stencilled with one letter. “S.”',
        'Nobody round here buys anything by air.',
      ),
    ],
  ),
  beat(
    'fog-coast',
    [26, 3, 1, 17],
    [
      say(undefined, 'Fog rolls in off the water. Somewhere east, a bell rings.'),
      say('A voice in the fog', 'Hello? Dad? Is that the bell?'),
      emote('coast-walker', '?'),
      say('Walker Cal', 'That’s Bram’s girl, out on the far beach.', 'He’ll be pacing the quay in Fogwharf.'),
    ],
    `!${questFlags('lost-in-fog').stop(0)}`,
  ),
  beat(
    'ember-fields',
    [6, 11, 1, 6],
    [
      emote('blast-lookout'),
      say('Lookout Dunn', 'Hold it there! Charge going off!'),
      { cmd: 'wait', ms: 600 },
      say(undefined, 'BOOM. The ground jumps. Cinders patter down like rain.'),
      say('Lookout Dunn', 'All clear. Mind the cinders.', 'The boss is at the camp, south-east.'),
    ],
    `!${CALMED}`,
  ),
  beat(
    'observatory-range',
    [30, 30, 8, 1],
    [
      emote('line-surveyor'),
      say(
        'Surveyor Ilse',
        'Mind the stakes! This is the Director’s line.',
        'North of it, no digging. If the towns sign.',
      ),
      say('Surveyor Ilse', 'She’s petitioned every town.', 'Moreno signed his copy without reading it.'),
    ],
    `!${STORY_DONE}`,
  ),
];

/**
 * The stone pocket on the Slot Canyon rim: shut while the stone-shover keeps rolling rocks into
 * it. Stepping in, Rook calls the player back; the pocket opens once the stone-shover is beaten
 * or caught (`STONE_SHOVER`, stop 0).
 */
export const STONE_POCKET: RouteEvent = {
  id: 'starwell-stone-pocket',
  on: 'enterTile',
  region: R,
  areaId: 'slot-canyon',
  rect: [24, 22, 1, 1],
  when: `!${questFlags('stone-shover').stop(0)}`,
  script: [
    emote('rope-hand-rook'),
    say('Rope hand Rook', 'Not in there! Something keeps rolling rocks into that pocket.'),
    walk('player', ['right']),
  ],
};

/** Every route event, for the world's triggers (`../story/world.ts`). */
export const STARWELL_ROUTE_EVENTS: readonly RouteEvent[] = [...STARWELL_ROUTE_BEATS, STONE_POCKET];
