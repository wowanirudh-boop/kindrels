/**
 * Where Starwell's scenes play in the world: each scene is bound to one of the named, empty
 * story hooks the region track leaves in `world/scripts.ts` (`STARWELL_STORY_HOOKS`, listed in
 * content/regions/starwell/NOTES.md). A hook fires when the player enters its area or faces its
 * object; the scene plays there once its gate holds. Also the region's story gate, its objective
 * line ("Next:") and the objectives' English text.
 */
import { type AreaId, areaId } from '../../../../src/contracts/ids';
import type { ObjectiveDef, RegionStoryDef } from '../../../../src/contracts/story';
import { SW } from './spine';

/** The hook ids this story uses (names from the region track's `STARWELL_STORY_HOOKS`). */
export const STARWELL_HOOK_IDS = [
  // Wayspring's arrival is the region intro, a world trigger (`STARWELL_INTRO`); no scene binds it.
  'starwell-arrive-wayspring',
  'starwell-arrive-oasis-rest',
  'starwell-arrive-canyonmouth',
  'starwell-arrive-grassreach',
  'starwell-arrive-fogwharf',
  'starwell-arrive-starwell',
  'starwell-hook-caravan-camp',
  'starwell-hook-prospector-camp',
  'starwell-hook-observatory',
  'starwell-hook-tomb-guardian',
  'starwell-hook-clue-site',
  'starwell-arrive-observatory-arena',
  'starwell-hook-arena-marshal',
] as const;
export type StarwellHookId = (typeof STARWELL_HOOK_IDS)[number];

/** Scene id → the hook it plays at. Several scenes may share a hook; they play in data order. */
export const STARWELL_SCENE_HOOKS: Readonly<Record<string, StarwellHookId>> = {
  'starwell-arrival': 'starwell-arrive-oasis-rest',
  'starwell-caravan': 'starwell-hook-caravan-camp',
  'starwell-claim': 'starwell-hook-prospector-camp',
  'starwell-observatory': 'starwell-hook-observatory',
  'starwell-guardian-wakes': 'starwell-hook-tomb-guardian',
  'starwell-star-chart': 'starwell-hook-clue-site',
  'starwell-confrontation': 'starwell-hook-tomb-guardian',
  'starwell-resolution': 'starwell-hook-tomb-guardian',
  'starwell-championship': 'starwell-hook-arena-marshal',
  'starwell-handoff': 'starwell-hook-arena-marshal',
  'starwell-canyonmouth': 'starwell-arrive-canyonmouth',
  'starwell-grassreach': 'starwell-arrive-grassreach',
  'starwell-fogwharf': 'starwell-arrive-fogwharf',
  'starwell-dome-city': 'starwell-arrive-starwell',
  'starwell-venue': 'starwell-arrive-observatory-arena',
};

/** Starwell's core story is done, championship included (the travel desk reads this). */
export const STARWELL_STORY_GATE: RegionStoryDef = {
  regionId: 'starwell',
  coreDone: `${SW.storyDone} && ${SW.championship}`,
};

/**
 * The flags the world's region completion needs besides the championship
 * (`WorldSystemsOptions.coreFlags`).
 */
export const STARWELL_CORE_FLAGS: readonly string[] = [SW.storyDone];

const at = (id: string): AreaId => areaId(id);

/** The "Next:" line in Starwell, first match wins. */
export const STARWELL_OBJECTIVES: readonly ObjectiveDef[] = [
  {
    id: 'starwell-arrive',
    scope: 'starwell',
    when: 'true',
    done: SW.arrived,
    text: 'objective.starwell.arrive',
    at: at('oasis-rest'),
  },
  {
    id: 'starwell-caravan',
    scope: 'starwell',
    when: SW.arrived,
    done: SW.caravanMet,
    text: 'objective.starwell.caravan',
    at: at('salt-lake-shore'),
  },
  {
    id: 'starwell-claim',
    scope: 'starwell',
    when: SW.caravanMet,
    done: SW.claimMet,
    text: 'objective.starwell.claim',
    at: at('ember-fields'),
  },
  {
    id: 'starwell-observatory',
    scope: 'starwell',
    when: SW.claimMet,
    done: SW.observatoryMet,
    text: 'objective.starwell.observatory',
    at: at('starwell'),
  },
  {
    id: 'starwell-tombs',
    scope: 'starwell',
    when: SW.observatoryMet,
    done: SW.guardianWoke,
    text: 'objective.starwell.tombs',
    at: at('sun-tombs'),
  },
  {
    id: 'starwell-vault',
    scope: 'starwell',
    when: SW.guardianWoke,
    done: SW.clue,
    text: 'objective.starwell.vault',
    at: at('starfall-vault'),
  },
  {
    id: 'starwell-dais',
    scope: 'starwell',
    when: SW.clue,
    done: SW.storyDone,
    text: 'objective.starwell.dais',
    at: at('sun-tombs'),
  },
  {
    id: 'starwell-championship',
    scope: 'starwell',
    when: SW.storyDone,
    done: SW.championship,
    text: 'objective.starwell.championship',
    at: at('observatory-arena'),
  },
  {
    id: 'starwell-handoff',
    scope: 'starwell',
    when: SW.championship,
    done: SW.handoffDone,
    text: 'objective.starwell.handoff',
    at: at('observatory-arena'),
  },
];

/** English text for the objective keys, for the strings table (ui-ux owns the table). */
export const STARWELL_OBJECTIVE_TEXT: Readonly<Record<string, string>> = {
  'objective.starwell.arrive': 'Meet the oasis keeper in Oasis Rest, east of Wayspring.',
  'objective.starwell.caravan': 'Visit Duneward’s caravan camp by the salt lake, south of Oasis Rest.',
  'objective.starwell.claim': 'See the crater claim in the Ember Fields, up the slot canyon.',
  'objective.starwell.observatory': 'Hear the observatory out in Starwell, north up the range.',
  'objective.starwell.tombs': 'Check the seals in the sun tombs. Bring a glow lantern.',
  'objective.starwell.vault': 'Read the old charts in the starfall vault on the range.',
  'objective.starwell.dais': 'Meet Quell at the guardian’s dais in the sun tombs.',
  'objective.starwell.championship': 'Enter the championship at the observatory arena.',
  'objective.starwell.handoff': 'Say your goodbyes at the observatory arena.',
};
