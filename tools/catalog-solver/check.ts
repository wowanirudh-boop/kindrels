/** Checks a catalog plan against the rules (CD-6 acceptance). Every rule failure is an issue. */
import { type RegionId, TYPE_IDS, type TypeId } from '../../src/contracts/ids';
import {
  type CatalogPlan,
  deriveCatalogs,
  formRegions,
  isExclusive,
  type PlanFamily,
  planForms,
} from './plan';
import { type CatalogRules, exclusiveSingles, STAGE_ROLES, type StageRole, stageTargets } from './rules';

export interface PlanIssue {
  rule: string;
  message: string;
}

export interface PlanStats {
  forms: number;
  families: number;
  sharedEntries: number;
  tierForms: Record<number, number>;
  primary: Record<TypeId, number>;
  dualShare: number;
  stageMix: Record<StageRole, number>;
  regionStageMix: Record<RegionId, Record<StageRole, number>>;
  homes: Record<RegionId, number>;
  /** Per region and type: catalog entries carrying the type. */
  typeCounts: Record<RegionId, Record<TypeId, number>>;
}

const pct = (x: number) => `${(100 * x).toFixed(1)}%`;

export function planStats(plan: CatalogPlan, rules: CatalogRules): PlanStats {
  const all = planForms(plan);
  const tierForms: Record<number, number> = {};
  const primary = Object.fromEntries(TYPE_IDS.map((t) => [t, 0])) as Record<TypeId, number>;
  const stage = Object.fromEntries(STAGE_ROLES.map((s) => [s, 0])) as Record<StageRole, number>;
  let dual = 0;
  let sharedEntries = 0;
  for (const { form, family } of all) {
    primary[form.types[0]]++;
    if (form.types.length === 2) dual++;
    stage[form.role]++;
    if (!isExclusive(form, family)) {
      sharedEntries += family.regions.length;
      tierForms[family.regions.length] = (tierForms[family.regions.length] ?? 0) + 1;
    }
  }
  const regionStageMix = {} as PlanStats['regionStageMix'];
  const typeCounts = {} as PlanStats['typeCounts'];
  const homes = {} as Record<RegionId, number>;
  for (const r of rules.regions) {
    const mix = Object.fromEntries(STAGE_ROLES.map((s) => [s, 0])) as Record<StageRole, number>;
    const types = Object.fromEntries(TYPE_IDS.map((t) => [t, 0])) as Record<TypeId, number>;
    let n = 0;
    for (const { form, family } of all) {
      if (!formRegions(form, family).includes(r)) continue;
      n++;
      mix[form.role]++;
      for (const t of form.types) types[t]++;
    }
    for (const s of STAGE_ROLES) mix[s] /= Math.max(1, n);
    regionStageMix[r] = mix;
    typeCounts[r] = types;
    homes[r] = plan.families.filter((f) => f.kind === 'shared' && f.home === r).length;
  }
  for (const s of STAGE_ROLES) stage[s] /= Math.max(1, all.length);
  return {
    forms: all.length,
    families: plan.families.length,
    sharedEntries,
    tierForms,
    primary,
    dualShare: dual / Math.max(1, all.length),
    stageMix: stage,
    regionStageMix,
    homes,
    typeCounts,
  };
}

