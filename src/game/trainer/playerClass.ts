/**
 * The player's trainer class (design document §18 v0.36, v0.38, v0.56; §19 v0.37; track CLASS):
 * the primary class, the secondary class with its one granted Call, and the accomplishment
 * facts a battle adds to the ledger. Pure: no Phaser, no window.
 *
 * - The classes ride in the `trainer` save slice as an optional `classes` field next to the
 *   ledger (as the profile does), so old saves load with none chosen.
 * - Changing class is allowed outside battle, subject to the championship lock
 *   (`classSwitchAllowed`); mastery is derived from the ledger, so it is kept per class.
 * - The secondary class needs trainer rank `SECONDARY_CLASS_MIN_RANK`.
 */
import type { BattleResult, SideId } from '../../contracts/battle';
import type { ContentDb } from '../../contracts/content';
import { type CallId, type ClassId, CONTENT_ID_PATTERN } from '../../contracts/ids';
import type { Kindrel } from '../../contracts/kindrel';
import type { AccomplishmentLedger, TrainerClassDef } from '../../contracts/trainer';
import type { ChampionshipState } from '../../engine/competition/championship';
import { offeredNodes } from '../../engine/progression/talents/rules';
import {
  type ClassSwitchMoment,
  classSwitchAllowed,
  SECONDARY_CLASS_MIN_RANK,
  type SecondaryGrant,
  secondaryGrant,
} from '../../engine/trainers/classes';
import { trainerRank } from '../../engine/trainers/ledger';

/** The player's class choices. */
export interface PlayerClasses {
  primary: ClassId | null;
  secondary: ClassId | null;
  /** The secondary class's one enhanced Call the player took (with the secondary). */
  secondaryCall: CallId | null;
  /**
   * The Kindrel the Beastmaster's extra tier-4 talent allowance applies to (GDD C25: "one
   * designated Kindrel"); absent in saves written before it.
   */
  designated?: string | null;
}

export const NO_CLASSES: Readonly<PlayerClasses> = Object.freeze({
  primary: null,
  secondary: null,
  secondaryCall: null,
});

const idOrNull = (x: unknown) => x === null || (typeof x === 'string' && CONTENT_ID_PATTERN.test(x));

export function isPlayerClasses(x: unknown): x is PlayerClasses {
  const c = x as PlayerClasses | null;
  return (
    typeof c === 'object' &&
    c !== null &&
    idOrNull(c.primary) &&
    idOrNull(c.secondary) &&
    idOrNull(c.secondaryCall) &&
    (c.secondary === null) === (c.secondaryCall === null) &&
    (c.secondary === null || c.secondary !== c.primary) &&
    (c.designated === undefined || c.designated === null || typeof c.designated === 'string')
  );
}

/** What each class means for the player, in one line (UI text). */
export const CLASS_BLURBS: Readonly<Record<string, string>> = Object.freeze({
  tactician: 'Reads the battle and switches well: a Withdrawn Kindrel may still use a light move.',
  beastmaster: 'Raises strong Kindrels: Rally restores more stamina, and evolutions earn mastery.',
  'combat-specialist': 'Builds combos: combos cost less stamina, and Focus also powers up the move.',
  naturalist: 'Knows the wild: weather and terrain last longer, and captures succeed more often.',
  artificer:
    'Works with gear: one more item use per battle, cheaper Disrupt and orbs, a stronger Recover, more catalysts from digging.',
  warden:
    'Protects the team: defensive moves cost less stamina, Brace guards both actives, and battle hazards do no harm.',
});

export class PlayerClassError extends Error {
  override name = 'PlayerClassError';
}

/**
 * Where the player stands for a class change: in battle, inside a championship (the region's
 * championship under way), or in the field.
 */
