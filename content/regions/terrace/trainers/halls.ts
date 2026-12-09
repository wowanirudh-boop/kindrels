/**
 * The six halls of the Terrace Highlands (track T24; content/story/bible.md §4.3;
 * trainers-competition draft §3.5): each master with a team of 4–7, three junior trainers, and
 * a `HallDef`. The halls differ by element and by philosophy (design document §21): endurance,
 * discipline, footing, doubles in the wind, slow heat, and adaptation.
 *
 * Levels come from the region's band at first entry: a master's ace stands at `ace` per mille,
 * the juniors 20–50 below it. Juniors are `route` trainers (they pay route prizes, T28).
 * Every Kindrel is a catalog form of the region; `name@form` pins a branch where the family
 * branches, at the stage the master's story position gives.
 */
import type {
  AreaId,
  CallId,
  ClassId,
  CrestId,
  FamilyId,
  HallId,
  MoveId,
  RegionId,
  TrainerId,
  TypeId,
} from '../../../../src/contracts/ids';
import type { HallDef, TrainerDef, TrainerPlan, TrainerRole } from '../../../../src/contracts/trainer';
import { TERRACE_HALL_ORDER } from './story';
import { type HallTrainers, type TrainerPlacement, team } from './types';

const region: RegionId = 'terrace';
const fam = (id: string) => id as FamilyId;
const moves = (...ids: string[]) => ids as MoveId[];
const calls = (...ids: string[]) => ids as CallId[];

interface Person {
  id: string;
  name: string;
  title: string;
  classId?: string;
  aiProfile: string;
  /** The trainer's game plan (track LEADERS-terrace; planning/leaders-terrace/PLAN.md). */
  plan?: TrainerPlan;
  team: TrainerDef['team'];
  intro: string;
  defeat: string;
  /** Said when talked to again after the battle (track NPC-REGION). */
  after?: string;
}

function def(
  p: Person,
  role: TrainerRole,
  relLevel: readonly [number, number],
  storyPos: number,
  format: TrainerDef['format'],
): TrainerDef {
  return {
    id: p.id as TrainerId,
    name: p.name,
    title: p.title,
    role,
    regionId: region,
    relLevel,
    storyPos,
    ...(p.classId ? { classId: p.classId as ClassId } : {}),
    aiProfile: p.aiProfile,
    ...(p.plan ? { plan: p.plan } : {}),
    team: p.team,
    format,
    intro: [p.intro],
    defeat: [p.defeat],
    ...(p.after ? { after: [p.after] } : {}),
  };
}

interface HallSpec {
  slug: string;
  identity?: TypeId;
  philosophy: string;
  teaches: string;
  format: TrainerDef['format'];
  master: Person;
  juniors: [Person, Person, Person];
}

