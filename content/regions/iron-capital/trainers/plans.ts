/**
 * The Iron Capital leaders' game plans (track LEADERS-iron-capital; owner decision 2026-12-09:
 * every hall master, faction leader and champion has a distinct plan, and each hall's trial
 * teaches its counter). The plans themselves are authored as moves, items, order, AI profile
 * and class on the trainer data (`halls.ts`, `factions.ts`, `championship.ts`); this list
 * names them for the trials, the tests and LEADERS-CORE's TrainerPlan contract when it lands.
 * See planning/leaders-iron-capital/PLAN.md.
 */
import type { CallId, ComboId, FamilyId, MoveId, TrainerId } from '../../../../src/contracts/ids';
import type { PlanArchetype, PlanSwitchRule, TrainerPlan } from '../../../../src/contracts/trainer';

export interface LeaderPlan {
  trainerId: TrainerId;
  /** The plan's name in PLAN.md. */
  archetype: string;
  /** What the leader does to win. */
  plan: string;
  /** What the player must find. */
  counter: string;
  /** LEADERS-CORE's contract, attached to the trainer (`TrainerDef.plan`). */
  trainerPlan: TrainerPlan;
}

interface Contract {
  archetype: PlanArchetype;
  lead: string;
  win: string[];
  keyMoves: string[];
  keyCalls?: string[];
  keyCombos?: string[];
  switchRule?: PlanSwitchRule;
  setupStages?: number;
}

const p = (trainerId: string, archetype: string, plan: string, counter: string, c: Contract): LeaderPlan => ({
  trainerId: trainerId as TrainerId,
  archetype,
  plan,
  counter,
  trainerPlan: {
    archetype: c.archetype,
    lead: c.lead as FamilyId,
    winCondition: c.win.map((f) => f as FamilyId),
    keyMoves: c.keyMoves.map((m) => m as MoveId),
    ...(c.setupStages !== undefined ? { setupStages: c.setupStages } : {}),
    ...(c.switchRule ? { switchRule: c.switchRule } : {}),
    ...(c.keyCalls ? { keyCalls: c.keyCalls.map((x) => x as CallId) } : {}),
    ...(c.keyCombos ? { keyCombos: c.keyCombos.map((x) => x as ComboId) } : {}),
    counter,
  },
});

