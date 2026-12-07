/**
 * Level learnsets reach every band (design document §10 v0.51; REVIEW.md N5): every form
 * learns at least `MIN_LEARN_SLOTS_PER_BAND` level-up moves inside every band of the table,
 * the global championship band (k = 8) included.
 */
import { BAND_TABLE } from '../../../contracts/bands';
import type { ContentDb } from '../../../contracts/content';
import type { FormDef } from '../../../contracts/form';
import { countInBand, LEARN_LEVELS, MIN_LEARN_SLOTS_PER_BAND } from '../bands/learnLevels';
import type { CatalogIssue } from './issues';

/** The highest level at which a level-up move may be learned: the last slot. */
export const MAX_LEARN_LEVEL = LEARN_LEVELS[LEARN_LEVELS.length - 1] as number;

export function learnsetIssues(form: FormDef): CatalogIssue[] {
  const issues: CatalogIssue[] = [];
  for (const entry of form.learnset)
    if (!Number.isInteger(entry.level) || entry.level < 1 || entry.level > MAX_LEARN_LEVEL)
      issues.push({
        code: 'learnset-level-range',
        formId: form.id,
        message: `${form.id} learns ${entry.moveId} at level ${entry.level}, outside 1–${MAX_LEARN_LEVEL}`,
      });
  const levels = form.learnset.map((e) => e.level);
  BAND_TABLE.forEach((band, k) => {
    const n = countInBand(band, levels);
    if (n < MIN_LEARN_SLOTS_PER_BAND)
      issues.push({
        code: 'learnset-band-coverage',
        formId: form.id,
        message: `${form.id} learns ${n} move(s) in band k = ${k} (${band.lo}–${band.hi}), needs ${MIN_LEARN_SLOTS_PER_BAND}`,
      });
  });
  return issues;
}

export function validateLearnsets(db: Pick<ContentDb, 'forms'>): CatalogIssue[] {
  return [...db.forms.values()].flatMap(learnsetIssues);
}
