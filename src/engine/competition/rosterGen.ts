/**
 * Roster generation for a championship (trainers-competition draft §3.8, track TC6). The
 * NPC entrants are generated once, on first entry to the region, and saved; a bracket retry
 * keeps them and only redraws. The generator reads family types, not built forms, so it runs
 * without the content database; teams are built per battle by T10's `buildNpcTeam`.
 */
import { type LevelBand, levelAt } from '../../contracts/bands';
import {
  type FamilyId,
  type RegionId,
  type TrainerId,
  TYPE_IDS,
  type TypeId,
  trainerId,
} from '../../contracts/ids';
import type { Rng } from '../../contracts/rng';
import type { TeamTemplate, TrainerDef } from '../../contracts/trainer';
import { createRng } from '../rng';
import { aiTierFor } from '../scaling';
import {
  ENTRANT_BAND_POS,
  ENTRANT_ROLE,
  ENTRANT_TEAM_SIZE,
  ENTRANT_TIERS,
  type EntrantSpec,
  type EntrantTier,
  entrantRating,
} from './entrant';

/** NPC entrants in a 64-entrant field. */
export const REGIONAL_NPC_COUNT = 63;
/** Tier counts across the 63 NPCs, rivals included (draft §3.8). */
export const TIER_COUNTS_63: Readonly<Record<EntrantTier, number>> = Object.freeze({
  S: 4,
  A: 8,
  B: 16,
  C: 16,
  D: 19,
});
/** No TypeId may appear on more than this share of all entrant Kindrels (v0.42), per mille. */
export const MAX_TYPE_SHARE_PER_MILLE = 120;
/** Each archetype is used at most this often. */
export const MAX_ARCHETYPE_USES = 4;
/** Share of a generated team drawn from the region's own catalog, per mille (the rest travel). */
export const REGION_FAMILY_SHARE_PER_MILLE = 700;
/** Members of a generated team that prefer the archetype's types. */
export const ARCHETYPE_CORE_SHARE_PER_MILLE = 500;

/** Team plans and the AI profile each implies (T15's archetype profiles). */
export const TEAM_PLANS = Object.freeze({
  sweep: 'aggressor',
  'status-sweep': 'disruptor',
  attrition: 'attrition',
  combo: 'comboSpecialist',
  balanced: 'adaptive',
} as const);
export type TeamPlan = keyof typeof TEAM_PLANS;

export interface ArchetypeTemplate {
  id: string;
  /** The archetype's types; the first is its core. */
  types: TypeId[];
  plan: TeamPlan;
}

/** One archetype per type and plan, each pairing its core type with a fixed partner type. */
export function defaultArchetypes(): ArchetypeTemplate[] {
  const out: ArchetypeTemplate[] = [];
  const plans = Object.keys(TEAM_PLANS) as TeamPlan[];
  TYPE_IDS.forEach((t, i) => {
    plans.forEach((plan, j) => {
      const partner = TYPE_IDS[(i + 3 + 4 * j) % TYPE_IDS.length] as TypeId;
      out.push({ id: `${plan}-${t}`, types: [t, partner], plan });
    });
  });
  return out;
}

/** A family the generator may draw, with its types and the region it belongs to. */
export interface RosterFamily {
  familyId: FamilyId;
  types: readonly TypeId[];
}

export interface RosterInput {
  regionId: RegionId;
  /** The region's band, stored at first entry. */
  band: LevelBand;
  /** Completed regions at first entry. */
  k: number;
  saveSeed: number;
  /** The region's catalog. */
  regionFamilies: readonly RosterFamily[];
  /** Families of other completed regions ("travelling trainers"); may be empty. */
  travelFamilies: readonly RosterFamily[];
  /** The persistent rivals as entrants (tier S or A, from their careers). */
  rivals: readonly EntrantSpec[];
  /** Authored named trainers who return (route and hall trainers), with an optional tier. */
  returning: readonly { trainer: TrainerDef; tier?: EntrantTier }[];
  /** The region's culture name list. */
  names: readonly string[];
  /** NPC entrants; defaults to 63. One less than a power of two. */
  npcCount?: number;
  archetypes?: readonly ArchetypeTemplate[];
}

export class RosterError extends Error {
  override name = 'RosterError';
}

/** Tier counts for any field: the 63 table, scaled and rounded, the remainder in D. */
export function tierCountsFor(npcCount: number): Record<EntrantTier, number> {
  if (npcCount === REGIONAL_NPC_COUNT) return { ...TIER_COUNTS_63 };
  const out = { D: 0, C: 0, B: 0, A: 0, S: 0 } as Record<EntrantTier, number>;
  let used = 0;
  for (const t of ['S', 'A', 'B', 'C'] as const) {
    out[t] = Math.round((TIER_COUNTS_63[t] * npcCount) / REGIONAL_NPC_COUNT);
    used += out[t];
  }
  out.D = npcCount - used;
  return out;
}

