/**
 * The game plans of the Starwell leaders (track LEADERS-starwell; owner decision 2026-12-09,
 * "1+2"): each hall master, the Claim Boss and the champion, with the moves and Calls their plan
 * wants. Data only, the input for LEADERS-CORE's `TrainerPlan` contract.
 *
 * Why the moves are not authored on the team yet: `buildNpcTeam` uses a member's `moves` verbatim
 * from kit tier 2, with no learn-level check. A Starwell leader is level 5–20 at k = 0 and about
 * 200 at k = 4, while these moves are learned from level 1 to 400. One fixed list is either
 * illegal early or far too weak late. The contract this needs: a plan move is equipped only
 * where the built form knows it at the built level, and the level moveset fills the other slots.
 * Until then the teams carry their plan through species, lead order, held items and AI profile
 * (planning/leaders-starwell/PLAN.md §1), and `tests/sim/regions/starwell/plans.test.ts` keeps
 * this file in step with the teams and the learnsets.
 *
 * `moves` are in priority order: the first ones are the plan, the rest are what the member does
 * once its plan move is spent.
 */

export const STARWELL_ARCHETYPES = [
  'stall-walls',
  'speed-control',
  'sleep-status',
  'rain-doubles',
  'burn-attrition',
  'setup-sweeper',
  'pivot-hazards',
  'call-tempo',
] as const;
export type StarwellArchetype = (typeof STARWELL_ARCHETYPES)[number];

export interface PlanMember {
  /** The team member's family (its `family@form` pin dropped). */
  family: string;
  /** What this member does for the plan. */
  job: string;
  /** Plan moves, in priority order; every one is in the family's learnset. */
  moves: readonly string[];
}

export interface LeaderPlan {
  /** The trainer's id without the `starwell-` prefix. */
  trainer: string;
  archetype: StarwellArchetype;
  winCondition: string;
  /** The counter-play the player must find; the hall's trial teaches it. */
  counter: string;
  /** Calls the plan leans on (the AI's Call use is its tier's; this is a hint for `TrainerPlan`). */
  calls?: readonly string[];
  /** In team order. */
  members: readonly PlanMember[];
}

