/**
 * Entry point, loaded through Vite by `run.mjs` (the content registry uses import.meta.glob).
 *   node tools/learnset-gen/run.mjs <form-id>                  plan for a form in the content
 *   node tools/learnset-gen/run.mjs --types fire,air [--anatomy wings,beak] [--special]
 *   node tools/learnset-gen/run.mjs --check                    check every form's learnset
 */
import { CONTENT } from '../../content/index';
import type { AnatomyTag } from '../../src/contracts/art';
import { generatePlan } from '../../src/engine/progression/learnsets';
import { checkAll, formatPlan, parseTypes, planForForm, sketchForm } from './generate';

export function runLearnsetGen(args: readonly string[]): { out: string; ok: boolean } {
  if (args.includes('--check')) {
    const problems = checkAll(CONTENT);
    return {
      out: problems.length ? problems.join('\n') : `All ${CONTENT.forms.size} learnsets pass.`,
      ok: !problems.length,
    };
  }
  const at = (flag: string) => {
    const i = args.indexOf(flag);
    return i >= 0 ? args[i + 1] : undefined;
  };
  const types = at('--types');
  if (types) {
    const anatomy = (at('--anatomy')?.split(',').filter(Boolean) ?? []) as AnatomyTag[];
    const form = sketchForm(parseTypes(types), anatomy, args.includes('--special') ? 'special' : 'physical');
    return {
      out: formatPlan(generatePlan(form, CONTENT.moves.values(), { chart: CONTENT.typeChart }), CONTENT),
      ok: true,
    };
  }
  const formId = args.find((a) => !a.startsWith('--'));
  if (!formId)
    return {
      out: 'usage: run.mjs <form-id> | --types t1[,t2] [--anatomy a,b] [--special] | --check',
      ok: false,
    };
  return { out: formatPlan(planForForm(CONTENT, formId), CONTENT), ok: true };
}
