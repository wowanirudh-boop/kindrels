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
  ClassId,
  CrestId,
  HallId,
  RegionId,
  TrainerId,
  TypeId,
} from '../../../../src/contracts/ids';
import type { HallDef, TrainerDef, TrainerRole } from '../../../../src/contracts/trainer';
import { TERRACE_HALL_ORDER } from './story';
import { type HallTrainers, type TrainerPlacement, team } from './types';

const region: RegionId = 'terrace';

interface Person {
  id: string;
  name: string;
  title: string;
  classId?: string;
  aiProfile: string;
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
      team: team(
        {
          id: 'furlcoil',
          moves: ['steady-breath', 'drowsy-pollen', 'sticky-sap', 'timber-fall'],
          item: 'bark-vest',
        },
        {
          id: 'fodderpip',
          moves: ['steady-breath', 'stare-down', 'crushing-hug', 'crag-crash'],
          item: 'breath-bead',
        },
        {
          id: 'dawnsprig',
          moves: ['steady-breath', 'drowsy-pollen', 'gentle-glow', 'canopy-beam'],
          item: 'calm-pendant',
        },
        {
          id: 'cloakit',
          moves: ['steady-breath', 'lingering-dread', 'eerie-whisper', 'soul-siphon'],
          item: 'whetstone-chip',
        },
        {
          id: 'dingwhelk',
          moves: ['steady-breath', 'plate-up', 'stare-down', 'forge-hammer'],
          item: 'thrift-knot',
        },
        {
          id: 'jinxnip',
          moves: ['steady-breath', 'lingering-dread', 'eerie-whisper', 'wraith-raid'],
          item: 'sight-lens',
        },
        {
          id: 'fossipinch',
          moves: ['granite-set', 'steady-breath', 'crag-crash', 'crushing-hug'],
          item: 'wool-scarf',
        },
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
        team: team(
          { id: 'fodderpip', moves: ['stare-down', 'crushing-hug', 'crag-crash', 'rising-knee'] },
          { id: 'fieldbore', moves: ['stare-down', 'fault-line', 'crushing-hug', 'rising-knee'] },
        ),
        intro: 'Ten laps before breakfast. Ready?',
        defeat: 'I ran out of breath first.',
        after: 'Swap a tired Kindrel out early. It comes back fresher.',
      },
      {
        id: 'te-hall-stepvale-2',
        name: 'Ysa',
        title: 'Harvest Hand',
        aiProfile: 'defensive',
        team: team(
          { id: 'dawnsprig', moves: ['steady-breath', 'gentle-glow', 'canopy-beam', 'breaker-slam'] },
          { id: 'fenstilt', moves: ['steady-breath', 'echo-burst', 'vortex-lance', 'dawn-ray'] },
        ),
        intro: 'Slow and steady fills the barn.',
        defeat: 'Not steady enough, it seems.',
        after: 'I bring the harvest in each autumn. Slow and steady, always.',
      },
      {
        id: 'te-hall-stepvale-3',
        name: 'Bodo',
        title: 'Terrace Warden',
        aiProfile: 'attrition',
        team: team(
          { id: 'ryefawn', moves: ['drowsy-pollen', 'timber-fall', 'guard-breaker', 'rolling-charge'] },
          { id: 'eonfern', moves: ['drowsy-pollen', 'steady-breath', 'fault-line', 'bramble-swipe'] },
        ),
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
      team: team(
        {
          id: 'dukehop',
          moves: ['battle-cry', 'iron-stance', 'jolt-dash', 'grapple-throw'],
          item: 'sight-lens',
        },
        { id: 'axomere~-40', moves: ['calm-focus', 'dim-thoughts', 'mind-spike', 'echo-burst'] },
        { id: 'ignitad~-60', moves: ['calm-focus', 'burnish', 'mind-spike', 'furnace-breath'] },
        { id: 'dashember~-80', moves: ['battle-cry', 'blaze-rush', 'crushing-hug', 'sweep-kick'] },
        { id: 'humdrom~-80', moves: ['calm-focus', 'mind-spike', 'ancestral-blast', 'echo-burst'] },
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
        team: team(
          { id: 'asterfist', moves: ['battle-cry', 'bolide-crash', 'rising-knee', 'fault-line'] },
          { id: 'humdrom', moves: ['calm-focus', 'mind-spike', 'bedrock-pulse', 'ancestral-blast'] },
        ),
        intro: 'I am still learning the Patient Way. Learn with me.',
        defeat: 'Patience. I will remember that word.',
        after: 'I sit still an hour each dawn. Today I lasted ten minutes.',
      },
      {
        id: 'te-hall-mistcloister-2',
        name: 'Tobin',
        title: 'Bell Ringer',
        aiProfile: 'aggressor',
        team: team(
          { id: 'dukehop', moves: ['battle-cry', 'jolt-dash', 'grapple-throw', 'crushing-hug'] },
          { id: 'impkin', moves: ['battle-cry', 'crushing-hug', 'grapple-throw', 'frost-lance'] },
        ),
        intro: 'One strike, one note. Listen!',
        defeat: 'The bell rings for you today.',
        after: 'Our master reads your team first. Show her something odd.',
      },
      {
        id: 'te-hall-mistcloister-3',
        name: 'Lio',
        title: 'Mat Sparrer',
        aiProfile: 'counterSpecialist',
        team: team(
          { id: 'axomere', moves: ['calm-focus', 'mind-spike', 'echo-burst', 'canopy-beam'] },
          { id: 'dashember', moves: ['iron-stance', 'battle-cry', 'blaze-rush', 'guard-breaker'] },
        ),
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
      team: team(
        {
          id: 'denrime',
          moves: ['shard-scatter', 'biting-chill', 'frost-lance', 'crystal-ray'],
          item: 'sight-lens',
        },
        {
          id: 'tuskpup@tuskboulder~-30',
          moves: ['shard-scatter', 'biting-chill', 'crag-crash', 'crushing-hug'],
        },
        {
          id: 'hoarsprig~-40',
          moves: ['biting-chill', 'frost-armour', 'permafrost-maul', 'crushing-hug'],
          item: 'bark-vest',
        },
        { id: 'loamsnout~-60', moves: ['quicksand-trap', 'biting-chill', 'fault-line', 'crushing-hug'] },
        { id: 'chillcurl~-80', moves: ['thread-trap', 'biting-chill', 'husk-breaker', 'crag-crash'] },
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
        team: team(
          { id: 'hoarsprig', moves: ['frost-armour', 'permafrost-maul', 'crushing-hug', 'guard-breaker'] },
          { id: 'chillcurl', moves: ['frost-armour', 'husk-breaker', 'crag-crash', 'echo-burst'] },
        ),
        intro: 'Careful, the floor bites.',
        defeat: 'Cut clean. Nicely done.',
        after: 'Hail chips at both teams. Ice types shrug it off.',
      },
      {
        id: 'te-hall-icefall-2',
        name: 'Edo',
        title: 'Slope Surveyor',
        aiProfile: 'defensive',
        team: team(
          { id: 'loamsnout', moves: ['quicksand-trap', 'biting-chill', 'fault-line', 'crushing-hug'] },
          { id: 'fieldbore', moves: ['quicksand-trap', 'fault-line', 'crushing-hug', 'rising-knee'] },
        ),
        intro: 'Every slope has a weak layer. Let me find yours.',
        defeat: 'No weak layer after all.',
        after: 'Clear the field when it helps them, not you.',
      },
      {
        id: 'te-hall-icefall-3',
        name: 'Kit',
        title: 'Avalanche Watcher',
        aiProfile: 'opportunist',
        team: team(
          { id: 'delfkid', moves: ['shard-scatter', 'crag-crash', 'crushing-hug', 'rising-knee'] },
          { id: 'denrime', moves: ['shard-scatter', 'biting-chill', 'frost-lance', 'crystal-ray'] },
        ),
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
      team: team(
        {
          id: 'dreylift',
          moves: ['favouring-wind', 'buffeting-wind', 'talon-dive', 'crushing-hug'],
          item: 'air-charm',
        },
        { id: 'firnfinch~-30', moves: ['biting-chill', 'steady-breath', 'vortex-lance', 'frost-lance'] },
        { id: 'flitglow~-50', moves: ['favouring-wind', 'radiant-mend', 'vortex-lance', 'dawn-ray'] },
        { id: 'folihop@foliscythe~-60', moves: ['hold-fast', 'timber-fall', 'talon-dive', 'crushing-hug'] },
        { id: 'nettlepuff~-80', moves: ['hold-fast', 'buffeting-wind', 'vortex-lance', 'blight-pulse'] },
        { id: 'draftkite~-100', moves: ['battle-cry', 'horncrest-charge', 'crushing-hug', 'guard-breaker'] },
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
        team: team(
          { id: 'nettlepuff', moves: ['hold-fast', 'vortex-lance', 'blight-pulse', 'echo-burst'] },
          { id: 'fenstilt', moves: ['hold-fast', 'echo-burst', 'vortex-lance', 'dawn-ray'] },
        ),

        intro: 'Two lines hold better than one. Watch.',
        defeat: 'You found the slack in both.',
        after: 'In pairs, guard the weak one. The strong one can take a hit.',
      },
      {
        id: 'te-hall-ropehang-2',
        name: 'Joss',
        title: 'Kite Flyer',
        aiProfile: 'opportunist',
        team: team(
          { id: 'flitglow', moves: ['favouring-wind', 'vortex-lance', 'dawn-ray', 'deluge-beam'] },
          { id: 'dreylift', moves: ['favouring-wind', 'talon-dive', 'crushing-hug', 'ambush-maul'] },
        ),

        intro: 'Up they go!',
        defeat: 'And down they come.',
        after: 'Hit both foes at once when you can. It adds up.',
      },
      {
        id: 'te-hall-ropehang-3',
        name: 'Mett',
        title: 'Wind Reader',
        aiProfile: 'strategist',
        team: team(
          { id: 'firnfinch', moves: ['favouring-wind', 'biting-chill', 'vortex-lance', 'frost-lance'] },
          { id: 'folihop', moves: ['hold-fast', 'timber-fall', 'talon-dive', 'crushing-hug'] },
        ),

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
      team: team(
        {
          id: 'torchkin',
          moves: ['kindle', 'searing-brand', 'furnace-breath', 'dawn-ray'],
          item: 'fire-charm',
        },
        { id: 'dazfume~-30', moves: ['searing-brand', 'foul-mist', 'corroding-claw', 'blaze-rush'] },
        { id: 'charlug@chartusk~-50', moves: ['kindle', 'searing-brand', 'crushing-hug', 'blaze-rush'] },
        { id: 'roastork~-70', moves: ['searing-brand', 'ash-cloud', 'furnace-breath', 'bedrock-pulse'] },
        { id: 'fumarax~-90', moves: ['ash-cloud', 'blaze-rush', 'ancestral-blast', 'fault-line'] },
        { id: 'ignitad@ignaugur~-90', moves: ['calm-focus', 'mind-spike', 'furnace-breath', 'echo-burst'] },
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
        team: team(
          { id: 'torchkin', moves: ['kindle', 'furnace-breath', 'dawn-ray', 'echo-burst'] },
          { id: 'roastork', moves: ['searing-brand', 'furnace-breath', 'bedrock-pulse', 'echo-burst'] },
        ),

        intro: 'Feel that heat? I have barely started pumping.',
        defeat: 'Out of air. Fair enough.',
        after: 'Burns hurt every turn. Carry a burn salve in here.',
      },
      {
        id: 'te-hall-cinder-2',
        name: 'Oskar',
        title: 'Vent Keeper',
        aiProfile: 'disruptor',
        team: team(
          { id: 'dazfume', moves: ['searing-brand', 'corroding-claw', 'blaze-rush', 'crushing-hug'] },
          { id: 'torchkin', moves: ['searing-brand', 'furnace-breath', 'dawn-ray', 'echo-burst'] },
        ),

        intro: 'Mind the fumes.',
        defeat: 'You kept a clear head.',
        after: 'Strike before they finish building up. That is all.',
      },
      {
        id: 'te-hall-cinder-3',
        name: 'Ines',
        title: 'Forge Apprentice',
        aiProfile: 'strategist',
        team: team(
          { id: 'charlug', moves: ['kindle', 'furnace-breath', 'echo-burst', 'bedrock-pulse'] },
          { id: 'impkin@impcinder', moves: ['kindle', 'blaze-rush', 'grapple-throw', 'crushing-hug'] },
        ),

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
      team: team(
        {
          id: 'clackpip@clacknova',
          moves: ['plate-up', 'nebula-ray', 'magnetic-lance', 'deluge-beam'],
          item: 'thrift-knot',
        },
        { id: 'dockpinch~-60', moves: ['quick-step', 'forge-hammer', 'breaker-slam', 'fault-line'] },
        {
          id: 'tuskpup@tuskboulder~-70',
          moves: ['quick-step', 'crag-crash', 'crushing-hug', 'breaker-slam'],
        },
        { id: 'impkin@impulsite~-80', moves: ['numbing-pulse', 'arc-lance', 'crag-crash', 'grapple-throw'] },
        { id: 'oakshoot~-90', moves: ['quick-step', 'timber-fall', 'forge-hammer', 'crushing-hug'] },
        { id: 'threnwhelp~-110', moves: ['quick-step', 'wraith-raid', 'horncrest-charge', 'crushing-hug'] },
        { id: 'irnscute~-120', moves: ['cheap-shot', 'forge-hammer', 'umbral-wave', 'blaze-rush'] },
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
        team: team(
          { id: 'ebbpinch', moves: ['quick-step', 'fin-blade', 'crushing-hug', 'furrow-charge'] },
          {
            id: 'cobblecalf@cobblebrute',
            moves: ['quick-step', 'crag-crash', 'timber-fall', 'crushing-hug'],
          },
        ),
        intro: 'Every tide is different. So is every battle.',
        defeat: 'You steered that well.',
        after: 'I row across the lake each morning. Good for the arms.',
      },
      {
        id: 'te-hall-saltstair-2',
        name: 'Fia',
        title: 'Net Mender',
        aiProfile: 'counterSpecialist',
        team: team(
          { id: 'tinsbill', moves: ['numbing-pulse', 'dawn-ray', 'arc-lance', 'deluge-beam'] },
          { id: 'tarnewtle@tarwarden', moves: ['venom-dose', 'ambush-maul', 'blight-pulse', 'crushing-hug'] },
        ),
        intro: 'I mend what you tear. Go on, tear.',
        defeat: 'Too many holes to mend.',
        after: 'The master copies you. So surprise her once in a while.',
      },
      {
        id: 'te-hall-saltstair-3',
        name: 'Amos',
        title: 'Tide Clerk',
        aiProfile: 'opportunist',
        team: team(
          { id: 'axomere@axoglow', moves: ['quick-step', 'mind-spike', 'dawn-ray', 'canopy-beam'] },
          { id: 'cowlwhip', moves: ['cheap-shot', 'crushing-hug', 'bolide-crash', 'shade-swipe'] },
        ),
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
