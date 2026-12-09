/**
 * Base stat bands (creatures-progression draft §3.1; design document §12 v0.26). Confidence
 * medium: the ranges are validator bands the pacing simulation may retune.
 *
 * A form's kind comes from its line: the stage count of the longest line through it (its
 * stage plus the most stages below it), or `legendary`. Each stat is 20–180 (legendary up
 * to 200), each total lies in its stage's range, and every evolution adds at least 60 to
 * the total (individual stats may fall).
 */
import type { ContentDb } from '../../../contracts/content';
import { STAT_KEYS } from '../../../contracts/form';
import { baseTotal } from '../stats/stats';
import { stagesBelow } from './evolutionGraph';
import type { CatalogIssue } from './issues';

export type LineKind = 'single' | 'two-stage' | 'three-stage' | 'legendary';

/** Inclusive [min, max] base stat totals per stage, by line kind. */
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

export function validateStatTotals(db: Pick<ContentDb, 'forms'>): CatalogIssue[] {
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
    const lineLength = form.stage + stagesBelow(db.forms, form.id);
    const kind: LineKind | undefined = form.legendary ? 'legendary' : LINE_KINDS[lineLength - 1];
    const range = kind ? STAT_TOTAL_BANDS[kind][kind === 'legendary' ? 0 : form.stage - 1] : undefined;
    if (!range)
      issues.push({
        code: 'total-out-of-band',
        formId: form.id,
        message: `${form.id} is stage ${form.stage} of a ${lineLength}-stage line, which has no stat band`,
      });
    const outOfStageBand = !range || total < range[0] || total > range[1];
    if (range && outOfStageBand)
      issues.push({
        code: 'total-out-of-band',
        formId: form.id,
        message: `${form.id} base total ${total} is outside ${range[0]}–${range[1]} (${kind}, stage ${form.stage})`,
      });

    // One issue per form: a total already outside its stage band is not reported twice.
    if (!outOfStageBand && !form.legendary && form.evolutions.length === 0) {
      const [lo, hi] = FINAL_TOTAL_BAND;
      if (total < lo || total > hi)
        issues.push({
          code: 'total-out-of-band',
          formId: form.id,
          message: `${form.id} is a final form with base total ${total}, outside ${lo}–${hi} (v0.77)`,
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
