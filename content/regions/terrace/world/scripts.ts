/**
 * Terrace Highlands scripts (track R2): the functional hand-over lines of the four item givers,
 * and the named, empty story hooks the story bible (track T12b) fills in later. No dialogue is
 * written here; every hook has an empty script and a stable id.
 *
 * Content may import only contracts, so the trigger shapes mirror the script engine's
 * `TriggerDef` (an `interact` or an `enterArea` trigger); the game passes them as they are.
 */
import type { RegionId } from '../../../../src/contracts/ids';
import type { EventCmd } from '../../../../src/contracts/story';
import type { InteractTrigger } from '../../../hub/world/scripts';

const region: RegionId = 'terrace';

export interface AreaTrigger {
  id: string;
  on: 'enterArea';
  areaId: string;
  region: RegionId;
  once?: boolean;
  script: readonly EventCmd[];
}

const give = (speaker: string, line: string): readonly EventCmd[] => [{ cmd: 'say', speaker, lines: [line] }];

/** The four counters that hand over a traversal item (functional lines only). */
export const TERRACE_TRIGGERS: readonly InteractTrigger[] = [
  {
    id: 'stepvale-rope-warden',
    on: 'interact',
    areaId: 'stepvale',
    target: 'rope-warden',
    region,
    script: give('Rope-warden', 'Take a grapple line from the rack. It climbs the cliff bands.'),
  },
  {
    id: 'mistcloister-cloister-monk',
    on: 'interact',
    areaId: 'mistcloister',
    target: 'cloister-monk',
    region,
    script: give('Monk', 'Take a lantern from the shelf. The cellars and caves are dark.'),
  },
  {
    id: 'saltstair-boat-hand',
    on: 'interact',
    areaId: 'saltstair',
    target: 'boat-hand',
    region,
    script: give('Boat-hand', 'Take a skiff from the rack. The lake is wide.'),
  },
  {
    id: 'dustwind-dune-trader',
    on: 'interact',
    areaId: 'dustwind-plateau',
    target: 'dune-trader',
    region,
    script: give('Trader', 'Take a pair of treads. The deep sand will not slow you.'),
  },
];

/** Story hooks: a town arrival for each town, the places the story bible names, the clue site and the venue. */
export const TERRACE_HOOKS: readonly (AreaTrigger | InteractTrigger)[] = [
  // Town arrivals.
  { id: 'terrace-arrive-stepvale', on: 'enterArea', areaId: 'stepvale', region, script: [] },
  { id: 'terrace-arrive-mistcloister', on: 'enterArea', areaId: 'mistcloister', region, script: [] },
  { id: 'terrace-arrive-ropehang', on: 'enterArea', areaId: 'ropehang', region, script: [] },
  { id: 'terrace-arrive-saltstair', on: 'enterArea', areaId: 'saltstair', region, script: [] },
  { id: 'terrace-arrive-mirrormere', on: 'enterArea', areaId: 'mirrormere', region, script: [] },
  // Faction and story locations: the elder grove, the cave extraction site, the bridge village.
  {
    id: 'terrace-site-elder-grove',
    on: 'interact',
    areaId: 'mistcloister',
    target: 'elder-grove',
    region,
    script: [],
  },
  {
    id: 'terrace-site-extraction',
    on: 'interact',
    areaId: 'ice-caves',
    target: 'extraction-site',
    region,
    script: [],
  },
  {
    id: 'terrace-site-ropehang-bridge',
    on: 'interact',
    areaId: 'ropehang',
    target: 'bridge-sign',
    region,
    script: [],
  },
  // The clue site (the monastery's inner cellar).
  {
    id: 'terrace-clue-site',
    on: 'interact',
    areaId: 'monastery-cellars',
    target: 'clue-site',
    region,
    script: [],
  },
  // The championship venue.
  { id: 'terrace-venue-enter', on: 'enterArea', areaId: 'mirrormere-court', region, script: [] },
  {
    id: 'terrace-venue-dais',
    on: 'interact',
    areaId: 'mirrormere-court',
    target: 'venue-dais',
    region,
    script: [],
  },
];
