/**
 * The Tidewater leaders' game plans (track LEADERS-tidewater, on LEADERS-CORE's `TrainerPlan`
 * contract). Owner decision 2026-12-09 ("1+2"): every hall master, the faction lieutenant and the
 * champion has a distinct plan, and each hall's trial (`../world/hall-trials.ts`) teaches its
 * counter. The halls use six different archetypes. The key moves are pinned in each team's
 * authored moves (`./halls.ts`, `./factions.ts`, `./championship.ts`), every one legal for its
 * member at the level it is built at (`tests/sim/regions/tidewater/leaders.test.ts`).
 * Measurements: planning/leaders-tidewater/STATUS.md.
 */
import type { CallId, ComboId, FamilyId, MoveId } from '../../../../src/contracts/ids';
import type { PlanArchetype, PlanSwitchRule, TrainerPlan } from '../../../../src/contracts/trainer';

interface PlanSpec {
  archetype: PlanArchetype;
  lead?: string;
  winCondition?: string[];
  keyMoves?: string[];
  setupStages?: number;
  switchRule?: PlanSwitchRule;
  keyCalls?: string[];
  keyCombos?: string[];
  counter: string;
}

const plan = (p: PlanSpec): TrainerPlan => ({
  archetype: p.archetype,
  ...(p.lead ? { lead: p.lead as FamilyId } : {}),
  ...(p.winCondition ? { winCondition: p.winCondition.map((f) => f as FamilyId) } : {}),
  ...(p.keyMoves ? { keyMoves: p.keyMoves.map((m) => m as MoveId) } : {}),
  ...(p.setupStages !== undefined ? { setupStages: p.setupStages } : {}),
  ...(p.switchRule ? { switchRule: p.switchRule } : {}),
  ...(p.keyCalls ? { keyCalls: p.keyCalls.map((c) => c as CallId) } : {}),
  ...(p.keyCombos ? { keyCombos: p.keyCombos.map((c) => c as ComboId) } : {}),
  counter: p.counter,
});

/** The plans, by trainer id. */
export const TIDEWATER_LEADER_PLANS = {
  /** Hall 1, Stiltmoor: the tide pulls you under. */
  garrow: plan({
    archetype: 'speedControl',
    lead: 'bullfry',
    winCondition: ['nookfern'],
    keyMoves: ['tide-pull', 'sticky-sap', 'burnish'],
    setupStages: 1,
    counter: 'A slowed Kindrel that switches out drops the pull: switch, and come back fresh.',
  }),
  /** Hall 2, Upriver Mill (doubles): one holds fast, one strikes. */
  vane: plan({
    archetype: 'doublesSynergy',
    lead: 'bullfry',
    winCondition: ['charlug'],
    keyMoves: ['hold-fast', 'kindle', 'gentle-glow', 'stare-down'],
    setupStages: 1,
    counter: 'Aim both attacks at the partner who is not guarding.',
  }),
  /** Hall 3, Lantern Market: the barges move. */
  pask: plan({
    archetype: 'pivot',
    lead: 'cymbolt',
    keyMoves: ['static-hum', 'hold-fast'],
    switchRule: 'pivot',
    counter: 'Do not stand in front of the sparks: pivot to a Kindrel they cannot hurt, then hit back.',
  }),
  /** Hall 4, Saltreach: salt takes a season. */
  quayle: plan({
    archetype: 'stall',
    lead: 'spurbrawl',
    keyMoves: ['venom-prick', 'bile-spit', 'hold-fast', 'silk-snare'],
    switchRule: 'stay',
    counter: 'Recover clears the poison; a small move into the guard, the big one after.',
  }),
  /** Hall 5, Headwater: the weir holds, on Rally and Recover. */
  kerrow: plan({
    archetype: 'callDriven',
    lead: 'jamkit',
    keyMoves: ['hold-fast', 'stare-down', 'biting-chill'],
    keyCalls: ['rally', 'recover'],
    counter: 'Pace your stamina: never spend the big move into a likely guard, and switch out of the drops.',
  }),
  /** Hall 6, Cinderfen: the slow boil. */
  wickett: plan({
    archetype: 'setupSweeper',
    lead: 'oasthatch',
    winCondition: ['ruckspur'],
    keyMoves: ['battle-cry', 'gentle-glow', 'ash-cloud', 'dim-thoughts', 'hold-fast'],
    setupStages: 2,
    switchRule: 'preserveWinCondition',
    counter: 'Hit the Kindrel that is getting stronger the turn it boosts; switch out of the drops first.',
  }),
  /** Faction lieutenant Bram Teague: muddy the water. */
  teague: plan({
    archetype: 'speedControl',
    lead: 'tarnewtle',
    winCondition: ['nimbdip'],
    keyMoves: ['buffeting-wind', 'foul-mist', 'tide-pull', 'venom-prick', 'hold-fast'],
    keyCalls: ['disrupt'],
    counter: 'Switch to clear the drops, and knock out the disrupter before the poisoner.',
  }),
  /** Champion Mariel Sallow: the delta exam. */
  sallow: plan({
    archetype: 'combo',
    lead: 'boughkin',
    winCondition: ['brawlkin'],
    keyMoves: ['hold-fast', 'gentle-glow', 'battle-cry', 'kindle', 'sticky-sap'],
    setupStages: 2,
    keyCalls: ['brace', 'focus'],
    counter: 'Every hall’s lesson, member by member: switch out of drops, hit the booster, pace into guards.',
  }),
} as const;
