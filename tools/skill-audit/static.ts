/**
 * The skill audit's static tables (track SKILL-AUDIT §4–5): repetition across trainers (teams,
 * AI plans, dialogue), the wild battles a route forces, and the strategy archetype of every
 * boss team. Read from the authored data and the teams the game builds; no battle is fought.
 */
import { CONTENT } from '../../content/index';
import type { AreaSource } from '../../src/contracts/area';
import { TILE_FLAGS } from '../../src/contracts/area';
import type { AreaId, RegionId, TypeId } from '../../src/contracts/ids';
import type { TrainerDef } from '../../src/contracts/trainer';
import { BASE_RATES, GRACE_STEPS } from '../../src/engine/world/encounters/encounter';
import { type CompiledArea, compileArea, elevationAt, tryStep } from '../../src/engine/world/format';
import { regionPacks } from '../../src/game/campaign/regions';
import { REGION_BY_K } from '../balance/difficulty';
import { trainerTeam } from './core';

// ---- teams of every trainer ------------------------------------------------------------------

export interface TrainerTeamRow {
  id: string;
  region: RegionId;
  k: number;
  role: string;
  format: string;
  aiTier: number;
  aiProfile: string;
  families: string[];
  forms: string[];
  /** The team's most common type (ties: type order of the first member). */
  core: TypeId | 'none';
  moves: string[][];
}

const STATIC_SEED = 7;

export function trainerTeams(): TrainerTeamRow[] {
  const out: TrainerTeamRow[] = [];
  for (const [k, region] of REGION_BY_K.entries()) {
    const pack = regionPacks().get(region as RegionId);
    if (!pack) continue;
    for (const def of pack.trainers) {
      try {
        const t = trainerTeam(def, k, 'normal', STATIC_SEED);
        const forms = t.kindrels.map((x) => x.formId as string);
        const types = new Map<TypeId, number>();
        for (const f of forms)
          for (const ty of CONTENT.forms.get(f as never)?.types ?? [])
            types.set(ty, (types.get(ty) ?? 0) + 1);
        const core = [...types].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'none';
        out.push({
          id: def.id,
          region: region as RegionId,
          k,
          role: def.role,
          format: def.format,
          aiTier: t.aiTier,
          aiProfile: def.aiProfile ?? 'balanced',
          families: forms.map((f) => CONTENT.forms.get(f as never)?.familyId as string),
          forms,
          core,
          moves: t.kindrels.map((x) =>
            x.loadout.moves.filter((m): m is NonNullable<typeof m> => m !== null).map(String),
          ),
        });
      } catch (e) {
        console.error(`[static] ${def.id}: ${e instanceof Error ? e.message : String(e)}`);
      }
    }
  }
  return out;
}

const jaccard = (a: readonly string[], b: readonly string[]) => {
  const A = new Set(a);
  const B = new Set(b);
  let i = 0;
  for (const x of A) if (B.has(x)) i++;
  return i / Math.max(1, A.size + B.size - i);
};

export interface RepetitionReport {
  trainers: number;
  /** Trainers (team of 2+) with a near-identical team (family Jaccard ≥ 0.5) in the same region / another region. */
  nearSameRegion: number;
  nearOtherRegion: number;
  /** Trainers whose exact family set another trainer also fields. */
  exactDuplicate: number;
  /** Trainers of 2+ fielding a mono-type team (every member shares one type). */
  monoType: number;
  multi: number;
  /** Most-fielded families across all trainers (appearances). */
  topFamilies: [string, number][];
  /** Distinct families fielded by trainers, and in the catalog (non-legendary). */
  distinctFamilies: number;
  catalogFamilies: number;
  /** AI plans: (tier, profile) pairs and how many trainers use each. */
  plans: [string, number][];
  profiles: [string, number][];
  /** Lines of trainer dialogue (intro, defeat, after), and how many are reused. */
  lines: number;
  distinctLines: number;
  reusedLines: [string, number][];
  /** Lines said by 2+ trainers, and the trainers that say one. */
  linesShared: number;
  /** Per region: trainers and the share whose team core type repeats the region's most common core. */
  byRegion: {
    region: string;
    trainers: number;
    topCore: string;
    topCoreShare: number;
    distinctFamilies: number;
  }[];
}

