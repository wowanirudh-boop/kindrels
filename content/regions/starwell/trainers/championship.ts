/**
 * The Starwell championship at the Observatory Arena (track T24; trainers-competition draft
 * §3.7–3.8): the High Council in battle order, the champion, and what the 64-entrant roster
 * generator needs from the region — the returning named trainers and the region's culture name
 * list. The engine generates the other entrants from the region's catalog families at first
 * entry (`generateEntrants` in src/engine/competition); the region sim checks that a roster
 * built from this data passes `validateRoster`.
 *
 * Band positions are the draft's: the High Council at 0.96–0.99 and the champion at 1.0. Every
 * member is a Starwell catalog family whose final forms are all in the Starwell catalog (at
 * the championship's story position the council and champion field final stages).
 */
import type { TrainerId } from '../../../../src/contracts/ids';
import type { TrainerDef } from '../../../../src/contracts/trainer';
import { trainer, trainerIdOf } from './_helpers';
import { applyDifficultyContent } from './difficulty';
import { STARWELL_CHAMPIONSHIP_STORY } from './progress';

const S = STARWELL_CHAMPIONSHIP_STORY;

/** The High Council in battle order (the championship's `councilIds`). */
export const STARWELL_COUNCIL: readonly TrainerDef[] = [
  trainer({
    id: 'council-sandwright',
    name: 'Idrissa Kade',
    title: 'High Councillor',
    role: 'councillor',
    rel: [960, 960],
    story: S,
    classId: 'warden',
    ai: 'defensive',
    archetype: 'dune fortress',
    team: [
      { family: 'hailcub', held: 'rock-charm' },
      { family: 'jotquoll', held: 'terra-charm' },
      { family: 'jagscale', held: 'bark-vest' },
      'outcrag',
      'gritfluff',
      'fossipinch',
      'jamkit',
    ],
    intro: 'The desert buries everything in time. I am only faster.',
    defeat: 'Not buried yet. Go on to the next door.',
  }),
  trainer({
    id: 'council-mirage',
    name: 'Seraphine Oduya',
    title: 'High Councillor',
    role: 'councillor',
    rel: [970, 970],
    story: S,
    classId: 'tactician',
    ai: 'disruptor',
    archetype: 'mirage',
    team: [
      { family: 'humdrom', held: 'psychic-charm' },
      { family: 'hauntmite', held: 'calm-pendant' },
      { family: 'cogwhorl', held: 'focus-prism' },
      'glaredown',
      'hazepod',
      'lampip',
      'hourshell',
    ],
    intro: 'What you see on the horizon is not always there. Neither is what you see here.',
    defeat: 'You saw through it. Few do.',
  }),
  trainer({
    id: 'council-stormcaller',
    name: 'Tariq Valcourt',
    title: 'High Councillor',
    role: 'councillor',
    rel: [980, 980],
    story: S,
    classId: 'combat-specialist',
    ai: 'aggressor',
    archetype: 'dust storm',
    team: [
      { family: 'cymbolt', held: 'electric-charm' },
      { family: 'jaspling', held: 'dragon-charm' },
      { family: 'thrasaur', held: 'weighted-band' },
      'gristkit',
      'gelmoth',
      'jetwisp',
      'crysflit',
    ],
    intro: 'A sandstorm does not ask permission. Brace yourself.',
    defeat: 'The storm has passed. One door left before the last.',
  }),
  trainer({
    id: 'council-oasis',
    name: 'Amaya Lindqvist',
    title: 'High Councillor',
    role: 'councillor',
    rel: [990, 990],
    story: S,
    classId: 'naturalist',
    ai: 'attrition',
    archetype: 'oasis growth',
    team: [
      { family: 'gillsprig', held: 'grass-charm' },
      { family: 'gourdsprout', held: 'breath-bead' },
      { family: 'gluedrip', held: 'poison-charm' },
      'hurlbur',
      'usnipede',
      'hoopcoil',
      'gnashnip',
    ],
    intro: 'Life in the desert gathers where the water is. I am the water.',
    defeat: 'The well runs dry. The champion is waiting.',
  }),
];

