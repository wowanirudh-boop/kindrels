/**
 * Battle-feature numbers and switches (combat draft §3.9, §7 D15; REVIEW.md C14, P6). Every
 * owner-gated choice is a named constant here, so the owner's answer is a one-line change.
 */
import type { SideId } from '../../../contracts/battle';
import { COMBO_POWER_MUL } from '../../progression/combos/rules';
import { REACTIVE_TRIGGERS, type ReactiveTrigger } from './triggers';

/**
 * Gate M1b, combo resolution. Only the recommended mode is built: `windup`, one action with a
 * public windup, each component at ×0.7 (1.4× in total), interruptible, then a recovery turn.
 */
export const COMBO_RESOLUTION_MODES = ['windup'] as const;
export type ComboResolutionMode = (typeof COMBO_RESOLUTION_MODES)[number];
export const COMBO_RESOLUTION: ComboResolutionMode = 'windup';

/** Each component's power inside a combo (one definition: progression's combo rules, REVIEW N3). */
export { COMBO_POWER_MUL };

/** A combo's priority is the lower of its components' priorities minus this. */
export const COMBO_PRIORITY_PENALTY = 1;
/** An interrupted combo still costs its cost divided by this, rounded up. */
export const COMBO_INTERRUPT_COST_DIVISOR = 2;
/** Turns after a combo during which its user gets no regeneration and cannot start another. */
export const COMBO_RECOVERY_TURNS = 1;

/** What a reaction Call (or a reactive combo) may be armed on (`./triggers`). */
export const REACTION_TRIGGERS = REACTIVE_TRIGGERS;
export type ReactionTrigger = ReactiveTrigger;

/**
 * A tier-3 conditional combo whose condition holds when it resolves: each component at this
 * power instead of ×0.7 (track T13b; low balance confidence). Otherwise it resolves as a plain
 * combo.
 */
export const CONDITIONAL_COMBO_POWER_MUL = 0.85;

/**
 * Coordinate's cooperative combo (doubles): when one ally's move and then the other ally's
 * move form a known combo, the second move hits ×this and the combo's effects apply; the
 * +15% fallback does not stack with it (track T13b; low balance confidence).
 */
export const COOP_COMBO_POWER_MUL = 1.3;

/**
 * D15, running from a wild battle: certain when the runner is faster than every foe on the
 * field, else 50% plus 25% per earlier attempt in this battle.
 */
export const RUN_BASE_PCT = 50;
export const RUN_STEP_PCT = 25;

/**
 * The side `BattleRules.actionsPerTurn` applies to when no side sets its own
 * `SideSetup.actionsPerTurn`: by convention the foe side (1) is the boss.
 */
export const BOSS_SIDE: SideId = 1;
/** Highest `actionsPerTurn` the engine accepts. */
export const MAX_ACTIONS_PER_TURN = 3;

/** The side a `survive` objective is for when it names none. */
export const SURVIVE_SIDE: SideId = 0;

/** Item kinds usable from the bag in battle (orbs go through capture). */
export const BATTLE_ITEM_KINDS = ['healing'] as const;