export const IRON_CAPITAL_LEADER_PLANS: readonly LeaderPlan[] = [
  p(
    'ic-hall-metal-kessel',
    'entry hazards',
    'Jagged Ground first, then metal walls with Barrier, Plate Up and heals: every switch bleeds.',
    'Lead with your answer, switch only with purpose, hit the soft special side; airborne Kindrels skip caltrops.',
    {
      archetype: 'hazards',
      lead: 'ridgetusk',
      win: ['lodestride', 'turrivet'],
      keyMoves: ['jagged-ground', 'bulwark-plating', 'plate-up', 'quicksand-trap'],
      keyCalls: ['brace'],
    },
  ),
  p(
    'ic-hall-electric-voss',
    'speed control',
    'Paralysis, Quicksand Trap, Swarm Signal and priority Jolt Dash: his side always moves first.',
    'Terra Kindrels ignore Electric; cure paralysis (Recover); answer priority with your own.',
    {
      archetype: 'speedControl',
      lead: 'tinsbill',
      win: ['conduray'],
      keyMoves: ['numbing-pulse', 'quicksand-trap', 'swarm-signal', 'jolt-dash'],
      switchRule: 'preserveWinCondition',
    },
  ),
  p(
    'ic-hall-poison-fenk',
    'stall and status',
    'Venom Dose, Hold Fast, heals and Goad: your stamina and HP run out while she heals.',
    'Metal and poison Kindrels ignore poison; cure it; never strike into Hold Fast twice; set up while she stalls.',
    {
      archetype: 'stall',
      lead: 'zoltpillar',
      win: ['tarnewtle'],
      keyMoves: ['venom-dose', 'hold-fast', 'purge-draught', 'steady-breath'],
      keyCalls: ['recover'],
    },
  ),
  p(
    'ic-hall-fighting-pflug',
    'set-up sweeper',
    'Slow and weaken, then brace with Iron Stance and sweep with the boosted closer.',
    'Hit hard on the set-up turns, lower its Attack, burn it, Goad it or Disrupt it.',
    {
      archetype: 'setupSweeper',
      lead: 'eonfern',
      win: ['tongpinch', 'twigjab'],
      keyMoves: ['iron-stance', 'swarm-signal', 'jagged-ground', 'drowsy-pollen'],
      switchRule: 'preserveWinCondition',
      setupStages: 2,
      keyCalls: ['rally'],
    },
  ),
  p(
    'ic-hall-dark-graue',
    'pivoting',
    'Withdraw to whichever Kindrel resists the move he expects; priority and Goad punish.',
    'Analyse his team, use moves that hit most of it, and do not always pick the strongest move.',
    {
      archetype: 'pivot',
      lead: 'tarnewtle',
      win: ['slinkpaw'],
      keyMoves: ['foul-mist', 'sneer', 'goad', 'iron-stance'],
      switchRule: 'pivot',
      keyCalls: ['withdraw', 'analyse'],
    },
  ),
  p(
    'ic-hall-doubles-marrow',
    'doubles synergy',
    'One partner guards or sets Rain and Following Wind while the other strikes; spread moves.',
    'Focus both Kindrels on the support first, use spread moves, and guard on their big turn.',
    {
      archetype: 'doublesSynergy',
      lead: 'zestink',
      win: ['shoalgill', 'nimbdip'],
      keyMoves: ['rain-chant', 'favouring-wind', 'hold-fast'],
      keyCalls: ['coordinate'],
    },
  ),
  p(
    'ic-hall-fire-brand',
    'weather: sun',
    'Sun Call makes fire ×1.5 and water ×0.5, with Kindle and burns, after four kilns without rest.',
    'Change the sky (Rain Chant, Sand Call, Snow Song), hit with rock and terra, and ration stamina.',
    {
      archetype: 'weather',
      lead: 'scaldwade',
      win: ['torchkin'],
      keyMoves: ['sun-call', 'kindle', 'searing-brand', 'hollowing-gaze'],
      keyCalls: ['brace', 'rally'],
    },
  ),
  p(
    'ic-dominion-marshal-kael',
    'Call-driven',
    'Rally keeps his heavy hitters swinging; Brace, Disrupt and Withdraw at the turn that matters.',
    'Count his CP, bait his Brace with a cheap move, then strike; answer with your own Calls.',
    {
      archetype: 'callDriven',
      lead: 'scrapmutt',
      win: ['jaspling'],
      keyMoves: ['bulwark-plating', 'quicksand-trap', 'hollowing-gaze', 'regal-poise'],
      keyCalls: ['rally', 'brace', 'disrupt', 'withdraw'],
    },
  ),
  p(
    'ic-champion-stahl',
    'combo-driven',
    'Every member carries a status or set-up move with its strike: two moves in one turn.',
    'Combos cost both moves’ stamina: Disrupt them, guard the combo turn, and stop the holder first.',
    {
      archetype: 'combo',
      lead: 'sunpray',
      win: ['sparkflue', 'sloethorn'],
      keyMoves: ['drowsy-pollen', 'searing-brand', 'iron-stance', 'calm-focus'],
      keyCombos: [
        'sleepers-bramble',
        'brand-and-lash',
        'rooted-force',
        'clear-lance',
        'baited-dread',
        'muddled-prod',
      ],
      keyCalls: ['focus'],
    },
  ),
];

/** A leader's TrainerPlan, by trainer id (attached in `halls.ts`, `factions.ts`, `championship.ts`). */
export function leaderPlan(trainerId: string): TrainerPlan {
  const lp = IRON_CAPITAL_LEADER_PLANS.find((x) => x.trainerId === trainerId);
  if (!lp) throw new Error(`no leader plan for ${trainerId}`);
  return lp.trainerPlan;
}
