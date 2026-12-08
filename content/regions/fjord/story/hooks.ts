/**
 * Where Fjord's scenes play in the world: each scene is bound to one of the named, empty story
 * hooks the region track left in `world/scripts.ts` (`FJORD_STORY_HOOKS`). An arrival hook fires
 * when the player enters its area; a hook with an object fires when the player faces that
 * object and confirms. The scene plays there once its gate holds. Also the region's story gate,
 * its objective line ("Next:") and the objectives' English text.
 */
import { type AreaId, areaId } from '../../../../src/contracts/ids';
import type { ObjectiveDef, RegionStoryDef } from '../../../../src/contracts/story';
import { FJ } from './spine';

/** The hook ids this story uses (ids from the region track's `FJORD_STORY_HOOKS`). */
export const FJORD_HOOK_IDS = [
  'fjord.arrive.harrowhaven',
  'fjord.arrive.pinecrest',
  'fjord.arrive.beaconholm',
  'fjord.arrive.steamholt',
  'fjord.arrive.northsound',
  'fjord.faction.beacon',
  'fjord.faction.church',
  'fjord.faction.mine',
  'fjord.clue.isolated-lineage',
  'fjord.venue.northsound',
] as const;
export type FjordHookId = (typeof FJORD_HOOK_IDS)[number];

/** Scene id → the hook it plays at. Several scenes may share a hook; they play in data order. */
export const FJORD_SCENE_HOOKS: Readonly<Record<string, FjordHookId>> = {
  'fjord-arrival': 'fjord.arrive.harrowhaven',
  'fjord-dark-beacon': 'fjord.faction.beacon',
  'fjord-copper-mine': 'fjord.faction.mine',
  'fjord-sea-caves': 'fjord.clue.isolated-lineage',
  'fjord-drowned-church': 'fjord.faction.church',
  'fjord-beacon': 'fjord.faction.beacon',
  'fjord-beacon-resolution': 'fjord.faction.beacon',
  'fjord-championship': 'fjord.venue.northsound',
  'fjord-handoff': 'fjord.venue.northsound',
  'fjord-pinecrest': 'fjord.arrive.pinecrest',
  'fjord-beaconholm': 'fjord.arrive.beaconholm',
  'fjord-steamholt': 'fjord.arrive.steamholt',
  'fjord-northsound': 'fjord.arrive.northsound',
};

/** Fjord's core story is done, championship included (the travel desk reads this). */
export const FJORD_STORY_GATE: RegionStoryDef = {
  regionId: 'fjord',
  coreDone: `${FJ.storyDone} && ${FJ.championship}`,
};

/**
 * The flags the world's region completion needs besides the championship
 * (`WorldSystemsOptions.coreFlags`).
 */
export const FJORD_CORE_FLAGS: readonly string[] = [FJ.storyDone];

const at = (id: string): AreaId => areaId(id);

/** The "Next:" line in Fjord, first match wins. */
export const FJORD_OBJECTIVES: readonly ObjectiveDef[] = [
  {
    id: 'fjord-arrive',
    scope: 'fjord',
    when: 'true',
    done: FJ.arrived,
    text: 'objective.fjord.arrive',
    at: at('harrowhaven'),
  },
  {
    id: 'fjord-beacon-dark',
    scope: 'fjord',
    when: FJ.arrived,
    done: FJ.beaconSeen,
    text: 'objective.fjord.beacon-dark',
    at: at('beaconholm'),
  },
  {
    id: 'fjord-mine',
    scope: 'fjord',
    when: FJ.beaconSeen,
    done: FJ.mineFound,
    text: 'objective.fjord.mine',
    at: at('copper-mine'),
  },
  {
    id: 'fjord-caves',
    scope: 'fjord',
    when: FJ.mineFound,
    done: FJ.clue,
    text: 'objective.fjord.caves',
    at: at('sea-caves'),
  },
  {
    id: 'fjord-church',
    scope: 'fjord',
    when: FJ.clue,
    done: FJ.lieutenantBeaten,
    text: 'objective.fjord.church',
    at: at('kelp-sound'),
  },
  {
    id: 'fjord-beacon',
    scope: 'fjord',
    when: FJ.lieutenantBeaten,
    done: FJ.storyDone,
    text: 'objective.fjord.beacon',
    at: at('beaconholm'),
  },
  {
    id: 'fjord-championship',
    scope: 'fjord',
    when: FJ.storyDone,
    done: FJ.championship,
    text: 'objective.fjord.championship',
    at: at('northsound'),
  },
  {
    id: 'fjord-handoff',
    scope: 'fjord',
    when: FJ.championship,
    done: FJ.handoffDone,
    text: 'objective.fjord.handoff',
    at: at('northsound'),
  },
];

/** English text for the objective keys, for the strings table (ui-ux owns the table). */
export const FJORD_OBJECTIVE_TEXT: Readonly<Record<string, string>> = {
  'objective.fjord.arrive': 'Walk east to Harrowhaven. Harbourmaster Kett will meet you.',
  'objective.fjord.beacon-dark': 'Ask Keeper Morrow why Beaconholm’s lighthouse went dark.',
  'objective.fjord.mine': 'Look in the old copper mine. Its door is on Heather Moor.',
  'objective.fjord.caves': 'Find the beacon Kindrels in the sea caves under Beaconholm.',
  'objective.fjord.church': 'Find the Front’s boat at the drowned church on Kelp Sound.',
  'objective.fjord.beacon': 'Climb to the lamp room at Beaconholm lighthouse.',
  'objective.fjord.championship': 'Enter the championship at Northsound.',
  'objective.fjord.handoff': 'Say your goodbyes at Northsound.',
};
