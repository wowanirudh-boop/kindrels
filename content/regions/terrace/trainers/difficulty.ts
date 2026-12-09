/**
 * Hard and Master content for the Terrace Highlands (owner decision GDD v0.76, §20; track
 * LEADERS-terrace). Casual and Normal never change.
 *
 * - **Stronger alternates:** a non-core member of a hall master, the faction boss or the champion
 *   is fielded on Casual and Normal only, and a stronger member on the same plan and type takes
 *   its place on Hard and Master.
 * - **Bigger masters** (a standard region): Hard fields 6, 6, 6, 6, 8, 8 and Master 8 at every
 *   hall, through extra members tagged `['hard', 'master']` or `['master']`.
 * - **Hard- and Master-only route trainers:** levels rise 5% on Hard and 10% on Master, and these
 *   trainers keep a non-grinding player near each raised hall ace.
 *
 * **Not live yet.** Until track DIFFICULTY's engine filters members and trainers by difficulty,
 * a tagged member would be fielded on every difficulty and a Hard-only trainer would stand on
 * Normal. So nothing here reaches the region pack: `./index.ts` does not import this module
 * (the region loader collects every `TrainerDef` reachable from its exports), and
 * `TERRACE_DIFFICULTY_LIVE` stays false. Going live is one switch in `./index.ts`: build the
 * masters, Ness and the champion through `withDifficultyMembers`, and add the trainers and
 * spots below. The data is checked now by `tests/sim/regions/terrace/difficulty.test.ts`.
 */
import type { Direction } from '../../../../src/contracts/area';
import type { AreaId, RegionId, TrainerId } from '../../../../src/contracts/ids';
import type { Difficulty, TeamMemberTemplate, TrainerDef } from '../../../../src/contracts/trainer';
import { type StoryArea, TERRACE_AREA_STORY } from './story';
import { type PlannedMember, type TrainerPlacement, team } from './types';

/** False until DIFFICULTY's engine filters by difficulty (see the module note). */
export const TERRACE_DIFFICULTY_LIVE = false;

const HARD: Difficulty[] = ['hard', 'master'];
const MASTER: Difficulty[] = ['master'];
const EASY: Difficulty[] = ['casual', 'normal'];

/** One change to a trainer's team on Hard and Master. */
export interface DifficultyChange {
  trainerId: string;
  /** The member added, in the team shorthand (`family@form~offset`, or with a held item). */
  add: string | PlannedMember;
  difficulties: Difficulty[];
  /**
   * A stronger alternate: the family it stands in for on Hard and Master. That member is then
   * fielded on Casual and Normal only, and the alternate takes its slot in the team order.
   */
  replaces?: string;
  /** Why this Kindrel fits the plan and the hall's type. */
  why: string;
}

const alt = (trainerId: string, replaces: string, add: string, why: string): DifficultyChange => ({
  trainerId,
  add,
  difficulties: HARD,
  replaces,
  why,
});
const extra = (
  trainerId: string,
  add: string,
  difficulties: Difficulty[],
  why: string,
): DifficultyChange => ({
  trainerId,
  add,
  difficulties,
  why,
});

/**
 * The changes, by trainer, in team order. Normal sizes are 3, 3, 6, 6, 8, 8 (v0.72); the extras
 * bring Hard to 6, 6, 6, 6, 8, 8 and Master to eight at every hall.
 */