export const STARWELL_LEADER_PLANS: readonly LeaderPlan[] = [
  {
    trainer: 'canyonmouth-master',
    archetype: 'stall-walls',
    winCondition:
      'Physical hits barely scratch the walls, they heal back what does land, and slow Rock hits wear you down.',
    counter:
      'Special attacks and super-effective Grass or Water hits, hard enough to beat the healing; no turns spent on a guarding Kindrel.',
    members: [
      { family: 'hailcub', job: 'guards, then chips', moves: ['hold-fast', 'granite-set', 'shard-scatter'] },
      {
        family: 'outcrag',
        job: 'raises Attack and Defence',
        moves: ['iron-stance', 'battle-cry', 'stare-down'],
      },
      { family: 'fossipinch', job: 'the healing wall', moves: ['steady-breath', 'granite-set'] },
      { family: 'lockantler', job: 'Metal wall', moves: ['plate-up', 'steady-breath', 'burnish'] },
      { family: 'ferrumble', job: 'Metal wall', moves: ['plate-up', 'steady-breath'] },
    ],
  },
  {
    trainer: 'grassreach-master',
    archetype: 'speed-control',
    winCondition:
      'It moves first every turn: your lead is paralysed or slowed, then picked off before it acts.',
    counter:
      'Cure the paralysis (Recover, Clearwater Drops) or switch the slowed Kindrel out; priority moves; a bulky lead.',
    calls: ['focus'],
    members: [
      {
        family: 'gelmoth',
        job: 'paralyses the lead',
        moves: ['numbing-pulse', 'biting-chill', 'glacier-glide'],
      },
      { family: 'ferrumble', job: 'Metal anchor', moves: ['steady-breath', 'burnish'] },
      { family: 'jetwisp', job: 'fast finisher', moves: ['favouring-wind', 'quick-step'] },
      { family: 'lockantler', job: 'Metal anchor', moves: ['burnish', 'glacier-glide', 'steady-breath'] },
      {
        family: 'gristkit',
        job: 'slows and paralyses',
        moves: ['gravity-tug', 'numbing-pulse', 'jolt-dash'],
      },
    ],
  },
  {
    trainer: 'nightwatch-master',
    archetype: 'sleep-status',
    winCondition: 'Half your team sleeps or hits itself while hers attacks freely.',
    counter:
      'Switch a sleeping Kindrel out or cure it, Bell Earring on the lead, knock out the sleeper first.',
    calls: ['disrupt'],
    members: [
      { family: 'hurlbur', job: 'the lead sleeper (Sight Lens)', moves: ['drowsy-pollen', 'sticky-sap'] },
      { family: 'leerpine', job: 'stops set-up, hits sleepers', moves: ['goad', 'sneer', 'drowsy-pollen'] },
      { family: 'gravebat', job: 'confuses', moves: ['lingering-dread', 'steady-breath'] },
      { family: 'irnscute', job: 'stops set-up, hits sleepers', moves: ['goad', 'cheap-shot'] },
      { family: 'hopleaf', job: 'the second sleeper', moves: ['drowsy-pollen', 'silk-snare'] },
    ],
  },
  {
    trainer: 'fogwharf-master',
    archetype: 'rain-doubles',
    winCondition:
      'Rain on turn 1, then two boosted Water and Electric attacks a turn from partners that cover each other.',
    counter:
      'Focus both Kindrels on the rain caller, Grass (resists Water and Electric), Brace the turn the rain lands.',
    calls: ['coordinate', 'brace'],
    members: [
      { family: 'halnip', job: 'calls the rain', moves: ['rain-chant', 'hold-fast'] },
      { family: 'gelmoth', job: 'paralyses the answer', moves: ['numbing-pulse', 'glacier-glide'] },
      { family: 'cymbolt', job: 'Electric striker', moves: ['jolt-dash', 'numbing-pulse'] },
      {
        family: 'galafin',
        job: 'second rain caller, rain striker',
        moves: ['rain-chant', 'undertow', 'star-alignment'],
      },
      { family: 'ebbpinch', job: 'Water striker', moves: ['rain-chant', 'tide-pull', 'undertow'] },
      { family: 'gristkit', job: 'Electric striker', moves: ['numbing-pulse', 'jolt-dash'] },
    ],
  },
  {
    trainer: 'ember-master',
    archetype: 'burn-attrition',
    winCondition: 'Burn halves your physical hits and venom grows each turn, while its own team heals.',
    counter: 'Damp Moss, special attackers (a burn cuts physical hits only), early cures, fast knock-outs.',
    calls: ['rally'],
    members: [
      {
        family: 'charlug',
        job: 'the lead burner (Sight Lens)',
        moves: ['searing-brand', 'steady-breath', 'kindle'],
      },
      { family: 'jadebud', job: 'covers Water and Terra, heals', moves: ['radiant-mend', 'lingering-dread'] },
      { family: 'gnawchick', job: 'venom', moves: ['venom-dose', 'steady-breath'] },
      { family: 'gusherpup', job: 'second burner', moves: ['searing-brand', 'sun-call', 'kindle'] },
      {
        family: 'oasthatch',
        job: 'burner and healer',
        moves: ['searing-brand', 'steady-breath', 'sun-call'],
      },
      { family: 'lampip', job: 'healer', moves: ['radiant-mend', 'steady-breath', 'lumen-ward'] },
    ],
  },
  {
    trainer: 'starwell-master',
    archetype: 'setup-sweeper',
    winCondition:
      'A paralysed lead gives it a free turn; one raise of Special Attack and Defence and its sweepers outlast your special hits.',
    counter:
      'No free turns: hit the set-up Kindrel at once, physically (the raises guard against special hits), or Goad it.',
    members: [
      { family: 'gelmoth', job: 'buys the turn (Sight Lens)', moves: ['numbing-pulse', 'biting-chill'] },
      { family: 'galafin', job: 'sweeper', moves: ['star-alignment', 'steady-breath', 'starfall-rite'] },
      { family: 'lampip', job: 'healer and screen', moves: ['radiant-mend', 'lumen-ward'] },
      {
        family: 'jemscope',
        job: 'stops your set-up, sweeper',
        moves: ['goad', 'star-alignment', 'starfall-rite'],
      },
      { family: 'jotquoll', job: 'sweeper', moves: ['star-alignment', 'steady-breath'] },
      { family: 'chasmole', job: 'sweeper', moves: ['calm-focus', 'dim-thoughts', 'clear-mind'] },
    ],
  },
  {
    trainer: 'claim-boss-moreno',
    archetype: 'pivot-hazards',
    winCondition:
      'He switches to a Kindrel that resists your attack, and once his stakes are down every switch you make costs HP.',
    counter: 'Strong neutral coverage and pressure on the Kindrel that is in; fewer pointless switches.',
    calls: ['withdraw'],
    members: [
      { family: 'lockantler', job: 'Metal pivot', moves: ['plate-up', 'steady-breath'] },
      {
        family: 'gritfluff',
        job: 'lays the stakes, Terra pivot',
        moves: ['jagged-ground', 'quicksand-trap', 'dig-in'],
      },
      { family: 'outcrag', job: 'lays the shards, Rock pivot', moves: ['shard-scatter', 'iron-stance'] },
      { family: 'zincoil', job: 'Bug and Metal pivot', moves: ['jagged-ground', 'plate-up'] },
      { family: 'hearthorn', job: 'burns what switches in', moves: ['searing-brand', 'kindle'] },
    ],
  },
  {
    trainer: 'champion',
    archetype: 'call-tempo',
    winCondition: 'Calls, combos and healing keep her a step ahead in a long battle.',
    counter:
      'Disrupt the charged combo, punish a Brace turn by setting up or switching, and spend your own stamina well.',
    calls: ['brace', 'rally', 'focus', 'disrupt'],
    members: [
      { family: 'jemscope', job: 'special sweeper', moves: ['star-alignment', 'goad'] },
      { family: 'rusefist', job: 'physical sweeper', moves: ['iron-stance', 'second-wind'] },
      { family: 'galafin', job: 'weather and sweeper', moves: ['starfall-rite', 'star-alignment'] },
      { family: 'glimbush', job: 'sweeper', moves: ['star-alignment', 'steady-breath'] },
      { family: 'heedkit', job: 'sweeper', moves: ['star-alignment', 'hold-fast'] },
      { family: 'lampip', job: 'healer', moves: ['radiant-mend', 'lumen-ward'] },
    ],
  },
];
