/**
 * Entry point of the family data kit, loaded through Vite by `run.mjs` (the content registry
 * uses import.meta.glob).
 *
 *   npm run family:data -- <family-id…>                 pilot families, or families matched to a slot
 *   npm run family:data -- <family-id>@<slot> …         explicit slot, e.g. <id>@sw-x3-04
 *   npm run family:data -- --batch planning/production/P05.md   every family of a batch
 *   npm run family:data -- --check …                    build and validate, write nothing
 *   npm run family:data -- --catalog                    validate the whole catalog as plan.json binds it
 *
 * A production family takes the slot `content/catalog/plan.json` binds it to (`family`). An
 * unbound one is matched to the free batch slot whose stages, parents and types equal its
 * brief's; when two slots fit, the first free one in slot order is taken (pass @slot to choose).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import type { FamilyBrief } from '../../content/art/plans/types';
import { CONTENT } from '../../content/index';
import type { FamilyData } from '../../src/contracts/form';
import type { FormId } from '../../src/contracts/ids';
import { FULL_CATALOG_RULES, validateCatalog } from '../../src/engine/progression/validators';
import { addedIndexes } from './addedIndexes';
import {
  type BuiltFamily,
  buildFamily,
  type CatalogPlan,
  type FamilySlot,
  matchSlot,
  PILOT_FAMILIES,
  PILOT_INDEX_START,
  slotIndexes,
} from './build';
import { checkRealPlan, planCatalogs, slotForms } from './catalog';
import { emitFamily } from './emit';
import { validateFamilies } from './validate';

const briefModules = import.meta.glob('../../content/families/*/brief.ts', { eager: true });

export function loadBriefs(): Map<string, FamilyBrief> {
  const out = new Map<string, FamilyBrief>();
  for (const [path, mod] of Object.entries(briefModules)) {
    const brief = (mod as { brief?: FamilyBrief }).brief;
    const id = /families\/([^/]+)\/brief\.ts$/.exec(path)?.[1];
    if (brief && id) out.set(id, brief);
  }
  return out;
}

export function loadPlan(root = process.cwd()): CatalogPlan {
  return JSON.parse(readFileSync(`${root}/content/catalog/plan.json`, 'utf8')) as CatalogPlan;
}

/** Field indexes: plan slots 1..800, pilot forms in the provisional block. */
export function allIndexes(plan: CatalogPlan, briefs: ReadonlyMap<string, FamilyBrief>): Map<string, number> {
  const out = slotIndexes(plan);
  let next = PILOT_INDEX_START;
  for (const fam of PILOT_FAMILIES)
    for (const s of briefs.get(fam)?.stages ?? []) out.set(s.formId, addedIndexes[s.formId] ?? next++);
  return out;
}

/** A batch file's slot ids and reserved name letters. */
export function parseBatch(text: string): { slots: string[]; letters: string[] } {
  const letters = /reserved for this batch:\s*\*\*([^*]+)\*\*/.exec(text)?.[1]?.trim().split(/\s+/) ?? [];
  const slots = [...text.matchAll(/^\|\s*([a-z0-9-]+)\s*\|\s*(?:exclusive|shared)\s*\|/gm)].map(
    (m) => m[1] as string,
  );
  return { slots, letters };
}

export interface Job {
  familyId: string;
  slot: FamilySlot | null;
}

/** Resolves CLI arguments to jobs: pilot ids, id@slot pairs, plain ids (matched to any free slot) and batches. */
export function resolveJobs(
  args: readonly string[],
  briefs: ReadonlyMap<string, FamilyBrief>,
  plan: CatalogPlan,
  readText: (p: string) => string,
): { jobs: Job[]; errors: string[] } {
  const bySlot = new Map(plan.families.map((f) => [f.slot, f]));
  const jobs: Job[] = [];
  const errors: string[] = [];
  const taken = new Set<string>();
  const pending: { familyId: string; candidates: string[] }[] = [];
  const pilot = new Set<string>(PILOT_FAMILIES);

  for (let i = 0; i < args.length; i++) {
    const a = args[i] as string;
    if (a === '--check') continue;
    if (a === '--batch') {
      const file = args[++i];
      if (!file) {
        errors.push('--batch needs a file');
        continue;
      }
      const { slots, letters } = parseBatch(readText(file));
      if (!slots.length) errors.push(`${file}: no slots found`);
      const fams = [...briefs.keys()]
        .filter((id) => !pilot.has(id) && letters.some((l) => id.startsWith(l)))
        .sort();
      for (const familyId of fams) pending.push({ familyId, candidates: slots });
      continue;
    }
    const [familyId, slotId] = a.split('@') as [string, string | undefined];
    if (!briefs.has(familyId)) {
      errors.push(`unknown family "${familyId}" (no content/families/${familyId}/brief.ts)`);
      continue;
    }
    if (slotId) {
      const slot = bySlot.get(slotId);
      if (!slot) errors.push(`unknown slot "${slotId}"`);
      else {
        taken.add(slotId);
        jobs.push({ familyId, slot });
      }
    } else if (pilot.has(familyId)) jobs.push({ familyId, slot: null });
    else pending.push({ familyId, candidates: plan.families.map((f) => f.slot) });
  }
  // Production families: the slot the plan binds them to, else the first free slot (in the
  // given order) whose shape fits the brief.
  const bound = new Map(plan.families.filter((f) => f.family).map((f) => [f.family as string, f.slot]));
  for (const p of pending) {
    if (jobs.some((j) => j.familyId === p.familyId)) continue;
    const brief = briefs.get(p.familyId) as FamilyBrief;
    const own = bound.get(p.familyId);
    if (own) {
      const slot = bySlot.get(own) as FamilySlot;
      if (matchSlot(brief, slot) === null)
        errors.push(`${p.familyId}: its bound slot ${own} does not match the brief`);
      else {
        taken.add(own);
        jobs.push({ familyId: p.familyId, slot });
      }
      continue;
    }
    const hit = p.candidates.find((s) => {
      if (bySlot.get(s)?.family) return false;
      const slot = bySlot.get(s);
      return slot && !taken.has(s) && matchSlot(brief, slot) !== null;
    });
    if (!hit) {
      errors.push(`${p.familyId}: no free slot matches its stages and types; pass ${p.familyId}@<slot>`);
      continue;
    }
    taken.add(hit);
    jobs.push({ familyId: p.familyId, slot: bySlot.get(hit) as FamilySlot });
  }
  return { jobs, errors };
}

