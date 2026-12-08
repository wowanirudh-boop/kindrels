/**
 * Where Iron Capital's scenes play in the world: each scene is bound to one of the named, empty
 * story hooks the region track left in `world/scripts.ts` (`IRON_CAPITAL_HOOKS`, listed in
 * content/regions/iron-capital/shots/NOTES.md). Every hook there fires on entering its area; a
 * scene plays at its hook once its gate holds. Also the region's story gate, its objective line
 * ("Next:") and the objectives' English text.
 */
import { type AreaId, areaId } from '../../../../src/contracts/ids';
import type { ObjectiveDef, RegionStoryDef } from '../../../../src/contracts/story';
import { IC } from './spine';

/** The hook ids this story uses (names from the region track's `IRON_CAPITAL_HOOKS`). */
export const IRON_CAPITAL_HOOK_IDS = [
  'ironcap-arrive-cinder-gate',
  'ironcap-arrive-foundry-ward',
  'ironcap-arrive-canal-ward',
  'ironcap-arrive-old-quarter',
  'ironcap-arrive-grainhold',
  'ironcap-arrive-quarrytown',
  'ironcap-arrive-portwatch',
  'ironcap-arrive-timberfall',
  'ironcap-conscription-depots',
  'ironcap-smokestacks',
  'ironcap-clock-tower',
  'ironcap-metro-line',
  'ironcap-clue-site',
  'ironcap-championship-venue',
  'ironcap-smelter-road',
  'ironcap-harvest-lane',
  'ironcap-tideway-cut',
  'ironcap-frostline-pass',
  'ironcap-quarry-track',
  'ironcap-sawmill-trail',
] as const;
export type IronCapitalHookId = (typeof IRON_CAPITAL_HOOK_IDS)[number];

/**
 * Scene id → the hook it plays at. Several scenes share a hook; each has its own gate, so the
 * one whose gate holds plays (in data order if more than one does).
 */
export const IRON_CAPITAL_SCENE_HOOKS: Readonly<Record<string, IronCapitalHookId>> = {
  'iron-capital-arrival': 'ironcap-arrive-foundry-ward',
  'iron-capital-depot': 'ironcap-conscription-depots',
  'iron-capital-metro': 'ironcap-metro-line',
  'iron-capital-assembly': 'ironcap-clock-tower',
  'iron-capital-archive': 'ironcap-clue-site',
  'iron-capital-front-break': 'ironcap-metro-line',
  'iron-capital-depots': 'ironcap-conscription-depots',
  'iron-capital-stoll': 'ironcap-clock-tower',
  'iron-capital-kael': 'ironcap-championship-venue',
  'iron-capital-resolution': 'ironcap-clock-tower',
  'iron-capital-championship': 'ironcap-championship-venue',
  'iron-capital-handoff': 'ironcap-championship-venue',
  'iron-capital-canal-ward': 'ironcap-arrive-canal-ward',
  'iron-capital-old-quarter': 'ironcap-arrive-old-quarter',
  'iron-capital-grainhold': 'ironcap-arrive-grainhold',
  'iron-capital-quarrytown': 'ironcap-arrive-quarrytown',
  'iron-capital-portwatch': 'ironcap-arrive-portwatch',
  'iron-capital-timberfall': 'ironcap-arrive-timberfall',
  'iron-capital-smokestacks': 'ironcap-smokestacks',
  'iron-capital-draw-notice': 'ironcap-smelter-road',
  'iron-capital-draw-courier': 'ironcap-harvest-lane',
  'iron-capital-fleet-tender': 'ironcap-tideway-cut',
  'iron-capital-frost-patrol': 'ironcap-frostline-pass',
  'iron-capital-stone-convoy': 'ironcap-quarry-track',
  'iron-capital-fern-nets': 'ironcap-sawmill-trail',
};

/** Iron Capital's core story is done, championship included (the travel desk reads this). */
export const IRON_CAPITAL_STORY_GATE: RegionStoryDef = {
  regionId: 'iron-capital',
  coreDone: `${IC.storyDone} && ${IC.championship}`,
};

/**
 * The flags the world's region completion needs besides the championship
 * (`WorldSystemsOptions.coreFlags`).
 */
export const IRON_CAPITAL_CORE_FLAGS: readonly string[] = [IC.storyDone];

const at = (id: string): AreaId => areaId(id);

const step = (id: string, when: string, done: string, area: string): ObjectiveDef => ({
  id: `iron-capital-${id}`,
  scope: 'iron-capital',
  when,
  done,
  text: `objective.iron-capital.${id}`,
  at: at(area),
});

/** The "Next:" line in Iron Capital, first match wins. */
export const IRON_CAPITAL_OBJECTIVES: readonly ObjectiveDef[] = [
  step('arrive', 'true', IC.arrived, 'foundry-ward'),
  step('depot', IC.arrived, IC.depotSeen, 'depot-row'),
  step('metro', IC.depotSeen, IC.frontMet, 'metro-concourse'),
  step('assembly', IC.frontMet, IC.planMade, 'old-quarter'),
  step('vault', IC.planMade, IC.recordsFound, 'bunker-complex'),
  step('front', IC.recordsFound, IC.frontHeld, 'metro-concourse'),
  step('depots', IC.frontHeld, IC.depotsHeld, 'depot-row'),
  step('tower', IC.depotsHeld, IC.stollBeaten, 'old-quarter'),
  step('citadel', IC.stollBeaten, IC.kaelBeaten, 'citadel-arena'),
  step('broadcast', IC.kaelBeaten, IC.storyDone, 'old-quarter'),
  step('championship', IC.storyDone, IC.championship, 'citadel-arena'),
  step('handoff', IC.championship, IC.handoffDone, 'citadel-arena'),
];

/** English text for the objective keys, for the strings table (ui-ux owns the table). */
export const IRON_CAPITAL_OBJECTIVE_TEXT: Readonly<Record<string, string>> = {
  'objective.iron-capital.arrive': 'Walk east into Foundry Ward and sign in at its gate.',
  'objective.iron-capital.depot': 'Go with Kasimir to his father’s depot on Depot Row.',
  'objective.iron-capital.metro': 'Meet Nadia’s contact in the metro.',
  'objective.iron-capital.assembly': 'Take the ledger to Speaker Fisk under the clock tower.',
  'objective.iron-capital.vault': 'Find the Ministry’s copied records in the bunker vault.',
  'objective.iron-capital.front': 'Tell the Front in the metro what you found.',
  'objective.iron-capital.depots': 'Hold the trains at the depots on draw night.',
  'objective.iron-capital.tower': 'Clear the clock-tower stair for the broadcast.',
  'objective.iron-capital.citadel': 'Answer the Marshal’s summons at the Citadel.',
  'objective.iron-capital.broadcast': 'Be at the clock tower when the Speaker reads.',
  'objective.iron-capital.championship': 'Enter the championship at the Citadel arena.',
  'objective.iron-capital.handoff': 'Say your goodbyes at the Citadel arena.',
};
