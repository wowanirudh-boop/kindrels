/**
 * The catalog allocation solver (creature-design §3.5, CD-6): lays out the 360 family slots, gives
 * each shared family a tier, regions and a home region, attaches the regional branch forms, and
 * assigns types so every region meets the type floor, the 14% cap and the stage mix. Deterministic
 * for a seed (its own PRNG; no ambient randomness).
 */
import { type RegionId, TYPE_IDS, type TypeId } from '../../src/contracts/ids';
import { type CatalogPlan, deriveCatalogs, type FamilyShape, type PlanFamily, type PlanForm } from './plan';
import { type CatalogRules, catalogRules, exclusiveSingles, REGION_SLOT, type StageRole } from './rules';

/** mulberry32. */
export function prng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pad = (n: number) => String(n).padStart(2, '0');
const LETTERS = 'abcdefg';

function lineForms(slot: string, shape: FamilyShape): PlanForm[] {
  const t: [TypeId] = ['normal'];
  switch (shape) {
    case 'three':
      return [
        { slot: `${slot}-a`, stage: 1, role: 'stage1', types: t },
        { slot: `${slot}-b`, stage: 2, role: 'middle', from: `${slot}-a`, types: t },
        { slot: `${slot}-c`, stage: 3, role: 'final', from: `${slot}-b`, types: t },
      ];
    case 'two':
      return [
        { slot: `${slot}-a`, stage: 1, role: 'stage1', types: t },
        { slot: `${slot}-b`, stage: 2, role: 'final', from: `${slot}-a`, types: t },
      ];
    case 'single':
      return [{ slot, stage: 1, role: 'single', types: t }];
    case 'legendary':
      return [{ slot, stage: 1, role: 'legendary', types: t }];
    case 'multi':
      return [
        { slot: `${slot}-a`, stage: 1, role: 'stage1', types: t },
        ...[1, 2, 3, 4, 5, 6].map(
          (i): PlanForm => ({
            slot: `${slot}-${LETTERS[i]}`,
            stage: 2,
            role: 'final',
            from: `${slot}-a`,
            types: t,
          }),
        ),
      ];
  }
}

/** Step 1: the family slots, with exclusive families placed in their region. */
export function skeleton(rules: CatalogRules): PlanFamily[] {
  const fams: PlanFamily[] = [];
  const legends = rules.legendaryCount / rules.regions.length;
  if (!Number.isInteger(legends)) throw new Error('legendary count must split evenly over the regions');
  const singles = exclusiveSingles(rules);
  if (singles < 0) throw new Error('too many legendaries for 60 exclusive forms per region');
  for (const r of rules.regions) {
    const p = REGION_SLOT[r];
    const add = (shape: FamilyShape, n: number, tag: string) => {
      for (let i = 1; i <= n; i++) {
        const slot = `${p}-${tag}-${pad(i)}`;
        fams.push({
          slot,
          kind: 'exclusive',
          shape,
          home: r,
          regions: [r],
          forms: lineForms(slot, shape),
          family: null,
        });
      }
    };
    add('legendary', legends, 'leg');
    add('three', rules.exclusive.three, 'x3');
    add('two', rules.exclusive.two, 'x2');
    add('single', singles, 'x1');
  }
  const s = rules.shared;
  const addShared = (shape: FamilyShape, n: number, tag: string) => {
    for (let i = 1; i <= n; i++) {
      const slot = `sh-${tag}-${pad(i)}`;
      fams.push({
        slot,
        kind: 'shared',
        shape,
        home: rules.regions[0] as RegionId,
        regions: [],
        forms: lineForms(slot, shape),
        family: null,
      });
    }
  };
  addShared('multi', s.multiBranch, 'm');
  addShared('three', s.three, '3');
  addShared('two', s.two, '2');
  addShared('single', s.singles, '1');
  return fams;
}

