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
 * Live from track DIFFICULTY's milestone 1 (the team builder applies `difficulties`): the leaders
 * are built with `withDifficulties` where they are defined, and `FJORD_HM_ROUTE_TRAINERS` are placed
 * with the route trainers. Hard- and Master-only members come after the every-difficulty ones, and an
 * alternate sits next to the slot it replaces (planning/difficulty/STATUS.md, "Authoring fields").
 */
import type { Difficulty, TeamMemberTemplate, TrainerDef } from '../../../../src/contracts/trainer';
import { m, mk, type PlacedTrainer, placed, trainer } from './define';
import { fjordPlace } from './places';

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
    master: [m('quarrox'), m('kalfrost')],
  },
  'fjord-hall-pinecrest-master': {
    alternates: [],
    noAlternate:
      'All three members are the plan: the sleep lead, the draining win condition, and the closer that confuses and evades.',
    hard: [
      mk('newtflick', { moves: ['undertow', 'wisp-bolt', 'eerie-whisper', 'fade-out'] }),
      m('jinxnip'),
      m('inkwisp'),
    ],
    master: [m('quobwrack'), m('kerafrill')],
  },
  'fjord-hall-windroost-master': {
    alternates: [],
    noAlternate:
      'Every member but Tizzhawk carries the plan (Favouring Wind, Biting Chill, the win conditions), and no Air family stronger than Tizzhawk has room under the family cap (Foliscythe is at it).',
    hard: [],
    master: [m('aerofuzz', 'aerotuft'), m('lullmoth')],
  },
  'fjord-hall-beaconholm-master': {
    alternates: [
      { normal: 'cragpup', hard: m('kuprapede'), why: 'a Terra wall for the hazard plan, 497 → 521' },
    ],
    hard: [],
    master: [m('clackpip'), m('fossipinch')],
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
      { normal: 'quiddle', hard: m('lazepup'), why: 'a final-stage Normal bruiser, 513 → 521' },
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
    alternates: [],
    noAlternate:
      'A champion fields its authored six plus two region families added by the champion builder (v0.67), and the shared champion check counts every authored member; an alternate pair would leave Normal one short. Needs the champion builder to read difficulties (DIFFICULTY or CHAMP).',
    hard: [],
    master: [],
  },
};

