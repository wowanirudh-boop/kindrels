/**
 * The Iron Capital leaders' game plans (track LEADERS-iron-capital; owner decision 2026-12-09:
 * every hall master, faction leader and champion has a distinct plan, and each hall's trial
 * teaches its counter). The plans themselves are authored as moves, items, order, AI profile
 * and class on the trainer data (`halls.ts`, `factions.ts`, `championship.ts`); this list
 * names them for the trials, the tests and LEADERS-CORE's TrainerPlan contract when it lands.
 * See planning/leaders-iron-capital/PLAN.md.
 */
import type { TrainerId } from '../../../../src/contracts/ids';

export interface LeaderPlan {
  trainerId: TrainerId;
  archetype: string;
  /** What the leader does to win. */
  plan: string;
  /** What the player must find. */
  counter: string;
}

const p = (trainerId: string, archetype: string, plan: string, counter: string): LeaderPlan => ({
  trainerId: trainerId as TrainerId,
  archetype,
  plan,
  counter,
});

export const IRON_CAPITAL_LEADER_PLANS: readonly LeaderPlan[] = [
  p(
    'ic-hall-metal-kessel',
    'entry hazards',
    'Jagged Ground first, then metal walls with Barrier, Plate Up and heals: every switch bleeds.',
    'Lead with your answer, switch only with purpose, hit the soft special side; airborne Kindrels skip caltrops.',
  ),
  p(
    'ic-hall-electric-voss',
    'speed control',
    'Following Wind, paralysis, Quicksand Trap and priority: his side always moves first.',
    'Priority moves, cure paralysis (Recover), terra Kindrels, and guard while the four-turn wind runs out.',
  ),
  p(
    'ic-hall-poison-fenk',
    'stall and status',
    'Venom Dose, Hold Fast, heals and Goad: your stamina and HP run out while she heals.',
    'Metal and poison Kindrels ignore poison; cure it; never strike into Hold Fast twice; set up while she stalls.',
  ),
  p(
    'ic-hall-fighting-pflug',
    'set-up sweeper',
    'Slow and weaken, then brace with Iron Stance and sweep with the boosted closer.',
    'Hit hard on the set-up turns, lower its Attack, burn it, Goad it or Disrupt it.',
  ),
  p(
    'ic-hall-dark-graue',
    'pivoting',
    'Withdraw to whichever Kindrel resists the move he expects; priority and Goad punish.',
    'Analyse his team, use moves that hit most of it, and do not always pick the strongest move.',
  ),
  p(
    'ic-hall-doubles-marrow',
    'doubles synergy',
    'One partner guards or sets Rain and Following Wind while the other strikes; spread moves.',
    'Focus both Kindrels on the support first, use spread moves, and guard on their big turn.',
  ),
  p(
    'ic-hall-fire-brand',
    'weather: sun',
    'Sun Call makes fire ×1.5 and water ×0.5, with Kindle and burns, after four kilns without rest.',
    'Change the sky (Rain Chant, Sand Call, Snow Song), hit with rock and terra, and ration stamina.',
  ),
  p(
    'ic-dominion-marshal-kael',
    'Call-driven',
    'Rally keeps his heavy hitters swinging; Brace, Disrupt and Withdraw at the turn that matters.',
    'Count his CP, bait his Brace with a cheap move, then strike; answer with your own Calls.',
  ),
  p(
    'ic-champion-stahl',
    'combo-driven',
    'Every member carries a status or set-up move with its strike: two moves in one turn.',
    'Combos cost both moves’ stamina: Disrupt them, guard the combo turn, and stop the holder first.',
  ),
];