/** Step 2: a tier per shared family so each tier holds its exact number of forms. */
export function assignTiers(
  shared: PlanFamily[],
  rules: CatalogRules,
  rnd: () => number,
): Map<PlanFamily, number> {
  const bySize = new Map<number, PlanFamily[]>();
  for (const f of shared) {
    const n = f.forms.length;
    bySize.set(n, [...(bySize.get(n) ?? []), f]);
  }
  for (const list of bySize.values()) shuffle(list, rnd);
  const sizes = [...bySize.keys()].sort((a, b) => b - a);
  const out = new Map<PlanFamily, number>();
  const tiers = [...rules.tiers].sort((a, b) => b[0] - a[0]);
  let remainingForms = shared.reduce((t, f) => t + f.forms.length, 0);
  tiers.forEach(([regions, forms], ti) => {
    const last = ti === tiers.length - 1;
    const take = new Map<number, number>();
    if (last) for (const n of sizes) take.set(n, (bySize.get(n) as PlanFamily[]).length);
    else {
      const p = forms / remainingForms;
      let left = forms;
      // Proportional counts for every size but 1, then singles fill the remainder.
      for (const n of sizes) {
        if (n === 1) continue;
        let k = Math.round(p * (bySize.get(n) as PlanFamily[]).length);
        while (k > 0 && k * n > left) k--;
        take.set(n, k);
        left -= k * n;
      }
      const ones = bySize.get(1)?.length ?? 0;
      // Too few singles: move two-form families in until the rest fits.
      while (left > ones) {
        const k2 = take.get(2) ?? 0;
        if (k2 >= (bySize.get(2)?.length ?? 0)) throw new Error('tier split failed');
        take.set(2, k2 + 1);
        left -= 2;
      }
      take.set(1, left);
    }
    let total = 0;
    for (const [n, k] of take) {
      const list = bySize.get(n) as PlanFamily[];
      for (const f of list.splice(0, k)) out.set(f, regions);
      total += n * k;
    }
    if (total !== forms) throw new Error(`tier ${regions}: ${total} forms, wanted ${forms}`);
    remainingForms -= forms;
  });
  return out;
}

function shuffle<T>(a: T[], rnd: () => number): T[] {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j] as T, a[i] as T];
  }
  return a;
}

/** Step 3: regions per shared family, exactly `sharedPerRegion` entries in every region. */
export function assignRegions(
  tiers: Map<PlanFamily, number>,
  rules: CatalogRules,
  rnd: () => number,
): boolean {
  const cap = new Map<RegionId, number>(rules.regions.map((r) => [r, rules.sharedPerRegion]));
  // Finals per region, to keep the stage mix even.
  const finals = new Map<RegionId, number>(rules.regions.map((r) => [r, 0]));
  const order = shuffle([...tiers.keys()], rnd).sort(
    (a, b) => b.forms.length * (tiers.get(b) as number) - a.forms.length * (tiers.get(a) as number),
  );
  for (const f of order) {
    const t = tiers.get(f) as number;
    const n = f.forms.length;
    const nFinals = f.forms.filter((x) => x.role === 'final').length;
    const choice = rules.regions
      .filter((r) => (cap.get(r) as number) >= n)
      .map((r) => ({ r, key: (cap.get(r) as number) - (finals.get(r) as number) * 0.2 + rnd() * 0.5 }))
      .sort((a, b) => b.key - a.key)
      .slice(0, t)
      .map((x) => x.r);
    if (choice.length < t) return false;
    f.regions = rules.regions.filter((r) => choice.includes(r));
    for (const r of f.regions) {
      cap.set(r, (cap.get(r) as number) - n);
      finals.set(r, (finals.get(r) as number) + nFinals);
    }
  }
  return [...cap.values()].every((c) => c === 0);
}

/** Step 4: a home region per shared family, as even as the memberships allow. */
export function assignHomes(shared: PlanFamily[], rules: CatalogRules): void {
  const target = Math.ceil(shared.length / rules.regions.length);
  const count = new Map<RegionId, number>(rules.regions.map((r) => [r, 0]));
  const sorted = [...shared].sort((a, b) => a.regions.length - b.regions.length);
  for (const f of sorted) {
    const r = [...f.regions].sort(
      (a, b) => (count.get(a) as number) - (count.get(b) as number),
    )[0] as RegionId;
    f.home = r;
    count.set(r, (count.get(r) as number) + 1);
  }
  // Repair: move homes from over-full regions along augmenting paths.
  const floor = Math.floor(shared.length / rules.regions.length);
  for (let guard = 0; guard < 1000; guard++) {
    const over = rules.regions.find((r) => (count.get(r) as number) > target);
    const under = rules.regions.find((r) => (count.get(r) as number) < floor);
    if (!over && !under) return;
    const from = over ?? (rules.regions.find((r) => (count.get(r) as number) > floor) as RegionId);
    const to = under ?? (rules.regions.find((r) => (count.get(r) as number) < target) as RegionId);
    // BFS over regions: an edge a→b is a family homed in a that is also in b.
    const prev = new Map<RegionId, { r: RegionId; f: PlanFamily }>();
    const queue = [from];
    const seen = new Set([from]);
    while (queue.length && !seen.has(to)) {
      const a = queue.shift() as RegionId;
      for (const f of shared)
        if (f.home === a)
          for (const b of f.regions)
            if (!seen.has(b)) {
              seen.add(b);
              prev.set(b, { r: a, f });
              queue.push(b);
            }
    }
    if (!seen.has(to)) return;
    for (let b = to; b !== from; ) {
      const step = prev.get(b) as { r: RegionId; f: PlanFamily };
      step.f.home = b;
      b = step.r;
    }
    count.set(from, (count.get(from) as number) - 1);
    count.set(to, (count.get(to) as number) + 1);
  }
}

