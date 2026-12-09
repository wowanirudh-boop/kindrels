/**
 * The Terrace Highlands championship at the Mirrormere venue (track T24; trainers-competition
 * draft §3.7–3.8): the High Council (four, in battle order), the champion, the named trainers
 * who return as entrants, and the culture name list the roster generator draws the rest from.
 *
 * Levels: the council stands at 960–990 per mille of the band and the champion at 1000 (the
 * engine's `COUNCIL_BAND_POS` and `CHAMPION_BAND_POS`); story position 900, the engine's
 * `CHAMPIONSHIP_STORY_POS`, so their Kindrels are fully evolved. Every Kindrel is a catalog form
 * of the region; `@form` pins a branch inside the catalog.
 *
 * The 64-entrant field: the persistent rivals (story), the 12 returning trainers below, and
 * generated entrants drawn from the region's catalog families (`TERRACE_ROSTER_FAMILY_IDS` in
 * `./index.ts`) with these names.
 */
import type { CallId, FamilyId, MoveId, RegionId, TrainerId } from '../../../../src/contracts/ids';
import type { TrainerDef, TrainerPlan, TrainerRole } from '../../../../src/contracts/trainer';
import { withDifficultyMembers } from './difficulty';
import { type PlannedMember, type ReturningEntrant, team } from './types';

const region: RegionId = 'terrace';
/** The engine's `CHAMPIONSHIP_STORY_POS` (src/engine/competition/entrant.ts). */
export const TERRACE_CHAMPIONSHIP_STORY_POS = 900;

interface Row {
  id: string;
  name: string;
  title: string;
  role: Extract<TrainerRole, 'councillor' | 'champion'>;
  pos: number;
  team: (string | PlannedMember)[];
  aiProfile: string;
  /** The trainer's game plan (track LEADERS-terrace). */
  plan?: TrainerPlan;
  classId: string;
  intro: string;
  defeat: string;
}

const COUNCIL: readonly Row[] = [
  {
    id: 'te-council-crane',
    name: 'Ilsabet Crane',
    title: 'High Council',
    role: 'councillor',
    pos: 960,
    team: ['delfkid', 'tuffcub', 'dunlurk', 'fissurefang', 'eonfern@eonterran', 'rockpika', 'fieldbore'],
    aiProfile: 'defensive',
    classId: 'warden',
    intro: 'The mountain was here before the terraces. It will be here after. Begin.',
    defeat: 'Even mountains wear down. Go on, the next one waits.',
  },
  {
    id: 'te-council-stelt',
    name: 'Rowan Stelt',
    title: 'High Council',
    role: 'councillor',
    pos: 970,
    team: ['dipotter', 'denrime', 'drippoda', 'firnfinch@firnlammer', 'dockpinch', 'chillcurl', 'hoarsprig'],
    aiProfile: 'strategist',
    classId: 'naturalist',
    intro: 'Meltwater, then ice, then meltwater. Keep up with the season.',
    defeat: 'Spring came early for you.',
  },
  {
    id: 'te-council-thale',
    name: 'Amaury Thale',
    title: 'High Council',
    role: 'councillor',
    pos: 980,
    team: ['cloakit', 'dimnook', 'inkwisp', 'humdrom@humseer', 'threnwhelp', 'ignitad@ignilorn', 'cuspecter'],
    aiProfile: 'disruptor',
    classId: 'tactician',
    intro: 'The mist hides most things. It never hid me.',
    defeat: 'You saw through it. Few do.',
  },
  {
    id: 'te-council-orrow',
    name: 'Sabine Orrow',
    title: 'High Council',
    role: 'councillor',
    pos: 990,
    team: [
      'dauntfang',
      'draftkite',
      'fumarax',
      'dashember',
      'dreylift',
      'torchkin',
      'jaspling@jaspermaw',
      'dynaflit',
    ],
    aiProfile: 'aggressor',
    classId: 'combat-specialist',
    intro: 'Last of the four. I do not hold anything back, and neither should you.',
    defeat: 'Then go. The champion has been watching you all week.',
  },
];

