/**
 * The Terrace Highlands trainers (track T24): halls, route and town trainers, faction battles
 * and the championship, with their world placements. Plain data, not registry packs (like
 * `../region.ts`): a trainer pack would refer to the region, which is not registered either.
 * The game and the tests read these modules directly; `tests/sim/regions/terrace/` validates
 * them and walks the region at k = 0 and k = 7.
 */
import type { FamilyId, TrainerId } from '../../../../src/contracts/ids';
import type { TrainerDef } from '../../../../src/contracts/trainer';
import { TERRACE_CHAMPION, TERRACE_COUNCIL } from './championship';
import { TERRACE_FACTION_PLACEMENTS, TERRACE_FACTION_TRAINERS } from './factions';
import { TERRACE_HALL_PLACEMENTS, TERRACE_HALL_TRAINERS } from './halls';
import { TERRACE_ROUTE_PLACEMENTS, TERRACE_ROUTE_TRAINERS } from './routes';
import type { TrainerPlacement } from './types';

export * from './championship';
export * from './factions';
export * from './halls';
export * from './routes';
export * from './story';
export * from './types';

/** Every authored trainer of the region. */
export const TERRACE_TRAINERS: readonly TrainerDef[] = [
  ...TERRACE_HALL_TRAINERS.flatMap((h) => [...h.juniors, h.master]),
  ...TERRACE_ROUTE_TRAINERS,
  ...TERRACE_FACTION_TRAINERS,
  ...TERRACE_COUNCIL,
  TERRACE_CHAMPION,
];

export const TERRACE_TRAINERS_BY_ID: ReadonlyMap<TrainerId, TrainerDef> = new Map(
  TERRACE_TRAINERS.map((t) => [t.id, t]),
);

/**
 * Where every trainer outside the championship stands. The championship's trainers stand in
 * the venue, which the championship track stages.
 */
export const TERRACE_PLACEMENTS: readonly TrainerPlacement[] = [
  ...TERRACE_HALL_PLACEMENTS,
  ...TERRACE_ROUTE_PLACEMENTS,
  ...TERRACE_FACTION_PLACEMENTS,
];

/**
 * Families the roster generator may draw for generated entrants (`RosterInput.regionFamilies`):
 * the region's catalog families, without the legendaries, and without families whose final
 * stage branches outside the region's catalog (the generator cannot pin a branch, so a team
 * built at story position 900 could field a form of another region). Checked against the
 * catalog in the tests.
 */
export const TERRACE_ROSTER_FAMILY_IDS: readonly FamilyId[] = (
  [
    'dingwhelk',
    'dipotter',
    'drippoda',
    'dynaflit',
    'dartmite',
    'dukehop',
    'delfkid',
    'denrime',
    'dreylift',
    'dockpinch',
    'dawnsprig',
    'dashember',
    'dunlurk',
    'dazfume',
    'draftkite',
    'dimnook',
    'drumspade',
    'dauntfang',
    'fodderpip',
    'fumarax',
    'fellstride',
    'fissurefang',
    'fanemoth',
    'impkin',
    'axomere',
    'elmsprig',
    'cloakit',
    'jotquoll',
    'ignitad',
    'furlcoil',
    'oakshoot',
    'firnfinch',
    'lampip',
    'zincoil',
    'flitglow',
    'tuffcub',
    'torchkin',
    'frostbur',
    'nettlepuff',
    'illumite',
    'tinsbill',
    'fieldbore',
    'cowlwhip',
    'ebbpinch',
    'fenstilt',
    'folihop',
    'nookfern',
    'orbwade',
    'lycespin',
    'inkwisp',
    'chillcurl',
    'icequill',
    'hoarsprig',
    'ryefawn',
    'threnwhelp',
    'fossipinch',
    'itchspin',
    'jinxnip',
    'ferrumble',
    'rockpika',
    'lockantler',
    'roastork',
    'ridgetusk',
    'cuspecter',
    'aurapuff',
    'tombcarp',
    'irnscute',
    'oldbrowse',
    'asterfist',
    'fifecada',
  ] as const
).map((id) => id as FamilyId);
export * from './rivals';
