/**
 * Faction battles of the Terrace Highlands (track T24; content/story/bible.md §4.1, §4.3;
 * trainers-competition draft §3.6). Data only: the scenes around them are the story tracks'.
 *
 * - **The Continuum** (regional, led in person by Halvard Ness) fights here: acolytes watching
 *   the Elder at Mistcloister and copying the cellar archives, a pair on the icefall pass, the
 *   rig crew in the ice caves under the lead acolyte, and the lake crew, the rig foreman and
 *   Ness himself at the glacier lake. Ten acolytes, two admins and the leader (T28's estimate).
 * - **The Ascendancy** appears only "in part" (Halo Spire's visiting scholars, who leave before
 *   the player can ask why), so it has no battles in this region.
 * - **The keepers of Mistcloister** are a faith, not a fighting faction; their hall is hall 2.
 *
 * The Continuum's doctrine keeps the story-position stage rule (only the Ascendancy may bias
 * stages, draft D13); it leans to attrition and carries Disrupt, the Call that drains a foe's
 * stamina, as its signature.
 */
import type { Direction } from '../../../../src/contracts/area';
import type {
  AreaId,
  CallId,
  FactionId,
  FamilyId,
  MoveId,
  RegionId,
  TrainerId,
} from '../../../../src/contracts/ids';
import type { TrainerDef, TrainerPlan, TrainerRole } from '../../../../src/contracts/trainer';
import { withDifficultyMembers } from './difficulty';
import { type StoryArea, TERRACE_AREA_STORY } from './story';
import {
  type DoctrineData,
  type FactionBattleDef,
  type PlannedMember,
  type TrainerPlacement,
  team,
} from './types';

const region: RegionId = 'terrace';
export const CONTINUUM = 'continuum' as FactionId;

export const CONTINUUM_DOCTRINE: DoctrineData = {
  stageBias: 0,
  preferredFormats: ['singles', 'doubles'],
  profileBias: 'attrition',
  signatureCall: 'disrupt' as CallId,
};

interface Row {
  id: string;
  name: string;
  title: string;
  role: Extract<TrainerRole, 'factionGrunt' | 'factionAdmin' | 'factionLeader'>;
  area: StoryArea;
  at: [number, number, Direction];
  rel: readonly [number, number];
  team: (string | PlannedMember)[];
  aiProfile: string;
  /** The trainer's game plan (track LEADERS-terrace). */
  plan?: TrainerPlan;
  classId?: string;
  doubles?: true;
  intro: string;
  defeat: string;
  /** Said when talked to again after the battle (track NPC-REGION). */
  after?: string;
}

