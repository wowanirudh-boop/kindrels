/**
 * Sky Shelf's Hard and Master content (track LEADERS-sky-shelf; owner decision GDD v0.76 §20:
 * Hard and Master are harder, Casual and Normal do not change), written against the integrator's
 * `difficulties` contract on team members and trainers.
 *
 * **Staged, not yet fielded.** Until track DIFFICULTY's milestone 1, the team builder and the region
 * loader ignore `difficulties`, so writing these into the live teams would field them on Normal too.
 * They are therefore kept out of `trainers/index.ts` (the region loader walks every value that index
 * exports and takes any trainer it finds), and the tests import this module directly. When milestone 1 lands, `withDifficultyAlternates` is applied to the leaders'
 * teams and the Hard-only trainers and spots join `SKY_SHELF_TRAINERS` and the placements; the region
 * tests already check them (learnsets, catalog, placement, repetition on the Hard view).
 *
 * 1. **Stronger alternates.** Per leader, one or two non-plan members get a stronger alternate on the
 *    same plan and type: the authored member is tagged `['casual', 'normal']`, the alternate
 *    `['hard', 'master']`, so every difficulty fields the same team size. Plan members (lead, win
 *    condition, key pieces) are never swapped.
 * 2. **Hard- and Master-only route trainers** (`difficulties: ['hard', 'master']`), three Kindrels each,
 *    before the halls whose content-only arrival would fall short of the raised ace (levels +5% on
 *    Hard, +10% on Master). One before each hall, two before Wyrmrest, until DIFFICULTY's per-hall
 *    table gives the exact counts.
 */
import type { Difficulty, TeamMemberTemplate, TrainerDef } from '../../../../src/contracts/trainer';
import { type Facing, kitted, type TrainerPlacement, tid, trainer } from './common';

const NORMAL_SIDE: Difficulty[] = ['casual', 'normal'];
const HARD_SIDE: Difficulty[] = ['hard', 'master'];

export interface DifficultyAlternate {
  /** The authored member (by family) that Casual and Normal keep. */
  replaces: string;
  /** Its Hard and Master replacement. */
  with: TeamMemberTemplate;
  why: string;
}

/** Stronger alternates per leader. Leaders absent here have none (see STATUS.md). */
export const SKY_SHELF_DIFFICULTY_ALTERNATES: Readonly<Record<string, readonly DifficultyAlternate[]>> = {
  'sky-shelf-master-orla': [
    {
      replaces: 'hailcub',
      with: kitted('rockpika', ['crag-crash', 'crystal-ray', 'rising-knee', 'quick-step']),
      why: 'a single-stage rock wall (BST 499) in place of a stage-1 rock-astra cub (314)',
    },
    {
      replaces: 'heedkit',
      with: kitted('rimspark', ['arc-lance', 'crag-crash', 'gloom-pulse', 'jolt-dash']),
      why: 'a single-stage stone striker (518) in place of a stage-1 astra kit (321)',
    },
  ],
  'sky-shelf-master-ilka': [
    {
      replaces: 'peachflit',
      with: kitted('lindhelm', ['favouring-wind', 'horncrest-charge', 'forge-hammer', 'glacier-glide']),
      why: 'a second wind caller with a dragon-metal body (494) in place of a stage-1 flier (348)',
    },
    {
      replaces: 'folihop',
      with: kitted('rimspark', ['arc-lance', 'crag-crash', 'gloom-pulse', 'jolt-dash']),
      why: 'a priority striker (518) in place of a stage-1 leaf glider (366)',
    },
  ],
  'sky-shelf-master-marit': [
    {
      replaces: 'pyrepray',
      with: kitted('rimspark', ['arc-lance', 'crag-crash', 'ambush-maul', 'jolt-dash']),
      why: 'a storm partner (electric-rock, 518) in place of the fire bug (500) beside the rain caller',
    },
  ],
  'sky-shelf-asc-strand': [
    {
      replaces: 'pebblume',
      with: kitted('pendusk', ['eclipse-rend', 'ambush-maul', 'crushing-hug', 'quick-step']),
      why: 'a forced-evolution dark brawler (attack 136) in place of the astra-light caster',
    },
  ],
  'sky-shelf-champion-aurel': [
    {
      replaces: 'purlgob',
      with: kitted('lazepup', ['crag-crash', 'rising-knee', 'crushing-hug', 'quick-step']),
      why: 'a heavier hitter (521) in place of the healer; the hazard setters stay',
    },
  ],
};

