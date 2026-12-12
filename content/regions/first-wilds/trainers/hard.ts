/**
 * Hard and Master content for the First Wilds (owner decision v0.76, GDD §20; track
 * LEADERS-first-wilds). Casual and Normal do not change: every member and trainer here is fielded
 * only on Hard and Master (`difficulties`), which the team builder reads since DIFFICULTY's
 * milestone 1.
 *
 * 1. Stronger alternates: a non-core member of a leader is a pair, the authored one on Casual and
 *    Normal and a stronger one, on the same plan and type, on Hard and Master, listed beside it
 *    (`withHardAlternates`; halls.ts and factions.ts apply it). Plan members are never swapped.
 * 2. Hard- and Master-only route trainers before the first hall (`FIRST_WILDS_HARD_ONLY`, placed
 *    in `./index.ts`), sized from DIFFICULTY's content-only shortfall table.
 */
import type { Difficulty, TrainerDef } from '../../../../src/contracts/trainer';
import { type KitMember, memberOf, type PlacedTrainer, row } from './defs';

const EASY: readonly Difficulty[] = ['casual', 'normal'];
const HARD: readonly Difficulty[] = ['hard', 'master'];
const MASTER_ONLY: readonly Difficulty[] = ['master'];

export interface HardSwap {
  /** The authored member's family, kept on Casual and Normal. */
  out: string;
  /** Its stronger alternate on Hard and Master. */
  in: KitMember;
  why: string;
}

/**
 * Per leader slug (`first-wilds-<slug>`): the swaps. Never a plan member (the lead, a win condition,
 * or a member whose moves carry a plan key move; `tests/sim/difficulty/v076.test.ts`), and an
 * alternate carries no key move either. Absent: Halma (her one swappable member's stronger rock alternate, hailcub, is at its
 * repetition cap), Imre, Kael and Maelis (every non-core member carries a
 * key move, or the one that does not, eonterran, has no stronger in-region alternate), Oswin (no stronger Water or rain family in the region's catalog under the repetition caps)
 * and the champion (her six authored members are pinned by ruling P6, and the region pack's
 * padding to eight counts members without reading `difficulties`); see STATUS.md.
 */
export const FIRST_WILDS_HARD_ALTERNATES: Readonly<Record<string, readonly HardSwap[]>> = {
  ylva: [
    {
      out: 'whirnymph',
      in: { f: 'zoltpillar', moves: ['numbing-pulse', 'arc-lance', 'blight-pulse', 'charged-field'] },
      why: 'a single-stage paralyser in place of a middle-stage one',
    },
  ],
};

/**
 * The leader with its alternates: each swapped member is fielded on Casual and Normal only, and its
 * alternate is added on Hard and Master. Every other member is unchanged.
 */
export function withHardAlternates(def: TrainerDef, slug: string): TrainerDef {
  const swaps = FIRST_WILDS_HARD_ALTERNATES[slug] ?? [];
  if (swaps.length === 0) return def;
  const members = def.team.members.flatMap((m) => {
    const s = swaps.find((x) => x.out === m.familyId);
    if (!s) return [m];
    return [{ ...m, difficulties: [...EASY] }, memberOf({ ...s.in, difficulties: HARD })];
  });
  return { ...def, team: { ...def.team, members } };
}

/** `withHardAlternates` on a placed trainer (its tile unchanged). */
export function withHardAlternatesPlaced(p: PlacedTrainer, slug: string): PlacedTrainer {
  return { ...p, def: withHardAlternates(p.def, slug) };
}

/**
 * Hard- and Master-only route trainers before Emberroot (owner decision v0.75: content, not XP, brings
 * the player to level; DIFFICULTY's shortfall table puts all of First Wilds' missing levels before
 * the first hall). Teams of eight, so fewer trainers carry the XP; families chosen by a search so no
 * team in the region overlaps another by half or more on any difficulty. The six on Hard and Master
 * sit at band position 150–160 (near the raised floor, ace − 4, on Hard); the eight on Master only
 * sit at 190–200 (near the floor on Master).
 */
