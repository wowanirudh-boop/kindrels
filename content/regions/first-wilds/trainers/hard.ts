/**
 * Hard and Master content for the First Wilds (owner decision v0.76, GDD §20; track
 * LEADERS-first-wilds). Casual and Normal do not change.
 *
 * STAGED, NOT WIRED IN: the team builder does not read `difficulties` yet (track DIFFICULTY,
 * milestone 1). Wired in today, every alternate pair and every Hard-only trainer would also be
 * fielded on Casual and Normal, and the masters would exceed eight. So this file is not re-exported
 * from `./index.ts` (the region loader reads only that), and the halls, Kael and the champion stay as
 * authored. When milestone 1 lands, wiring is: apply `withHardAlternates` to the authored leaders
 * and add `FIRST_WILDS_HARD_ONLY` to `FIRST_WILDS_PLACED`. `tests/sim/regions/first-wilds/hard.test.ts`
 * checks this content now (moves, stages, tiles, repetition once wired).
 *
 * 1. Stronger alternates: one or two non-core members per leader are a pair, the authored one on
 *    Casual and Normal and a stronger one, on the same plan and type, on Hard and Master. Plan
 *    members (lead, win condition, key pieces) are never swapped.
 * 2. Hard- and Master-only route trainers (three Kindrels each) before the late halls, so a player
 *    who does not grind reaches them near the raised ace. The count is the integrator's estimate
 *    until DIFFICULTY's per-hall table lands: one before Mirror Lake, one before Reedmouth, two
 *    before Rootgather.
 */
import type { Difficulty, TrainerDef } from '../../../../src/contracts/trainer';
import { type KitMember, memberOf, type PlacedTrainer, row } from './defs';

const EASY: readonly Difficulty[] = ['casual', 'normal'];
const HARD: readonly Difficulty[] = ['hard', 'master'];

export interface HardSwap {
  /** The authored member's family, kept on Casual and Normal. */
  out: string;
  /** Its stronger alternate on Hard and Master. */
  in: KitMember;
  why: string;
}

/**
 * Per leader slug (`first-wilds-<slug>`): the swaps. Absent: Oswin (no stronger Water or rain
 * family in the region's catalog under the repetition caps) and the champion (her six authored
 * members are pinned by ruling P6, and the region pack's padding to eight counts members without
 * reading `difficulties`); see planning/leaders-first-wilds/STATUS.md.
 */
export const FIRST_WILDS_HARD_ALTERNATES: Readonly<Record<string, readonly HardSwap[]>> = {
  imre: [
    {
      out: 'eeriefoal',
      in: { f: 'crinoplume', moves: ['steady-breath', 'nebula-ray', 'bolide-crash', 'star-alignment'] },
      why: 'a full-strength wall for the stall in place of a first-stage ghost',
    },
    {
      out: 'oasthatch',
      in: { f: 'aurapuff', moves: ['radiant-mend', 'dawn-ray', 'zenith-radiance', 'hold-fast'] },
      why: 'a single-stage healer-guard in place of a first-stage burner (fire stays 5 of 8)',
    },
  ],
  halma: [
    {
      out: 'veerpip',
      in: { f: 'hailcub', moves: ['shard-scatter', 'crystal-ray', 'monolith-drop', 'star-alignment'] },
      why: 'a bulkier rock stone-layer with its own sweep',
    },
  ],
  ylva: [
    {
      out: 'whirnymph',
      in: { f: 'zoltpillar', moves: ['numbing-pulse', 'arc-lance', 'blight-pulse', 'storm-call'] },
      why: 'a single-stage paralyser in place of a middle-stage one',
    },
  ],
  maelis: [
    {
      out: 'hopleaf',
      in: {
        f: 'twigjab',
        form: 'twigmaul',
        moves: ['swarm-signal', 'iron-stance', 'hive-onslaught', 'mountain-breaker'],
      },
      why: 'a third-stage grower in place of a single-stage one (grass stays 6 of 8)',
    },
  ],
  kael: [
    {
      out: 'rivglim',
      in: { f: 'vanacurl', moves: ['bulwark-plating', 'goad', 'anvil-drop', 'crag-crash'] },
      why: 'a sturdier screen-setter that also blocks the player’s status moves',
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

/** Hard- and Master-only route trainers, in story order (not yet in `FIRST_WILDS_PLACED`). */
export const FIRST_WILDS_HARD_ONLY: readonly PlacedTrainer[] = [
  row({
    id: 'hard-sigrun',
    name: 'Sigrun',
    title: 'Glacier climber',
    role: 'route',
    rel: [380, 410],
    story: 380,
    cls: 'naturalist',
    ai: 'opportunist',
    difficulties: HARD,
    team: ['crinoplume', 'zenorbit', 'vigilpod'],
    intro: 'The steps get steeper for those who ask for it.',
    defeat: 'Steep, and you still climbed.',
    at: ['glacier-steps', 35, 16, 'down'],
  }),
  row({
    id: 'hard-orrin',
    name: 'Orrin',
    title: 'Root warden',
    role: 'route',
    rel: [500, 530],
    story: 520,
    cls: 'warden',
    ai: 'defensive',
    difficulties: HARD,
    team: ['whambud', 'algiloth', 'oldbrowse'],
    intro: 'The fringe tests anyone who walks it the hard way.',
    defeat: 'You walk it well.',
    at: ['greatroot-fringe', 30, 15, 'down'],
  }),
  row({
    id: 'hard-maren',
    name: 'Maren',
    title: 'Heartwood ranger',
    role: 'route',
    rel: [620, 650],
    story: 650,
    cls: 'beastmaster',
    ai: 'aggressor',
    difficulties: HARD,
    team: ['velkit', 'vowpetal', 'veerpip'],
    intro: 'Rootgather is close. Prove you are ready for it.',
    defeat: 'Ready enough. Go on.',
    at: ['heartwood', 22, 16, 'down'],
  }),
  row({
    id: 'hard-tolle',
    name: 'Tolle',
    title: 'Glowroot delver',
    role: 'route',
    rel: [630, 660],
    story: 700,
    cls: 'artificer',
    ai: 'strategist',
    difficulties: HARD,
    team: ['arcfledge', 'wallowmud', 'wispaw'],
    intro: 'Down here the roots glow. So do the tough ones.',
    defeat: 'The glow suits you.',
    at: ['cavern-glowroot', 20, 4, 'down'],
  }),
];