/**
 * The members with the alternates applied: each replaced member is tagged Casual/Normal and its
 * alternate, tagged Hard/Master, follows it. Members without an alternate are unchanged.
 */
export function withDifficultyAlternates(
  trainerId: string,
  members: readonly TeamMemberTemplate[],
): TeamMemberTemplate[] {
  const alts = SKY_SHELF_DIFFICULTY_ALTERNATES[trainerId] ?? [];
  return members.flatMap((m) => {
    const a = alts.find((x) => x.replaces === (m.familyId as string));
    return a
      ? [
          { ...m, difficulties: NORMAL_SIDE },
          { ...a.with, difficulties: HARD_SIDE },
        ]
      : [m];
  });
}

/** The team a difficulty fields (what the builder will do once it reads `difficulties`). */
export function membersOn(members: readonly TeamMemberTemplate[], d: Difficulty): TeamMemberTemplate[] {
  return members.filter((m) => m.difficulties === undefined || m.difficulties.includes(d));
}

interface HardSpec {
  id: string;
  name: string;
  title: string;
  areaId: string;
  at: [number, number, Facing];
  rel: readonly [number, number];
  story: number;
  ai: string;
  /** The hall this trainer prepares the player for. */
  before: string;
  members: TeamMemberTemplate[];
  intro: string;
  defeat: string;
}