const ROWS: readonly Row[] = [
  // Mistcloister: an acolyte watching the Elder's courtyard, at the edge of the moss court.
  {
    id: 'te-continuum-dena',
    name: 'Dena',
    title: 'Continuum Acolyte',
    role: 'factionGrunt',
    area: 'mistcloister',
    at: [24, 10, 'left'],
    rel: [250, 270],
    team: ['hauntmite', 'lampip'],
    aiProfile: 'attrition',
    intro: 'We only want to understand the Elder. Why does that frighten everyone?',
    defeat: 'Perhaps it should frighten me too.',
    after: 'I joined to save the glacier. Now I am not so sure.',
  },
  // The cellars: two acolytes copying the archive, fought back to back.
  {
    id: 'te-continuum-varn',
    name: 'Varn',
    title: 'Continuum Acolyte',
    role: 'factionGrunt',
    area: 'monastery-cellars',
    at: [20, 12, 'left'],
    rel: [270, 290],
    team: ['axomere', 'jinxnip'],
    aiProfile: 'attrition',
    intro: 'These records belong to everyone who will ever be ill. Step aside.',
    defeat: 'Copy faster, Sile!',
    after: 'Sile copies the notes. I just guard the door. Badly.',
  },
  {
    id: 'te-continuum-sile',
    name: 'Sile',
    title: 'Continuum Acolyte',
    role: 'factionGrunt',
    area: 'monastery-cellars',
    at: [30, 12, 'left'],
    rel: [280, 300],
    team: ['cloakit', 'illumite'],
    aiProfile: 'disruptor',
    intro: 'Varn bought me a minute. I will buy one more.',
    defeat: 'Out of minutes.',
    after: 'The old scrolls say the lake rose once before. Long ago.',
  },
  // Icefall Pass: two acolytes hauling lenses up to the caves, side by side.
  {
    id: 'te-continuum-brenn',
    name: 'Brenn',
    title: 'Continuum Acolyte',
    role: 'factionGrunt',
    area: 'icefall-pass',
    at: [20, 16, 'down'],
    rel: [330, 350],
    team: ['chillcurl', 'axomere'],
    aiProfile: 'attrition',
    doubles: true,
    intro: 'These lenses are fragile. So is our patience.',
    defeat: 'Careful with the crate!',
    after: 'That crate holds the drill bits. Do not tell anyone.',
  },
  {
    id: 'te-continuum-tove',
    name: 'Tove',
    title: 'Continuum Acolyte',
    role: 'factionGrunt',
    area: 'icefall-pass',
    at: [20, 32, 'up'],
    rel: [340, 360],
    team: ['drippoda', 'dunlurk'],
    aiProfile: 'disruptor',
    doubles: true,
    intro: 'Two of us. That is how the Continuum works: together.',
    defeat: 'Together, and still beaten.',
    after: 'The pass is cold, but the caves are warm. That is wrong.',
  },
  // The ice caves: the rig crew, three in a row, then the lead acolyte.
  {
    id: 'te-continuum-orsa',
    name: 'Orsa',
    title: 'Rig Hand',
    role: 'factionGrunt',
    area: 'ice-caves',
    at: [14, 14, 'right'],
    rel: [480, 500],
    team: ['chillcurl', 'inkwisp', 'tuskpup@tuskboulder'],
    aiProfile: 'attrition',
    intro: 'The rig is warm. That is all. Warm is good, in a cave.',
    defeat: 'It is getting warmer, though. Is it not?',
    after: 'Feel the cave wall. It drips where it never did.',
  },
  {
    id: 'te-continuum-halm',
    name: 'Halm',
    title: 'Rig Hand',
    role: 'factionGrunt',
    area: 'ice-caves',
    at: [19, 16, 'right'],
    rel: [490, 510],
    team: ['zincoil', 'fossipinch', 'icequill'],
    aiProfile: 'defensive',
    intro: 'Do not touch the cables.',
    defeat: 'I said, do not touch the cables.',
    after: 'Those cables run to the rig by the glacier lake.',
  },
  {
    id: 'te-continuum-ulla',
    name: 'Ulla',
    title: 'Rig Hand',
    role: 'factionGrunt',
    area: 'ice-caves',
    at: [30, 13, 'left'],
    rel: [500, 520],
    team: ['delfkid', 'cablefry@cablemaw', 'drippoda'],
    aiProfile: 'disruptor',
    intro: 'Maren will know you are coming. I will make sure of it.',
    defeat: 'She knows now.',
    after: 'Maren is deeper in. She will not stop for you.',
  },
  {
    id: 'te-continuum-maren',
    name: 'Maren Holt',
    title: 'Lead Acolyte',
    role: 'factionAdmin',
    area: 'ice-caves',
    at: [38, 13, 'left'],
    rel: [540, 540],
    team: ['drippoda', 'cablefry@cablemaw', 'inkwisp', 'dartmite', 'icequill'],
    aiProfile: 'attrition',
    classId: 'artificer',
    intro: 'Halvard is gentle. I am not. The rig stays on.',
    defeat: 'Then the lake decides, not us. Go, warn him.',
    after: 'Ness is by the glacier lake. Hurry, before the ice gives.',
  },
  // Glacier Lake: the lake crew, the rig foreman with a rival beside the player, then Ness.
  {
    id: 'te-continuum-gale',
    name: 'Gale',
    title: 'Lake Crew',
    role: 'factionGrunt',
    area: 'glacier-lake',
    at: [39, 13, 'down'],
    rel: [520, 540],
    team: ['dipotter', 'frostbur', 'irnscute'],
    aiProfile: 'attrition',
    intro: 'The lake rises a hand a day. We only need a few more days.',
    defeat: 'A few days we will not get.',
    after: 'The dam groans at night. I have heard it.',
  },
  {
    id: 'te-continuum-ivo',
    name: 'Ivo',
    title: 'Lake Crew',
    role: 'factionGrunt',
    area: 'glacier-lake',
    at: [45, 32, 'left'],
    rel: [530, 550],
    team: ['dawnsprig', 'leamling@leamdrake', 'denrime'],
    aiProfile: 'defensive',
    intro: 'The boats are for the crew. Wait your turn.',
    defeat: 'Take a boat. Take two. Get them out.',
    after: 'Boats first, then the people. Go, help them.',
  },
  {
    id: 'te-continuum-coll',
    name: 'Coll Ashby',
    title: 'Rig Foreman',
    role: 'factionAdmin',
    area: 'glacier-lake',
    at: [32, 32, 'up'],
    rel: [560, 570],
    team: ['dunlurk', 'zincoil', 'loamsnout@loamhulk', 'dynaflit'],
    aiProfile: 'attrition',
    classId: 'warden',
    doubles: true,
    intro: 'Two of you? Fine. My crew built that dam. We can hold it.',
    defeat: 'We could not. Help me get my people off the ice.',
    after: 'We will help clear the ice. It is the least we owe.',
  },
  {
    id: 'te-continuum-ness',
    name: 'Halvard Ness',
    title: 'Founder of the Continuum',
    role: 'factionLeader',
    area: 'glacier-lake',
    at: [40, 8, 'down'],
    rel: [600, 600],
    plan: {
      archetype: 'callDriven',
      lead: 'cuspecter' as FamilyId,
      winCondition: ['cuspecter' as FamilyId],
      keyMoves: ['lingering-dread', 'eerie-whisper'] as MoveId[],
      keyCalls: ['disrupt' as CallId],
      counter:
        'Spend stamina carefully: cheaper moves and Rally, dark and ghost hits, and switch out of confusion.',
    },
    team: [
      {
        id: 'cuspecter',
        item: 'breath-bead',
      },
      'jinxnip',
      'inkwisp',
      {
        id: 'lampip',
        item: 'thrift-knot',
      },
      'fellstride',
    ],
    aiProfile: 'disruptor',
    classId: 'beastmaster',
    intro: 'Forgive me. I need to see this through, and I would rather you stopped me than the lake.',
    defeat: 'I saw what my rig did to the ice. I stopped. I have not stopped hoping.',
    after: 'I will fix what I can. Watch the lake fall.',
  },
];