/** The roster's seed stream. */
export function rosterRng(saveSeed: number, regionId: string): Rng {
  return createRng(saveSeed >>> 0).fork(`roster:${regionId}`);
}

function lowerTier(t: EntrantTier): EntrantTier | undefined {
  const i = ENTRANT_TIERS.indexOf(t);
  return i > 0 ? ENTRANT_TIERS[i - 1] : undefined;
}

/** Takes a slot of tier `t`, or the next tier down with room; throws when none has room. */
function takeTier(left: Record<EntrantTier, number>, t: EntrantTier): EntrantTier {
  let cur: EntrantTier | undefined = t;
  while (cur && left[cur] <= 0) cur = lowerTier(cur);
  if (!cur) throw new RosterError(`no tier slot left at or below ${t}`);
  left[cur]--;
  return cur;
}

function teamFamilies(team: TeamTemplate): FamilyId[] {
  return team.members.map((m) => m.familyId);
}

/**
 * Generates the NPC entrants. Deterministic for the save seed and region. Throws
 * `RosterError` when the family pool is too small to meet the validators.
 */
export function generateEntrants(input: RosterInput): EntrantSpec[] {
  const npcCount = input.npcCount ?? REGIONAL_NPC_COUNT;
  if (input.regionFamilies.length === 0) throw new RosterError('the region catalog is empty');
  const rng = rosterRng(input.saveSeed, input.regionId);
  const left = tierCountsFor(npcCount);
  const archetypes = input.archetypes ?? defaultArchetypes();
  const typesOf = new Map<FamilyId, readonly TypeId[]>();
  for (const f of [...input.regionFamilies, ...input.travelFamilies]) typesOf.set(f.familyId, f.types);

  const out: EntrantSpec[] = [];
  const ids = new Set<string>();
  const push = (e: EntrantSpec) => {
    if (ids.has(e.id)) throw new RosterError(`entrant id ${e.id} is used twice`);
    ids.add(e.id);
    out.push(e);
  };

  // Rivals first, then returning named trainers, then generated entrants.
  for (const r of input.rivals) {
    const tier = takeTier(left, r.tier);
    push(tier === r.tier ? structuredClone(r) : { ...structuredClone(r), tier });
  }
  const returningTiers = input.returning.map((r) => r.tier ?? (r.trainer.role === 'hallMaster' ? 'B' : 'C'));
  const plannedSizes: number[] = [];
  const genTiers: EntrantTier[] = [];
  const reservedTiers = returningTiers.map((t) => takeTier(left, t));
  for (const t of [...ENTRANT_TIERS].reverse()) for (let i = 0; i < left[t]; i++) genTiers.push(t);
  for (const t of genTiers) plannedSizes.push(ENTRANT_TEAM_SIZE[t]);

  const total =
    out.reduce((n, e) => n + e.team.members.length, 0) +
    input.returning.reduce((n, r) => n + r.trainer.team.members.length, 0) +
    plannedSizes.reduce((n, s) => n + s, 0);
  const cap = Math.floor((total * MAX_TYPE_SHARE_PER_MILLE) / 1000);
  const typeCount = new Map<TypeId, number>();
  const count = (f: FamilyId) => {
    for (const t of new Set(typesOf.get(f) ?? [])) typeCount.set(t, (typeCount.get(t) ?? 0) + 1);
  };
  for (const e of out) teamFamilies(e.team).forEach(count);

  const names = [...input.names];
  const takeName = (n: number) =>
    names.length > 0 ? (names.splice(rng.int(0, names.length - 1), 1)[0] as string) : `Entrant ${n}`;
  let serial = 0;
  const nextId = (): TrainerId => {
    let id: string;
    do id = `${input.regionId}-entrant-${String(++serial).padStart(2, '0')}`;
    while (ids.has(id));
    return trainerId(id);
  };
  const entrantOf = (
    tier: EntrantTier,
    base: Pick<EntrantSpec, 'id' | 'name' | 'title' | 'source' | 'archetype' | 'aiProfile' | 'team'>,
  ): EntrantSpec => {
    const relPos = ENTRANT_BAND_POS[tier];
    const aceLevel = levelAt(input.band, relPos);
    const aiTier = aiTierFor(ENTRANT_ROLE[tier], input.k, 'normal');
    return {
      ...base,
      tier,
      relPos,
      aceLevel,
      aiTier,
      rating: entrantRating(tier, aiTier, aceLevel, input.band),
    };
  };

  input.returning.forEach((r, i) => {
    const tier = reservedTiers[i] as EntrantTier;
    for (const m of r.trainer.team.members) count(m.familyId);
    push(
      entrantOf(tier, {
        id: r.trainer.id,
        name: r.trainer.name,
        title: r.trainer.title,
        source: 'returning',
        archetype: r.trainer.team.archetype ?? 'authored',
        aiProfile: r.trainer.aiProfile,
        team: structuredClone(r.trainer.team),
      }),
    );
  });

  const archetypeUses = new Map<string, number>();
  for (const e of out) archetypeUses.set(e.archetype, (archetypeUses.get(e.archetype) ?? 0) + 1);
  const fits = (f: RosterFamily) => [...new Set(f.types)].every((t) => (typeCount.get(t) ?? 0) < cap);

  for (const tier of genTiers) {
    const size = ENTRANT_TEAM_SIZE[tier];
    // The archetype: unused enough, and its core type the least used so far.
    const open = archetypes.filter((a) => (archetypeUses.get(a.id) ?? 0) < MAX_ARCHETYPE_USES);
    if (open.length === 0) throw new RosterError('every archetype is used up');
    const usage = (a: ArchetypeTemplate) => typeCount.get(a.types[0] as TypeId) ?? 0;
    const least = Math.min(...open.map(usage));
    const arch = rng.pick(open.filter((a) => usage(a) === least));
    archetypeUses.set(arch.id, (archetypeUses.get(arch.id) ?? 0) + 1);

    const team: FamilyId[] = [];
    const core = Math.ceil((size * ARCHETYPE_CORE_SHARE_PER_MILLE) / 1000);
    for (let slot = 0; slot < size; slot++) {
      const travel = input.travelFamilies.length > 0 && !rng.chance(REGION_FAMILY_SHARE_PER_MILLE, 1000);
      const first = travel ? input.travelFamilies : input.regionFamilies;
      const second = travel ? input.regionFamilies : input.travelFamilies;
      const wantCore = slot < core;
      let pick: RosterFamily | undefined;
      for (const pool of [first, second]) {
        const ok = pool.filter((f) => !team.includes(f.familyId) && fits(f));
        const cored = wantCore ? ok.filter((f) => f.types.some((t) => arch.types.includes(t))) : [];
        const from = cored.length > 0 ? cored : ok;
        if (from.length > 0) {
          // Prefer the family whose types are least used, to keep the type spread even.
          const load = (f: RosterFamily) => Math.max(...f.types.map((t) => typeCount.get(t) ?? 0));
          const min = Math.min(...from.map(load));
          pick = rng.pick(from.filter((f) => load(f) === min));
          break;
        }
      }
      if (!pick) throw new RosterError(`the family pool cannot fill a ${tier} team under the type cap`);
      team.push(pick.familyId);
      count(pick.familyId);
    }
    const id = nextId();
    push(
      entrantOf(tier, {
        id,
        name: takeName(serial),
        title: 'Contender',
        source: 'generated',
        archetype: arch.id,
        aiProfile: TEAM_PLANS[arch.plan],
        team: { members: team.map((familyId) => ({ familyId })), archetype: arch.id },
      }),
    );
  }
  if (out.length !== npcCount)
    throw new RosterError(`generated ${out.length} entrants, expected ${npcCount}`);
  return out;
}