const HARD_SPECS: readonly HardSpec[] = [
  {
    id: 'sky-shelf-hard-anchorrest-bertil',
    name: 'Bertil',
    title: 'Warden cadet',
    areaId: 'anchorrest',
    at: [34, 9, 'left'],
    rel: [130, 150],
    story: 100,
    ai: 'defensive',
    before: 'starstone-hall',
    members: [
      kitted('rungkin', ['crushing-hug', 'echo-burst', 'quick-step', 'steady-breath']),
      kitted('elmsprig', ['timber-fall', 'canopy-beam', 'bramble-swipe', 'steady-breath']),
      kitted('aurapuff', ['dawn-ray', 'gleam-lance', 'radiant-mend', 'hold-fast']),
    ],
    intro: 'The Wardens test every newcomer twice on the hard road. This is the second time.',
    defeat: 'Steady. Orla will push harder still.',
  },
  {
    id: 'sky-shelf-hard-driftmere-maelis',
    name: 'Maelis',
    title: 'Updraft runner',
    areaId: 'driftmere',
    at: [35, 25, 'up'],
    rel: [270, 295],
    story: 240,
    ai: 'opportunist',
    before: 'updraft-hall',
    members: [
      kitted('usnipede', ['drone-wave', 'canopy-beam', 'husk-breaker', 'quick-step']),
      kitted('cowlwhip', ['umbral-wave', 'gloom-pulse', 'crushing-hug', 'cheap-shot']),
      kitted('oasthatch', ['furnace-breath', 'blaze-rush', 'flare-lash', 'kindle']),
    ],
    intro: 'I run the updraft stairs before the gusts start. Keep pace or step aside.',
    defeat: 'You kept pace. The wind inside is faster.',
  },
  {
    id: 'sky-shelf-hard-frost-sigrun',
    name: 'Sigrun',
    title: 'Ice road guard',
    areaId: 'frostcap-reach',
    at: [45, 8, 'left'],
    rel: [420, 455],
    story: 420,
    ai: 'attrition',
    before: 'mindforge-hall',
    members: [
      kitted('frostbur', ['permafrost-maul', 'timber-fall', 'steady-breath', 'frost-armour']),
      kitted('oasthatch', ['furnace-breath', 'blaze-rush', 'flare-lash', 'kindle']),
      kitted('tenebrit', ['corroding-claw', 'gloom-pulse', 'venom-dose', 'goad']),
    ],
    intro: 'The ice road shuts at dusk for the unready. Show me you are ready.',
    defeat: 'Ready enough. The forge hall measures more carefully.',
  },
  {
    id: 'sky-shelf-hard-undershore-tamsen',
    name: 'Tamsen',
    title: 'Tide warden',
    areaId: 'undershore',
    at: [38, 10, 'left'],
    rel: [560, 615],
    story: 580,
    ai: 'comboSpecialist',
    before: 'twinstep-hall',
    members: [
      kitted('rillseal', ['deluge-beam', 'fin-blade', 'tidal-mend', 'rain-chant']),
      kitted('pugstilt', ['mountain-breaker', 'crag-crash', 'guard-breaker', 'quick-step']),
      kitted('revclick', ['arc-lance', 'drone-wave', 'jolt-dash', 'numbing-pulse']),
    ],
    intro: 'The tide and the storm pair up down here. So do I, with whoever I find.',
    defeat: 'You broke the pair. Marit will try twice as hard.',
  },
  {
    id: 'sky-shelf-hard-shatter-ingram',
    name: 'Ingram',
    title: 'Fragment keeper',
    areaId: 'shattered-isle',
    at: [46, 24, 'left'],
    rel: [720, 755],
    story: 750,
    ai: 'counterSpecialist',
    before: 'wyrmrest-hall',
    members: [
      kitted('jotquoll', ['pulsar-burst', 'bedrock-pulse', 'jagged-ground', 'quick-step']),
      kitted('revclick', ['arc-lance', 'drone-wave', 'jolt-dash', 'numbing-pulse']),
      kitted('eavehang', ['ambush-maul', 'echo-burst', 'cheap-shot', 'steady-breath']),
    ],
    intro: 'Each fragment of this isle has a keeper. This one is mine.',
    defeat: 'Keep going. The next fragment has a dragon on it.',
  },
  {
    id: 'sky-shelf-hard-shatter-oriel',
    name: 'Oriel',
    title: 'Wyrm scout',
    areaId: 'shattered-isle',
    at: [8, 23, 'right'],
    rel: [730, 758],
    story: 770,
    ai: 'adaptive',
    before: 'wyrmrest-hall',
    members: [
      kitted('pendusk', ['eclipse-rend', 'ambush-maul', 'crushing-hug', 'quick-step']),
      kitted('rivglim', ['dawn-ray', 'magnetic-lance', 'mind-spike', 'radiant-mend'], { form: 'rivlantern' }),
      kitted('fifecada', ['drone-wave', 'husk-breaker', 'echo-burst', 'swarm-signal']),
    ],
    intro: 'I scout for Wyn on the hard days. Today is one.',
    defeat: 'I will tell Wyn you are coming. He will not go easy.',
  },
];

/** The Hard- and Master-only route trainers (staged: not collected by the region loader yet). */
export const SKY_SHELF_HARD_ROUTE_DEFS: readonly TrainerDef[] = HARD_SPECS.map((s) => ({
  ...trainer({
    id: s.id,
    name: s.name,
    title: s.title,
    role: 'route',
    relLevel: s.rel as [number, number],
    storyPos: s.story,
    aiProfile: s.ai,
    members: s.members,
    intro: s.intro,
    defeat: s.defeat,
  }),
  difficulties: HARD_SIDE,
}));

/** Where they stand (staged with them). */
export const SKY_SHELF_HARD_ROUTE_SPOTS: readonly TrainerPlacement[] = HARD_SPECS.map((s) => ({
  trainerId: tid(s.id),
  areaId: s.areaId as TrainerPlacement['areaId'],
  x: s.at[0],
  y: s.at[1],
  facing: s.at[2],
}));

/** Which hall each Hard-only trainer prepares the player for. */
export const SKY_SHELF_HARD_ROUTE_HALL: Readonly<Record<string, string>> = Object.fromEntries(
  HARD_SPECS.map((s) => [s.id, s.before]),
);
