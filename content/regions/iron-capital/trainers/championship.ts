/**
 * The Iron Capital championship (track T24; trainers-competition draft §3.7–3.8): the High
 * Council in battle order, the champion, and what the 64-entrant draw needs from the region:
 * the returning named trainers with their tiers, the culture name list and the region's
 * families with their types. The 63 NPC entrants are generated from these at first entry
 * (`generateEntrants`); the persistent rivals come from their careers.
 *
 * Band positions follow §3.7 and the engine (`COUNCIL_BAND_POS`, `CHAMPION_BAND_POS`): the High
 * Council at 0.96, 0.97, 0.98 and 0.99 in battle order, the champion at 1.0. Story position
 * 950 (council) and 1000 (champion) with the councillor and champion stage bonus field final
 * stages throughout.
 */
import {
  type FamilyId,
  familyId,
  type TrainerId,
  type TypeId,
  trainerId,
} from '../../../../src/contracts/ids';
import type { TrainerDef } from '../../../../src/contracts/trainer';
import { CLASS, plan, trainer } from './common';
import { leaderPlan } from './plans';

export const IRON_CAPITAL_COUNCIL_TRAINERS: readonly TrainerDef[] = [
  trainer({
    id: 'ic-council-rauch',
    name: 'Edda Rauch',
    title: 'High Council, the smoke seat',
    role: 'councillor',
    rel: [960, 960],
    s: 950,
    cls: CLASS.artificer,
    ai: 'attrition',
    team: [
      'sumpcrawl',
      'charlug>chartusk',
      'zestink>zestoxin',
      'ignitad>ignaugur',
      'tenebrit',
      'sootflit',
      'sparkflue',
    ],
    ladder: true,
    archetype: 'status then sweep',
    intro: 'Four seats, no rest between them. Mine is the first, and the smokiest.',
    defeat: 'The air clears for you. Three more seats.',
  }),
  trainer({
    id: 'ic-council-mahl',
    name: 'Viktor Mahl',
    title: 'High Council, the stone seat',
    role: 'councillor',
    rel: [970, 970],
    s: 950,
    cls: CLASS.warden,
    ai: 'defensive',
    team: [
      'fieldbore',
      'loamsnout>loamhulk',
      'eonfern>eonterran',
      'tuskpup>tuskboulder',
      'jotquoll',
      'rubbun',
      'tuffcub',
    ],
    ladder: true,
    archetype: 'walls and terrain',
    intro: 'The capital stands on stone from my quarries. So will this battle.',
    defeat: 'Moved. Not many can say that.',
  }),
  trainer({
    id: 'ic-council-lohr',
    name: 'Signe Lohr',
    title: 'High Council, the harbour seat',
    role: 'councillor',
    rel: [980, 980],
    s: 950,
    cls: CLASS.naturalist,
    ai: 'adaptive',
    team: [
      'ebbpinch',
      'lunspur>lunbrute',
      'jamkit',
      'twillow>tundrillow',
      'nimbdip>nimbstorm',
      'sheenink',
      'shoalgill',
    ],
    ladder: true,
    archetype: 'rain core',
    intro: 'The harbour freezes every winter and thaws every spring. I adapt the same way.',
    defeat: 'You found the thaw. One seat left.',
  }),
  trainer({
    id: 'ic-council-zink',
    name: 'Pavel Zink',
    title: 'High Council, the grid seat',
    role: 'councillor',
    rel: [990, 990],
    s: 950,
    cls: CLASS.tactician,
    ai: 'strategist',
    team: [
      'rivglim>rivlantern',
      'scrapmutt',
      'shockbarb',
      'tinsbill',
      'tanglewisp>tanglevolt',
      'thrumbit',
      'conduray',
    ],
    ladder: true,
    archetype: 'speed control',
    intro: 'Last seat. Every surge you have left, spend it here.',
    defeat: 'The grid is yours. The champion is waiting.',
  }),
];