/** Step 5: regional branch forms, attached to shared lines in each region (one per family). */
export function assignRegionalBranches(shared: PlanFamily[], rules: CatalogRules, rnd: () => number): void {
  const used = new Set<PlanFamily>();
  for (const r of rules.regions) {
    const p = REGION_SLOT[r];
    const pool = shuffle(
      shared.filter(
        (f) => (f.shape === 'three' || f.shape === 'two') && f.regions.includes(r) && !used.has(f),
      ),
      rnd,
    ).sort((a, b) => Number(b.home === r) - Number(a.home === r));
    for (let i = 1; i <= rules.exclusive.regionalBranches; i++) {
      const f = pool.shift();
      if (!f) throw new Error(`no shared line left for a ${r} regional branch`);
      used.add(f);
      const parent = f.forms[f.forms.length - 2] as PlanForm;
      f.forms.push({
        slot: `${p}-rb-${pad(i)}`,
        stage: (parent.stage + 1) as 2 | 3,
        role: 'final',
        from: parent.slot,
        types: ['normal'],
        regionalBranch: r,
      });
    }
  }
}

// ---- Types -------------------------------------------------------------------------------

/** A group of forms that shares its types: a family's forms, or one branch form. */
interface Unit {
  fam: number;
  forms: PlanForm[];
  regions: RegionId[];
  finals: number;
  primary: TypeId;
  secondary: TypeId | null;
}

function typeUnits(families: PlanFamily[]): Unit[] {
  const units: Unit[] = [];
  families.forEach((f, fam) => {
    const main: PlanForm[] = [];
    for (const form of f.forms) {
      const own = form.regionalBranch !== undefined || (f.shape === 'multi' && form.stage === 2);
      if (own)
        units.push({
          fam,
          forms: [form],
          regions: form.regionalBranch ? [form.regionalBranch] : f.regions,
          finals: form.role === 'final' ? 1 : 0,
          primary: 'normal',
          secondary: null,
        });
      else main.push(form);
    }
    if (main.length)
      units.push({
        fam,
        forms: main,
        regions: f.regions,
        finals: main.filter((x) => x.role === 'final').length,
        primary: 'normal',
        secondary: null,
      });
  });
  return units;
}

const perRegion = (r: CatalogRules) => r.exclusivePerRegion + r.sharedPerRegion;