export function repetition(rows: readonly TrainerTeamRow[]): RepetitionReport {
  const multi = rows.filter((r) => r.families.length >= 2);
  let nearSame = 0;
  let nearOther = 0;
  let exact = 0;
  for (const r of multi) {
    let same = false;
    let other = false;
    let ex = false;
    const key = [...new Set(r.families)].sort().join(',');
    for (const s of multi) {
      if (s === r) continue;
      if (jaccard(r.families, s.families) >= 0.5) {
        if (s.region === r.region) same = true;
        else other = true;
      }
      if ([...new Set(s.families)].sort().join(',') === key) ex = true;
    }
    nearSame += same ? 1 : 0;
    nearOther += other ? 1 : 0;
    exact += ex ? 1 : 0;
  }
  const mono = multi.filter((r) => {
    const sets = r.forms.map((f) => new Set(CONTENT.forms.get(f as never)?.types ?? []));
    const first = sets[0];
    return first !== undefined && [...first].some((t) => sets.every((s) => s.has(t)));
  }).length;
  const famCount = new Map<string, number>();
  for (const r of rows) for (const f of r.families) famCount.set(f, (famCount.get(f) ?? 0) + 1);
  const plans = new Map<string, number>();
  const profiles = new Map<string, number>();
  for (const r of rows) {
    const p = `tier ${r.aiTier} / ${r.aiProfile}`;
    plans.set(p, (plans.get(p) ?? 0) + 1);
    profiles.set(r.aiProfile, (profiles.get(r.aiProfile) ?? 0) + 1);
  }
  const lineCount = new Map<string, Set<string>>();
  let lines = 0;
  for (const [, region] of REGION_BY_K.entries()) {
    const pack = regionPacks().get(region as RegionId);
    for (const def of pack?.trainers ?? []) {
      const d = def as TrainerDef & { after?: string[] };
      for (const l of [...d.intro, ...d.defeat, ...(d.after ?? [])]) {
        lines++;
        const s = lineCount.get(l) ?? new Set<string>();
        s.add(def.id);
        lineCount.set(l, s);
      }
    }
  }
  const reused = [...lineCount]
    .filter(([, s]) => s.size >= 2)
    .map(([l, s]) => [l, s.size] as [string, number])
    .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
  const byRegion = REGION_BY_K.map((region) => {
    const rs = rows.filter((r) => r.region === region);
    const cores = new Map<string, number>();
    for (const r of rs) cores.set(r.core, (cores.get(r.core) ?? 0) + 1);
    const top = [...cores].sort((a, b) => b[1] - a[1])[0] ?? ['none', 0];
    return {
      region,
      trainers: rs.length,
      topCore: top[0],
      topCoreShare: rs.length ? top[1] / rs.length : 0,
      distinctFamilies: new Set(rs.flatMap((r) => r.families)).size,
    };
  });
  const catalogFamilies = [...CONTENT.families.values()].filter((f) =>
    f.forms.every((id) => !CONTENT.forms.get(id)?.legendary),
  ).length;
  return {
    trainers: rows.length,
    nearSameRegion: nearSame,
    nearOtherRegion: nearOther,
    exactDuplicate: exact,
    monoType: mono,
    multi: multi.length,
    topFamilies: [...famCount].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, 12),
    distinctFamilies: famCount.size,
    catalogFamilies,
    plans: [...plans].sort((a, b) => b[1] - a[1]),
    profiles: [...profiles].sort((a, b) => b[1] - a[1]),
    lines,
    distinctLines: lineCount.size,
    reusedLines: reused.slice(0, 15),
    linesShared: reused.length,
    byRegion,
  };
}

// ---- archetypes ------------------------------------------------------------------------------

export const ARCHETYPES = [
  'weather',
  'terrain',
  'hazards',
  'setup',
  'stall',
  'doubles',
  'speedControl',
  'status',
  'disruption',
] as const;
export type Archetype = (typeof ARCHETYPES)[number] | 'plainOffence';

/** The plan tags one move carries. */
export function moveTags(moveId: string): Set<Archetype> {
  const out = new Set<Archetype>();
  const m = CONTENT.moves.get(moveId as never);
  if (!m) return out;
  for (const e of m.effects) {
    const chance = typeof e.chance === 'number' ? e.chance : 100;
    if (e.kind === 'weather') out.add('weather');
    if (e.kind === 'terrain') out.add('terrain');
    if (e.kind === 'sideCondition' && e.side === 'foe') out.add('hazards');
    if (e.kind === 'sideCondition' && e.side === 'own' && e.condition === 'followingWind')
      out.add('speedControl');
    if (e.kind === 'sideCondition' && e.side === 'own' && e.condition !== 'followingWind') out.add('stall');
    if (e.kind === 'stages' && e.self === true && Number(e.by) > 0 && m.category === 'status')
      out.add('setup');
    if (e.kind === 'stages' && e.self !== true && e.stat === 'spe' && Number(e.by) < 0 && chance >= 50)
      out.add('speedControl');
    if (e.kind === 'heal' && m.category === 'status') out.add('stall');
    if (e.kind === 'inflict' && chance >= 50) out.add('status');
    if ((e.kind === 'volatile' && e.self !== true && chance >= 50) || e.kind === 'staminaDrain')
      out.add('disruption');
  }
  if (m.tags.includes('guard')) out.add('stall');
  if (m.tags.includes('priority') && m.category !== 'status') out.add('speedControl');
  return out;
}

