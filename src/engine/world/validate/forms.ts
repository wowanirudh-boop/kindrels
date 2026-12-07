/**
 * Habitats against the region's catalog and the forms' climates (world-regions draft §4).
 * A slot's form must be in the region's catalog, and its habitat's climate must be one the
 * form lives in: the family brief's climates when they are known, otherwise a coarse test on
 * the form's types (`TYPE_CLIMATE_MISFITS`).
 */
import type { FormId, RegionId, TypeId } from '../../../contracts/ids';
import type { Climate, HabitatDef, RegionCatalog } from '../../../contracts/world';
import type { ValidationIssue } from './issues';

/**
 * Types that do not fit a climate on their own: a form misfits a climate when every one of its
 * types is listed. Used only for forms whose family brief gives no climates. Kept short on
 * purpose (a fire-only Kindrel on the coast, an ice-only one in hot country); the briefs'
 * climates are the real source (REVIEW.md D13).
 */
export const TYPE_CLIMATE_MISFITS: Readonly<Record<Climate, readonly TypeId[]>> = {
  hot: ['ice'],
  cold: ['fire'],
  plains: [],
  arid: ['ice', 'water'],
  coast: ['fire'],
  forest: [],
};

export interface FormFacts {
  types: readonly TypeId[];
}

export function checkHabitatForms(
  regionId: RegionId,
  habitats: readonly HabitatDef[],
  catalog: RegionCatalog | undefined,
  forms: ReadonlyMap<FormId, FormFacts>,
  formClimates?: (id: FormId) => readonly Climate[] | undefined,
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const own = habitats.filter((h) => h.regionId === regionId);
  if (!catalog && own.length > 0)
    issues.push({ code: 'missing-catalog', regionId, message: 'the region has habitats but no catalog' });
  const inCatalog = new Set<string>([...(catalog?.exclusive ?? []), ...(catalog?.shared ?? [])]);

  for (const h of own)
    for (const slot of h.slots) {
      const where = `habitat "${h.id}" (${h.climate})`;
      if (catalog && !inCatalog.has(slot.formId))
        issues.push({
          code: 'out-of-catalog-form',
          regionId,
          message: `${where} spawns "${slot.formId}", which is not in the region's catalog`,
        });
      const climates = formClimates?.(slot.formId);
      if (climates && climates.length > 0) {
        if (!climates.includes(h.climate))
          issues.push({
            code: 'climate-mismatched-form',
            regionId,
            message: `${where} spawns "${slot.formId}", which lives in ${climates.join(', ')}`,
          });
        continue;
      }
      const form = forms.get(slot.formId);
      if (!form) {
        issues.push({
          code: 'unknown-form',
          regionId,
          message: `${where} spawns unknown form "${slot.formId}"`,
        });
        continue;
      }
      const misfits = TYPE_CLIMATE_MISFITS[h.climate];
      if (form.types.length > 0 && form.types.every((t) => misfits.includes(t)))
        issues.push({
          code: 'climate-mismatched-form',
          regionId,
          message: `${where} spawns "${slot.formId}" (${form.types.join('/')}), whose types do not fit ${h.climate}`,
        });
    }
  return issues;
}
