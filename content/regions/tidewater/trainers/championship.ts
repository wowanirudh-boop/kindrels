/**
 * The Tidewater regional championship at Delta Crown arena (track T24; trainers-competition
 * §3.7–3.8): the High Council in battle order, the champion, the named trainers who return as
 * entrants, the culture name list for the generated entrants and the family pool they draw
 * from. The competition engine (T19) builds the 63 NPC entrants from these on first entry
 * (`generateEntrants`) and runs the bracket, the High Council and the final stage.
 *
 * Band positions are the engine's (High Council 0.96–0.99, champion 1.0); story positions put
 * every member at its family's final stage.
 */
import type { FamilyId, FormId, TrainerId } from '../../../../src/contracts/ids';
import type { TrainerDef } from '../../../../src/contracts/trainer';
import type { TrainerSpot } from './define';
import { trainer } from './define';
import { TIDEWATER_HALL_TRAINERS } from './halls';
import { TIDEWATER_LEADER_PLANS } from './leader-plans';

export const TIDEWATER_COUNCIL_TRAINERS: readonly TrainerSpot[] = [
  trainer({
    id: 'tidewater-council-ashcombe',
    name: 'Maud Ashcombe',
    title: 'High Councillor',
    role: 'councillor',
    rel: [960, 960],
    story: 900,
    ai: 'strategist',
    classId: 'naturalist',
    archetype: 'storm-front',
    team: [
      'nimbdip>nimbstorm@water-charm',
      'cirrip@air-charm',
      'rheokit>rheostorm',
      'bullfry',
      'lomskitter>lomstack',
      'tinsbill',
    ],
    intro: 'Storms come in off the delta mouth every autumn. I am the first of them.',
    defeat: 'The front has passed. Go on to the next.',
  }),
  trainer({
    id: 'tidewater-council-wade',
    name: 'Brannoch Wade',
    title: 'High Councillor',
    role: 'councillor',
    rel: [970, 970],
    story: 900,
    ai: 'defensive',
    classId: 'warden',
    archetype: 'silt-wall',
    team: [
      'clodskip>clodcrater@terra-charm',
      'cobblecalf>cobblebrute@rock-charm',
      'jagscale>jagbastion',
      'jotquoll',
      'nacrab>nacrestone',
      'ridgetusk',
    ],
    intro: 'The delta is built on silt. So is my defence. It does not wash away.',
    defeat: 'Washed away after all. Well fought.',
  }),
  trainer({
    id: 'tidewater-council-fenwick',
    name: 'Iola Fenwick',
    title: 'High Councillor',
    role: 'councillor',
    rel: [980, 980],
    story: 900,
    ai: 'disruptor',
    classId: 'tactician',
    archetype: 'fog-and-shadow',
    team: [
      'hazepod@ghost-charm',
      'cloakit',
      'bitternook@dark-charm',
      'zodiweb>zodispin',
      'chimarrow',
      'cowlwhip',
    ],
    intro: 'The fog in the reed maze has a voice. Tonight it speaks through me.',
    defeat: 'The fog lifts. One more stands before the champion.',
  }),
  trainer({
    id: 'tidewater-council-marlowe',
    name: 'Quillon Marlowe',
    title: 'High Councillor',
    role: 'councillor',
    rel: [990, 990],
    story: 900,
    ai: 'aggressor',
    classId: 'combat-specialist',
    archetype: 'delta-dragons',
    team: [
      'bogwhelp@dragon-charm',
      'threnwhelp',
      'cymbolt@electric-charm',
      'crestwyrm',
      'rheokit>rheostorm',
      'thrasaur',
    ],
    intro: 'Dragons nest in the channels where the river meets the sea. They answer to me.',
    defeat: 'They answer to you now, for today. The champion is waiting.',
  }),
];

export const TIDEWATER_CHAMPION: TrainerSpot = trainer({
  id: 'tidewater-champion-sallow',
  name: 'Mariel Sallow',
  title: 'Champion of the Delta',
  role: 'champion',
  rel: [930, 930],
  story: 950,
  ai: 'adaptive',
  plan: TIDEWATER_LEADER_PLANS.sallow,
  classId: 'tactician',
  // LEADERS-tidewater: the final exam, "the whole delta". Each authored member plays one hall's
  // plan: speed control, guard and strike, set-up, status, the defensive wall; with every Call,
  // held charms and combos from kit 6. The campaign adds two members and spreads the levels
  // (CHAMP v4, `championSpread`); the ace keeps its position.
  archetype: 'delta-exam',
  team: [
    'brawlkin@fighting-charm:battle-cry,sweep-kick,snap-jab,hold-fast',
    'boughkin@grass-charm:sticky-sap,thorn-flick,sap-sip,stare-down',
    'bullfry@water-charm:hold-fast,tide-pull,undertow,current-ram',
    'bowreed@bug-charm:silk-snare,chitter,hold-fast,mandible-nip',
    'brazflit@fire-charm:kindle,chitter,cinder-flick,thought-lance',
    'bellowpip:battle-cry,stare-down,hold-fast,shoulder-bump',
  ],
  intro: 'Every Kindrel on my team was born somewhere in this delta. So, I hear, was yours.',
  defeat: 'The tide has turned. The delta is yours to keep.',
});

/** A named trainer who returns as an entrant, with the tier the roster gives them. */
export interface ReturningEntrant {
  trainerId: TrainerId;
  tier: 'D' | 'C' | 'B' | 'A' | 'S';
  trainer?: TrainerDef;
}