/** The trainer with its Hard and Master members, tagged with `difficulties` (unchanged without an upgrade). */
export function withDifficulties(t: TrainerDef): TrainerDef {
  const u = FJORD_LEADER_UPGRADES[t.id];
  // Applied once, where the leader is defined; a team that already carries difficulties is done.
  if (!u || t.team.members.some((x) => x.difficulties !== undefined)) return t;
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

/** The members fielded on a difficulty (the contract's rule, as the engine's `teamOnDifficulty`; content may not import the engine). */
export function membersOn(t: TrainerDef, d: Difficulty): TeamMemberTemplate[] {
  return t.team.members.filter((x) => x.difficulties === undefined || x.difficulties.includes(d));
}

/** Whether a trainer exists on a difficulty. */
export function existsOn(t: TrainerDef, d: Difficulty): boolean {
  return t.difficulties === undefined || t.difficulties.includes(d);
}

type Spec = Omit<Parameters<typeof trainer>[0], 'role' | 'storyPos'>;
const strandRoute = (difficulties: Difficulty[], s: Spec): PlacedTrainer => {
  const p = placed(
    'harrow-strand',
    trainer({ ...s, role: 'route', storyPos: fjordPlace('harrow-strand').storyPos }),
  );
  return { ...p, trainer: { ...p.trainer, difficulties } };
};

/**
 * Route trainers that exist on Hard and Master only (`['hard', 'master']`) or on Master only, before
 * the first hall, per DIFFICULTY's content-only shortfall table (planning/difficulty/STATUS.md): 5
 * battles at the Hard floor and 11 at the Master floor before Harrowhaven Hall, which also covers the
 * later halls (the count is cumulative). On Master the same trainer's levels are ×1100, so a
 * `['hard', 'master']` trainer counts on both.
 */
export const FJORD_HM_ROUTE_TRAINERS: readonly PlacedTrainer[] = [
  strandRoute(['hard', 'master'], {
    id: 'fjord-hm-strand-brynhild',
    name: 'Brynhild',
    title: 'Net Mender',
    relLevel: [130, 140],
    aiProfile: 'opportunist',
    members: [m('knotnymph'), m('quarrox'), m('lullmoth')],
    intro: ['Every net on this strand passes through my hands.'],
    defeat: ['Torn clean through.'],
    after: ['Sigrun calls the squall first. Grass and Water ride it out.'],
  }),
  strandRoute(['hard', 'master'], {
    id: 'fjord-hm-strand-kolbjorn',
    name: 'Kolbjorn',
    title: 'Driftwood Picker',
    relLevel: [130, 140],
    aiProfile: 'adaptive',
    members: [m('knotnymph'), m('kalfrost'), m('leamling')],
    intro: ['The tide leaves me wood. You, it left for me to beat.'],
    defeat: ['The tide takes everything back.'],
    after: ['Rain lasts five turns. Count them, then strike.'],
  }),
  strandRoute(['hard', 'master'], {
    id: 'fjord-hm-strand-asgerd',
    name: 'Asgerd',
    title: 'Gull Feeder',
    relLevel: [130, 140],
    aiProfile: 'strategist',
    members: [m('kizzgrub'), m('quarrox'), m('leamling')],
    intro: ['My gulls go hungry if I lose. Please lose.'],
    defeat: ['Sorry, gulls.'],
    after: ['Your own weather wipes out hers.'],
  }),
  strandRoute(['hard', 'master'], {
    id: 'fjord-hm-strand-vemund',
    name: 'Vemund',
    title: 'Oar Carver',
    relLevel: [130, 140],
    aiProfile: 'defensive',
    members: [m('kizzgrub'), m('kalfrost'), m('lullmoth')],
    intro: ['A good oar takes a winter. A good battle, a minute.'],
    defeat: ['Splintered. Well rowed.'],
    after: ['The hall floods in the squall. Bring something that does not mind water.'],
  }),
  strandRoute(['hard', 'master'], {
    id: 'fjord-hm-strand-gunvor',
    name: 'Gunvor',
    title: 'Shell Sorter',
    relLevel: [130, 140],
    aiProfile: 'aggressor',
    members: [m('jadebud'), m('fenstilt'), m('aerofuzz')],
    intro: ['Big shells here, small shells there, and you over there.'],
    defeat: ['Sorted.'],
    after: ['Electric moves cut through rain.'],
  }),
  strandRoute(['master'], {
    id: 'fjord-hm-strand-olve',
    name: 'Olve',
    title: 'Tide Clerk',
    relLevel: [130, 140],
    aiProfile: 'opportunist',
    members: [m('jadebud'), m('lycespin'), m('zirbud')],
    intro: ['I write down every tide. Let me write you down too.'],
    defeat: ['A low tide for me.'],
    after: ['The squall is strong but short.'],
  }),
  strandRoute(['master'], {
    id: 'fjord-hm-strand-ragnvald',
    name: 'Ragnvald',
    title: 'Kelp Drier',
    relLevel: [130, 140],
    aiProfile: 'adaptive',
    members: [m('zirbud'), m('itchspin'), m('kizzgrub')],
    intro: ['Mind the racks. Kelp takes a week to dry.'],
    defeat: ['My racks are fine. My team is not.'],
    after: ['Grass Kindrels drink the rain and hit back.'],
  }),
  strandRoute(['master'], {
    id: 'fjord-hm-strand-ivarr',
    name: 'Ivarr',
    title: 'Boat Caulker',
    relLevel: [130, 140],
    aiProfile: 'strategist',
    members: [m('lycespin'), m('aerofuzz'), m('lyngdrone')],
    intro: ['Tar on my hands, fight in my heart.'],
    defeat: ['Sprung a leak.'],
    after: ['Water Kindrels shrug off Water moves.'],
  }),
  strandRoute(['master'], {
    id: 'fjord-hm-strand-hallgeir',
    name: 'Hallgeir',
    title: 'Crab Potter',
    relLevel: [130, 140],
    aiProfile: 'defensive',
    members: [m('itchspin'), m('aerofuzz'), m('knotnymph')],
    intro: ['My pots are full today. So is my team.'],
    defeat: ['Empty pots, then.'],
    after: ['Knock out the one calling the rain first.'],
  }),
  strandRoute(['master'], {
    id: 'fjord-hm-strand-signy',
    name: 'Signy',
    title: 'Lighthouse Runner',
    relLevel: [130, 140],
    aiProfile: 'aggressor',
    members: [m('itchspin'), m('lyngdrone'), m('jadebud')],
    intro: ['I carry oil up to the lamp every dusk. You are in my way.'],
    defeat: ['I will be late for the lamp.'],
    after: ['When the sky clears, her Water moves soften.'],
  }),
  strandRoute(['master'], {
    id: 'fjord-hm-strand-audun',
    name: 'Audun',
    title: 'Harbour Pilot',
    relLevel: [130, 140],
    aiProfile: 'opportunist',
    members: [m('thrasaur'), m('aerofuzz'), m('kizzgrub')],
    intro: ['I bring the big boats in. You I will turn around.'],
    defeat: ['Run aground. Fair enough.'],
    after: ['Hard battles reward a plan, not a grind.'],
  }),
];