export const IRON_CAPITAL_CHAMPION: TrainerDef = trainer({
  id: 'ic-champion-stahl',
  name: 'Konstanze Stahl',
  title: 'Champion of the Iron Capital',
  role: 'champion',
  rel: [930, 930],
  s: 1000,
  cls: CLASS.combat,
  ai: 'comboSpecialist',
  // Plan (LEADERS-iron-capital): combo-driven. Every member carries a recipe (a set-up or
  // status move with its strike) and a strong pair for a custom combo; Focus and Coordinate are
  // her class's enhanced Calls.
  team: [
    plan('sunpray', ['iron-stance', 'inner-force', 'mountain-breaker', 'radiant-rush']),
    plan('silkchime', ['calm-focus', 'thought-lance', 'mind-spike', 'dim-thoughts']),
    plan('sablepinch', ['goad', 'gloom-pulse', 'stare-down', 'forge-hammer']),
    plan('sheenink', ['dim-thoughts', 'mind-prod', 'deluge-beam', 'pulsar-burst']),
    plan('sloethorn', ['drowsy-pollen', 'bramble-swipe', 'elder-gaze', 'skyrend-dive']),
    plan('sparkflue', ['searing-brand', 'flare-lash', 'blaze-rush', 'cheap-shot']),
  ],
  // Integrator ruling P6 (provisional, T25c) set the normal 30‰ spread; LEADERS-iron-capital
  // steepens it to 60‰ so the combo holders before the ace sit lower (measured, STATUS.md).
  ladder: 60,
  archetype: 'combo-driven',
  plan: leaderPlan('ic-champion-stahl'),
  intro: 'The records say you have never lost here. Records are only paper. Show me.',
  defeat: 'The title stays with me a while longer, by the rules. The win is yours for good.',
});

/** The High Council in battle order (`ChampionshipSetup.councilIds`). */
export const IRON_CAPITAL_COUNCIL_IDS: readonly TrainerId[] = IRON_CAPITAL_COUNCIL_TRAINERS.map((t) => t.id);
export const IRON_CAPITAL_CHAMPION_ID: TrainerId = IRON_CAPITAL_CHAMPION.id;

export type ReturningTier = 'D' | 'C' | 'B' | 'A' | 'S';

/**
 * About 12 named trainers from the region's halls and routes return as entrants (§3.8). Hall
 * masters enter at B, the rest at C or D.
 */
export const IRON_CAPITAL_RETURNING: readonly { trainerId: TrainerId; tier: ReturningTier }[] = [
  { trainerId: trainerId('ic-hall-metal-kessel'), tier: 'B' },
  { trainerId: trainerId('ic-hall-electric-voss'), tier: 'B' },
  { trainerId: trainerId('ic-hall-poison-fenk'), tier: 'B' },
  { trainerId: trainerId('ic-hall-fighting-pflug'), tier: 'B' },
  { trainerId: trainerId('ic-hall-dark-petra'), tier: 'C' },
  { trainerId: trainerId('ic-hall-fire-ida'), tier: 'C' },
  { trainerId: trainerId('ic-quarry-track-vaclav'), tier: 'C' },
  { trainerId: trainerId('ic-metro-concourse-sabine'), tier: 'C' },
  { trainerId: trainerId('ic-old-quarter-ludmila'), tier: 'C' },
  { trainerId: trainerId('ic-frostline-pass-irena'), tier: 'C' },
  { trainerId: trainerId('ic-smelter-road-emil'), tier: 'D' },
  { trainerId: trainerId('ic-harvest-lane-mirka'), tier: 'D' },
];

const FIRST = [
  'Albin',
  'Bohdana',
  'Cyril',
  'Dagmar',
  'Eberhard',
  'Frida',
  'Gustav',
  'Halina',
  'Ivo',
  'Jarmila',
  'Konrad',
  'Liesel',
  'Matej',
  'Nora',
  'Ondrej',
  'Pavla',
  'Quirin',
  'Rosa',
  'Stefan',
  'Tereza',
  'Ulrich',
  'Vera',
  'Wilhelmina',
  'Xaver',
  'Yvona',
  'Zikmund',
  'Adela',
  'Bruno',
  'Cecilie',
  'Dalibor',
  'Edita',
  'Florian',
  'Gerda',
  'Hubert',
  'Ingrid',
  'Jonas',
  'Klara',
  'Lukas',
  'Marlene',
  'Norbert',
];
const LAST = [
  'Kovar',
  'Eisner',
  'Mlynar',
  'Kohl',
  'Sedlak',
  'Brenner',
  'Hutter',
  'Rybar',
  'Wagner',
  'Tesar',
  'Lindner',
  'Kral',
  'Fassbind',
  'Zeman',
  'Hollub',
  'Steiger',
  'Pekar',
  'Rainer',
  'Valenta',
  'Weber',
];

/** The region's culture name list for generated entrants: 80 names, none repeated. */
export const IRON_CAPITAL_ENTRANT_NAMES: readonly string[] = Array.from(
  { length: 80 },
  (_, i) => `${FIRST[i % FIRST.length]} ${LAST[(i * 7 + Math.floor(i / FIRST.length)) % LAST.length]}`,
);