export function switchMoment(
  inBattle: boolean,
  championship: ChampionshipState | undefined,
): ClassSwitchMoment {
  if (inBattle) return { kind: 'battle' };
  const s = championship;
  if (s && (s.stage === 'bracket' || s.stage === 'council' || s.stage === 'finalStage'))
    return {
      kind: 'championship',
      stage: s.stage,
      battlesInStage: s.stage === 'council' ? s.councilIndex : s.stage === 'finalStage' ? s.finalIndex : 0,
    };
  return { kind: 'field' };
}

/** Why the class cannot change now, or null. */
export function classLockReason(m: ClassSwitchMoment): string | null {
  if (classSwitchAllowed(m)) return null;
  return m.kind === 'battle'
    ? 'Classes cannot change during a battle.'
    : 'Classes are locked until this championship stage is over.';
}

/** The choices with a new primary class (a secondary of the same class is dropped). */
export function withPrimary(c: PlayerClasses, id: ClassId): PlayerClasses {
  return c.secondary === id ? { primary: id, secondary: null, secondaryCall: null } : { ...c, primary: id };
}

/** The choices with a new secondary class and its Call; throws when the rules refuse it. */
export function withSecondary(
  c: PlayerClasses,
  def: TrainerClassDef,
  call: CallId,
  ledger: AccomplishmentLedger,
): PlayerClasses {
  if (!c.primary) throw new PlayerClassError('choose a primary class first');
  secondaryGrant(c.primary, def, call, trainerRank(ledger));
  return { ...c, secondary: def.id, secondaryCall: call };
}

/** True once the secondary class may be chosen. */
export function secondaryUnlocked(ledger: AccomplishmentLedger): boolean {
  return trainerRank(ledger) >= SECONDARY_CLASS_MIN_RANK;
}

/** The secondary class's grant for battle, or undefined when there is none (or it is invalid). */
export function secondaryGrantOf(
  c: PlayerClasses,
  classes: ReadonlyMap<ClassId, TrainerClassDef>,
  ledger: AccomplishmentLedger,
): SecondaryGrant | undefined {
  if (!c.primary || !c.secondary || !c.secondaryCall) return undefined;
  const def = classes.get(c.secondary);
  if (!def || !secondaryUnlocked(ledger)) return undefined;
  try {
    return secondaryGrant(c.primary, def, c.secondaryCall, trainerRank(ledger));
  } catch {
    return undefined;
  }
}

/** The Calls a class set enhances: the primary's, then the secondary's one granted Call. */
export function enhancedCallsOf(c: PlayerClasses, classes: ReadonlyMap<ClassId, TrainerClassDef>): CallId[] {
  const out = [...((c.primary && classes.get(c.primary)?.enhancedCalls) || [])];
  if (c.secondaryCall && !out.includes(c.secondaryCall)) out.push(c.secondaryCall);
  return out;
}

/**
 * The facts of one battle for the ledger (stats on `battleWin` and `hallWin`, read by the class
 * mastery rules): the Calls the side made, its combos, and how many of its Kindrels fainted.
 */
export function battleFacts(result: BattleResult, side: SideId = 0): Record<string, number> {
  const count = (id: string) => result.perSide[side].callsUsed.filter((c) => c === id).length;
  let combos = 0;
  let fainted = 0;
  for (const k of result.perKindrel) {
    if (k.side !== side) continue;
    for (const c of k.comboUses) combos += c.count;
    if (k.fainted) fainted++;
  }
  return {
    withdraws: count('withdraw'),
    rallies: count('rally'),
    braces: count('brace'),
    disrupts: count('disrupt'),
    recovers: count('recover'),
    combos,
    fainted,
  };
}

/** How many tier-4 talent nodes a Kindrel owns (the Beastmaster's allowance counts them). */
export function tier4Owned(
  k: Pick<Kindrel, 'formId' | 'talents'>,
  db: Pick<ContentDb, 'forms' | 'archetypes'>,
): number {
  const form = db.forms.get(k.formId);
  if (!form) return 0;
  const offered = offeredNodes(db, form);
  return k.talents.filter((id) => offered.get(id)?.node.tier === 4).length;
}
