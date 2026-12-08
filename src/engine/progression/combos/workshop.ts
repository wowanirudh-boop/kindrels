/**
 * The combo workshop (design document §15 v0.33, v0.56; track gap-combos): what a Kindrel can
 * create next at each step of the progression, and why a step is still closed.
 *
 * | Step | Combo tier | Where | Opens when |
 * |---|---|---|---|
 * | basic | 1 | anywhere outside battle | a predefined recipe's two moves are in the library at rank ≥ 1 |
 * | custom | 2 | the combo workshop | two library moves at rank ≥ 3 make an allowed pair |
 * | reactive | 3 | the combo workshop | as custom at rank ≥ 4, plus a talent with the reactive combo effect |
 * | signature | 4 | the combo workshop | a final form, both moves rank 5, a capstone talent; one at a time |
 *
 * Every gate is `comboGate` (./create); this module only enumerates the pairs and explains a
 * closed step, so the screens and the tests read the same rules.
 */
import type { ContentDb } from '../../../contracts/content';
import type { MoveId } from '../../../contracts/ids';
import type { Kindrel } from '../../../contracts/kindrel';
import type { ComboTier, TriggerSpec } from '../../../contracts/move';
import type { TalentNodeDef } from '../../../contracts/talent';
import type { LockReason } from '../../../contracts/ui';
import { formTalentNodes } from '../kindrel/create';
import { masteryRank } from '../library/mastery';
import { type ComboContext, comboGate } from './create';
import {
  CAPSTONE_TALENT_TIER,
  COMBO_MIN_COMPONENT_RANK,
  COMBO_REACTIVE_TALENT_KIND,
  COMBO_SIGNATURE_TALENT_KIND,
  MAX_SIGNATURE_COMBOS,
} from './rules';

type Db = Pick<ContentDb, 'forms' | 'moves' | 'combos'>;

/** The four steps of the progression, in order. */
export const COMBO_STEPS = ['basic', 'custom', 'reactive', 'signature'] as const;
export type ComboStep = (typeof COMBO_STEPS)[number];

export const STEP_TIER: Readonly<Record<ComboStep, ComboTier>> = Object.freeze({
  basic: 1,
  custom: 2,
  reactive: 3,
  signature: 4,
});

/**
 * The triggers the workshop offers for a tier-3 combo: the four reactive events and two
 * conditions with fixed parameters (minor decision, gap-combos: the engine accepts more, the
 * screen offers the ones a player can read at a glance).
 */
export const WORKSHOP_TRIGGERS: readonly { id: string; label: string; trigger: TriggerSpec }[] =
  Object.freeze([
    { id: 'hit', label: 'When it is hit', trigger: { on: 'hit' } },
    { id: 'allyHit', label: 'When its ally is hit', trigger: { on: 'allyHit' } },
    { id: 'foeCharge', label: 'When a foe starts charging', trigger: { on: 'foeCharge' } },
    { id: 'foeSwitchIn', label: 'When a foe switches in', trigger: { on: 'foeSwitchIn' } },
    { id: 'foeStatus', label: 'If the foe has a status', trigger: { on: 'foeStatus' } },
    { id: 'userHpBelow', label: 'If its HP is below half', trigger: { on: 'userHpBelow', pct: 50 } },
  ]);

/** The talent nodes a Kindrel owns, as the combo gates read them. */
export function ownedTalentNodes(
  k: Pick<Kindrel, 'formId' | 'talents'>,
  db: Pick<ContentDb, 'forms' | 'archetypes'>,
): TalentNodeDef[] {
  const form = db.forms.get(k.formId);
  if (!form) return [];
  const nodes = formTalentNodes(db, form);
  const out: TalentNodeDef[] = [];
  for (const id of k.talents) {
    const n = nodes.get(id);
    if (n) out.push(n);
  }
  return out;
}

/** A placeholder name and trigger so that the enumeration tests every other gate. */
const PROBE_NAME = 'probe';
const PROBE_TRIGGER: TriggerSpec = { on: 'userHpBelow', pct: 50 };

/**
 * The ordered pairs of library moves the Kindrel can turn into a combo of this step now
 * (every gate of `comboGate` passes with a valid name and trigger).
 */
export function comboCandidates(k: Kindrel, step: ComboStep, ctx: ComboContext, db: Db): [MoveId, MoveId][] {
  const tier = STEP_TIER[step];
  if (tier === 1) {
    const out: [MoveId, MoveId][] = [];
    for (const c of db.combos.values())
      if (comboGate(k, { tier, components: c.components }, ctx, db) === null) out.push([...c.components]);
    return out;
  }
  const minRank = COMBO_MIN_COMPONENT_RANK[tier];
  const ids = k.library.filter((e) => masteryRank(e.masteryPts) >= minRank).map((e) => e.moveId);
  const out: [MoveId, MoveId][] = [];
  for (const a of ids)
    for (const b of ids) {
      if (a === b) continue;
      const req = {
        tier,
        components: [a, b] as [MoveId, MoveId],
        name: PROBE_NAME,
        ...(tier === 3 ? { trigger: PROBE_TRIGGER, resolution: 'conditional' as const } : {}),
      };
      if (comboGate(k, req, ctx, db) === null) out.push([a, b]);
    }
  return out;
}

const no = (code: LockReason['code'], text: string): LockReason => ({ code, text });

/**
 * Why a step offers nothing to create now, or null when it has at least one candidate. The
 * reason names the first missing requirement in the order a player meets them.
 */
export function comboStepLock(k: Kindrel, step: ComboStep, ctx: ComboContext, db: Db): LockReason | null {
  if (ctx.inBattle) return no('inBattle', 'Combos cannot be created during a battle.');
  if (comboCandidates(k, step, ctx, db).length > 0) return null;
  const tier = STEP_TIER[step];
  const rank = COMBO_MIN_COMPONENT_RANK[tier];
  if (step === 'basic')
    return no(
      'insufficient',
      `No new basic combo yet: one opens when both moves of a recipe reach mastery rank ${rank} in battle.`,
    );
  if (!ctx.atFacility)
    return no('insufficient', 'Custom combos are created at a combo workshop (in a mending house).');
  const form = db.forms.get(k.formId);
  const has = (kind: string, minTier = 1) =>
    ctx.talents.some((t) => t.tier >= minTier && t.effects.some((e) => e.kind === kind));
  if (step === 'reactive' && !ctx.earlyTier && !has(COMBO_REACTIVE_TALENT_KIND))
    return no('insufficient', 'Needs a talent that unlocks conditional and reactive combos.');
  if (step === 'signature') {
    if (!form?.final) return no('insufficient', 'Signature combos need a final form.');
    if (!has(COMBO_SIGNATURE_TALENT_KIND, CAPSTONE_TALENT_TIER))
      return no('insufficient', 'Needs a capstone talent that unlocks a signature combo.');
    if (k.combos.filter((c) => c.tier === 4).length >= MAX_SIGNATURE_COMBOS)
      return no('insufficient', `Only ${MAX_SIGNATURE_COMBOS} signature combo at a time.`);
  }
  return no('insufficient', `Needs two moves at mastery rank ${rank} that make an allowed pair.`);
}