const fam = (id: string, ...types: string[]) => ({
  familyId: familyId(id) as FamilyId,
  types: types as TypeId[],
});

/**
 * The region's families for generated entrants (`RosterInput.regionFamilies`), legendaries
 * left out. Types are the final form's; for branching families, the shared first stage's.
 */
export const IRON_CAPITAL_ROSTER_FAMILIES: readonly { familyId: FamilyId; types: TypeId[] }[] = [
  fam('sedgejab', 'grass', 'fighting'),
  fam('silkchime', 'psychic'),
  fam('smudgelid', 'psychic'),
  fam('sparkflue', 'fire'),
  fam('shoalgill', 'water'),
  fam('sheenink', 'psychic', 'water'),
  fam('scrapmutt', 'metal', 'normal'),
  fam('sloethorn', 'dragon', 'grass'),
  fam('shockbarb', 'fighting', 'electric'),
  fam('sootflit', 'ghost', 'fire'),
  fam('snugcheek', 'normal'),
  fam('sunpray', 'fighting', 'light'),
  fam('sablepinch', 'metal', 'dark'),
  fam('sumpcrawl', 'poison'),
  fam('slinkpaw', 'dark'),
  fam('speckshell', 'astra'),
  fam('seedgaze', 'grass', 'psychic'),
  fam('scaldwade', 'fire'),
  fam('tongpinch', 'fighting'),
  fam('tapermoth', 'normal', 'light'),
  fam('trellshade', 'ghost', 'grass'),
  fam('turrivet', 'metal'),
  fam('thatchgeck', 'grass', 'astra'),
  fam('tarnewtle', 'poison', 'dark'),
  fam('twigjab', 'bug', 'fighting'),
  fam('tanglewisp', 'electric', 'ghost'),
  fam('tektibun', 'astra', 'fire'),
  fam('tizzfly', 'air', 'bug'),
  fam('tuskpup', 'rock'),
  fam('impkin', 'normal'),
  fam('twillow', 'air'),
  fam('elmsprig', 'grass'),
  fam('charlug', 'normal', 'fire'),
  fam('loamsnout', 'terra'),
  fam('jotquoll', 'astra', 'terra'),
  fam('ignitad', 'psychic', 'fire'),
  fam('furlcoil', 'grass'),
  fam('rubbun', 'terra'),
  fam('logcub', 'fire', 'normal'),
  fam('nimbdip', 'air', 'water'),
  fam('rushpip', 'air'),
  fam('jamkit', 'ice', 'terra'),
  fam('lampip', 'light'),
  fam('tuffcub', 'rock'),
  fam('eonfern', 'grass', 'terra'),
  fam('torchkin', 'fire'),
  fam('jetwisp', 'air'),
  fam('thrumbit', 'bug', 'electric'),
  fam('nettlepuff', 'air', 'poison'),
  fam('ulubell', 'psychic', 'ghost'),
  fam('urslow', 'astra'),
  fam('illumite', 'light'),
  fam('tinsbill', 'light', 'electric'),
  fam('fieldbore', 'terra'),
  fam('cowlwhip', 'dark'),
  fam('ebbpinch', 'water'),
  fam('fenstilt', 'normal'),
  fam('zestink', 'poison', 'water'),
  fam('folihop', 'air', 'grass'),
  fam('nookfern', 'grass'),
  fam('orbwade', 'astra'),
  fam('lycespin', 'bug'),
  fam('eeriefoal', 'ghost'),
  fam('ryefawn', 'grass'),
  fam('rivglim', 'metal', 'light'),
  fam('threnwhelp', 'dragon', 'ghost'),
  fam('lunspur', 'fighting'),
  fam('tenebrit', 'dark', 'poison'),
  fam('jaspling', 'dragon'),
  fam('lithgaze', 'rock', 'psychic'),
  fam('tumbhare', 'normal'),
  fam('ohmbarb', 'normal', 'electric'),
  fam('tickeen', 'psychic', 'normal'),
  fam('conduray', 'electric'),
  fam('eavehang', 'normal'),
  fam('zoltpillar', 'poison', 'electric'),
  fam('ridgetusk', 'terra', 'fighting'),
  fam('nivisnout', 'bug', 'ice'),
  fam('aurapuff', 'light'),
  fam('tombcarp', 'ghost'),
  fam('spurbrawl', 'poison', 'fighting'),
  fam('lodestride', 'metal', 'astra'),
  fam('asterfist', 'fighting', 'astra'),
  fam('thrasaur', 'dragon'),
];