export function checkPlan(plan: CatalogPlan, rules: CatalogRules): PlanIssue[] {
  const issues: PlanIssue[] = [];
  const bad = (rule: string, message: string) => issues.push({ rule, message });
  const all = planForms(plan);
  const st = planStats(plan, rules);
  const R = rules.regions.length;
  const perRegion = rules.exclusivePerRegion + rules.sharedPerRegion;

  // Totals.
  const totalForms = R * rules.exclusivePerRegion + rules.tiers.reduce((t, [, n]) => t + n, 0);
  if (st.forms !== totalForms) bad('forms', `${st.forms} forms, expected ${totalForms}`);
  const entries = rules.tiers.reduce((t, [k, n]) => t + k * n, 0);
  if (entries !== R * rules.sharedPerRegion)
    bad('rules', `tiers give ${entries} entries, not ${R * rules.sharedPerRegion}`);
  if (st.sharedEntries !== entries)
    bad('shared-entries', `${st.sharedEntries} shared entries, expected ${entries}`);
  for (const [k, n] of rules.tiers)
    if ((st.tierForms[k] ?? 0) !== n)
      bad('tiers', `${st.tierForms[k] ?? 0} forms in ${k} regions, expected ${n}`);
  for (const k of Object.keys(st.tierForms))
    if (!rules.tiers.some(([t]) => t === Number(k)))
      bad('tiers', `${st.tierForms[Number(k)]} forms in ${k} regions`);

  // Unique slots; evolution links inside the family.
  const slots = new Set<string>();
  for (const f of plan.families) {
    if (slots.has(f.slot)) bad('ids', `duplicate slot ${f.slot}`);
    slots.add(f.slot);
    const own = new Set(f.forms.map((x) => x.slot));
    for (const form of f.forms) {
      if (form.slot !== f.slot && slots.has(form.slot)) bad('ids', `duplicate slot ${form.slot}`);
      slots.add(form.slot);
      if (form.from && !own.has(form.from))
        bad('evolution', `${form.slot} evolves from ${form.from}, not in its family`);
      if (form.types.length === 2 && form.types[0] === form.types[1])
        bad('types', `${form.slot} repeats a type`);
    }
  }

  // Family shapes per region and in the shared pool.
  const legends = rules.legendaryCount / R;
  const shapeCount = (fs: PlanFamily[], shape: string) => fs.filter((f) => f.shape === shape).length;
  for (const r of rules.regions) {
    const ex = plan.families.filter((f) => f.kind === 'exclusive' && f.home === r);
    const want: [string, number][] = [
      ['legendary', legends],
      ['three', rules.exclusive.three],
      ['two', rules.exclusive.two],
      ['single', exclusiveSingles(rules)],
    ];
    for (const [shape, n] of want)
      if (shapeCount(ex, shape) !== n)
        bad('families', `${r}: ${shapeCount(ex, shape)} exclusive ${shape} families, expected ${n}`);
    const branches = all.filter((x) => x.form.regionalBranch === r).length;
    if (branches !== rules.exclusive.regionalBranches) bad('branches', `${r}: ${branches} regional branches`);
  }
  const sh = plan.families.filter((f) => f.kind === 'shared');
  const s = rules.shared;
  for (const [shape, n] of [
    ['multi', s.multiBranch],
    ['three', s.three],
    ['two', s.two],
    ['single', s.singles],
  ] as const)
    if (shapeCount(sh, shape) !== n)
      bad('families', `${shapeCount(sh, shape)} shared ${shape} families, expected ${n}`);
  for (const f of sh.filter((x) => x.shape === 'multi'))
    if (f.forms.length !== s.multiBranchForms) bad('families', `${f.slot} has ${f.forms.length} forms`);
  const legendForms = all.filter((x) => x.form.role === 'legendary');
  if (legendForms.length !== rules.legendaryCount) bad('legendaries', `${legendForms.length} legendaries`);
  if (legendForms.some((x) => x.family.kind !== 'exclusive')) bad('legendaries', 'a legendary is shared');

  // Family-level membership: catalogs match the families; branches only in their own region.
  const derived = deriveCatalogs(plan.families, rules.regions);
  for (const r of rules.regions) {
    const c = plan.catalogs.find((x) => x.regionId === r);
    const d = derived.find((x) => x.regionId === r);
    if (!c || !d) {
      bad('catalogs', `no catalog for ${r}`);
      continue;
    }
    if (c.exclusive.length !== rules.exclusivePerRegion)
      bad('catalogs', `${r}: ${c.exclusive.length} exclusive`);
    if (c.shared.length !== rules.sharedPerRegion) bad('catalogs', `${r}: ${c.shared.length} shared`);
    if (JSON.stringify(c) !== JSON.stringify(d))
      bad('membership', `${r}: catalog differs from family membership`);
  }
  const exclusiveSeen = new Map<string, number>();
  for (const c of plan.catalogs)
    for (const id of c.exclusive) exclusiveSeen.set(id, (exclusiveSeen.get(id) ?? 0) + 1);
  for (const [id, n] of exclusiveSeen) if (n > 1) bad('membership', `exclusive ${id} is in ${n} regions`);
  for (const { form, family } of all) {
    if (family.kind === 'exclusive' && family.regions.length !== 1)
      bad('membership', `${family.slot} is exclusive in ${family.regions.length} regions`);
    if (form.regionalBranch && !family.regions.includes(form.regionalBranch))
      bad('membership', `${form.slot}: its family is not in ${form.regionalBranch}`);
    if (form.regionalBranch && family.kind !== 'shared')
      bad('branches', `${form.slot} branches an exclusive family`);
    if (!family.regions.includes(family.home)) bad('homes', `${family.slot} home is outside its regions`);
  }
  const homeTarget = sh.length / R;
  for (const r of rules.regions)
    if (Math.abs(st.homes[r] - homeTarget) > 1)
      bad('homes', `${r} is home to ${st.homes[r]} shared families`);

  // Types: exact primary targets, dual share, per-region floor, finals and cap.
  for (const t of TYPE_IDS) {
    const want = rules.primaryTargets[t];
    if (Math.abs(st.primary[t] - want) > rules.typeTargetBend * want)
      bad('primary', `${t}: ${st.primary[t]} primary, target ${want}`);
  }
  if (Math.abs(st.dualShare - rules.dualShare) > rules.dualTolerance)
    bad('dual', `dual share ${pct(st.dualShare)}`);
  const cap = Math.floor(rules.typeCapShare * perRegion);
  for (const r of rules.regions) {
    for (const t of TYPE_IDS) {
      const forms = all.filter((x) => formRegions(x.form, x.family).includes(r) && x.form.types.includes(t));
      const floor = t === 'astra' ? rules.typeFloor.astraForms : rules.typeFloor.forms;
      const fams = new Set(forms.map((x) => x.family.slot)).size;
      if (forms.length < floor) bad('type-floor', `${r}: ${t} on ${forms.length} forms (floor ${floor})`);
      if (fams < rules.typeFloor.families) bad('type-floor', `${r}: ${t} in ${fams} families`);
      if (!forms.some((x) => x.form.role === 'final')) bad('type-final', `${r}: no non-legendary ${t} final`);
      if (forms.length > cap)
        bad('type-cap', `${r}: ${t} on ${forms.length} forms (cap ${cap}, ${pct(rules.typeCapShare)})`);
    }
  }

  // Stage mix, overall and per region.
  const targets = stageTargets(rules);
  for (const s2 of STAGE_ROLES) {
    const want = targets.overall[s2];
    if (Math.abs(st.stageMix[s2] - want) > rules.stageMixTolerance)
      bad('stage-mix', `${s2}: ${pct(st.stageMix[s2])} of forms, target ${pct(want)}`);
    const wantR = targets.region[s2];
    for (const r of rules.regions) {
      const got = st.regionStageMix[r][s2];
      if (Math.abs(got - wantR) > rules.stageMixTolerance)
        bad('stage-mix', `${r}: ${s2} ${pct(got)}, target ${pct(wantR)}`);
    }
  }
  return issues;
}
