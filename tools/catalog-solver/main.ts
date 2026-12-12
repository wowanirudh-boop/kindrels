/** Entry points for run.mjs (loaded through Vite for import.meta.glob). */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { checkPlan, planStats } from './check';
import { checkNames } from './names';
import { type CatalogPlan, expandStages } from './plan';
import { catalogRules, LEGENDARY_COUNT, STAGE_ROLES } from './rules';
import { solveCatalog } from './solver';
import { briefNameEntries } from './sources';

export const PLAN_PATH = 'content/catalog/plan.json';
/** The seed the committed plan was solved with. */
export const PLAN_SEED = 1;

/**
 * The solved plan as written to disk. Slot bindings (`family`, set by the creatures integrator)
 * are carried over from `previous` for every slot the solver still produces.
 */
export function solvedPlanJson(previous?: CatalogPlan): string {
  const plan = solveCatalog(catalogRules(LEGENDARY_COUNT), { seed: PLAN_SEED });
  const bound = new Map((previous?.families ?? []).map((f) => [f.slot, f.family]));
  for (const f of plan.families) f.family = bound.get(f.slot) ?? f.family;
  if (previous) expandStages(plan, previous);
  return `${JSON.stringify(plan, null, 2)}\n`;
}

export function loadPlan(root: string): CatalogPlan {
  return JSON.parse(readFileSync(resolve(root, PLAN_PATH), 'utf8')) as CatalogPlan;
}

const pct = (x: number) => `${(100 * x).toFixed(1)}%`;

/** A Markdown report of the committed plan and the names. */
export function report(root: string): { text: string; ok: boolean } {
  const plan = loadPlan(root);
  const rules = catalogRules(plan.legendaryCount);
  const issues = checkPlan(solveCatalog(rules, { seed: plan.seed }), rules);
  if (JSON.stringify(plan) !== JSON.stringify(JSON.parse(solvedPlanJson(plan))))
    issues.push({ rule: 'expansion', message: 'Regional stage allocation differs from the solved plan' });
  const st = planStats(plan, rules);
  const names = checkNames(briefNameEntries());
  const out = [
    '# Catalog plan',
    '',
    `${st.forms} forms in ${st.families} family slots; ${st.sharedEntries} shared entries; ${plan.legendaryCount} legendaries; seed ${plan.seed}.`,
    `Dual-typed: ${pct(st.dualShare)}. Stage mix: ${STAGE_ROLES.map((s) => `${s} ${pct(st.stageMix[s])}`).join(', ')}.`,
    `Shared tiers (regions: forms): ${Object.entries(st.tierForms)
      .sort((a, b) => Number(b[0]) - Number(a[0]))
      .map(([k, n]) => `${k}: ${n}`)
      .join(', ')}.`,
    '',
    '| Region | Homes | Largest type | Smallest type | Astra | Ice | stage1 | middle | final | single | legendary |',
    '|---|---|---|---|---|---|---|---|---|---|---|',
  ];
  for (const r of rules.regions) {
    const tc = Object.entries(st.typeCounts[r]).sort((a, b) => b[1] - a[1]);
    const mix = st.regionStageMix[r];
    out.push(
      `| ${r} | ${st.homes[r]} | ${tc[0]?.[0]} ${tc[0]?.[1]} | ${tc.at(-1)?.[0]} ${tc.at(-1)?.[1]} | ${st.typeCounts[r].astra} | ${st.typeCounts[r].ice} | ${STAGE_ROLES.map((s) => pct(mix[s])).join(' | ')} |`,
    );
  }
  out.push('', `Plan issues: ${issues.length}`);
  for (const i of issues) out.push(`- ${i.rule}: ${i.message}`);
  out.push('', `Name issues (family briefs): ${names.length}`);
  for (const i of names) out.push(`- ${i.rule}: ${i.message}`);
  return { text: `${out.join('\n')}\n`, ok: issues.length === 0 };
}