const CHAMPION: Row = {
  id: 'te-champion-hallin',
  name: 'Tomas Hallin',
  title: 'Champion of the Highlands',
  role: 'champion',
  pos: 930,
  plan: {
    archetype: 'combo',
    winCondition: ['dukehop' as FamilyId],
    keyMoves: [
      'iron-stance',
      'battle-cry',
      'numbing-pulse',
      'favouring-wind',
      'swarm-signal',
      'plate-up',
      'lingering-dread',
    ] as MoveId[],
    setupStages: 1,
    switchRule: 'preserveWinCondition',
    keyCalls: ['brace' as CallId, 'focus' as CallId],
    counter:
      'Break the combo turn: Disrupt or Brace it, put the combo user to sleep, and remove the support partner first.',
  },
  team: [
    {
      id: 'dukehop',
      item: 'weighted-band',
    },
    { id: 'dingwhelk', item: 'bark-vest' },
    {
      id: 'dartmite',
      item: 'sight-lens',
    },
    {
      id: 'furlcoil@furlspring',
      item: 'calm-pendant',
    },
    {
      id: 'flitglow',
      item: 'breath-bead',
    },
    {
      id: 'impkin@impugil',
      item: 'whetstone-chip',
    },
    {
      id: 'jinxnip',
      item: 'thrift-knot',
    },
    {
      id: 'tombcarp',
      item: 'focus-prism',
    },
  ],
  aiProfile: 'comboSpecialist',
  classId: 'beastmaster',
  intro: 'I climbed every terrace in this valley before I held this title. Show me your climb.',
  defeat: 'A good climb. The view from here is yours today.',
};

const toDef = (r: Row): TrainerDef => ({
  id: r.id as TrainerId,
  name: r.name,
  title: r.title,
  role: r.role,
  regionId: region,
  relLevel: [r.pos, r.pos],
  storyPos: TERRACE_CHAMPIONSHIP_STORY_POS,
  classId: r.classId as NonNullable<TrainerDef['classId']>,
  aiProfile: r.aiProfile,
  ...(r.plan ? { plan: r.plan } : {}),
  team: team(...r.team),
  format: 'singles',
  intro: [r.intro],
  defeat: [r.defeat],
});

/** The High Council in battle order (the championship's `councilIds`). */
export const TERRACE_COUNCIL: readonly TrainerDef[] = COUNCIL.map(toDef);
export const TERRACE_CHAMPION: TrainerDef = withDifficultyMembers(toDef(CHAMPION));

/** Named trainers who return as championship entrants (draft §3.8: about 12). */
export const TERRACE_RETURNING: readonly ReturningEntrant[] = (
  [
    ['te-hall-stepvale-master', 'C'],
    ['te-hall-mistcloister-master', 'B'],
    ['te-hall-icefall-master', 'B'],
    ['te-hall-ropehang-master', 'B'],
    ['te-hall-cinder-master', 'A'],
    ['te-hall-saltstair-master', 'A'],
    ['te-ridge-kasha', 'D'],
    ['te-cloudwood-teodor', 'C'],
    ['te-icefall-vasil', 'C'],
    ['te-dustwind-caspar', 'C'],
    ['te-dustwind-leif', 'B'],
    ['te-glacier-haakon', 'B'],
  ] as const
).map(([id, tier]) => ({ trainerId: id as TrainerId, tier }));

/**
 * The highland name list for generated entrants: invented, short and easy to read, with no
 * name of a cast member or of a trainer above.
 */
export const TERRACE_ENTRANT_NAMES: readonly string[] = [
  'Aldra',
  'Benno',
  'Carys',
  'Dagny',
  'Eskil',
  'Fenna',
  'Gorm',
  'Hedda',
  'Ivar',
  'Jorun',
  'Kelda',
  'Lothar',
  'Maelis',
  'Nils',
  'Oda',
  'Pernille',
  'Quill',
  'Runa',
  'Sten',
  'Tilde',
  'Ulric',
  'Vena',
  'Wendel',
  'Yrsa',
  'Zelig',
  'Annick',
  'Bertil',
  'Cosima',
  'Dorran',
  'Embla',
  'Falk',
  'Greta',
  'Holm',
  'Idony',
  'Joran',
  'Kerstin',
  'Lenz',
  'Magda',
  'Norrie',
  'Ottilie',
  'Rasmus',
  'Selma',
  'Tycho',
  'Unni',
  'Valder',
  'Wilma',
  'Arvo',
  'Brynja',
  'Clemens',
  'Disa',
  'Edvin',
  'Frida',
  'Gisle',
  'Henrike',
  'Inge',
  'Jesper',
  'Liv',
  'Mattis',
  'Nora',
  'Oswin',
];
