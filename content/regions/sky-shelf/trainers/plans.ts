/**
 * Each Sky Shelf leader's game plan, as data (track LEADERS-sky-shelf; owner decision 2026-12-09,
 * "1+2"). The plans live in the teams themselves (authored moves, items, AI profile and order);
 * this table names them so tests, the trials and planning/leaders-sky-shelf/PLAN.md agree, and so
 * LEADERS-CORE's TrainerPlan contract can adopt them when it lands.
 */

/** The archetypes the owner listed. */
export const PLAN_ARCHETYPES = [
  'weather',
  'entryHazards',
  'setupSweeper',
  'stallStatus',
  'doublesSynergy',
  'speedControl',
  'pivoting',
  'callDriven',
  'comboDriven',
] as const;
export type PlanArchetype = (typeof PLAN_ARCHETYPES)[number];

export interface LeaderPlan {
  trainerId: string;
  archetype: PlanArchetype;
  /** The member who starts the plan (index into the team, usually the lead). */
  starter: number;
  /** The moves that carry the plan; every one appears on some member. */
  keyMoves: readonly string[];
  winCondition: string;
  counter: string;
}

export const SKY_SHELF_LEADER_PLANS: readonly LeaderPlan[] = [
  {
    trainerId: 'sky-shelf-master-orla',
    archetype: 'weather',
    starter: 0,
    keyMoves: ['starfall-rite'],
    winCondition: 'Starfall Rite: five turns of astra hits at ×1.3 sweep a team that trades blows.',
    counter: 'Count five turns: guard or Brace through them, or bring an astra resister.',
  },
  {
    trainerId: 'sky-shelf-master-ilka',
    archetype: 'speedControl',
    starter: 0,
    keyMoves: ['favouring-wind'],
    winCondition: 'Favouring Wind: four turns at double Speed, so the player never acts first.',
    counter: 'Priority moves still go first; guard or Brace until the wind drops.',
  },
  {
    trainerId: 'sky-shelf-master-aldo',
    archetype: 'setupSweeper',
    starter: 0,
    keyMoves: ['bulwark-plating', 'calm-focus'],
    winCondition: 'A Bulwark screen, then Calm Focus boosts behind it, then a sweep.',
    counter: 'Hit the booster before its second boost, or Disrupt it; never race its boosts.',
  },
  {
    trainerId: 'sky-shelf-master-marit',
    archetype: 'comboDriven',
    starter: 0,
    keyMoves: ['storm-call'],
    winCondition: 'Two allies fire one combo each turn at one target.',
    counter: 'Put both attacks on one half of the pair; Brace the target; Disrupt the setter.',
  },
  {
    trainerId: 'sky-shelf-master-wyn',
    archetype: 'pivoting',
    starter: 0,
    keyMoves: ['plate-up', 'bulwark-plating'],
    winCondition: 'A metal dragon takes the predicted hit, then a dragon strikes on the switch.',
    counter: 'Read the pair: Analyse, then a move that hurts both halves; punish the switch.',
  },
  {
    trainerId: 'sky-shelf-asc-provost-liesl',
    archetype: 'stallStatus',
    starter: 0,
    keyMoves: ['venom-dose', 'drowsy-pollen'],
    winCondition: 'Venom and sleep the player never cures, while her Kindrels heal.',
    counter: 'Recover (the Call cures), switch out of a lost matchup, carry a status-proof answer.',
  },
  {
    trainerId: 'sky-shelf-asc-strand',
    archetype: 'callDriven',
    starter: 0,
    keyMoves: [],
    winCondition: 'Calls tilt every exchange: Brace on the expected hit, Disrupt on setup.',
    counter: 'Spend his Call points: bait the Brace, keep your own Calls for the turn that matters.',
  },
  {
    trainerId: 'sky-shelf-dom-captain-brask',
    archetype: 'doublesSynergy',
    starter: 0,
    keyMoves: ['storm-call'],
    winCondition: 'A storm setter beside an electric partner: storm-sure electric hits on both foes.',
    counter: 'Knock out the setter first, or out-wait the storm; spread damage loses to focus.',
  },
  {
    trainerId: 'sky-shelf-champion-aurel',
    archetype: 'entryHazards',
    starter: 0,
    keyMoves: ['shard-scatter'],
    winCondition: 'Shards first, then a team that forces switches: every switch-in bleeds.',
    counter: 'Switch less and lead strong: knock out the setter, then trade one for one.',
  },
];