const pask = TIDEWATER_HALL_TRAINERS.find((spot) => spot.def.id === 'tidewater-master-pask')?.def;
if (!pask) throw new Error('Lantern Market is missing its hall master');
const paskEntrant: TrainerDef = {
  ...pask,
  team: {
    ...pask.team,
    members: pask.team.members.map((m) =>
      m.familyId === 'tanglewisp' ? { ...m, formOverride: 'tanglevolt' as FormId } : m,
    ),
  },
};

const back = (trainerId: string, tier: ReturningEntrant['tier']): ReturningEntrant => ({
  trainerId: trainerId as TrainerId,
  tier,
});

/** The championship's region data: council, champion, returning entrants, names and families. */
export const TIDEWATER_CHAMPIONSHIP = {
  venueAreaId: 'delta-crown-arena',
  /** The High Council in battle order. */
  councilIds: TIDEWATER_COUNCIL_TRAINERS.map((t) => t.def.id),
  championId: TIDEWATER_CHAMPION.def.id,
  /**
   * About 12 named trainers from the region's routes and halls (§3.8). Only trainers whose
   * unpinned families stay inside the catalog at every stage return: as entrants they field
   * final stages, where the engine would draw a branch at random.
   */
  returning: [
    back('tidewater-master-garrow', 'C'),
    back('tidewater-master-vane', 'B'),
    { ...back('tidewater-master-pask', 'B'), trainer: paskEntrant },
    back('tidewater-master-quayle', 'B'),
    back('tidewater-master-kerrow', 'A'),
    back('tidewater-master-wickett', 'A'),
    back('tidewater-crown-rosamund', 'A'),
    back('tidewater-crown-corin', 'B'),
    back('tidewater-pass-solveig', 'C'),
    back('tidewater-tubes-vik', 'C'),
    back('tidewater-catacombs-hettie', 'D'),
    back('tidewater-floodplain-yusuf', 'D'),
  ] as readonly ReturningEntrant[],
  /** Delta names for the generated entrants (§3.8 step 5); more than the 46 the draw needs. */
  names: [
    'Ada Fenn',
    'Bastian Loy',
    'Calla Reedy',
    'Dorian Shoal',
    'Elodie Pike',
    'Fennick Ward',
    'Greta Moss',
    'Hollis Crane',
    'Ilse Marlow',
    'Jonah Weir',
    'Kerensa Bly',
    'Linus Tarr',
    'Maren Holt',
    'Nils Brack',
    'Oona Sedgely',
    'Piet Lowe',
    'Quinta Ferris',
    'Ronan Silt',
    'Saskia Dunn',
    'Tobias Creel',
    'Una Rook',
    'Vesna Kade',
    'Wim Haddon',
    'Yara Lusk',
    'Zeb Morrow',
    'Agnes Tull',
    'Dagny Rush',
    'Emrys Stall',
    'Fleur Abbot',
    'Gideon Mere',
    'Hanne Quay',
    'Ivo Lark',
    'Jessamy Coble',
    'Kit Farrow',
    'Leonie Brine',
    'Magnus Teal',
    'Nora Sallis',
    'Osric Pond',
    'Petra Wick',
    'Rosalind Eddy',
    'Silas Cobb',
    'Tilde Marr',
    'Ulric Penn',
    'Viola Drake',
    'Wendel Hythe',
    'Xavi Rowe',
    'Yannick Bray',
    'Zora Fallow',
    'Anouk Delve',
    'Benedikt Spurr',
    'Clem Otter',
    'Della Wharf',
    'Edda Kell',
    'Fitz Moorcroft',
    'Gwen Starling',
    'Hugo Ferrant',
  ] as readonly string[],
} as const;

/**
 * The families generated entrants draw from (§3.8): the region's catalog families, minus the
 * five legendaries and minus the families whose final stage can branch into a form outside the
 * Tidewater catalog (the engine picks a branch at random, so such a family could field a form
 * the region does not have). The region test checks this list against the catalog.
 */
export const TIDEWATER_ROSTER_FAMILIES: readonly FamilyId[] = (
  [
    'boughkin',
    'bilgewig',
    'brazflit',
    'bullfry',
    'bowreed',
    'bellowpip',
    'brawlkin',
    'bogwhelp',
    'boilcalf',
    'beamwhelk',
    'bloomote',
    'bristlepig',
    'bonfox',
    'brookskip',
    'brewdash',
    'bladedart',
    'bobspin',
    'bitternook',
    'coronip',
    'chimarrow',
    'cindrime',
    'crestwyrm',
    'cosmoflare',
    'axomere',
    'elmsprig',
    'hailcub',
    'cirrip',
    'cloakit',
    'charlug',
    'clodskip',
    'jotquoll',
    'hazepod',
    'clackpip',
    'jamkit',
    'lampip',
    'flitglow',
    'cablefry',
    'cogwhorl',
    'nettlepuff',
    'crysflit',
    'tinsbill',
    'cowlwhip',
    'cobblecalf',
    'nookfern',
    'chillcurl',
    'eeriefoal',
    'icequill',
    'threnwhelp',
    'cragpup',
    'cymbolt',
    'revclick',
    'usnipede',
    'chasmole',
    'conduray',
    'eavehang',
    'lockantler',
    'roastork',
    'ridgetusk',
    'nivisnout',
    'cuspecter',
    'aurapuff',
    'tombcarp',
    'spurbrawl',
    'thrasaur',
  ] as const
).map((f) => f as FamilyId);
