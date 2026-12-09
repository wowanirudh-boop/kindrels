/**
 * Hard and Master content for the Canopy Ruins (owner decision GDD v0.76, §20; track
 * LEADERS-canopy). Hard and Master field stronger and bigger masters and add trainers that exist
 * only on those difficulties; Casual and Normal do not change.
 *
 * **Staged, not wired yet.** Until track DIFFICULTY's milestone 1 teaches the team builder and
 * the world to read `difficulties`, the engine fields every member and every trainer on every
 * difficulty, so wiring this in now would change Casual and Normal. Nothing here is exported
 * from `trainers/index.ts`, and the region loader does not see it. When milestone 1 lands, the
 * wiring is: replace each leader's team with `CANOPY_HARD_MASTER_TEAMS[id]`, and append
 * `CANOPY_HARD_MASTER_ROUTE` and its placements to the region's trainers and placements.
 * `tests/sim/regions/canopy/hard-master.test.ts` checks this data now, difficulty by difficulty.
 *
 * Rules (v0.76 and the integrator's brief): plan members (lead, win condition, pinned key pieces)
 * stay as authored; one to three non-core members get a stronger alternate of the plan's and the
 * hall's type (a Casual/Normal member and a Hard/Master member in the same slot); halls 1–4 add
 * members so the built team reaches Hard 6, 6, 6, 6, 8, 8 and Master 8; repetition rules hold on
 * every difficulty.
 */
import type { Difficulty, TeamMemberTemplate, TrainerDef } from '../../../../src/contracts/trainer';
import { m, trainer } from './_build';
import { CANOPY_CHAMPION } from './championship';
import { CANOPY_FACTION_TRAINERS } from './faction';
import { CANOPY_HALL_TRAINERS } from './halls';
import type { TrainerPlacement } from './placements';

const EASY: Difficulty[] = ['casual', 'normal'];
const HARD: Difficulty[] = ['hard', 'master'];
const MASTER: Difficulty[] = ['master'];

/** A leader's Hard/Master changes: slot swaps (family → stronger alternate) and added members. */
export interface HardMasterSpec {
  /** Non-core family → its Hard/Master alternate (same slot). */
  alternates: Readonly<Record<string, TeamMemberTemplate>>;
  /** Added on Hard and Master. */
  hard: readonly TeamMemberTemplate[];
  /** Added on Master only. */
  master: readonly TeamMemberTemplate[];
  /** Why there is no stronger alternate, when `alternates` is empty. */
  noAlternate?: string;
}

export const CANOPY_HARD_MASTER_SPECS: Readonly<Record<string, HardMasterSpec>> = {
  'canopy-hall-rootfall-master': {
    alternates: { noxfuzz: m('oxsickle') },
    hard: [m('mudlid'), m('meltbead'), m('lyngdrone')],
    master: [m('mazemite'), m('fifecada')],
  },
  'canopy-hall-pyramid-master': {
    alternates: { moxidart: m('oldbrowse') },
    hard: [m('mossnip'), m('jaspling', { form: 'jaspling' }), m('nacrab')],
    master: [m('tuskpup', { form: 'tuskboulder' }), m('outcrag')],
  },
  'canopy-hall-highbough-master': {
    alternates: { noctkit: m('rheokit', { form: 'rheowyrm' }) },
    hard: [],
    master: [m('cirrip'), m('tanglewisp', { form: 'tanglewisp' })],
  },
  'canopy-hall-reefmouth-master': {
    alternates: { nettlepuff: m('maltap') },
    hard: [],
    master: [m('cowlwhip'), m('newtflick')],
  },
  'canopy-hall-sinkward-master': {
    alternates: { marblenip: m('hailcub') },
    hard: [],
    master: [],
  },
  'canopy-hall-caldera-master': {
    alternates: { tickeen: m('nebulmoth') },
    hard: [],
    master: [],
  },
  'canopy-survey-chief': {
    alternates: { lodestride: m('oxsickle') },
    hard: [],
    master: [],
  },
  'canopy-champion': {
    alternates: {},
    hard: [],
    master: [],
    noAlternate:
      'Her only non-core member, Langrampart (base total 530), is stronger than every non-legendary Canopy family with repetition room; Hard and Master rely on the raised levels, Expertise and talents.',
  },
};

const LEADERS: readonly TrainerDef[] = [
  ...CANOPY_HALL_TRAINERS.filter((t) => t.role === 'hallMaster'),
  ...CANOPY_FACTION_TRAINERS.filter((t) => t.role === 'factionAdmin'),
  CANOPY_CHAMPION,
];

const tagged = (x: TeamMemberTemplate, d: Difficulty[]): TeamMemberTemplate => ({ ...x, difficulties: d });

