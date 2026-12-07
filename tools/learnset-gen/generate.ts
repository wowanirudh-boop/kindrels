/**
 * The learnset generator tool (creatures-progression draft §3.7, "Authoring"). It runs the
 * engine's `generatePlan` for a form of the content database, or for a sketch form given by
 * types and anatomy, and prints the result as family-file code: `movePlan` and `learnset`.
 */
import type { AnatomyTag } from '../../src/contracts/art';
import type { ContentDb } from '../../src/contracts/content';
import type { FormDef } from '../../src/contracts/form';
import { type FormId, isTypeId, type TypeId } from '../../src/contracts/ids';
import {
  type GeneratedPlan,
  generatePlan,
  validateAllLearnsets,
} from '../../src/engine/progression/learnsets';

/** Base stats of a sketch form: balanced, leaning to the given side. */
export function sketchBase(lean: 'physical' | 'special'): FormDef['base'] {
  const atk = lean === 'physical' ? 90 : 60;
  return { hp: 70, atk, def: 70, spa: 150 - atk, spd: 70, spe: 70 };
}

/** A form-shaped sketch for generating a plan before the family file exists. */
export function sketchForm(
  types: readonly TypeId[],
  anatomy: readonly AnatomyTag[] = [],
  lean: 'physical' | 'special' = 'physical',
): Pick<FormDef, 'id' | 'types' | 'anatomy' | 'base'> {
  if (types.length < 1 || types.length > 2) throw new RangeError('a form has one or two types');
  return {
    id: `sketch-${types.join('-')}` as FormId,
    types: types as FormDef['types'],
    anatomy: [...anatomy],
    base: sketchBase(lean),
  };
}

export function parseTypes(arg: string): TypeId[] {
  const types = arg.split(',').map((s) => s.trim());
  for (const t of types) if (!isTypeId(t)) throw new RangeError(`unknown type "${t}"`);
  return types as TypeId[];
}

/** A generated plan as family-file code. */
export function formatPlan(g: GeneratedPlan, db: Pick<ContentDb, 'moves'>): string {
  const lines = [`// coverage types: ${g.coverage.join(', ')}`, 'movePlan: ['];
  for (const id of g.plan) lines.push(`  '${id}',`);
  lines.push('],', 'learnset: [');
  for (const e of g.learnset) {
    const m = db.moves.get(e.moveId);
    lines.push(`  { level: ${e.level}, moveId: '${e.moveId}' }, // ${m?.type} tier ${m?.learnTier}`);
  }
  lines.push('],');
  return lines.join('\n');
}

/** Plans for a database form: its authored `movePlan` is kept, in order, and completed. */
export function planForForm(
  db: Pick<ContentDb, 'forms' | 'moves' | 'typeChart'>,
  formId: string,
): GeneratedPlan {
  const form = db.forms.get(formId as FormId);
  if (!form) throw new RangeError(`unknown form "${formId}"`);
  return generatePlan(form, db.moves.values(), { chart: db.typeChart, pinned: form.movePlan ?? [] });
}

/** Learnset problems of every form in the database, one line each. */
export function checkAll(db: Pick<ContentDb, 'forms' | 'moves'>): string[] {
  return validateAllLearnsets(db).map((i) => `${i.code}: ${i.message}`);
}
