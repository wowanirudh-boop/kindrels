/**
 * The five halls of the First Wilds (track T24; trainers-competition §3.5), in story order,
 * one per hall building (`region.ts`, `FIRST_WILDS_HALL_AREAS`). The elements and
 * philosophies are the ones the hall signs already name (fire and kindling, terra and
 * endurance, ice and reflection, water and patience, grass and origin), with the story
 * outline's lines folded in where they agree (`content/story/arc.ts`). Halls differ by
 * element and by strategy: a slow-burn fire hall, a defensive terra hall, an ice doubles hall
 * that answers the player, a water hall built on timing and weather, and a grass doubles hall
 * whose team grows together.
 *
 * Band positions rise hall by hall, and each master sits above its own hall trainers. Hall
 * trainers battle as route trainers (role `route`) in the hall's format. The master stands on
 * the dais; the hall trainers flank the carpet.
 */
import type { RelLevel } from '../../../../src/contracts/bands';
import type { BattleFormat } from '../../../../src/contracts/battle';
import type { AreaId, CrestId, HallId, TypeId } from '../../../../src/contracts/ids';
import type { HallDef } from '../../../../src/contracts/trainer';
import { type PlacedTrainer, REGION, row, type TrainerRow } from './defs';

type HallTrainerRow = Omit<TrainerRow, 'role' | 'story' | 'format'>;

interface HallRow {
  area: string;
  identity: string;
  format: BattleFormat;
  story: number;
  crest: string;
  philosophy: string;
  teaches: string;
  master: HallTrainerRow;
  juniors: readonly HallTrainerRow[];
}

export interface FirstWildsHall {
  def: HallDef;
  master: PlacedTrainer;
  juniors: readonly PlacedTrainer[];
}

function hall(h: HallRow): FirstWildsHall {
  const master = row({ ...h.master, role: 'hallMaster', story: h.story, format: h.format });
  const juniors = h.juniors.map((j) => row({ ...j, role: 'route', story: h.story, format: h.format }));
  const town = h.area.replace(/-hall$/, '');
  const def: HallDef = {
    id: `first-wilds-${town}` as HallId,
    regionId: REGION,
    areaId: h.area as AreaId,
    relLevel: h.master.rel as RelLevel,
    storyPos: h.story,
    identity: h.identity as TypeId,
    philosophy: h.philosophy,
    format: h.format,
    leaderTeamSize: h.master.team.length,
    hallMasterId: master.def.id,
    juniorTrainerIds: juniors.map((j) => j.def.id),
    crestId: `first-wilds-${h.crest}-crest` as CrestId,
    teaches: h.teaches,
  };
  return { def, master, juniors };
}