export const STARWELL_CHAMPION: TrainerDef = applyDifficultyContent(
  trainer({
    id: 'champion',
    name: 'Soraya Vantis',
    title: 'Champion of Starwell',
    role: 'champion',
    rel: [930, 930],
    story: S,
    classId: 'beastmaster',
    ai: 'adaptive',
    // Plan (LEADERS-starwell; `plan` below): Call tempo. A champion's kit carries every Call and two
    // combos per Kindrel; Lampip's healing (Calm Pendant) and Brace keep the team in front in a
    // long battle. Counter: Disrupt the charged combo, punish a Brace turn, spend stamina well.
    archetype: 'call tempo',
    plan: {
      archetype: 'callDriven',
      lead: 'jemscope',
      winCondition: ['jemscope', 'rusefist'],
      keyMoves: ['star-alignment', 'iron-stance', 'radiant-mend', 'calm-focus', 'thought-lance'],
      keyCalls: ['brace', 'rally', 'focus', 'disrupt'],
      switchRule: 'preserveWinCondition',
      counter:
        'Disrupt her charged combos, punish a Brace turn by setting up or switching, and spend stamina well.',
    },
    team: [
      { family: 'jemscope', held: 'astra-charm' },
      { family: 'rusefist', held: 'fighting-charm' },
      { family: 'galafin', held: 'water-charm' },
      { family: 'glimbush', held: 'sight-lens' },
      { family: 'heedkit', held: 'whetstone-chip' },
      { family: 'lampip', held: 'calm-pendant' },
    ],
    intro: 'Every star in this sky fell from somewhere. Show me where you came from.',
    defeat: 'You earned that. Nobody gave it to you. Welcome to the top of the desert.',
  }),
);

/** The championship's `councilIds` and `championId`. */
export const STARWELL_COUNCIL_IDS: readonly TrainerId[] = STARWELL_COUNCIL.map((t) => t.id);
export const STARWELL_CHAMPION_ID: TrainerId = STARWELL_CHAMPION.id;

/** An entrant tier, restated from src/engine/competition (content may not import it). */
export type StarwellEntrantTier = 'D' | 'C' | 'B' | 'A' | 'S';

/**
 * Named trainers who return for the bracket (draft §3.8: about 12), with their tiers. Their
 * teams are their field teams; the bracket builds them at championship band and story position.
 */
export const STARWELL_RETURNING: readonly { trainerId: TrainerId; tier: StarwellEntrantTier }[] = [
  { trainerId: trainerIdOf('canyonmouth-wallguard'), tier: 'D' },
  { trainerId: trainerIdOf('grassreach-pacer'), tier: 'C' },
  { trainerId: trainerIdOf('nightwatch-sentry'), tier: 'C' },
  { trainerId: trainerIdOf('fogwharf-pilot'), tier: 'B' },
  { trainerId: trainerIdOf('ember-ashwalker'), tier: 'B' },
  { trainerId: trainerIdOf('starwell-lensgrinder'), tier: 'B' },
  { trainerId: trainerIdOf('dunes-runner'), tier: 'D' },
  { trainerId: trainerIdOf('salt-caravan-guard'), tier: 'D' },
  { trainerId: trainerIdOf('forest-bark-reader'), tier: 'C' },
  { trainerId: trainerIdOf('canyon-hermit'), tier: 'C' },
  { trainerId: trainerIdOf('coast-reed-cutter'), tier: 'D' },
  { trainerId: trainerIdOf('range-ridge-climber'), tier: 'C' },
];

/**
 * The region's culture name list for generated entrants (draft §3.8 step 5): desert, caravan
 * and observatory names, all invented. More than the 46 or so the generator draws.
 */
export const STARWELL_ENTRANT_NAMES: readonly string[] = [
  'Aziel',
  'Bashira',
  'Calder',
  'Dalia',
  'Emrys',
  'Farida',
  'Galen',
  'Hesper',
  'Idris',
  'Jamila',
  'Kasra',
  'Leyla',
  'Malik',
  'Nasrin',
  'Omid',
  'Parveen',
  'Qadir',
  'Rania',
  'Samir',
  'Tahira',
  'Ulric',
  'Vashti',
  'Wasim',
  'Yasmin',
  'Zarek',
  'Amira',
  'Bastien',
  'Cyra',
  'Darius',
  'Elif',
  'Faris',
  'Gulnar',
  'Hamid',
  'Isra',
  'Javed',
  'Kamila',
  'Lazar',
  'Meryem',
  'Nikolai',
  'Ottilie',
  'Rashid',
  'Selin',
  'Tomas',
  'Ulla',
  'Vidar',
  'Wren',
  'Xenia',
  'Yusuf',
  'Zinnia',
  'Anselm',
  'Brielle',
  'Corentin',
  'Delphine',
  'Esra',
  'Florian',
  'Ghazal',
];
