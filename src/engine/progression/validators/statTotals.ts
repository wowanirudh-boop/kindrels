/** Base stat bands and evolution gains (design document §12). */
import type { ContentDb } from '../../../contracts/content';
import { type FormDef, STAT_KEYS } from '../../../contracts/form';
import { baseTotal } from '../stats/stats';
import { stagesBelow } from './evolutionGraph';
import type { CatalogIssue } from './issues';

export type LineKind = 'single' | 'two-stage' | 'three-stage' | 'legendary';

/** Legacy generation bands, kept to reproduce existing forms' totals. */
export const STAT_TOTAL_BANDS: Readonly<Record<LineKind, readonly (readonly [number, number])[]>> =
  Object.freeze({
    single: [[450, 540]],
    'two-stage': [
      [320, 380],
      [480, 540],
    ],
    'three-stage': [
      [280, 340],
      [400, 460],
      [500, 560],
    ],
    legendary: [[580, 680]],
  });

/** Inclusive base stat totals for each stage (v0.83). */
export const V083_STAT_TOTAL_BANDS = {
  regular: [
    [280, 340],
    [400, 460],
    [500, 549],
  ],
  legendary: [
    [320, 360],
    [440, 490],
    [580, 680],
  ],
} as const;

export const MIN_BASE_STAT = 20;
export const MAX_BASE_STAT = 180;
export const MAX_LEGENDARY_BASE_STAT = 200;
/**
 * Owner decision v0.77 (design document §12): every final form except a legendary totals 500–549,
 * so no fully evolved Kindrel is unviable. Intermediate forms keep their stage bands.
 */
export const FINAL_TOTAL_BAND: readonly [number, number] = [500, 549];
/** v0.77: what a generated final total below the band gains (the lift the catalog was given). */
export const FINAL_TOTAL_LIFT = 36;

/** A final non-legendary form's total, lifted into `FINAL_TOTAL_BAND` (v0.77). */
export function liftFinalTotal(total: number): number {
  return total < FINAL_TOTAL_BAND[0]
    ? Math.min(FINAL_TOTAL_BAND[1], Math.max(FINAL_TOTAL_BAND[0], total + FINAL_TOTAL_LIFT))
    : Math.min(FINAL_TOTAL_BAND[1], total);
}

/** The least a child's base total exceeds its parent's (v0.26). */
export const MIN_EVOLUTION_TOTAL_GAIN = 60;

const LINE_KINDS: readonly LineKind[] = ['single', 'two-stage', 'three-stage'];

function legacyBand(form: FormDef, forms: Pick<ContentDb, 'forms'>['forms']) {
  const lineLength = form.stage + stagesBelow(forms, form.id);
  const kind = form.legendary ? 'legendary' : LINE_KINDS[lineLength - 1];
  const range = kind ? STAT_TOTAL_BANDS[kind][form.legendary ? 0 : form.stage - 1] : undefined;
  if (!range || form.legendary || form.evolutions.length !== 0) return range;
  return [Math.max(range[0], FINAL_TOTAL_BAND[0]), Math.min(range[1], FINAL_TOTAL_BAND[1])] as const;
}

export function validateStatTotals(
  db: Pick<ContentDb, 'forms'>,
  threeStageProgression = true,
): CatalogIssue[] {
  const issues: CatalogIssue[] = [];
  for (const form of db.forms.values()) {
    const max = form.legendary ? MAX_LEGENDARY_BASE_STAT : MAX_BASE_STAT;
    for (const key of STAT_KEYS) {
      const v = form.base[key];
      if (!Number.isInteger(v) || v < MIN_BASE_STAT || v > max)
        issues.push({
          code: 'stat-out-of-range',
          formId: form.id,
          message: `${form.id} base ${key} ${v} is outside ${MIN_BASE_STAT}–${max}`,
        });
    }

    const total = baseTotal(form.base);
    const kind = form.legendary ? 'legendary' : 'regular';
    const range = threeStageProgression
      ? V083_STAT_TOTAL_BANDS[kind][form.stage - 1]
      : legacyBand(form, db.forms);
    if (!range)
      issues.push({
        code: 'total-out-of-band',
        formId: form.id,
        message: `${form.id} has no base stat band for ${kind} stage ${form.stage}`,
      });
    else if (total < range[0] || total > range[1])
      issues.push({
        code: 'total-out-of-band',
        formId: form.id,
        message: `${form.id} base total ${total} is outside ${range[0]}–${range[1]} (${kind}, stage ${form.stage})`,
      });

    if (threeStageProgression) {
      const weakAttack = form.base.atk <= form.base.spa ? 'atk' : 'spa';
      if (STAT_KEYS.some((key) => key !== weakAttack && form.base[weakAttack] >= form.base[key]))
        issues.push({
          code: 'attack-not-specialised',
          formId: form.id,
          message: `${form.id} base ${weakAttack} must be strictly below every other base stat`,
        });
    }

    for (const edge of form.evolutions) {
      const child = db.forms.get(edge.to);
      if (!child) continue;
      const childTotal = baseTotal(child.base);
      if (childTotal < total + MIN_EVOLUTION_TOTAL_GAIN)
        issues.push({
          code: 'evolution-total-gain',
          formId: child.id,
          message: `${child.id} total ${childTotal} is less than ${form.id} total ${total} + ${MIN_EVOLUTION_TOTAL_GAIN}`,
        });
    }
  }
  return issues;
}