export const FIRST_WILDS_HARD_ONLY: readonly PlacedTrainer[] = [
  row({
    id: 'hard-saga',
    name: 'Saga',
    title: 'Cinder walker',
    role: 'route',
    rel: [150, 160],
    story: 60,
    cls: 'naturalist',
    ai: 'opportunist',
    difficulties: HARD,
    team: ['crinoplume', 'zenorbit', 'vigilpod', 'whambud', 'algiloth', 'oldbrowse', 'vowpetal', 'arcfledge'],
    intro: 'The road burns hotter for those who ask for it.',
    defeat: 'Hot road, steady feet.',
    at: ['cinderfall-road', 2, 12, 'down'],
  }),
  row({
    id: 'hard-orrin',
    name: 'Orrin',
    title: 'Ash warden',
    role: 'route',
    rel: [150, 160],
    story: 60,
    cls: 'warden',
    ai: 'defensive',
    difficulties: HARD,
    team: ['velkit', 'veerpip', 'wallowmud', 'wispaw', 'zodiweb', 'nubhowl', 'vanacurl', 'xylonip'],
    intro: 'Wardens test the ones who chose the hard way.',
    defeat: 'You chose well.',
    at: ['cinderfall-road', 8, 12, 'down'],
  }),
  row({
    id: 'hard-maren',
    name: 'Maren',
    title: 'Ember scout',
    role: 'route',
    rel: [190, 200],
    story: 60,
    cls: 'beastmaster',
    ai: 'aggressor',
    difficulties: MASTER_ONLY,
    team: ['voidhatch', 'whirnymph', 'zastrino', 'noctkit', 'exojab', 'nivisnout', 'rakulit', 'revclick'],
    intro: 'Masters walk this road. Show me you belong.',
    defeat: 'You belong.',
    at: ['cinderfall-road', 14, 12, 'down'],
  }),
  row({
    id: 'hard-tolle',
    name: 'Tolle',
    title: 'Cinder runner',
    role: 'route',
    rel: [190, 200],
    story: 60,
    cls: 'combat-specialist',
    ai: 'opportunist',
    difficulties: MASTER_ONLY,
    team: ['rungkin', 'fenstilt', 'urslow', 'fifecada', 'hexember', 'lunspur', 'ulubell', 'zoltpillar'],
    intro: 'The road is long. My team covers all of it.',
    defeat: 'Not all of it, then.',
    at: ['cinderfall-road', 20, 12, 'down'],
  }),
  row({
    id: 'hard-wren',
    name: 'Wren',
    title: 'Ash tracker',
    role: 'route',
    rel: [190, 200],
    story: 60,
    cls: 'tactician',
    ai: 'strategist',
    difficulties: MASTER_ONLY,
    team: ['zastrino', 'eeriefoal', 'rakulit', 'algiloth', 'nettlepuff', 'oakshoot'],
    intro: 'I track the strong ones through the smoke.',
    defeat: 'Tracked, and outrun.',
    at: ['cinderfall-road', 26, 12, 'down'],
  }),
  row({
    id: 'hard-bryn',
    name: 'Bryn',
    title: 'Plain keeper',
    role: 'route',
    rel: [150, 160],
    story: 120,
    cls: 'artificer',
    ai: 'attrition',
    difficulties: HARD,
    team: [
      'orbwade',
      'crinoplume',
      'zenorbit',
      'vigilpod',
      'velkit',
      'veerpip',
      'wallowmud',
      { f: 'noctkit', difficulties: ['hard'] },
    ],
    intro: 'The plain keeps those who do not prepare.',
    defeat: 'You prepared.',
    at: ['dawnstep-plain', 2, 12, 'down'],
  }),
  row({
    id: 'hard-isla',
    name: 'Isla',
    title: 'Dawn rider',
    role: 'route',
    rel: [150, 160],
    story: 120,
    cls: 'naturalist',
    ai: 'adaptive',
    difficulties: HARD,
    team: ['whambud', 'algiloth', 'oldbrowse', 'wispaw', 'zodiweb', 'voidhatch', 'zastrino', 'vanacurl'],
    intro: 'First light shows who is ready.',
    defeat: 'Ready, then.',
    at: ['dawnstep-plain', 8, 12, 'down'],
  }),
  row({
    id: 'hard-cael',
    name: 'Cael',
    title: 'Grass reader',
    role: 'route',
    rel: [190, 200],
    story: 120,
    cls: 'tactician',
    ai: 'counterSpecialist',
    difficulties: MASTER_ONLY,
    team: ['vowpetal', 'arcfledge', 'noctkit', 'nubhowl', 'rungkin', 'xylonip', 'nivisnout', 'rakulit'],
    intro: 'I read the grass. It says you are strong.',
    defeat: 'It was right.',
    at: ['dawnstep-plain', 14, 12, 'down'],
  }),
  row({
    id: 'hard-dagmar',
    name: 'Dagmar',
    title: 'Plain wanderer',
    role: 'route',
    rel: [190, 200],
    story: 120,
    cls: 'beastmaster',
    ai: 'opportunist',
    difficulties: MASTER_ONLY,
    team: ['whirnymph', 'exojab', 'revclick', 'urslow', 'velkit', 'hexember', 'eavehang', 'eeriefoal'],
    intro: 'Eight of mine, eight of yours. Fair?',
    defeat: 'Fair, and lost.',
    at: ['dawnstep-plain', 20, 12, 'down'],
  }),
  row({
    id: 'hard-ferris',
    name: 'Ferris',
    title: 'Dawn herald',
    role: 'route',
    rel: [190, 200],
    story: 120,
    cls: 'warden',
    ai: 'defensive',
    difficulties: MASTER_ONLY,
    team: ['fenstilt', 'lunspur', 'ulubell', 'orbwade', 'roastork', 'nubhowl', 'crinoplume'],
    intro: 'The dawn tests the patient. Are you?',
    defeat: 'Patient enough.',
    at: ['dawnstep-plain', 26, 12, 'down'],
  }),
  row({
    id: 'hard-hale',
    name: 'Hale',
    title: 'Hearth guard',
    role: 'route',
    rel: [150, 160],
    story: 140,
    cls: 'warden',
    ai: 'defensive',
    difficulties: HARD,
    team: ['zoltpillar', 'zenorbit', 'vigilpod', 'whambud', 'velkit', 'wispaw', 'zodiweb', 'rungkin'],
    intro: 'The elder’s fire waits. So do I.',
    defeat: 'Go on. The hall is warm.',
    at: ['emberroot', 7, 12, 'down'],
  }),
  row({
    id: 'hard-ione',
    name: 'Ione',
    title: 'Ember keeper',
    role: 'route',
    rel: [150, 160],
    story: 140,
    cls: 'artificer',
    ai: 'strategist',
    difficulties: HARD,
    team: ['algiloth', 'oldbrowse', 'vowpetal', 'veerpip', 'wallowmud', 'noctkit', 'nubhowl', 'exojab'],
    intro: 'Before the hall, one more fire.',
    defeat: 'The fire is yours.',
    at: ['emberroot', 13, 12, 'down'],
  }),
];
