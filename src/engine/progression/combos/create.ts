/**
 * Creating combos and their tier gates (creatures-progression draft §3.8):
 *
 * | Tier | Needs |
 * |---|---|
 * | 1 basic | a predefined recipe; both components in the library at mastery ≥ 1 |
 * | 2 custom | both ≥ 3, made at a facility, named by the player |
 * | 3 conditional / reactive | both ≥ 4, a talent with the reactive combo effect, a trigger |
 * | 4 signature | a final form, both rank 5, a capstone talent with the signature effect; one at a time |
 *
 * Every tier also needs an allowed pair (owner answer M1b: `comboPairProblem`), both
 * components usable by the current form, and no battle or stage lock. A reactive combo fires
 * outside its user's turn, so it cannot hold a charge move (which needs a turn to charge). Combos live on the Kindrel with their own mastery and survive evolution; one whose
 * component the new form cannot use stays owned but cannot be equipped.
 */
import type { ContentDb } from '../../../contracts/content';
import type { MoveId } from '../../../contracts/ids';
import type { Kindrel } from '../../../contracts/kindrel';
import {
  type ComboResolution,
  type ComboTier,
  comboResolutionsFor,
  type PlayerCombo,
  type TriggerSpec,
} from '../../../contracts/move';
import type { TalentNodeDef } from '../../../contracts/talent';
import type { LockReason, Result } from '../../../contracts/ui';
import { isReactiveTrigger } from '../../battle/features/triggers';
import { canUse, type LibraryContext, libraryEntry, loadoutLock } from '../library/library';
import { masteryRank } from '../library/mastery';
import {
  CAPSTONE_TALENT_TIER,
  COMBO_MIN_COMPONENT_RANK,
  COMBO_NAME_MAX,
  COMBO_REACTIVE_TALENT_KIND,
  COMBO_SIGNATURE_TALENT_KIND,
  comboPairProblem,
  MAX_SIGNATURE_COMBOS,
  playerComboId,
} from './rules';

export interface ComboRequest {
  tier: ComboTier;
  components: readonly [MoveId, MoveId];
  /** Required from tier 2 (tier 1 takes the recipe's name). */
  name?: string;
  /** Tier 3: conditional or reactive (default conditional). */
  resolution?: ComboResolution;
  /** Tier 3: what arms it. */
  trigger?: TriggerSpec;
}

export interface ComboContext extends LibraryContext {
  /** True at a facility that creates custom combos (tier 2 and above). */
  atFacility: boolean;
  /** The Kindrel's owned talent nodes, resolved from its talent ids. */
  talents: readonly TalentNodeDef[];
  /**
   * The trainer's class opens the workshop's next tier early (track CLASS: the Combat
   * Specialist's field perk): conditional and reactive combos need no unlocking talent.
   */
  earlyTier?: boolean;
}

type Db = Pick<ContentDb, 'forms' | 'moves' | 'combos'>;

const no = (code: LockReason['code'], text: string): LockReason => ({ code, text });

const hasTalentEffect = (talents: readonly TalentNodeDef[], kind: string, minTier = 1) =>
  talents.some((t) => t.tier >= minTier && t.effects.some((e) => e.kind === kind));

