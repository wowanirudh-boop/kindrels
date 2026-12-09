/**
 * Hard and Master content for the Terrace Highlands (owner decision GDD v0.76, §20; track
 * LEADERS-terrace). Casual and Normal never change.
 *
 * - **Stronger alternates:** a non-core member of a hall master, the faction boss or the champion
 *   is fielded on Casual and Normal only, and a stronger member on the same plan and type takes
 *   its place, right next to it, on Hard and Master.
 * - **Bigger masters** (a standard region): Hard fields 6, 6, 6, 6, 8, 8 and Master 8 at every
 *   hall, through extra members tagged `['hard', 'master']` or `['master']`, listed after the
 *   members every difficulty fields.
 *
 * No Hard- or Master-only route trainers: DIFFICULTY's content-only table (planning/difficulty/
 * STATUS.md) finds the Terrace short on neither difficulty, and its Hard natural run already
 * arrives over the Solid limit at Saltstair, so more trainers would only add XP.
 *
 * `./halls.ts`, `./factions.ts` and `./championship.ts` build their masters, Ness and the
 * champion through `withDifficultyMembers`.
 */
import type { Difficulty, TeamMemberTemplate, TrainerDef } from '../../../../src/contracts/trainer';
import { type PlannedMember, team } from './types';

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
    'oldbrowse',
    'Normal and dragon: Battle Cry, a fully grown second sweeper.',
  ),
  extra('te-hall-mistcloister-master', 'dashember', HARD, 'Fire and fighting: Battle Cry, Iron Stance.'),
  extra('te-hall-mistcloister-master', 'humdrom', HARD, 'Psychic: Calm Focus, the second sweeper line.'),
  extra('te-hall-mistcloister-master', 'dimnook', HARD, 'Dark and normal: Battle Cry, Cheap Shot priority.'),
  extra('te-hall-mistcloister-master', 'ferrumble', MASTER, 'Metal: Burnish and Plate Up, a set-up wall.'),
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
  alt(
    'te-champion-hallin',
    'tombcarp',
    'oldbrowse',
    'Normal and dragon: Battle Cry into a strike, fully grown.',
  ),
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
  if (changes.length === 0 || def.team.members.some((m) => m.difficulties)) return def;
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