/** A leader's team with its Hard/Master members tagged (the team the wiring will install). */
export function hardMasterTeam(def: TrainerDef, spec: HardMasterSpec): TeamMemberTemplate[] {
  const out: TeamMemberTemplate[] = [];
  for (const x of def.team.members) {
    const alt = spec.alternates[x.familyId];
    if (alt) out.push(tagged(x, EASY), tagged(alt, HARD));
    else out.push(x);
  }
  return [...out, ...spec.hard.map((x) => tagged(x, HARD)), ...spec.master.map((x) => tagged(x, MASTER))];
}

/** Every leader's tagged team, by trainer id. */
export const CANOPY_HARD_MASTER_TEAMS: Readonly<Record<string, TeamMemberTemplate[]>> = Object.fromEntries(
  LEADERS.map((t) => [t.id, hardMasterTeam(t, CANOPY_HARD_MASTER_SPECS[t.id] as HardMasterSpec)]),
);

/** The members fielded on one difficulty (what DIFFICULTY's builder will do with `difficulties`). */
export function membersOn(members: readonly TeamMemberTemplate[], d: Difficulty): TeamMemberTemplate[] {
  return members.filter((x) => x.difficulties === undefined || x.difficulties.includes(d));
}

/**
 * Trainers that exist on Hard and Master only, one before each of halls 3–6 (the integrator's
 * estimate until DIFFICULTY's per-hall table lands: about one trainer of three per hall from
 * mid-region on). Placed off the main paths, inside each area's story and level windows.
 */
export const CANOPY_HARD_MASTER_ROUTE: readonly TrainerDef[] = [
  trainer({
    id: 'canopy-highbough-canopy-runner',
    name: 'Ilse Varga',
    title: 'Canopy runner',
    role: 'route',
    rel: [240, 260],
    story: 330,
    cls: 'beastmaster',
    ai: 'opportunist',
    difficulties: HARD,
    team: [m('lyngdrone'), m('cirrip'), m('tumbhare')],
    intro: 'Up here we race the storms. Race me first.',
    defeat: 'Faster than the wind. The hall will like you.',
  }),
  trainer({
    id: 'canopy-reefmouth-tide-reader',
    name: 'Oskar Dunmore',
    title: 'Tide reader',
    role: 'route',
    rel: [290, 310],
    story: 470,
    cls: 'tactician',
    ai: 'attrition',
    difficulties: HARD,
    team: [m('mimleaf'), m('lunspur'), m('obsipede')],
    intro: 'The tide turns twice a day. My battles turn once.',
    defeat: 'Turned against me. Fair water.',
  }),
  trainer({
    id: 'canopy-sinkward-rim-watcher',
    name: 'Petra Holm',
    title: 'Rim watcher',
    role: 'route',
    rel: [430, 450],
    story: 670,
    cls: 'warden',
    ai: 'defensive',
    difficulties: HARD,
    team: [m('nightgape'), m('oxsickle'), m('lockantler')],
    intro: 'I watch the rim so nobody falls in. You look steady enough.',
    defeat: 'Steady indeed. Mind the edge on your way.',
  }),
  trainer({
    id: 'canopy-caldera-ash-guide',
    name: 'Tomas Reyne',
    title: 'Ash guide',
    role: 'route',
    rel: [600, 630],
    story: 840,
    cls: 'naturalist',
    ai: 'strategist',
    difficulties: HARD,
    team: [m('nivisnout'), m('nebulmoth'), m('lockantler')],
    intro: 'I lead climbers over the ash. The hall tests pairs; I test you.',
    defeat: 'You will do. The hall is just ahead.',
  }),
];

/** Where they stand (checked like every Canopy placement). */
export const CANOPY_HARD_MASTER_PLACEMENTS: readonly TrainerPlacement[] = [
  { trainerId: 'canopy-highbough-canopy-runner', areaId: 'highbough', x: 10, y: 18, facing: 'right' },
  { trainerId: 'canopy-reefmouth-tide-reader', areaId: 'reefmouth', x: 40, y: 11, facing: 'left' },
  { trainerId: 'canopy-sinkward-rim-watcher', areaId: 'sinkward', x: 33, y: 23, facing: 'left' },
  { trainerId: 'canopy-caldera-ash-guide', areaId: 'caldera-rim', x: 45, y: 21, facing: 'left' },
];

/** The hall each added trainer stands before. */
export const CANOPY_HARD_MASTER_ROUTE_HALL: Readonly<Record<string, string>> = {
  'canopy-highbough-canopy-runner': 'canopy-highbough',
  'canopy-reefmouth-tide-reader': 'canopy-reefmouth',
  'canopy-sinkward-rim-watcher': 'canopy-sinkward',
  'canopy-caldera-ash-guide': 'canopy-caldera',
};
