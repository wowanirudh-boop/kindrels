/**
 * The Fjord Isles regional championship at Northsound (track T24; trainers-competition draft
 * §3.7–3.8): the High Council of four, the champion, the named trainers who return as
 * entrants, and the culture name list the roster generator draws the other entrants' names
 * from. Persistent rivals are the story's and come from their careers, not from here.
 *
 * Band positions: the High Council sits at 960, 970, 980 and 990 and the champion at 1000
 * (the competition engine's `COUNCIL_BAND_POS` and `CHAMPION_BAND_POS`). Tamsin Hale held the
 * title once and gave it back (story bible); the champion now is Ragna Solberg.
 */
import type { FamilyId, MoveId, TrainerId } from '../../../../src/contracts/ids';
import type { TrainerDef } from '../../../../src/contracts/trainer';
import { m, mk, trainer } from './define';
import { withDifficulties } from './difficulty';

/** Story position of the championship: after the sixth hall. */
export const FJORD_CHAMPIONSHIP_STORY_POS = 900;

const council = (
  i: number,
  s: Omit<Parameters<typeof trainer>[0], 'role' | 'storyPos' | 'relLevel'>,
): TrainerDef => {
  const pos = 960 + 10 * i;
  return trainer({ ...s, role: 'councillor', storyPos: FJORD_CHAMPIONSHIP_STORY_POS, relLevel: [pos, pos] });
};

/** The High Council, in battle order. */
export const FJORD_COUNCIL: readonly TrainerDef[] = [
  council(0, {
    id: 'fjord-council-eskil',
    name: 'Eskil Moen',
    title: 'High Council',
    classId: 'warden',
    aiProfile: 'attrition',
    archetype: 'hail core',
    members: [m('kryokit'), m('quarrox'), m('kalfrost'), m('jamkit'), m('hoarsprig'), m('crysflit')],
    intro: ['The glacier moves a hand’s width a year.', 'It always gets where it is going.'],
    defeat: ['You moved faster. Go on to the next door.'],
  }),
  council(1, {
    id: 'fjord-council-runa',
    name: 'Runa Haug',
    title: 'High Council',
    classId: 'tactician',
    aiProfile: 'disruptor',
    archetype: 'status then sweep',
    members: [m('kirkskate'), m('limbopus'), m('kavespin'), m('cowlwhip'), m('lurewisp'), m('newtflick')],
    intro: ['The sea caves taught my Kindrels to fight in the dark.', 'Let us dim the lights.'],
    defeat: ['You found your way through. Few do.'],
  }),
  council(2, {
    id: 'fjord-council-ansgar',
    name: 'Ansgar Lid',
    title: 'High Council',
    classId: 'combat-specialist',
    aiProfile: 'aggressor',
    archetype: 'dragon sweep',
    members: [
      m('kvalfin'),
      m('lindhelm'),
      m('thrasaur'),
      m('threnwhelp'),
      m('rheokit', 'rheostorm'),
      m('leamling', 'leamstorm'),
    ],
    intro: ['Dragons of the skerries and the storm.', 'Brace yourself.'],
    defeat: ['Strong. Stronger than the storm, even.'],
  }),
  council(3, {
    id: 'fjord-council-tyra',
    name: 'Tyra Holm',
    title: 'High Council',
    classId: 'naturalist',
    aiProfile: 'strategist',
    archetype: 'rain core',
    members: [m('kelpcalf'), m('kipscut'), m('langlet'), m('tinsbill'), m('leycoil'), m('riftspin')],
    intro: ['Rain on the sound, lightning on the masts.', 'This is my weather.'],
    defeat: ['The champion is through that door. You are ready.'],
  }),
];