export const TERRACE_DIFFICULTY_CHANGES: readonly DifficultyChange[] = [
  // Stepvale (stall; lead and win condition furlcoil): 3 → Hard 6 → Master 8.
  alt(
    'te-hall-stepvale-master',
    'fodderpip',
    'fellstride',
    'Normal bulk with Stare Down and Steady Breath, fully grown.',
  ),
  extra('te-hall-stepvale-master', 'cloakit', HARD, 'A ghost wall: Lingering Dread and Steady Breath.'),
  extra('te-hall-stepvale-master', 'dingwhelk', HARD, 'Metal bulk: Plate Up, Stare Down, Steady Breath.'),
  extra('te-hall-stepvale-master', 'jinxnip', HARD, 'Ghost bulk: Eerie Whisper and Lingering Dread.'),
  extra('te-hall-stepvale-master', 'fossipinch', MASTER, 'Rock bulk: Granite Set and Steady Breath.'),
  extra('te-hall-stepvale-master', 'drumspade', MASTER, 'Terra and grass: Steady Breath and Drowsy Pollen.'),
  // Mistcloister (set-up sweeper, fighting; win condition dukehop): 3 → 6 → 8.
  alt(
    'te-hall-mistcloister-master',
    'ignitad',
    'asterfist',
    'Fighting and astra: Battle Cry and Iron Stance.',
  ),
  extra('te-hall-mistcloister-master', 'dashember', HARD, 'Fire and fighting: Battle Cry, Iron Stance.'),
  extra('te-hall-mistcloister-master', 'humdrom', HARD, 'Psychic: Calm Focus, the second sweeper line.'),
  extra('te-hall-mistcloister-master', 'dimnook', HARD, 'Dark and normal: Battle Cry, Cheap Shot priority.'),
  extra(
    'te-hall-mistcloister-master',
    'ridgetusk',
    MASTER,
    'Terra and fighting: Battle Cry and Iron Stance.',
  ),
  extra('te-hall-mistcloister-master', 'dartmite', MASTER, 'Bug and metal: Burnish and Swarm Signal.'),
  // Icefall (hazards, ice; lead tuskpup, win condition denrime): 6 → 6 → 8.
  alt(
    'te-hall-icefall-master',
    'delfkid',
    'rockpika',
    'Rock: Shard Scatter on a single-stage, fully grown setter.',
  ),
  extra('te-hall-icefall-master', 'frostbur', MASTER, 'Grass and ice: Biting Chill and Glacier Glide.'),
  extra(
    'te-hall-icefall-master',
    'drippoda',
    MASTER,
    'Poison and ice: Biting Chill, Frost Armour, Snow Song.',
  ),
  // Ropehang (speed control, air, doubles; lead dreylift, win condition folihop): 6 → 6 → 8.
  alt('te-hall-ropehang-master', 'draftkite', 'fenstilt@fengale', 'Air: Favouring Wind and Hold Fast.'),
  extra(
    'te-hall-ropehang-master',
    'dunlurk',
    MASTER,
    'Favouring Wind and Buffeting Wind behind a rock wall.',
  ),
  extra('te-hall-ropehang-master', 'dynaflit', MASTER, 'Fast bug and electric: Hold Fast, Swarm Signal.'),
  // Saltstair (pivot; win condition clackpip): 8. Same offsets as the members they replace.
  alt(
    'te-hall-saltstair-master',
    'tuskpup',
    'fissurefang~-30',
    'Rock and dragon: a sturdier rock switch-in.',
  ),
  alt(
    'te-hall-saltstair-master',
    'irnscute',
    'oldbrowse~-70',
    'Normal and dragon: bulk to pivot into, with Quick Step.',
  ),
  // Halvard Ness (Call-driven; lead and win condition cuspecter): 5.
  alt(
    'te-continuum-ness',
    'fellstride',
    'oldbrowse',
    'Normal and dragon: a sturdier normal wall to buy Disrupt its turns.',
  ),
  // Tomas Hallin (combo; win condition dukehop): 8.
  alt('te-champion-hallin', 'tombcarp', 'lockantler', 'Metal: Plate Up and Biting Chill into a strike.'),
];

/** The member template of a shorthand entry, tagged. */
function tagged(entry: string | PlannedMember, difficulties: Difficulty[]): TeamMemberTemplate {
  const [m] = team(entry).members;
  return { ...(m as TeamMemberTemplate), difficulties };
}

/**
 * The trainer with its Hard and Master changes: alternates take the slot of the member they
 * replace (which becomes Casual- and Normal-only), extras go to the end in order.
 */
export function withDifficultyMembers(def: TrainerDef): TrainerDef {
  const changes = TERRACE_DIFFICULTY_CHANGES.filter((c) => c.trainerId === def.id);
  if (changes.length === 0) return def;
  const members: TeamMemberTemplate[] = [];
  for (const m of def.team.members) {
    const c = changes.find((x) => x.replaces === m.familyId);
    if (!c) {
      members.push(m);
      continue;
    }
    members.push({ ...m, difficulties: EASY }, tagged(c.add, c.difficulties));
  }
  for (const c of changes) if (!c.replaces) members.push(tagged(c.add, c.difficulties));
  return { ...def, team: { ...def.team, members } };
}

// ---- Hard- and Master-only route trainers -------------------------------------------------------

const region: RegionId = 'terrace';

interface HardRow {
  id: string;
  name: string;
  title: string;
  area: StoryArea;
  at: [number, number, Direction];
  rel: readonly [number, number];
  team: string[];
  aiProfile: string;
  /** The hall the trainer brings the player up to. */
  beforeHall: string;
  intro: string;
  defeat: string;
  after: string;
}

/**
 * One trainer of three before halls 3 and 4, two before halls 5 and 6 (DIFFICULTY's per-hall
 * table replaces this estimate when it lands). Each stands off the path in an area before its hall.
 */