/** Per region and type: forms, families (with counts) and non-legendary finals. */
class TypeCells {
  forms: number[];
  finals: number[];
  fams: Map<number, number>[];
  constructor(
    private readonly rules: CatalogRules,
    private readonly ri: Map<RegionId, number>,
  ) {
    const n = rules.regions.length * TYPE_IDS.length;
    this.forms = new Array(n).fill(0);
    this.finals = new Array(n).fill(0);
    this.fams = Array.from({ length: n }, () => new Map());
  }
  idx(r: RegionId, t: TypeId): number {
    return (this.ri.get(r) as number) * TYPE_IDS.length + TYPE_IDS.indexOf(t);
  }
  apply(u: Unit, sign: 1 | -1, touched?: Set<number>): void {
    for (const t of u.secondary ? [u.primary, u.secondary] : [u.primary])
      for (const r of u.regions) {
        const i = this.idx(r, t);
        touched?.add(i);
        this.forms[i] = (this.forms[i] as number) + sign * u.forms.length;
        this.finals[i] = (this.finals[i] as number) + sign * u.finals;
        const m = this.fams[i] as Map<number, number>;
        const c = (m.get(u.fam) ?? 0) + sign;
        if (c) m.set(u.fam, c);
        else m.delete(u.fam);
      }
  }
  penalty(i: number): number {
    const rules = this.rules;
    const t = TYPE_IDS[i % TYPE_IDS.length] as TypeId;
    const r = rules.regions[Math.floor(i / TYPE_IDS.length)] as RegionId;
    const floor = t === 'astra' ? rules.typeFloor.astraForms : rules.typeFloor.forms;
    const cap = Math.floor(rules.typeCapShare * (rules.exclusivePerRegion + rules.sharedPerRegion));
    const f = this.forms[i] as number;
    let p = 0;
    p += 10 * Math.max(0, floor - f);
    p += 10 * Math.max(0, rules.typeFloor.families - (this.fams[i] as Map<number, number>).size);
    p += (this.finals[i] as number) === 0 ? 10 : 0;
    p += 10 * Math.max(0, f - cap);
    // Leans: a small pull towards the regions a type leans to.
    const lean = rules.leans[t];
    if (lean?.includes(r)) p -= 0.05 * Math.min(f, Math.floor(rules.leanMaxShare * perRegion(rules)));
    return p;
  }
  total(): number {
    let p = 0;
    for (let i = 0; i < this.forms.length; i++) p += this.penalty(i);
    return p;
  }
}

