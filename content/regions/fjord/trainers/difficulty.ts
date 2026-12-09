/**
 * Hard and Master in the Fjord Isles (owner decision GDD v0.76, section 20; track LEADERS-fjord).
 * Casual and Normal do not change. Three parts, authored with the contract's `difficulties`:
 *
 * 1. **Stronger alternates** for leaders: a non-core member is fielded on Casual and Normal, and a
 *    stronger one of the same plan and role replaces it on Hard and Master. Plan members (the lead,
 *    the win condition and the key-move holders) never change.
 * 2. **Bigger masters** (standard region): Hard fields 6, 6, 6, 6, 8, 8 and Master 8 at every hall.
 *    The extra members fit the hall's plan and type.
 * 3. **Hard- and Master-only route trainers** before the mid- and late-region halls, so a player who
 *    does not grind still reaches each hall within 4 levels of the raised ace from content alone.
 *
 * STAGED, NOT LIVE: until track DIFFICULTY's milestone 1, the team builder ignores `difficulties`, so
 * wiring these into the region's trainers would change Casual and Normal teams. `FJORD_DIFFICULTY_LIVE`
 * stays false until then; the tests check the staged data per difficulty with `membersOn`. When it
 * lands, flip the switch, route `withDifficulties` through `index.ts`, add `FJORD_HM_ROUTE_TRAINERS`
 * to the placed trainers, and re-check against DIFFICULTY's per-hall table.
 */
import type { Difficulty, TeamMemberTemplate, TrainerDef } from '../../../../src/contracts/trainer';
import { m, type PlacedTrainer, placed, trainer } from './define';
import { fjordPlace } from './places';

/** Off until the engine filters members and trainers by difficulty (track DIFFICULTY, milestone 1). */
export const FJORD_DIFFICULTY_LIVE = false;

const CASUAL_NORMAL: Difficulty[] = ['casual', 'normal'];
const HARD_MASTER: Difficulty[] = ['hard', 'master'];
const MASTER_ONLY: Difficulty[] = ['master'];

const on = (member: TeamMemberTemplate, difficulties: Difficulty[]): TeamMemberTemplate => ({
  ...member,
  difficulties,
});

export interface LeaderUpgrade {
  /** Casual/Normal member (family id) → its Hard/Master replacement. */
  alternates: { normal: string; hard: TeamMemberTemplate; why: string }[];
  /** Added on Hard and Master (halls 1–4 to six). */
  hard: TeamMemberTemplate[];
  /** Added on Master only (to eight). */
  master: TeamMemberTemplate[];
  /** When a plan cannot take an alternate, why. */
  noAlternate?: string;
}

/** Per leader, by trainer id. */
export const FJORD_LEADER_UPGRADES: Readonly<Record<string, LeaderUpgrade>> = {
  'fjord-hall-harrow-master': {
    alternates: [],
    noAlternate: 'All three members are the plan: the rain caller lead and both Kindrels it wins with.',
    hard: [m('nacrab'), m('hoarsprig'), m('kryokit')],
    master: [m('eiderpuff'), m('newtflick')],
  },
  'fjord-hall-pinecrest-master': {
    alternates: [],
    noAlternate:
      'All three members are the plan: the sleep and confusion lead, and both Soul Siphon drainers (one is the win condition).',
    hard: [m('limbopus'), m('jinxnip'), m('inkwisp')],
    master: [m('quobwrack'), m('newtflick')],
  },
  'fjord-hall-windroost-master': {
    alternates: [],
    noAlternate:
      'Every member but Tizzhawk carries the plan (Favouring Wind, Biting Chill, the win conditions), and no Air family stronger than Tizzhawk has room under the family cap (Foliscythe is at it).',
    hard: [],
    master: [m('aerofuzz', 'aerosilk'), m('lullmoth')],
  },
  'fjord-hall-beaconholm-master': {
    alternates: [
      { normal: 'cragpup', hard: m('kuprapede'), why: 'a Terra wall for the hazard plan, 497 → 521' },
    ],
    hard: [],
    master: [m('clackpip'), m('cogwhorl')],
  },
  'fjord-hall-steamholt-master': {
    alternates: [],
    noAlternate:
      'No stronger Fire family has room under the family cap (Charlug, Oasthatch and Logcub are over it), and every non-core member is already a final form.',
    hard: [],
    master: [],
  },
  'fjord-hall-northsound-master': {
    alternates: [
      {
        normal: 'kvalfin',
        hard: m('kryokit'),
        why: 'a heavier hitter beside the Fault Line pair, 497 → 539',
      },
      { normal: 'quiddle', hard: m('cogwhorl'), why: 'a sturdier support, 513 → 547' },
    ],
    hard: [],
    master: [],
  },
  'fjord-front-hale': {
    alternates: [
      { normal: 'lithgaze', hard: m('kolskink'), why: 'a Terra pivot for her switching plan, 517 → 543' },
    ],
    hard: [],
    master: [],
  },
  'fjord-champion-ragna': {
    alternates: [
      {
        normal: 'quiddle',
        hard: m('cablefry', 'cablemaw'),
        why: 'an isles-born Electric striker, 513 → 535',
      },
    ],
    hard: [],
    master: [],
  },
};