export interface BossArchetype {
  id: string;
  role: string;
  region: string;
  k: number;
  format: string;
  aiProfile: string;
  aiTier: number;
  /** Tag → members carrying it. */
  tags: Partial<Record<Archetype, number>>;
  /**
   * The team's plan: tags carried by at least a third of the members (at least two; stall needs
   * half, as one heal move per member is common kit); doubles counts on its own.
   */
  plan: Archetype[];
  members: number;
}

export function bossArchetypes(rows: readonly TrainerTeamRow[]): BossArchetype[] {
  const bossRoles = new Set(['hallMaster', 'factionLeader', 'councillor', 'champion', 'rival']);
  const out: BossArchetype[] = [];
  for (const r of rows) {
    if (!bossRoles.has(r.role)) continue;
    // Rivals: the latest slot only (the full signature team).
    if (r.role === 'rival' && /-(arrival|mid)$/.test(r.id)) continue;
    const tags: Partial<Record<Archetype, number>> = {};
    for (const ms of r.moves) {
      const t = new Set<Archetype>();
      for (const m of ms) for (const x of moveTags(m)) t.add(x);
      for (const x of t) tags[x] = (tags[x] ?? 0) + 1;
    }
    const n = r.forms.length;
    const plan = (Object.entries(tags) as [Archetype, number][])
      .filter(
        ([a, c]) => c >= (a === 'stall' ? Math.max(2, Math.ceil(n / 2)) : Math.max(2, Math.ceil(n / 3))),
      )
      .map(([a]) => a)
      .sort();
    if (r.format === 'doubles') plan.unshift('doubles');
    out.push({
      id: r.id,
      role: r.role,
      region: r.region,
      k: r.k,
      format: r.format,
      aiProfile: r.aiProfile,
      aiTier: r.aiTier,
      tags,
      plan: plan.length ? plan : ['plainOffence'],
      members: r.forms.length,
    });
  }
  return out;
}

// ---- forced wild battles ---------------------------------------------------------------------

const areaMods = import.meta.glob<{ AREA: AreaSource }>('../../content/regions/*/world/*.area.ts', {
  eager: true,
});

const DIRS = ['up', 'down', 'left', 'right'] as const;
const NONE = new Set<never>();

function exitsOf(a: CompiledArea): { label: string; tiles: number[] }[] {
  const out: { label: string; tiles: number[] }[] = [];
  for (const sm of a.seams) {
    const tiles: number[] = [];
    for (let i = sm.range[0]; i < sm.range[1]; i++) {
      const [x, y] =
        sm.edge === 'left'
          ? [0, i]
          : sm.edge === 'right'
            ? [a.width - 1, i]
            : sm.edge === 'up'
              ? [i, 0]
              : [i, a.height - 1];
      tiles.push(y * a.width + x);
    }
    out.push({ label: `seam:${sm.areaId}`, tiles });
  }
  for (const w of a.warps) out.push({ label: `warp:${w.to.areaId}`, tiles: [w.y * a.width + w.x] });
  return out;
}