/** Step 6: types. Exact primary targets, about 55% dual, then local search on the regional rules. */
export function assignTypes(
  families: PlanFamily[],
  rules: CatalogRules,
  rnd: () => number,
  iterations = 150_000,
) {
  const units = typeUnits(families);
  // Primary: largest units first, to the type with the most remaining need that fits.
  const need = new Map<TypeId, number>(TYPE_IDS.map((t) => [t, rules.primaryTargets[t]]));
  const order = shuffle([...units], rnd).sort((a, b) => b.forms.length - a.forms.length);
  for (const u of order) {
    const n = u.forms.length;
    const fits = TYPE_IDS.filter((t) => (need.get(t) as number) >= n);
    if (!fits.length) throw new Error('primary type split failed');
    const best = Math.max(...fits.map((t) => need.get(t) as number));
    const pick = shuffle(
      fits.filter((t) => (need.get(t) as number) === best),
      rnd,
    )[0] as TypeId;
    u.primary = pick;
    need.set(pick, (need.get(pick) as number) - n);
  }
  // Secondary: dual units until about 55% of forms; secondaries follow the primary mix.
  const totalForms = units.reduce((t, u) => t + u.forms.length, 0);
  const dualTarget = Math.round(rules.dualShare * totalForms);
  const appear = new Map<TypeId, number>(TYPE_IDS.map((t) => [t, 0]));
  const share = (t: TypeId) => (appear.get(t) as number) / rules.primaryTargets[t];
  let dual = 0;
  for (const u of shuffle([...units], rnd)) {
    if (dual + u.forms.length > dualTarget) continue;
    const t = TYPE_IDS.filter((x) => x !== u.primary).sort(
      (a, b) => share(a) - share(b) || rnd() - 0.5,
    )[0] as TypeId;
    u.secondary = t;
    appear.set(t, (appear.get(t) as number) + u.forms.length);
    dual += u.forms.length;
  }

  const ri = new Map(rules.regions.map((r, i) => [r, i]));
  const cells = new TypeCells(rules, ri);
  for (const u of units) cells.apply(u, 1);
  const bySize = new Map<number, Unit[]>();
  for (const u of units) bySize.set(u.forms.length, [...(bySize.get(u.forms.length) ?? []), u]);
  const sizes = [...bySize.keys()];
  const pick = <T>(a: T[]) => a[Math.floor(rnd() * a.length)] as T;

  // Secondaries stay close to the primary mix (otherwise the search drifts towards uniform).
  const dualForms = units.reduce((t, u) => t + (u.secondary ? u.forms.length : 0), 0);
  const secTarget = (t: TypeId) => (rules.primaryTargets[t] * dualForms) / totalForms;
  const sec = new Map<TypeId, number>(TYPE_IDS.map((t) => [t, 0]));
  for (const u of units)
    if (u.secondary) sec.set(u.secondary, (sec.get(u.secondary) as number) + u.forms.length);
  const secPenalty = (t: TypeId) =>
    2 * Math.max(0, Math.abs((sec.get(t) as number) - secTarget(t)) - 0.15 * secTarget(t));
  const cellsOf = (u: Unit, primary: TypeId, secondary: TypeId | null, into: Set<number>) => {
    for (const t of secondary ? [primary, secondary] : [primary])
      for (const r of u.regions) into.add(cells.idx(r, t));
  };
  for (let it = 0; it < iterations; it++) {
    const kind = rnd();
    const moves: { u: Unit; primary: TypeId; secondary: TypeId | null }[] = [];
    if (kind < 0.5) {
      // Swap primaries of two units of the same size (keeps the targets exact).
      const list = bySize.get(pick(sizes)) as Unit[];
      const a = pick(list);
      const b = pick(list);
      if (a === b || a.primary === b.primary || a.secondary === b.primary || b.secondary === a.primary)
        continue;
      moves.push(
        { u: a, primary: b.primary, secondary: a.secondary },
        { u: b, primary: a.primary, secondary: b.secondary },
      );
    } else if (kind < 0.85) {
      // Change a dual unit's secondary.
      const a = pick(units);
      const t = pick([...TYPE_IDS]);
      if (!a.secondary || t === a.primary || t === a.secondary) continue;
      moves.push({ u: a, primary: a.primary, secondary: t });
    } else {
      // Move dual typing between two units of the same size (keeps the dual share).
      const list = bySize.get(pick(sizes)) as Unit[];
      const a = pick(list);
      const b = pick(list);
      if (!a.secondary || b.secondary) continue;
      const t = a.secondary === b.primary ? pick(TYPE_IDS.filter((x) => x !== b.primary)) : a.secondary;
      moves.push({ u: a, primary: a.primary, secondary: null }, { u: b, primary: b.primary, secondary: t });
    }
    const touched = new Set<number>();
    for (const m of moves) {
      cellsOf(m.u, m.u.primary, m.u.secondary, touched);
      cellsOf(m.u, m.primary, m.secondary, touched);
    }
    const secTypes = new Set<TypeId>();
    for (const m of moves) {
      if (m.u.secondary) secTypes.add(m.u.secondary);
      if (m.secondary) secTypes.add(m.secondary);
    }
    let before = 0;
    for (const i of touched) before += cells.penalty(i);
    for (const t of secTypes) before += secPenalty(t);
    const old = moves.map((m) => ({ u: m.u, primary: m.u.primary, secondary: m.u.secondary }));
    const set = (list: typeof moves) => {
      for (const m of list) {
        cells.apply(m.u, -1);
        if (m.u.secondary) sec.set(m.u.secondary, (sec.get(m.u.secondary) as number) - m.u.forms.length);
      }
      for (const m of list) {
        if (m.secondary) sec.set(m.secondary, (sec.get(m.secondary) as number) + m.u.forms.length);
        m.u.primary = m.primary;
        m.u.secondary = m.secondary;
      }
      for (const m of list) cells.apply(m.u, 1);
    };
    set(moves);
    let after = 0;
    for (const i of touched) after += cells.penalty(i);
    for (const t of secTypes) after += secPenalty(t);
    if (after > before) set(old);
  }
  for (const u of units)
    for (const f of u.forms) f.types = u.secondary ? [u.primary, u.secondary] : [u.primary];
}

export interface SolveOptions {
  seed?: number;
  /** Seeds to try after `seed` if a step cannot complete. */
  attempts?: number;
  iterations?: number;
}

/** Solves the whole plan. */
export function solveCatalog(rules: CatalogRules = catalogRules(), o: SolveOptions = {}): CatalogPlan {
  const seed0 = o.seed ?? 1;
  for (let k = 0; k < (o.attempts ?? 20); k++) {
    const seed = seed0 + k;
    const rnd = prng(seed);
    const families = skeleton(rules);
    const shared = families.filter((f) => f.kind === 'shared');
    const tiers = assignTiers(shared, rules, rnd);
    if (!assignRegions(tiers, rules, rnd)) continue;
    assignHomes(shared, rules);
    assignRegionalBranches(shared, rules, rnd);
    assignTypes(families, rules, rnd, o.iterations);
    return {
      format: 1,
      seed,
      legendaryCount: rules.legendaryCount,
      families,
      catalogs: deriveCatalogs(families, rules.regions),
    };
  }
  throw new Error('catalog solver: no seed produced a plan');
}

export type { StageRole };
