/**
 * Starwell scripts. Two parts:
 *  - `STARWELL_TRIGGERS`: functional lines only, the hand-over of the travel items;
 *  - `STARWELL_STORY_HOOKS`: named, EMPTY hooks for the story track (T12b): town arrival, the
 *    faction locations, the clue site and the championship venue. They run no commands. The
 *    story track fills `script` (and may add `when` and `once`); it must not rename the ids.
 *
 * Content may import only contracts, so the shapes mirror the script engine's `TriggerDef`
 * (`interact` and `enterArea` triggers); the game passes them to the engine as they are.
 */
import type { EventCmd } from '../../../../src/contracts/story';
import type { InteractTrigger } from '../../../hub/world/scripts';

export const STARWELL_TRIGGERS: readonly InteractTrigger[] = [
  {
    id: 'oasis-rest-trader',
    on: 'interact',
    areaId: 'oasis-rest',
    target: 'trader',
    region: 'starwell',
    script: [
      {
        cmd: 'say',
        speaker: 'Trader',
        lines: ['Take a pair of treads from the crate. The deep sand will not slow you down.'],
      },
    ],
  },
  {
    id: 'canyonmouth-guide',
    on: 'interact',
    areaId: 'canyonmouth',
    target: 'canyon-guide',
    region: 'starwell',
    script: [
      {
        cmd: 'say',
        speaker: 'Guide',
        lines: ['A grapple line from the crate will take you up the red wall in the slot canyon.'],
      },
    ],
  },
  {
    id: 'grassreach-lamplighter',
    on: 'interact',
    areaId: 'grassreach',
    target: 'lamplighter',
    region: 'starwell',
    script: [
      {
        cmd: 'say',
        speaker: 'Lamplighter',
        lines: ['Take a glow lantern from the crate. The tombs and the tubes are dark without one.'],
      },
    ],
  },
];

/** A story hook: an empty script on a named place. */
export type StoryHook =
  | {
      id: string;
      on: 'enterArea';
      areaId: string;
      region: 'starwell';
      /** What the hook is for, in the story track's words. */
      purpose: string;
      script: readonly EventCmd[];
    }
  | {
      id: string;
      on: 'interact';
      areaId: string;
      /** The object id the player faces. */
      target: string;
      region: 'starwell';
      purpose: string;
      script: readonly EventCmd[];
    };

const arrival = (areaId: string, purpose: string): StoryHook => ({
  id: `starwell-arrive-${areaId}`,
  on: 'enterArea',
  areaId,
  region: 'starwell',
  purpose,
  script: [],
});

const at = (id: string, areaId: string, target: string, purpose: string): StoryHook => ({
  id,
  on: 'interact',
  areaId,
  target,
  region: 'starwell',
  purpose,
  script: [],
});

export const STARWELL_STORY_HOOKS: readonly StoryHook[] = [
  // Town arrival.
  arrival('oasis-rest', 'town arrival: the region gate; the first town'),
  arrival('canyonmouth', 'town arrival'),
  arrival('grassreach', 'town arrival'),
  arrival('fogwharf', 'town arrival'),
  arrival('starwell', 'town arrival: the observatory city'),
  // Faction locations (story bible: "Stone Rush", no villain).
  at(
    'starwell-hook-caravan-camp',
    'salt-lake-shore',
    'caravan-lead',
    'faction place: the caravan camp that has to move',
  ),
  at(
    'starwell-hook-prospector-camp',
    'ember-fields',
    'prospector-boss',
    'faction place: the prospectors at the meteor crater',
  ),
  at('starwell-hook-observatory', 'starwell', 'astronomer', 'faction place: the observatory astronomers'),
  at(
    'starwell-hook-tomb-guardian',
    'sun-tombs',
    'guardian-dais',
    'story boss place: the tomb guardian wakes here',
  ),
  // Clue site.
  at('starwell-hook-clue-site', 'starfall-vault', 'star-chart-case', 'clue site: the star chart'),
  // Championship venue.
  arrival('observatory-arena', 'championship venue: the arena is entered'),
  at(
    'starwell-hook-arena-marshal',
    'observatory-arena',
    'arena-marshal',
    'championship venue: the marshal who opens the bracket',
  ),
];