/** Lexicographic Dijkstra from a set of tiles: [primary, secondary] costs per tile. */
function search(
  a: CompiledArea,
  from: readonly number[],
  grassFirst: boolean,
): Map<number, [number, number]> {
  const W = 100_000;
  const best = new Map<number, number>();
  const pair = new Map<number, [number, number]>();
  const heap: [number, number, number, number][] = [];
  const push = (c: number, t: number, steps: number, grass: number) => {
    heap.push([c, t, steps, grass]);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if ((heap[p] as [number, number, number, number])[0] <= c) break;
      [heap[p], heap[i]] = [
        heap[i] as [number, number, number, number],
        heap[p] as [number, number, number, number],
      ];
      i = p;
    }
  };
  const pop = () => {
    const top = heap[0];
    const last = heap.pop();
    if (heap.length && last) {
      heap[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        const key = (n: number) => (heap[n] as [number, number, number, number])[0];
        if (l < heap.length && key(l) < key(m)) m = l;
        if (r < heap.length && key(r) < key(m)) m = r;
        if (m === i) break;
        [heap[m], heap[i]] = [
          heap[i] as [number, number, number, number],
          heap[m] as [number, number, number, number],
        ];
        i = m;
      }
    }
    return top;
  };
  for (const t of from) push(0, t, 0, 0);
  while (heap.length) {
    const cur = pop();
    if (!cur) break;
    const [c, t, steps, grass] = cur;
    if (best.has(t) && (best.get(t) as number) <= c) continue;
    best.set(t, c);
    pair.set(t, [steps, grass]);
    const x = t % a.width;
    const y = Math.floor(t / a.width);
    for (const d of DIRS) {
      const r = tryStep(a, x, y, elevationAt(a, x, y), d, { caps: NONE, occupied: () => false });
      if (!r.ok) continue;
      const nt = r.y * a.width + r.x;
      const g = ((a.flags[nt] ?? 0) & TILE_FLAGS.ENCOUNTER) !== 0 ? 1 : 0;
      const ns = steps + 1;
      const ng = grass + g;
      const nc = grassFirst ? ng * W + ns : ns * W + ng;
      if (!best.has(nt) || (best.get(nt) as number) > nc) push(nc, nt, ns, ng);
    }
  }
  return pair;
}

export interface RouteGrass {
  region: string;
  area: string;
  grassTiles: number;
  /** The through route: the two exits farthest apart by real steps. */
  from: string;
  to: string;
  steps: number;
  /** Grass steps on the shortest path, and the fewest grass steps any path needs. */
  grassOnShortest: number;
  grassMin: number;
  /** Expected wild battles: grass steps × the walking rate (grace steps after a battle ignored). */
  battlesShortest: number;
  battlesMin: number;
}

export function routeGrass(): RouteGrass[] {
  const regionOf = new Map<string, string>();
  for (const [path] of Object.entries(areaMods)) {
    const m = /regions\/([^/]+)\/world\/([^/]+)\.area\.ts$/.exec(path);
    if (m) regionOf.set(path, m[1] as string);
  }
  const rate = BASE_RATES.walk ?? 0;
  const out: RouteGrass[] = [];
  for (const [path, mod] of Object.entries(areaMods)) {
    const { area } = compileArea(mod.AREA);
    if (!area) continue;
    let grassTiles = 0;
    for (const f of area.flags) if (f & TILE_FLAGS.ENCOUNTER) grassTiles++;
    if (grassTiles === 0) continue;
    const exits = exitsOf(area);
    if (exits.length < 2) continue;
    let bestPair: { i: number; j: number; steps: number } | null = null;
    const byExit = exits.map((e) => search(area, e.tiles, false));
    for (let i = 0; i < exits.length; i++)
      for (let j = i + 1; j < exits.length; j++) {
        const reach = (exits[j] as { tiles: number[] }).tiles
          .map((t) => byExit[i]?.get(t))
          .filter((x): x is [number, number] => x !== undefined);
        if (!reach.length) continue;
        const steps = Math.min(...reach.map((x) => x[0]));
        if (!bestPair || steps > bestPair.steps) bestPair = { i, j, steps };
      }
    if (!bestPair) continue;
    const A = exits[bestPair.i] as { label: string; tiles: number[] };
    const B = exits[bestPair.j] as { label: string; tiles: number[] };
    const short = B.tiles
      .map((t) => byExit[bestPair.i]?.get(t))
      .filter((x): x is [number, number] => x !== undefined)
      .sort((a, b) => a[0] - b[0] || a[1] - b[1])[0] as [number, number];
    const minG = search(area, A.tiles, true);
    const mg = Math.min(...B.tiles.map((t) => minG.get(t)?.[1]).filter((x): x is number => x !== undefined));
    out.push({
      region: regionOf.get(path) as string,
      area: area.meta.id as string,
      grassTiles,
      from: A.label,
      to: B.label,
      steps: short[0],
      grassOnShortest: short[1],
      grassMin: mg,
      battlesShortest: short[1] * rate,
      battlesMin: mg * rate,
    });
  }
  return out.sort((a, b) => (a.region < b.region ? -1 : a.region > b.region ? 1 : a.area < b.area ? -1 : 1));
}

export const ENCOUNTER_NOTE = `walking rate ${BASE_RATES.walk} per grass step; ${GRACE_STEPS} grace steps after a battle are ignored (an upper bound)`;

export const areaIdOf = (id: string) => id as AreaId;