export function buildJobs(
  jobs: readonly Job[],
  briefs: ReadonlyMap<string, FamilyBrief>,
  indexes: ReadonlyMap<string, number>,
): { built: BuiltFamily[]; errors: string[] } {
  const built: BuiltFamily[] = [];
  const errors: string[] = [];
  for (const job of jobs) {
    try {
      built.push(
        buildFamily({
          brief: briefs.get(job.familyId) as FamilyBrief,
          slot: job.slot,
          indexes,
          moves: CONTENT.moves.values(),
          chart: CONTENT.typeChart,
        }),
      );
    } catch (e) {
      errors.push((e as Error).message);
    }
  }
  return { built, errors };
}

/** The whole-catalog check: slot bindings, catalog validators and the plan rules over the real forms. */
export function catalogIssues(): { slots: string[]; catalog: string[]; plan: string[]; extras: FormId[] } {
  const plan = loadPlan() as Parameters<typeof planCatalogs>[0];
  const { forms, problems } = slotForms(plan, loadBriefs());
  const catalogs = new Map(planCatalogs(plan, forms).map((c) => [c.regionId, c]));
  const catalogued = new Set(forms.values());
  // Pilot families stay outside the catalog (extras): their forms are left out of the count.
  const extras = [...CONTENT.forms.keys()].filter((id) => !catalogued.has(id));
  const bound = new Set(plan.families.map((f) => f.family));
  const db = {
    forms: new Map([...CONTENT.forms].filter(([id]) => catalogued.has(id))),
    families: new Map([...CONTENT.families].filter(([id]) => bound.has(id))),
    catalogs,
  };
  const catalog = validateCatalog(db, { rules: FULL_CATALOG_RULES }).map((i) => `${i.code}: ${i.message}`);
  const plan2 = checkRealPlan(plan as never, forms, CONTENT.forms).issues.map(
    (i) => `${i.rule}: ${i.message}`,
  );
  return { slots: problems, catalog, plan: plan2, extras };
}

export function runFamilyData(args: readonly string[]): { out: string; ok: boolean; written: string[] } {
  if (args[0] === '--catalog') {
    const r = catalogIssues();
    const lines = [
      `slots: ${r.slots.length ? r.slots.join('; ') : 'every slot bound once'}`,
      `catalog validators: ${r.catalog.length ? `\n  ${r.catalog.join('\n  ')}` : 'ok'}`,
      `plan rules over the real forms: ${r.plan.length ? `\n  ${r.plan.join('\n  ')}` : 'ok'}`,
      `extras outside the catalog: ${r.extras.length} forms`,
    ];
    const ok = !r.slots.length && !r.catalog.length && !r.plan.length;
    return { out: lines.join('\n'), ok, written: [] };
  }
  if (!args.length)
    return {
      out: 'usage: npm run family:data -- <family-id[@slot]…> | --batch planning/production/Pxx.md [--check]',
      ok: false,
      written: [],
    };
  const briefs = loadBriefs();
  const plan = loadPlan();
  const { jobs, errors } = resolveJobs(args, briefs, plan, (p) => readFileSync(p, 'utf8'));
  const { built, errors: buildErrors } = buildJobs(jobs, briefs, allIndexes(plan, briefs));
  errors.push(...buildErrors);

  // Validate the new families together with every other family already in the content.
  const fresh = new Map<string, FamilyData>(built.map((b) => [b.data.family.id as string, b.data]));
  const problems = validateFamilies(CONTENT, fresh);
  const lines: string[] = [];
  const written: string[] = [];
  for (const b of built) {
    const id = b.data.family.id as string;
    const path = `content/families/${id}/data.ts`;
    const mine = problems.filter((p) => b.data.forms.some((f) => p.includes(f.id as FormId)));
    lines.push(`${id}: ${b.notes.join('; ')}`);
    for (const f of b.data.forms) {
      const t = Object.values(f.base).reduce((s, v) => s + v, 0);
      lines.push(
        `  ${f.id} [${f.types.join('/')}] stage ${f.stage} total ${t} ${JSON.stringify(f.base)} paths ${f.talentPaths.join(', ')}`,
      );
    }
    for (const p of mine) lines.push(`  PROBLEM ${p}`);
    if (!args.includes('--check') && !mine.length) {
      const brief = briefs.get(id) as FamilyBrief;
      const text = emitFamily(b, brief.version);
      writeFileSync(path, text);
      written.push(path);
    }
  }
  for (const e of errors) lines.push(`ERROR ${e}`);
  const ok =
    !errors.length && built.every((b) => !problems.some((p) => b.data.forms.some((f) => p.includes(f.id))));
  lines.push(ok ? `ok: ${built.length} families` : 'failed');
  return { out: lines.join('\n'), ok, written };
}