/** The trainer with its Hard and Master members, tagged with `difficulties` (unchanged without an upgrade). */
export function withDifficulties(t: TrainerDef): TrainerDef {
  const u = FJORD_LEADER_UPGRADES[t.id];
  if (!u) return t;
  const members = t.team.members.flatMap((x) => {
    const alt = u.alternates.find((a) => a.normal === x.familyId);
    return alt ? [on(x, CASUAL_NORMAL), on(alt.hard, HARD_MASTER)] : [x];
  });
  return {
    ...t,
    team: {
      ...t.team,
      members: [
        ...members,
        ...u.hard.map((x) => on(x, HARD_MASTER)),
        ...u.master.map((x) => on(x, MASTER_ONLY)),
      ],
    },
  };
}

/** The members fielded on a difficulty (the contract's rule; for checks until the engine applies it). */
export function membersOn(t: TrainerDef, d: Difficulty): TeamMemberTemplate[] {
  return t.team.members.filter((x) => x.difficulties === undefined || x.difficulties.includes(d));
}

/** Whether a trainer exists on a difficulty. */
export function existsOn(t: TrainerDef, d: Difficulty): boolean {
  return t.difficulties === undefined || t.difficulties.includes(d);
}

type Spec = Omit<Parameters<typeof trainer>[0], 'role' | 'storyPos'>;
const hardRoute = (areaId: string, s: Spec): PlacedTrainer => {
  const p = placed(areaId, trainer({ ...s, role: 'route', storyPos: fjordPlace(areaId).storyPos }));
  return { ...p, trainer: { ...p.trainer, difficulties: HARD_MASTER } };
};

/**
 * Route trainers that exist on Hard and Master only, before the mid- and late-region halls
 * (the integrator's estimate until DIFFICULTY's per-hall table: about one per hall from mid-region,
 * more before the late halls). Families no other Fjord team pairs with them, so no team repeats.
 */
export const FJORD_HM_ROUTE_TRAINERS: readonly PlacedTrainer[] = [
  // Before Windroost Hall.
  hardRoute('cliff-walk', {
    id: 'fjord-hm-cliff-solvor',
    name: 'Solvor',
    title: 'Ledge Runner',
    relLevel: [330, 360],
    aiProfile: 'aggressor',
    members: [m('lullmoth'), m('asterfist'), m('cablefry')],
    intro: ['I run these ledges in any weather. Keep up if you can.'],
    defeat: ['Out-run on my own cliff.'],
    after: ['Brynja’s wind drops after four turns. Count them.'],
  }),
  // Before Beaconholm Hall.
  hardRoute('beaconholm', {
    id: 'fjord-hm-beaconholm-halldis',
    name: 'Halldis',
    title: 'Lamp Polisher',
    relLevel: [390, 420],
    aiProfile: 'defensive',
    members: [m('lodestride'), m('chasmole', 'chasmseer'), m('fifecada')],
    intro: ['The lamp glass must shine. So must my Kindrels.'],
    defeat: ['Smudged. Well fought.'],
    after: ['Torvald scatters shards. Pick your Kindrel once and stay.'],
  }),
  // Before Steamholt Hall.
  hardRoute('glacier-field', {
    id: 'fjord-hm-glacier-arnfinn',
    name: 'Arnfinn',
    title: 'Ice Cutter',
    relLevel: [550, 580],
    aiProfile: 'strategist',
    members: [m('quarrox'), m('zirbud'), m('kizzgrub')],
    intro: ['I cut ice for the spa. Stand still and you freeze.'],
    defeat: ['Cracked clean through.'],
    after: ['Steamholt is hot. Ottilie’s Kindrels grow hotter each turn you wait.'],
  }),
  hardRoute('vent-fields', {
    id: 'fjord-hm-vents-gudbrand',
    name: 'Gudbrand',
    title: 'Vent Watcher',
    relLevel: [630, 660],
    aiProfile: 'opportunist',
    members: [m('knotnymph'), m('itchspin', 'itchweaver'), m('aurapuff')],
    intro: ['The vents breathe every minute. So do I. Shall we?'],
    defeat: ['Steamed. Fair enough.'],
    after: ['Damp Moss keeps a burn off. Ottilie’s team burns first.'],
  }),
  // Before Northsound Hall.
  hardRoute('basalt-flats', {
    id: 'fjord-hm-basalt-sigbjorn',
    name: 'Sigbjorn',
    title: 'Column Climber',
    relLevel: [730, 760],
    aiProfile: 'adaptive',
    members: [m('thrasaur'), m('lycespin'), m('kalfrost')],
    intro: ['Every column here is a step. You are the next one.'],
    defeat: ['I missed my footing.'],
    after: ['The Arviks fight as a pair. Break the pair first.'],
  }),
  hardRoute('northsound', {
    id: 'fjord-hm-northsound-herdis',
    name: 'Herdis',
    title: 'Ferry Clerk',
    relLevel: [750, 780],
    aiProfile: 'counterSpecialist',
    members: [m('leamling', 'leamstorm'), m('jadebud', 'jadefrond'), m('twigjab', 'twigmaul')],
    intro: ['Ticket, please. No ticket? Then a battle.'],
    defeat: ['Stamped and paid.'],
    after: ['The ferry crew guards each other. Hit the one shaking the deck.'],
  }),
];