export const TERRACE_FACTION_TRAINERS: readonly TrainerDef[] = ROWS.map(
  (r): TrainerDef => ({
    id: r.id as TrainerId,
    name: r.name,
    title: r.title,
    role: r.role,
    regionId: region,
    relLevel: r.rel,
    storyPos: TERRACE_AREA_STORY[r.area],
    ...(r.classId ? { classId: r.classId as TrainerDef['classId'] } : {}),
    aiProfile: r.aiProfile,
    ...(r.plan ? { plan: r.plan } : {}),
    team: team(...r.team),
    format: r.doubles ? 'doubles' : 'singles',
    factionId: CONTINUUM,
    intro: [r.intro],
    defeat: [r.defeat],
    ...(r.after ? { after: [r.after] } : {}),
  }),
).map(withDifficultyMembers);

export const TERRACE_FACTION_PLACEMENTS: readonly TrainerPlacement[] = ROWS.map((r) => ({
  trainerId: r.id as TrainerId,
  areaId: r.area as AreaId,
  x: r.at[0],
  y: r.at[1],
  facing: r.at[2],
}));

const ids = (...xs: string[]) => xs as TrainerId[];
const battle = (
  id: string,
  area: StoryArea,
  shape: FactionBattleDef['shape'],
  trainerIds: TrainerId[],
  note: string,
): FactionBattleDef => ({
  id,
  factionId: CONTINUUM,
  areaId: area as AreaId,
  shape,
  trainerIds,
  storyPos: TERRACE_AREA_STORY[area],
  note,
});

/** The region's faction battles, in story order. */
export const TERRACE_FACTION_BATTLES: readonly FactionBattleDef[] = [
  battle(
    'te-fb-courtyard',
    'mistcloister',
    'single',
    ids('te-continuum-dena'),
    'An acolyte at the Elder’s gate.',
  ),
  battle(
    'te-fb-archive',
    'monastery-cellars',
    'endurance',
    ids('te-continuum-varn', 'te-continuum-sile'),
    'Two acolytes back to back, no recovery between, while the archive is copied.',
  ),
  battle(
    'te-fb-lens-crate',
    'icefall-pass',
    'twoVsOne',
    ids('te-continuum-brenn', 'te-continuum-tove'),
    'Two acolytes at once in doubles, the player alone, over a crate of Astra lenses.',
  ),
  battle(
    'te-fb-rig-crew',
    'ice-caves',
    'endurance',
    ids('te-continuum-orsa', 'te-continuum-halm', 'te-continuum-ulla'),
    'The rig crew, three in a row without recovery.',
  ),
  battle(
    'te-fb-lead-acolyte',
    'ice-caves',
    'boss',
    ids('te-continuum-maren'),
    'The confrontation with the lead acolyte at the rig (bible §4.3).',
  ),
  battle(
    'te-fb-evacuation',
    'glacier-lake',
    'guard',
    ids('te-continuum-gale', 'te-continuum-ivo'),
    'Keep an evacuee’s Kindrel standing while the lake crew blocks the boats.',
  ),
  battle(
    'te-fb-dam',
    'glacier-lake',
    'coopRival',
    ids('te-continuum-coll'),
    'The player and the rival who is in the region fight the rig foreman together in doubles.',
  ),
  battle(
    'te-fb-ness',
    'glacier-lake',
    'boss',
    ids('te-continuum-ness'),
    'Halvard Ness, with the stance choice; he stops when he sees the cost (bible §4.3).',
  ),
];