const HARD_ROWS: readonly HardRow[] = [
  {
    id: 'te-hard-icefall-ilse',
    name: 'Ilse',
    title: 'Ice Climber',
    area: 'icefall-pass',
    at: [8, 21, 'right'],
    rel: [370, 390],
    team: ['dipotter', 'lycespin', 'itchspin'],
    aiProfile: 'aggressor',
    beforeHall: 'terrace-icefall',
    intro: 'I climb the hard way up. You look like you take the easy one.',
    defeat: 'Fine. The hard way suits you too.',
    after: 'The hall floor is ice. Count your switches in there.',
  },
  {
    id: 'te-hard-icefall-sander',
    name: 'Sander',
    title: 'Rope Tester',
    area: 'icefall-pass',
    at: [28, 33, 'left'],
    rel: [380, 400],
    team: ['orbwade', 'draftkite', 'dingwhelk'],
    aiProfile: 'opportunist',
    beforeHall: 'terrace-ropehang',
    intro: 'Every rope I test, I test twice. Same with trainers.',
    defeat: 'You held. Both times.',
    after: 'The bridge hall has wind. Slow them, or wait it out.',
  },
  {
    id: 'te-hard-cinder-maja',
    name: 'Maja',
    title: 'Ash Walker',
    area: 'cinder-gorge',
    at: [29, 7, 'down'],
    rel: [440, 460],
    team: ['dauntfang', 'fossipinch', 'frostbur'],
    aiProfile: 'strategist',
    beforeHall: 'terrace-cinder',
    intro: 'The ash shows every footprint. Let us see yours.',
    defeat: 'A clean track. Well walked.',
    after: 'Hesper keeps her forge hot all year. Bring rock.',
  },
  {
    id: 'te-hard-dustwind-ottar',
    name: 'Ottar',
    title: 'Dune Scout',
    area: 'dustwind-plateau',
    at: [25, 22, 'up'],
    rel: [490, 510],
    team: ['ferrumble', 'fumarax', 'inkwisp'],
    aiProfile: 'defensive',
    beforeHall: 'terrace-cinder',
    intro: 'The sand eats careless feet. I am here to check yours.',
    defeat: 'Steady feet. You will do.',
    after: 'Water fizzles in the fire hall. Lead with something sturdy.',
  },
  {
    id: 'te-hard-glacier-agneta',
    name: 'Agneta',
    title: 'Ice Fisher',
    area: 'glacier-lake',
    at: [11, 30, 'right'],
    rel: [550, 570],
    team: ['fissurefang', 'cuspecter', 'lockantler'],
    aiProfile: 'attrition',
    beforeHall: 'terrace-saltstair',
    intro: 'The fish bite slow out here. So do I, at first.',
    defeat: 'You reeled me in.',
    after: 'Master Vasque switches a lot. Do not chase him.',
  },
  {
    id: 'te-hard-mirrormere-bjarne',
    name: 'Bjarne',
    title: 'Court Usher',
    area: 'mirrormere',
    at: [32, 16, 'left'],
    rel: [590, 610],
    team: ['dimnook', 'oldbrowse', 'irnscute'],
    aiProfile: 'counterSpecialist',
    beforeHall: 'terrace-saltstair',
    intro: 'The court admits the ready. Show me you are.',
    defeat: 'Ready enough. Go on through.',
    after: 'Saltstair is the last hall. Hit what he cannot dodge.',
  },
];

/** The Hard- and Master-only route trainers (not live: see the module note). */
export const TERRACE_HARD_ROUTE_DEFS: readonly TrainerDef[] = HARD_ROWS.map((r) => ({
  id: r.id as TrainerId,
  name: r.name,
  title: r.title,
  role: 'route',
  regionId: region,
  relLevel: r.rel,
  storyPos: TERRACE_AREA_STORY[r.area],
  aiProfile: r.aiProfile,
  team: team(...r.team),
  difficulties: HARD,
  format: 'singles',
  intro: [r.intro],
  defeat: [r.defeat],
  after: [r.after],
}));

/** Where they stand. */
export const TERRACE_HARD_ROUTE_SPOTS: readonly TrainerPlacement[] = HARD_ROWS.map((r) => ({
  trainerId: r.id as TrainerId,
  areaId: r.area as AreaId,
  x: r.at[0],
  y: r.at[1],
  facing: r.at[2],
}));

/** The hall each Hard-only trainer prepares for (for the report and DIFFICULTY's table). */
export const TERRACE_HARD_ROUTE_HALLS: Readonly<Record<string, string>> = Object.fromEntries(
  HARD_ROWS.map((r) => [r.id, r.beforeHall]),
);
