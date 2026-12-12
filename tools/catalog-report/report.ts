/**
 * The catalog report (creatures-progression draft §3.1, §9): a Markdown summary of catalog
 * counts against the targets, per-region membership and obtainability, line kinds, learn
 * schedule band coverage and every validator issue. A tool, never part of the game bundle.
 */
import { BAND_TABLE } from '../../src/contracts/bands';
import type { FormDef } from '../../src/contracts/form';
import type { FormId } from '../../src/contracts/ids';
import { countInBand, LEARN_LEVELS, MIN_LEARN_SLOTS_PER_BAND } from '../../src/engine/progression/bands';
import { baseTotal } from '../../src/engine/progression/stats';
import {
  type CatalogIssue,
  type CatalogRules,
  type CatalogView,
  catalogMembership,
  obtainableIn,
  type RegionSources,
  sharedCountFor,
  stagesBelow,
  validateCatalog,
} from '../../src/engine/progression/validators';

export interface CatalogReportInput {
  db: CatalogView;
  rules: CatalogRules;
  /** Per-region sources for obtainability; regions left out show "not checked". */
  sources?: readonly RegionSources[];
  title?: string;
  /** Notes printed under the title, e.g. how the sources were assembled. */
  notes?: readonly string[];
  /** Forms outside the catalog by design (pilot extras): not counted in the totals. */
  outside?: ReadonlySet<FormId>;
  /** The most issues listed one per line (default 200); the count is always complete. */
  maxIssues?: number;
}

const row = (cells: readonly (string | number)[]) => `| ${cells.join(' | ')} |`;
const header = (cells: readonly string[]) => [row(cells), row(cells.map(() => '---'))];
const mark = (ok: boolean) => (ok ? 'ok' : '**off**');

function lineKind(db: CatalogView, form: FormDef): string {
  if (form.legendary) return 'legendary';
  const length = form.stage + stagesBelow(db.forms, form.id);
  return length === 1 ? 'single' : `${length}-stage, stage ${form.stage}`;
}

export function buildCatalogReport(input: CatalogReportInput): string {
  const { db, rules } = input;
  const out: string[] = [`# ${input.title ?? 'Catalog report'}`, ''];
  for (const note of input.notes ?? []) out.push(`- ${note}`);
  if (input.notes?.length) out.push('');

  const outside = input.outside ?? new Set<FormId>();
  const issues: CatalogIssue[] = validateCatalog(db, {
    rules,
    sources: input.sources ?? [],
    ...(input.outside ? { outside: input.outside } : {}),
  });
  const membership = catalogMembership(db);
  let exclusive = 0;
  let shared = 0;
  let sharedEntries = 0;
  for (const m of membership.values()) {
    const regions = new Set([...m.exclusive, ...m.shared]).size;
    if (m.exclusive.length > 0) exclusive++;
    else {
      shared++;
      sharedEntries += regions;
    }
  }

  out.push('## Totals', '', ...header(['Count', 'Actual', 'Target', 'Status']));
  for (const [what, actual, target] of [
    ['Distinct forms', db.forms.size - outside.size, rules.totalForms],
    ['Outside the catalog', outside.size, '—'],
    ['Families', db.families.size, '—'],
    ['Exclusive forms', exclusive, rules.totalExclusive],
    ['Shared forms', shared, rules.totalShared],
    ['Shared entries', sharedEntries, rules.sharedEntries],
  ] as const)
    out.push(row([what, actual, target, target === '—' ? '' : mark(actual === target)]));
  out.push('');

  out.push('## Regions', '', ...header(['Region', 'Forms', 'Exclusive', 'Shared', 'Obtainable', 'Status']));
  for (const regionId of rules.regions) {
    const catalog = db.catalogs.get(regionId);
    if (!catalog) {
      out.push(row([regionId, '—', '—', '—', '—', '**no catalog**']));
      continue;
    }
    const listed = [...catalog.exclusive, ...catalog.shared];
    const sources = input.sources?.find((s) => s.regionId === regionId);
    const reachable = sources ? obtainableIn(db.forms, sources) : undefined;
    const obtainable = reachable
      ? `${listed.filter((id) => reachable.has(id)).length} / ${listed.length}`
      : 'not checked';
    const sharedTarget = sharedCountFor(rules, regionId);
    const totalTarget = rules.exclusivePerRegion + sharedTarget;
    const ok =
      listed.length === totalTarget &&
      catalog.exclusive.length === rules.exclusivePerRegion &&
      catalog.shared.length === sharedTarget;
    out.push(
      row([
        regionId,
        `${listed.length} / ${totalTarget}`,
        `${catalog.exclusive.length} / ${rules.exclusivePerRegion}`,
        `${catalog.shared.length} / ${sharedTarget}`,
        obtainable,
        mark(ok),
      ]),
    );
  }
  out.push('');

  const kinds = new Map<string, { n: number; min: number; max: number }>();
  for (const form of db.forms.values()) {
    const k = lineKind(db, form);
    const t = baseTotal(form.base);
    const e = kinds.get(k) ?? { n: 0, min: t, max: t };
    kinds.set(k, { n: e.n + 1, min: Math.min(e.min, t), max: Math.max(e.max, t) });
  }
  out.push('## Line kinds', '', ...header(['Kind', 'Forms', 'Base totals']));
  for (const [k, e] of [...kinds].sort(([a], [b]) => a.localeCompare(b)))
    out.push(row([k, e.n, `${e.min}–${e.max}`]));
  out.push('');

  out.push(
    '## Band coverage',
    '',
    `Level-up moves per band; every form needs at least ${MIN_LEARN_SLOTS_PER_BAND} in every band.`,
    '',
    ...header(['k', 'Band', 'Schedule slots', 'Forms covered', 'Status']),
  );
  const forms = [...db.forms.values()];
  BAND_TABLE.forEach((band, k) => {
    const slots = countInBand(band, LEARN_LEVELS);
    const covered = forms.filter(
      (f) =>
        countInBand(
          band,
          f.learnset.map((e) => e.level),
        ) >= MIN_LEARN_SLOTS_PER_BAND,
    ).length;
    out.push(
      row([
        k,
        `${band.lo}–${band.hi}`,
        slots,
        `${covered} / ${forms.length}`,
        mark(slots >= MIN_LEARN_SLOTS_PER_BAND && covered === forms.length),
      ]),
    );
  });
  out.push('');

  out.push('## Issues', '');
  if (issues.length === 0) out.push('None.');
  else {
    const byCode = new Map<string, number>();
    for (const i of issues) byCode.set(i.code, (byCode.get(i.code) ?? 0) + 1);
    out.push(...header(['Code', 'Count']));
    for (const [code, n] of [...byCode].sort(([a], [b]) => a.localeCompare(b)))
      out.push(row([`\`${code}\``, n]));
    out.push('');
    const max = input.maxIssues ?? 200;
    for (const i of issues.slice(0, max)) out.push(`- \`${i.code}\`: ${i.message}`);
    if (issues.length > max) out.push(`- … and ${issues.length - max} more`);
  }
  out.push('');
  return out.join('\n');
}