export const FJORD_CHAMPION: TrainerDef = withDifficulties(
  trainer({
    id: 'fjord-champion-ragna',
    name: 'Ragna Solberg',
    title: 'Champion of the Fjord Isles',
    role: 'champion',
    relLevel: [930, 930],
    storyPos: FJORD_CHAMPIONSHIP_STORY_POS,
    classId: 'beastmaster',
    aiProfile: 'comboSpecialist',
    archetype: 'status then combos',
    plan: {
      archetype: 'combo',
      lead: 'kizzgrub' as FamilyId,
      winCondition: ['kettoad', 'kolskink'] as FamilyId[],
      keyMoves: ['numbing-pulse', 'venom-dose', 'searing-brand', 'drowsy-pollen'] as MoveId[],
      counter:
        'Stop the status: cure it with Recover, hold Damp Moss or a Bell Earring, bring immune types, and knock out the spreaders first.',
    },
    members: [
      mk('kizzgrub', { moves: ['numbing-pulse', 'arc-lance', 'canopy-beam', 'steady-breath'] }),
      mk('kerafrill', { moves: ['venom-dose', 'blight-pulse', 'corroding-claw', 'steady-breath'] }),
      mk('kettoad', { moves: ['searing-brand', 'furnace-breath', 'bedrock-pulse', 'kindle'] }),
      mk('knotnymph', { moves: ['drowsy-pollen', 'timber-fall', 'husk-breaker', 'swarm-signal'] }),
      mk('kolskink', { moves: ['quicksand-trap', 'fault-line', 'crystal-ray', 'boulder-roll'] }),
      mk('quiddle', { moves: ['crag-crash', 'echo-burst', 'gale-slice', 'quick-step'] }),
    ],
    intro: ['Every Kindrel on my team was born in these isles.', 'Show me what the isles gave you.'],
    defeat: ['The isles chose well.', 'Champion of the Fjord Isles: it suits you.'],
  }),
);

/**
 * Named trainers who return as championship entrants (draft §3.8: about 12), with their
 * tier. Route and hall trainers met late in the region, so their teams already fit the field.
 */
export const FJORD_RETURNING_ENTRANTS: readonly { trainerId: TrainerId; tier: 'D' | 'C' | 'B' }[] = [
  { trainerId: 'fjord-northsound-nils' as TrainerId, tier: 'B' },
  { trainerId: 'fjord-basalt-sverre' as TrainerId, tier: 'B' },
  { trainerId: 'fjord-hall-northsound-3' as TrainerId, tier: 'B' },
  { trainerId: 'fjord-basalt-inga' as TrainerId, tier: 'C' },
  { trainerId: 'fjord-hall-steamholt-3' as TrainerId, tier: 'C' },
  { trainerId: 'fjord-hall-northsound-2' as TrainerId, tier: 'C' },
  { trainerId: 'fjord-vents-lars' as TrainerId, tier: 'C' },
  { trainerId: 'fjord-glacier-gudrun' as TrainerId, tier: 'D' },
  { trainerId: 'fjord-mine-ylva' as TrainerId, tier: 'D' },
  { trainerId: 'fjord-caves-siv' as TrainerId, tier: 'D' },
  { trainerId: 'fjord-cliff-oddvar' as TrainerId, tier: 'D' },
  { trainerId: 'fjord-hall-beaconholm-3' as TrainerId, tier: 'D' },
];

/**
 * The Fjord Isles culture name list for generated entrants (about 46 needed per roster).
 * None repeats a named trainer of the region.
 */
export const FJORD_ENTRANT_NAMES: readonly string[] = [
  'Alva',
  'Anders',
  'Asta',
  'Bard',
  'Birger',
  'Bodil',
  'Dagny',
  'Dordi',
  'Ebba',
  'Eira',
  'Eivind',
  'Endre',
  'Finn',
  'Fride',
  'Geir',
  'Gisle',
  'Grete',
  'Gunhild',
  'Halle',
  'Hallvor',
  'Helga',
  'Hild',
  'Idun',
  'Ingvar',
  'Jarle',
  'Jorunn',
  'Karsten',
  'Kirsti',
  'Kjersti',
  'Lasse',
  'Linnea',
  'Lone',
  'Magne',
  'Malin',
  'Mons',
  'Morten',
  'Njal',
  'Nora',
  'Oda',
  'Olav',
  'Oyvind',
  'Pia',
  'Roar',
  'Ronja',
  'Saga',
  'Selma',
  'Sigve',
  'Steinar',
  'Sunna',
  'Svein',
  'Terje',
  'Thea',
  'Tord',
  'Trond',
  'Ulla',
  'Unni',
  'Vebjorn',
  'Vilde',
  'Yngve',
  'Aslaug',
];