const SPECS: readonly HallSpec[] = [
  {
    slug: 'stepvale',
    philosophy: 'Endurance: the terrace farmers outlast a storm, then bring the harvest in.',
    teaches: 'Stamina budgeting: pace the team, Rally at the right moment, win the long game.',
    format: 'singles',
    master: {
      id: 'te-hall-stepvale-master',
      name: 'Marta Selkirk',
      title: 'Hall Master',
      classId: 'warden',
      aiProfile: 'attrition',
      plan: {
        archetype: 'stall',
        lead: fam('furlcoil'),
        winCondition: [fam('furlcoil')],
        keyMoves: moves(
          'stare-down',
          'gentle-glow',
          'steady-breath',
          'drowsy-pollen',
          'sticky-sap',
          'plate-up',
        ),
        switchRule: 'stay',
        keyCalls: calls('rally'),
        counter: 'Hit what it is weak to so one blow beats a heal, switch out lowered stats, and cure sleep.',
      },
      team: team(
        {
          id: 'furlcoil',
          item: 'bark-vest',
        },
        {
          id: 'fodderpip',
          item: 'breath-bead',
        },
        {
          id: 'dawnsprig',
          item: 'calm-pendant',
        },
        {
          id: 'cloakit',
          item: 'whetstone-chip',
        },
        {
          id: 'dingwhelk',
          item: 'thrift-knot',
        },
        {
          id: 'jinxnip',
          item: 'sight-lens',
        },
        {
          id: 'fossipinch',
          item: 'wool-scarf',
        },
        'drumspade',
      ),
      intro: 'A terrace takes a lifetime to build. Let us see how long you last.',
      defeat: 'You kept your footing all season. Take the crest.',
      after: 'North to Mistcloister next. Climb the ridge, then the cloud forest.',
    },
    juniors: [
      {
        id: 'te-hall-stepvale-1',
        name: 'Pim',
        title: 'Track Runner',
        aiProfile: 'aggressor',
        plan: { archetype: 'stall', keyMoves: moves('stare-down'), switchRule: 'stay' },
        team: team('fodderpip', 'fieldbore'),
        intro: 'Ten laps before breakfast. Ready?',
        defeat: 'I ran out of breath first.',
        after: 'Swap a tired Kindrel out early. It comes back fresher.',
      },
      {
        id: 'te-hall-stepvale-2',
        name: 'Ysa',
        title: 'Harvest Hand',
        aiProfile: 'defensive',
        plan: { archetype: 'stall', keyMoves: moves('steady-breath', 'gentle-glow'), switchRule: 'stay' },
        team: team('dawnsprig', 'fenstilt'),
        intro: 'Slow and steady fills the barn.',
        defeat: 'Not steady enough, it seems.',
        after: 'I bring the harvest in each autumn. Slow and steady, always.',
      },
      {
        id: 'te-hall-stepvale-3',
        name: 'Bodo',
        title: 'Terrace Warden',
        aiProfile: 'attrition',
        plan: {
          archetype: 'stall',
          keyMoves: moves('drowsy-pollen', 'steady-breath', 'gentle-glow'),
          switchRule: 'stay',
        },
        team: team('ryefawn', 'eonfern'),
        intro: 'The master is through that door. Through me first.',
        defeat: 'Go on, then. Mind your stamina.',
        after: 'The master starts slow. Hit hard before she settles in.',
      },
    ],
  },
  {
    slug: 'mistcloister',
    identity: 'fighting',
    philosophy: 'Discipline of body and mind, as the keepers of Mistcloister teach it.',
    teaches: 'Reading the foe: Analyse, then answer a physical team with a mental one and back.',
    format: 'singles',
    master: {
      id: 'te-hall-mistcloister-master',
      name: 'Sorrel Vane',
      title: 'Hall Master',
      classId: 'tactician',
      aiProfile: 'strategist',
      plan: {
        archetype: 'setupSweeper',
        winCondition: [fam('dukehop')],
        keyMoves: moves('battle-cry', 'iron-stance', 'calm-focus', 'burnish', 'jolt-dash'),
        setupStages: 2,
        switchRule: 'preserveWinCondition',
        counter: 'Strike the sweeper before its second boost, or cripple it with a status or a priority hit.',
      },
      team: team(
        {
          id: 'dukehop',
          item: 'sight-lens',
        },
        'axomere',
        'ignitad',
        'dashember',
        'humdrom',
        'dynaflit',
        'dartmite',
        'dimnook',
      ),
      intro: 'Breathe in. The bout starts when you are ready, not before.',
      defeat: 'Your mind was quieter than mine. That is rare.',
      after: 'The icefall hall waits past the icefall pass. Dress warm.',
    },
    juniors: [
      {
        id: 'te-hall-mistcloister-1',
        name: 'Ama',
        title: 'Novice Keeper',
        aiProfile: 'strategist',
        plan: {
          archetype: 'setupSweeper',
          winCondition: [fam('asterfist')],
          keyMoves: moves('battle-cry', 'calm-focus'),
          setupStages: 1,
        },
        team: team('asterfist', 'humdrom'),
        intro: 'I am still learning the Patient Way. Learn with me.',
        defeat: 'Patience. I will remember that word.',
        after: 'I sit still an hour each dawn. Today I lasted ten minutes.',
      },
      {
        id: 'te-hall-mistcloister-2',
        name: 'Tobin',
        title: 'Bell Ringer',
        aiProfile: 'aggressor',
        plan: {
          archetype: 'setupSweeper',
          winCondition: [fam('dukehop')],
          keyMoves: moves('battle-cry', 'jolt-dash'),
          setupStages: 1,
        },
        team: team('dukehop', 'impkin'),
        intro: 'One strike, one note. Listen!',
        defeat: 'The bell rings for you today.',
        after: 'Our master reads your team first. Show her something odd.',
      },
      {
        id: 'te-hall-mistcloister-3',
        name: 'Lio',
        title: 'Mat Sparrer',
        aiProfile: 'counterSpecialist',
        plan: {
          archetype: 'setupSweeper',
          winCondition: [fam('dashember')],
          keyMoves: moves('iron-stance', 'calm-focus', 'battle-cry'),
          setupStages: 2,
        },
        team: team('axomere', 'dashember'),
        intro: 'Show me your stance.',
        defeat: 'Good stance. Better timing.',
        after: 'Psychic moves cut through our fighters. You knew that, though.',
      },
    ],
  },
  {
    slug: 'icefall',
    identity: 'ice',
    philosophy: 'Footing, weight and the cold that holds a slope together.',
    teaches: 'Terrain and weather: set the field first, and fight on ground that favours you.',
    format: 'singles',
    master: {
      id: 'te-hall-icefall-master',
      name: 'Ruta Kell',
      title: 'Hall Master',
      classId: 'naturalist',
      aiProfile: 'disruptor',
      plan: {
        archetype: 'hazards',
        lead: fam('tuskpup'),
        winCondition: [fam('denrime')],
        keyMoves: moves('shard-scatter', 'thread-trap', 'biting-chill', 'quicksand-trap', 'frost-armour'),
        switchRule: 'stay',
        counter:
          'Switch only when it wins the fight, remove the hazard setter first, and break the snow with special hits.',
      },
      team: team(
        {
          id: 'tuskpup@tuskboulder',
          item: 'sight-lens',
        },
        'denrime',
        {
          id: 'hoarsprig',
          item: 'bark-vest',
        },
        'loamsnout',
        'chillcurl',
        'frostbur',
        'drippoda',
        'delfkid',
      ),
      intro: 'Snow looks soft. Ask anyone who has fallen on it.',
      defeat: 'You found firm ground where I left none. Well climbed.',
      after: 'Ropehang is next, the bridge village over the gorge. Hold the ropes.',
    },
    juniors: [
      {
        id: 'te-hall-icefall-1',
        name: 'Hanne',
        title: 'Ice Cutter',
        aiProfile: 'aggressor',
        plan: { archetype: 'hazards', keyMoves: moves('frost-armour', 'biting-chill'), switchRule: 'stay' },
        team: team('hoarsprig', 'chillcurl'),
        intro: 'Careful, the floor bites.',
        defeat: 'Cut clean. Nicely done.',
        after: 'Hail chips at both teams. Ice types shrug it off.',
      },
      {
        id: 'te-hall-icefall-2',
        name: 'Edo',
        title: 'Slope Surveyor',
        aiProfile: 'defensive',
        plan: {
          archetype: 'speedControl',
          lead: fam('loamsnout'),
          keyMoves: moves('quicksand-trap', 'biting-chill'),
        },
        team: team('loamsnout', 'fieldbore'),
        intro: 'Every slope has a weak layer. Let me find yours.',
        defeat: 'No weak layer after all.',
        after: 'Clear the field when it helps them, not you.',
      },
      {
        id: 'te-hall-icefall-3',
        name: 'Kit',
        title: 'Avalanche Watcher',
        aiProfile: 'opportunist',
        plan: {
          archetype: 'hazards',
          lead: fam('delfkid'),
          keyMoves: moves('shard-scatter', 'biting-chill'),
          switchRule: 'stay',
        },
        team: team('delfkid', 'denrime'),
        intro: 'I watch for the slide. Here it comes.',
        defeat: 'You held. The slope did not.',
        after: 'I slipped twice on the way in today. Mind the floor.',
      },
    ],
  },
  {
    slug: 'ropehang',
    identity: 'air',
    philosophy: 'A bridge hall where the wind picks a side: doubles, and timing together.',
    teaches: 'Doubles: pair two Kindrels, cover each other, and Coordinate when the wind turns.',
    format: 'doubles',
    master: {
      id: 'te-hall-ropehang-master',
      name: 'Wil Harrow',
      title: 'Hall Master',
      classId: 'combat-specialist',
      aiProfile: 'comboSpecialist',
      plan: {
        archetype: 'speedControl',
        lead: fam('dreylift'),
        winCondition: [fam('folihop')],
        keyMoves: moves('favouring-wind', 'hold-fast', 'buffeting-wind', 'biting-chill'),
        keyCalls: calls('coordinate'),
        counter: 'Guard through the four wind turns, slow them back, and knock out the wind caller first.',
      },
      team: team(
        {
          id: 'dreylift',
          item: 'air-charm',
        },
        'firnfinch',
        'flitglow',
        'folihop@foliscythe',
        'nettlepuff',
        'draftkite',
        'fenstilt@fengale',
        'dunlurk',
      ),
      intro: 'Two on the bridge, two against. The wind decides who sways.',
      defeat: 'The wind chose you. I will not argue with it.',
      after: 'Cross the bridge to Cinder Gorge. The fire hall burns hot.',
    },
    juniors: [
      {
        id: 'te-hall-ropehang-1',
        name: 'Saba',
        title: 'Bridge Rigger',
        aiProfile: 'aggressor',
        plan: { archetype: 'doublesSynergy', keyMoves: moves('hold-fast', 'buffeting-wind') },
        team: team('nettlepuff', 'fenstilt'),

        intro: 'Two lines hold better than one. Watch.',
        defeat: 'You found the slack in both.',
        after: 'In pairs, guard the weak one. The strong one can take a hit.',
      },
      {
        id: 'te-hall-ropehang-2',
        name: 'Joss',
        title: 'Kite Flyer',
        aiProfile: 'opportunist',
        plan: {
          archetype: 'speedControl',
          lead: fam('flitglow'),
          keyMoves: moves('favouring-wind', 'buffeting-wind'),
        },
        team: team('flitglow', 'dreylift'),

        intro: 'Up they go!',
        defeat: 'And down they come.',
        after: 'Hit both foes at once when you can. It adds up.',
      },
      {
        id: 'te-hall-ropehang-3',
        name: 'Mett',
        title: 'Wind Reader',
        aiProfile: 'strategist',
        plan: {
          archetype: 'speedControl',
          lead: fam('firnfinch'),
          keyMoves: moves('favouring-wind', 'biting-chill', 'hold-fast'),
        },
        team: team('firnfinch', 'folihop'),

        intro: 'East wind today. Bad for you.',
        defeat: 'I misread it. Or you did not care.',
        after: 'The wind turns every few turns here. Count them.',
      },
    ],
  },
  {
    slug: 'cinder',
    identity: 'fire',
    philosophy: 'A smith who heats slowly and strikes once.',
    teaches: 'Setting up: build power over turns, then commit to one decisive blow.',
    format: 'singles',
    master: {
      id: 'te-hall-cinder-master',
      name: 'Hesper Coale',
      title: 'Hall Master',
      classId: 'artificer',
      aiProfile: 'aggressor',
      plan: {
        archetype: 'weather',
        lead: fam('torchkin'),
        winCondition: [fam('torchkin'), fam('charlug')],
        keyMoves: moves('kindle', 'searing-brand', 'sun-call', 'ash-cloud'),
        setupStages: 1,
        counter:
          'Water is halved in the heat: lead with rock and terra, change the weather when it pays, and stop the burns.',
      },
      team: team(
        'torchkin',
        'dazfume',
        'charlug@chartusk',
        'roastork',
        'fumarax',
        'ignitad@ignaugur',
        'dashember',
        'aurapuff',
      ),
      intro: 'Iron does not hurry. Neither do I. Then it is over.',
      defeat: 'You struck first and true. The forge is yours.',
      after: 'Last hall is Saltstair, down by the lake. Bring a Grass type.',
    },
    juniors: [
      {
        id: 'te-hall-cinder-1',
        name: 'Nell',
        title: 'Bellows Hand',
        aiProfile: 'aggressor',
        plan: {
          archetype: 'weather',
          winCondition: [fam('torchkin')],
          keyMoves: moves('kindle', 'searing-brand'),
          setupStages: 1,
        },
        team: team('torchkin', 'roastork'),

        intro: 'Feel that heat? I have barely started pumping.',
        defeat: 'Out of air. Fair enough.',
        after: 'Burns hurt every turn. Carry a burn salve in here.',
      },
      {
        id: 'te-hall-cinder-2',
        name: 'Oskar',
        title: 'Vent Keeper',
        aiProfile: 'disruptor',
        plan: { archetype: 'weather', keyMoves: moves('searing-brand', 'foul-mist') },
        team: team('dazfume', 'torchkin'),

        intro: 'Mind the fumes.',
        defeat: 'You kept a clear head.',
        after: 'Strike before they finish building up. That is all.',
      },
      {
        id: 'te-hall-cinder-3',
        name: 'Ines',
        title: 'Forge Apprentice',
        aiProfile: 'strategist',
        plan: {
          archetype: 'weather',
          winCondition: [fam('charlug')],
          keyMoves: moves('kindle'),
          setupStages: 1,
        },
        team: team('charlug', 'impkin@impcinder'),

        intro: 'Master Coale says I strike too early. Let us find out.',
        defeat: 'Too early again.',
        after: 'I always charge too soon. Wait one more turn than me.',
      },
    ],
  },
  {
    slug: 'saltstair',
    philosophy: 'Adaptation: the master copies your last plan and makes it better.',
    teaches: 'Versatility: change plans between battles, because a fixed pattern gets read.',
    format: 'singles',
    master: {
      id: 'te-hall-saltstair-master',
      name: 'Corin Vasque',
      title: 'Hall Master',
      classId: 'tactician',
      aiProfile: 'counterSpecialist',
      plan: {
        archetype: 'pivot',
        winCondition: [fam('clackpip')],
        keyMoves: moves('numbing-pulse', 'stare-down', 'biting-chill', 'quick-step', 'cheap-shot', 'burnish'),
        switchRule: 'pivot',
        keyCalls: calls('withdraw', 'analyse'),
        counter:
          'Do not chase his switches: read the back line with Analyse and use moves that hit both of his options.',
      },
      team: team(
        {
          id: 'clackpip@clacknova',
          item: 'thrift-knot',
        },
        'dockpinch~-30',
        'tuskpup@tuskboulder~-30',
        'impkin@impulsite~-50',
        'oakshoot~-50',
        'threnwhelp~-70',
        'irnscute~-70',
        'ferrumble',
      ),
      intro: 'I watched you win the other five. I took notes.',
      defeat: 'You changed the plan I copied. That is the lesson.',
      after: 'You hold six crests. Go north to Mirrormere and the court.',
    },
    juniors: [
      {
        id: 'te-hall-saltstair-1',
        name: 'Rey',
        title: 'Harbour Pilot',
        aiProfile: 'adaptive',
        plan: { archetype: 'pivot', keyMoves: moves('quick-step'), switchRule: 'pivot' },
        team: team('ebbpinch', 'cobblecalf@cobblebrute'),
        intro: 'Every tide is different. So is every battle.',
        defeat: 'You steered that well.',
        after: 'I row across the lake each morning. Good for the arms.',
      },
      {
        id: 'te-hall-saltstair-2',
        name: 'Fia',
        title: 'Net Mender',
        aiProfile: 'counterSpecialist',
        plan: { archetype: 'pivot', keyMoves: moves('numbing-pulse', 'venom-dose'), switchRule: 'pivot' },
        team: team('tinsbill', 'tarnewtle@tarwarden'),
        intro: 'I mend what you tear. Go on, tear.',
        defeat: 'Too many holes to mend.',
        after: 'The master copies you. So surprise her once in a while.',
      },
      {
        id: 'te-hall-saltstair-3',
        name: 'Amos',
        title: 'Tide Clerk',
        aiProfile: 'opportunist',
        plan: { archetype: 'pivot', keyMoves: moves('quick-step', 'cheap-shot'), switchRule: 'pivot' },
        team: team('axomere@axoglow', 'cowlwhip'),
        intro: 'I log every battle the master fights. Yours is next.',
        defeat: 'I will write that one down twice.',
        after: 'My notebook is full of you now. Thanks for the lesson.',
      },
    ],
  },
];