export interface RosterIssue {
  code: 'count' | 'tierCount' | 'typeShare' | 'archetypeUses' | 'duplicateFamily' | 'teamSize';
  message: string;
}

/** The draft's validators over a generated roster. */
export function validateRoster(
  entrants: readonly EntrantSpec[],
  typesOf: ReadonlyMap<FamilyId, readonly TypeId[]>,
  npcCount = REGIONAL_NPC_COUNT,
): RosterIssue[] {
  const issues: RosterIssue[] = [];
  if (entrants.length !== npcCount)
    issues.push({ code: 'count', message: `${entrants.length} entrants, expected ${npcCount}` });
  const want = tierCountsFor(npcCount);
  for (const t of ENTRANT_TIERS) {
    const n = entrants.filter((e) => e.tier === t).length;
    if (n !== want[t]) issues.push({ code: 'tierCount', message: `tier ${t}: ${n}, expected ${want[t]}` });
  }
  let total = 0;
  const typeCount = new Map<TypeId, number>();
  const arch = new Map<string, number>();
  for (const e of entrants) {
    const fams = teamFamilies(e.team);
    total += fams.length;
    if (new Set(fams).size !== fams.length)
      issues.push({ code: 'duplicateFamily', message: `${e.id} fields a family twice` });
    if (e.source === 'generated' && fams.length !== ENTRANT_TEAM_SIZE[e.tier])
      issues.push({ code: 'teamSize', message: `${e.id} has ${fams.length} members` });
    if (e.source === 'generated') arch.set(e.archetype, (arch.get(e.archetype) ?? 0) + 1);
    for (const f of fams)
      for (const t of new Set(typesOf.get(f) ?? [])) typeCount.set(t, (typeCount.get(t) ?? 0) + 1);
  }
  for (const [t, n] of typeCount)
    if (n * 1000 > total * MAX_TYPE_SHARE_PER_MILLE)
      issues.push({ code: 'typeShare', message: `type ${t} on ${n} of ${total} Kindrels` });
  for (const [a, n] of arch)
    if (n > MAX_ARCHETYPE_USES)
      issues.push({ code: 'archetypeUses', message: `archetype ${a} used ${n} times` });
  return issues;
}
