/**
 * Battle-feature numbers and switches (combat draft §3.9, §7 D15; REVIEW.md C14, P6; owner
 * answers M1b and M1c). Every tunable choice is a named constant here.
 */
import type { SideId } from '../../../contracts/battle';
import { REACTIVE_TRIGGERS, type ReactiveTrigger } from './triggers';

/*
 * Combos (owner answer M1b, 2026-12-07; it replaces the windup mode). A combo is one action:
 * both components resolve at full power, the stamina cost is the sum of both, and the combo
 * acts at the higher of its components' priorities. A support or status component resolves
 * before the attack; two attacks resolve in recipe order. There is no windup and no recovery
 * turn. The pairing limits live with the other combo rules (`progression/combos/rules`).
 */

/**
 * The repeat rule: after a Kindrel uses a combo it cannot use that same combo for this many
 * turns (1: not two turns in a row). Other combos stay open.
 */
export const COMBO_REPEAT_LOCK_TURNS = 1;

/**
 * Charge moves (tag `charge`): the extra turns a charge move spends charging before it
 * resolves. A combo with a charge component charges the same way (its only extra turns).
 */
export const CHARGE_TURNS = 1;
/**
 * An `interrupt` move that hits a charging Kindrel, or Disrupt, breaks the charge: the move
 * or combo is lost and its user pays its cost divided by this, rounded up.
 */
export const CHARGE_INTERRUPT_COST_DIVISOR = 2;

/** What a reaction Call (or a reactive combo) may be armed on (`./triggers`). */
export const REACTION_TRIGGERS = REACTIVE_TRIGGERS;
export type ReactionTrigger = ReactiveTrigger;

/**
 * A tier-3 conditional combo whose condition holds when it resolves costs this share of its
 * stamina cost (rounded); otherwise it is a plain combo (track T13c; it used to hit harder).
 * Smart-tier mirror runs: 0.8 wins 59% against the same pair as a plain combo (1.0: 53%,
 * 0.6: 56%; 80 battles each).
 */
export const CONDITIONAL_COMBO_COST_MUL = 0.8;
/**
 * A tier-3 reactive combo costs this share of its stamina cost (rounded) when its trigger
 * fires; it is paid only then (track T13c). Smart-tier mirror runs: about 30% against the
 * same pair as a plain combo whatever the share (1.0, 0.8, 0.6): it gives up its user's own
 * action, so cost is not what holds it back.
 */
export const REACTIVE_COMBO_COST_MUL = 0.8;

/**
 * Coordinate's cooperative combo (doubles): when one ally's move and then the other ally's
 * move form a known combo, the second move hits ×this and the combo's effects apply; the
 * +15% fallback does not stack with it (tracks T13b, T13c; low balance confidence). Its two
 * moves were always full power, so the owner's combo rules do not change it much: it moves
 * from 1.3 to 1.2, just above the fallback (below it, a recipe without effects would be worse
 * than no recipe). The AI tiers never called Coordinate in T13c's doubles runs, so no
 * simulation measured it.
 */
export const COOP_COMBO_POWER_MUL = 1.2;

/**
 * D15 (updated by owner decision v0.81), running from a wild battle: certain when the runner is
 * at least as fast as every foe on the field, else 75% plus 25% per earlier attempt in this battle.
 */
export const RUN_BASE_PCT = 75;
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