export const FIRST_WILDS_HALLS: readonly FirstWildsHall[] = [
  hall({
    area: 'emberroot-hall',
    identity: 'fire',
    format: 'singles',
    story: 150,
    crest: 'kindling',
    philosophy: 'Kindling: heat that waits. Light it small, feed it slowly, and it outlasts any blaze.',
    teaches: 'Pressure that builds: burns, chip damage and patience win a long battle.',
    master: {
      id: 'imre',
      name: 'Elder Imre Vaskel',
      title: 'Elder of Emberroot',
      rel: [180, 200],
      cls: 'naturalist',
      ai: 'attrition',
      team: ['oasthatch', 'logcub', 'hexember', 'rakulit', 'wickwing'],
      intro: 'A fire that rushes burns out. Mine has been lit for sixty years.',
      defeat: 'You kept your fire banked. Take the Kindling Crest.',
      at: ['emberroot-hall', 7, 2, 'down'],
    },
    juniors: [
      {
        id: 'sabine',
        name: 'Sabine',
        title: 'Kiln apprentice',
        rel: [130, 160],
        cls: 'artificer',
        ai: 'attrition',
        team: ['charlug', 'oasthatch'],
        intro: 'The elder says I burn too fast. Let us find out.',
        defeat: 'Too fast again.',
        at: ['emberroot-hall', 5, 9, 'right'],
      },
      {
        id: 'lukas',
        name: 'Lukas',
        title: 'Ember warden',
        rel: [130, 160],
        cls: 'warden',
        ai: 'defensive',
        team: ['logcub', 'tektibun'],
        intro: 'No one reaches the elder cold.',
        defeat: 'Warm enough. Go up.',
        at: ['emberroot-hall', 10, 7, 'left'],
      },
    ],
  }),
  hall({
    area: 'stonecircle-hall',
    identity: 'terra',
    format: 'singles',
    story: 300,
    crest: 'standing',
    philosophy:
      'Endurance: the stones remember every battle fought among them. Stand long enough and you become one.',
    teaches: 'Endurance: defensive play, recovery and outlasting a stronger attacker.',
    master: {
      id: 'halma',
      name: 'Elder Halma Grist',
      title: 'Elder of Stonecircle',
      rel: [300, 320],
      cls: 'warden',
      ai: 'defensive',
      team: ['rubbun', 'wallowmud', 'jotquoll', 'voidhatch', 'eonfern', 'wakefoal'],
      intro: 'Every battle in this circle is remembered. Make yours worth keeping.',
      defeat: 'I will remember that one. The Standing Crest is yours.',
      at: ['stonecircle-hall', 7, 2, 'down'],
    },
    juniors: [
      {
        id: 'joris',
        name: 'Joris',
        title: 'Stone setter',
        rel: [250, 290],
        cls: 'warden',
        ai: 'defensive',
        team: ['rubbun', 'tuskpup'],
        intro: 'Set your feet. This hall does not hurry.',
        defeat: 'You stood firm.',
        at: ['stonecircle-hall', 5, 9, 'right'],
      },
      {
        id: 'anneke',
        name: 'Anneke',
        title: 'Circle scribe',
        rel: [250, 290],
        cls: 'tactician',
        ai: 'strategist',
        team: ['jotquoll', 'wakefoal'],
        intro: 'I write down every battle here. Give me a good page.',
        defeat: 'A good page. Thank you.',
        at: ['stonecircle-hall', 10, 7, 'left'],
      },
      {
        id: 'matteo',
        name: 'Matteo',
        title: 'Burrow keeper',
        rel: [250, 290],
        cls: 'beastmaster',
        ai: 'attrition',
        team: ['wallowmud', 'voidhatch', 'onyxcoil'],
        intro: 'Dig in. The elder will.',
        defeat: 'Dug out.',
        at: ['stonecircle-hall', 5, 5, 'right'],
      },
    ],
  }),
  hall({
    area: 'mirror-lake-hall',
    identity: 'ice',
    format: 'doubles',
    story: 450,
    crest: 'mirror',
    philosophy: 'Reflection: the lake shows what you bring. Change what you bring, or be carried by it.',
    teaches: 'Reading and adapting: doubles, switching and answering the foe instead of repeating yourself.',
    master: {
      id: 'ylva',
      name: 'Elder Ylva Morrow',
      title: 'Elder of Mirror Lake',
      rel: [420, 440],
      cls: 'tactician',
      ai: 'counterSpecialist',
      team: ['firnfinch', 'eiderpuff', 'zirbud', 'zastrino', 'nivisnout', 'algiloth'],
      intro: 'Look at the ice. That is you. Now watch it change.',
      defeat: 'You changed before the ice did. The Mirror Crest is yours.',
      at: ['mirror-lake-hall', 7, 2, 'down'],
    },
    juniors: [
      {
        id: 'ansel',
        name: 'Ansel',
        title: 'Mirror twin',
        rel: [370, 410],
        cls: 'tactician',
        ai: 'counterSpecialist',
        team: ['eiderpuff', 'firnfinch'],
        intro: 'My sister fights the way I do, only backwards.',
        defeat: 'Reflected, and beaten.',
        at: ['mirror-lake-hall', 5, 9, 'right'],
      },
      {
        id: 'annika',
        name: 'Annika',
        title: 'Mirror twin',
        rel: [370, 410],
        cls: 'tactician',
        ai: 'counterSpecialist',
        team: ['zirbud', 'wynmote'],
        intro: 'My brother fights the way I do, only backwards.',
        defeat: 'Two of us, and still beaten.',
        at: ['mirror-lake-hall', 10, 7, 'left'],
      },
      {
        id: 'tobias',
        name: 'Tobias',
        title: 'Frost reader',
        rel: [370, 410],
        cls: 'naturalist',
        ai: 'strategist',
        team: ['zastrino', 'eiderpuff', 'axomere'],
        intro: 'The frost forms the same way twice. You will not.',
        defeat: 'You did not.',
        at: ['mirror-lake-hall', 5, 5, 'right'],
      },
    ],
  }),
  hall({
    area: 'reedmouth-hall',
    identity: 'water',
    format: 'singles',
    story: 600,
    crest: 'tide',
    philosophy: 'Patience: the estuary waits for the tide, and the tide always comes.',
    teaches: 'Timing: weather, setup turns and striking when the field favours you.',
    master: {
      id: 'oswin',
      name: 'Elder Oswin Tarrant',
      title: 'Elder of Reedmouth',
      rel: [520, 540],
      cls: 'artificer',
      ai: 'strategist',
      team: [
        'woblobe',
        'wetwader',
        'ebbpinch',
        'zestink',
        ['oozeskip', 'oozebarrow'],
        'whirnymph',
        'arcfledge',
      ],
      intro: 'Sit. Listen to the water. Now, when you are ready, begin.',
      defeat: 'You waited for your tide. The Tide Crest is yours.',
      at: ['reedmouth-hall', 7, 2, 'down'],
    },
    juniors: [
      {
        id: 'clem',
        name: 'Clem',
        title: 'Tide watcher',
        rel: [470, 510],
        cls: 'naturalist',
        ai: 'strategist',
        team: ['woblobe', 'ebbpinch'],
        intro: 'The tide is turning. Hope you noticed.',
        defeat: 'You noticed.',
        at: ['reedmouth-hall', 5, 9, 'right'],
      },
      {
        id: 'ines',
        name: 'Ines',
        title: 'Net caster',
        rel: [470, 510],
        cls: 'artificer',
        ai: 'attrition',
        team: ['wetwader', 'zestink'],
        intro: 'Into the net with you.',
        defeat: 'Slipped right through.',
        at: ['reedmouth-hall', 10, 7, 'left'],
      },
      {
        id: 'rasmus',
        name: 'Rasmus',
        title: 'Lock keeper',
        rel: [470, 510],
        cls: 'warden',
        ai: 'defensive',
        team: ['oozeskip', 'voltmite'],
        intro: 'The lock stays shut until I say so.',
        defeat: 'The lock is open.',
        at: ['reedmouth-hall', 5, 5, 'right'],
      },
      {
        id: 'petra',
        name: 'Petra',
        title: 'Shallows guide',
        rel: [470, 510],
        cls: 'beastmaster',
        ai: 'opportunist',
        team: ['arcfledge', 'ebbpinch', 'woblobe'],
        intro: 'The shallows look calm. Mostly.',
        defeat: 'Calm water, strong current.',
        at: ['reedmouth-hall', 10, 3, 'left'],
      },
    ],
  }),
  hall({
    area: 'rootgather-hall',
    identity: 'grass',
    format: 'doubles',
    story: 750,
    crest: 'root',
    philosophy: 'Origin: every Kindrel grew from somewhere. Change is earned, never given.',
    teaches: 'Growth: building a team that grows together, in doubles, from what each member has earned.',
    master: {
      id: 'maelis',
      name: 'Elder Maelis Thorne',
      title: 'Elder of Rootgather',
      rel: [640, 660],
      cls: 'beastmaster',
      ai: 'adaptive',
      team: ['yewcurl', 'elmsprig', 'oakshoot', 'nookfern', 'ryefawn', 'eonfern', 'zirbud', 'hopleaf'],
      intro: 'You have come a long way to stand among roots. Show me what you grew.',
      defeat: 'Earned, not given. The Root Crest is yours.',
      at: ['rootgather-hall', 7, 2, 'down'],
    },
    juniors: [
      {
        id: 'ada',
        name: 'Ada',
        title: 'Seed keeper',
        rel: [590, 630],
        cls: 'naturalist',
        ai: 'adaptive',
        team: ['nookfern', 'ryefawn'],
        intro: 'Seeds wait a long time. I have waited for you.',
        defeat: 'Worth the wait.',
        at: ['rootgather-hall', 5, 9, 'right'],
      },
      {
        id: 'bastian',
        name: 'Bastian',
        title: 'Grove tender',
        rel: [590, 630],
        cls: 'beastmaster',
        ai: 'defensive',
        team: ['yewcurl', 'hopleaf'],
        intro: 'My grove, my rules: two at a time.',
        defeat: 'Your grove now.',
        at: ['rootgather-hall', 10, 7, 'left'],
      },
      {
        id: 'kit',
        name: 'Kit',
        title: 'Sapling runner',
        rel: [590, 630],
        cls: 'combat-specialist',
        ai: 'aggressor',
        team: ['elmsprig', 'aerofuzz'],
        intro: 'Saplings grow fast. Watch!',
        defeat: 'Not fast enough.',
        at: ['rootgather-hall', 5, 5, 'right'],
      },
      {
        id: 'noor',
        name: 'Noor',
        title: 'Elder’s aide',
        rel: [590, 630],
        cls: 'tactician',
        ai: 'strategist',
        team: ['oakshoot', 'eonfern', 'exojab'],
        intro: 'The elder sees everyone who reaches me. Not everyone gets past.',
        defeat: 'Go on. She is expecting you.',
        at: ['rootgather-hall', 10, 3, 'left'],
      },
    ],
  }),
];

/** The hall ids in story order: what `FIRST_WILDS_REGION.hallIds` should list. */
export const FIRST_WILDS_HALL_IDS: readonly HallId[] = FIRST_WILDS_HALLS.map((h) => h.def.id);