/** Junior trainers stand 50, 35 and 20 per mille below their master's ace. */
const JUNIOR_GAPS = [50, 35, 20] as const;

const hallIdOf = (slug: string) => `terrace-${slug}` as HallId;

/** Each hall's trainers, in story order. */
export const TERRACE_HALL_TRAINERS: readonly HallTrainers[] = SPECS.map((s, i) => {
  const at = TERRACE_HALL_ORDER[i];
  if (!at || at.area !== `${s.slug}-hall`) throw new Error(`hall order mismatch at ${s.slug}`);
  return {
    hallId: hallIdOf(s.slug),
    master: def(s.master, 'hallMaster', [at.ace, at.ace], at.storyPos, s.format),
    juniors: s.juniors.map((j, n) => {
      const p = at.ace - (JUNIOR_GAPS[n] ?? 20);
      return def(j, 'route', [p - 10, p], at.storyPos, s.format);
    }),
  };
});

/** The hall ids in story order: `RegionDef.hallIds` for the Terrace Highlands. */
export const TERRACE_HALL_IDS: readonly HallId[] = TERRACE_HALL_TRAINERS.map((h) => h.hallId);

export const TERRACE_HALLS: readonly HallDef[] = SPECS.map((s, i) => {
  const at = TERRACE_HALL_ORDER[i] as (typeof TERRACE_HALL_ORDER)[number];
  const ht = TERRACE_HALL_TRAINERS[i] as HallTrainers;
  return {
    id: ht.hallId,
    regionId: region,
    areaId: at.area as AreaId,
    relLevel: [at.ace, at.ace],
    storyPos: at.storyPos,
    ...(s.identity ? { identity: s.identity } : {}),
    philosophy: s.philosophy,
    format: s.format,
    leaderTeamSize: s.master.team.members.length,
    hallMasterId: ht.master.id,
    juniorTrainerIds: ht.juniors.map((j) => j.id),
    crestId: `terrace-crest-${s.slug}` as CrestId,
    teaches: s.teaches,
  };
});

/**
 * Hall placements: every hall interior shares one template, with the master on the dais at
 * the north end and the juniors along the aisle, nearest the door first.
 */
const JUNIOR_SPOTS = [
  { x: 6, y: 9, facing: 'right' },
  { x: 9, y: 7, facing: 'left' },
  { x: 6, y: 5, facing: 'right' },
] as const;

export const TERRACE_HALL_PLACEMENTS: readonly TrainerPlacement[] = TERRACE_HALL_TRAINERS.flatMap((h, i) => {
  const areaId = (TERRACE_HALL_ORDER[i] as (typeof TERRACE_HALL_ORDER)[number]).area as AreaId;
  return [
    { trainerId: h.master.id, areaId, x: 8, y: 1, facing: 'down' as const },
    ...h.juniors.map((j, n) => {
      const spot = JUNIOR_SPOTS[n] ?? JUNIOR_SPOTS[0];
      return { trainerId: j.id, areaId, x: spot.x, y: spot.y, facing: spot.facing };
    }),
  ];
});