/** Why the Kindrel cannot create this combo, or null when every gate passes. */
export function comboGate(k: Kindrel, req: ComboRequest, ctx: ComboContext, db: Db): LockReason | null {
  const lock = loadoutLock(ctx);
  if (lock) return lock;
  const form = db.forms.get(k.formId);
  if (!form) return no('incompatible', `Unknown form "${k.formId}".`);
  const [a, b] = req.components;
  if (a === b) return no('incompatible', 'A combo needs two different moves.');
  const ma = db.moves.get(a);
  const mb = db.moves.get(b);
  if (!ma || !mb) return no('incompatible', `Unknown move "${!ma ? a : b}".`);
  const pair = comboPairProblem(ma, mb);
  if (pair) return no('incompatible', pair);
  const minRank = COMBO_MIN_COMPONENT_RANK[req.tier];
  for (const m of [ma, mb]) {
    const entry = libraryEntry(k, m.id);
    if (!entry) return no('insufficient', `${m.name} is not in its library.`);
    if (!canUse(form, m)) return no('incompatible', `${form.name} cannot use ${m.name}.`);
    if (masteryRank(entry.masteryPts) < minRank)
      return no('insufficient', `${m.name} needs mastery rank ${minRank}.`);
  }
  if (
    k.combos.some(
      (c) =>
        c.comboId === playerComboId(req.tier, a, b) ||
        (req.tier === 1 && c.components[0] === a && c.components[1] === b && c.tier === 1),
    )
  )
    return no('incompatible', 'It already knows this combo.');

  if (req.tier === 1) {
    if (!basicRecipe(db, a, b)) return no('incompatible', `No basic combo uses ${ma.name} then ${mb.name}.`);
    return null;
  }
  if (!ctx.atFacility) return no('insufficient', 'Combos are created at a training facility.');
  const name = req.name?.trim() ?? '';
  if (name === '' || name.length > COMBO_NAME_MAX)
    return no('incompatible', `Give the combo a name of 1–${COMBO_NAME_MAX} characters.`);
  if (req.tier === 3) {
    if (!ctx.earlyTier && !hasTalentEffect(ctx.talents, COMBO_REACTIVE_TALENT_KIND))
      return no('insufficient', 'Needs a talent that unlocks conditional and reactive combos.');
    if (!req.trigger) return no('incompatible', 'A conditional or reactive combo needs a trigger.');
    const res = req.resolution ?? 'conditional';
    if (!comboResolutionsFor(3).includes(res))
      return no('incompatible', `Tier 3 combos are conditional or reactive.`);
    if (
      (res === 'reactive' || isReactiveTrigger(req.trigger)) &&
      [ma, mb].some((m) => m.tags.includes('charge'))
    )
      return no('incompatible', 'A reactive combo cannot hold a charge move.');
  }
  if (req.tier === 4) {
    if (!form.final) return no('insufficient', 'Signature combos need a final form.');
    if (!hasTalentEffect(ctx.talents, COMBO_SIGNATURE_TALENT_KIND, CAPSTONE_TALENT_TIER))
      return no('insufficient', 'Needs a capstone talent that unlocks a signature combo.');
    if (k.combos.filter((c) => c.tier === 4).length >= MAX_SIGNATURE_COMBOS)
      return no('insufficient', `Only ${MAX_SIGNATURE_COMBOS} signature combo at a time.`);
  }
  return null;
}

function basicRecipe(db: Db, a: MoveId, b: MoveId) {
  for (const c of db.combos.values()) if (c.components[0] === a && c.components[1] === b) return c;
  return undefined;
}

/** Creates the combo (gates as in `comboGate`); it starts at mastery 0 and unequipped. */
export function createCombo(
  k: Kindrel,
  req: ComboRequest,
  ctx: ComboContext,
  db: Db,
): Result<Kindrel, LockReason> {
  const reason = comboGate(k, req, ctx, db);
  if (reason) return { ok: false, error: reason };
  const [a, b] = req.components;
  let combo: PlayerCombo;
  if (req.tier === 1) {
    const recipe = basicRecipe(db, a, b);
    if (!recipe) return { ok: false, error: no('incompatible', 'No such recipe.') };
    combo = { comboId: recipe.id, name: recipe.name, components: [a, b], tier: 1, masteryPts: 0 };
  } else {
    combo = {
      comboId: playerComboId(req.tier, a, b),
      name: (req.name ?? '').trim(),
      components: [a, b],
      tier: req.tier,
      masteryPts: 0,
      ...(req.tier === 3 && req.trigger ? { trigger: req.trigger } : {}),
    };
  }
  return { ok: true, value: { ...k, combos: [...k.combos, combo] } };
}

/** The basic recipes the Kindrel can unlock now and does not own yet. */
export function availableBasicCombos(k: Kindrel, db: Db): PlayerCombo['comboId'][] {
  const ctx: ComboContext = { inBattle: false, stageLocked: false, atFacility: false, talents: [] };
  const out: PlayerCombo['comboId'][] = [];
  for (const c of db.combos.values())
    if (
      !k.combos.some((o) => o.comboId === c.id) &&
      comboGate(k, { tier: 1, components: c.components }, ctx, db) === null
    )
      out.push(c.id);
  return out;
}
