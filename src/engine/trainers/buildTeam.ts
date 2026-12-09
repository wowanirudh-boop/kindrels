/**
 * NPC team building (trainers-competition draft §3.1 and track TC4). A team is built when its
 * battle is built and never stored: levels come from the region's band and the trainer's
 * `relLevel`, the stage from `storyPos`, the kit from the kit tier, and every Kindrel from the
 * Kindrel pipeline. The result is deterministic for a save seed and trainer.
 */
import { bandFor, type LevelBand, levelAt } from '../../contracts/bands';
import type { ContentDb } from '../../contracts/content';
import type { FormDef } from '../../contracts/form';
import {
  type CallId,
  type FormId,
  type ItemId,
  type MoveId,
  type TalentId,
  TYPE_IDS,
  type TypeId,
} from '../../contracts/ids';
import type { Kindrel, LevelMoveset } from '../../contracts/kindrel';
import type { MoveDef } from '../../contracts/move';
import type { NpcTeam } from '../../contracts/npcTeam';
import type { CreateRng, Rng } from '../../contracts/rng';
import { TALENT_ALLOWANCE } from '../../contracts/talent';
import {
  atLeastDifficulty,
  type Difficulty,
  memberOnDifficulty,
  type ScalingCtx,
  type TeamMemberTemplate,
  type TrainerDef,
} from '../../contracts/trainer';
import { matchup, type TypeChart } from '../../contracts/typechart';
import {
  canUseMove,
  createKindrel,
  formTalentNodes,
  LOADOUT_MOVE_SLOTS,
  seedNpcExpertise,
} from '../progression/kindrel';
import { attackRankValue, makeLevelMoveset } from '../progression/learnsets';
import { autoAllocation } from '../progression/talents';
import { combine32, createRng, fnv1a32 } from '../rng';
import { mintKindrelUid } from '../save';
import {
  AI_TIER_MAX,
  aiTierFor,
  DIFFICULTY_TALENT_SHARE,
  difficultyStage,
  KIT_UNLOCK,
  KIT0_MOVE_COUNT,
  kitTierFor,
  movesetKitTier,
  NPC_HEAL_ITEMS,
  type NpcAiTier,
  type NpcKitTier,
  npcExpertisePoints,
  npcMemberLevel,
  npcStage,
  scaleLevel,
  trainedAheadMoves,
} from '../scaling';
import { npcCallIds } from './calls';
import { npcCombos } from './npcCombos';

/** Moved to the contracts (track I2); re-exported for existing callers. */
export type { NpcTeam } from '../../contracts/npcTeam';
export type { ScalingCtx } from '../../contracts/trainer';

export type NpcTeamDb = Pick<
  ContentDb,
  'families' | 'forms' | 'moves' | 'archetypes' | 'calls' | 'typeChart'
> &
  // The basic combo recipes NPC kits draw on (track gap-combos); without them only custom ones.
  Partial<Pick<ContentDb, 'combos'>> &
  // Held items, for a Master planned trainer's kit (track LEADERS-CORE); without them, none added.
  Partial<Pick<ContentDb, 'items'>> &
  // Region catalogs: Hard and Master evolve a member only into its region's catalog (v0.76).
  Partial<Pick<ContentDb, 'catalogs'>>;

/**
 * Master difficulty escalates a planned trainer's plan (SKILL-AUDIT fix 4a, integrator
 * 2026-12-09; on top of v0.76's level factor, stages, moves, expertise and talents, GDD §20):
 * every member holds an item, the side starts with this much more CP (one more Call), the plan's
 * key Calls are in its Call list, and its key moves are slotted even over an authored list.
 */
export const MASTER_PLAN_CP_BONUS = 2;

/** A Master planned trainer's held item for a form: its type charm, else the first free held item. */
export function masterHeldItem(
  form: FormDef,
  used: ReadonlySet<ItemId>,
  items: NpcTeamDb['items'],
): ItemId | undefined {
  if (!items) return undefined;
  const free = (id: string) => {
    const def = items.get(id as ItemId);
    return def !== undefined && def.kind === 'held' && !used.has(def.id);
  };
  for (const t of form.types) if (free(`${t}-charm`)) return `${t}-charm` as ItemId;
  return [...items.values()]
    .filter((d) => d.kind === 'held' && !used.has(d.id))
    .map((d) => d.id)
    .sort()[0];
}

export interface NpcTeamDeps {
  db: NpcTeamDb;
  /** Moves for a form at a level; defaults to T9's `makeLevelMoveset(db)`. */
  moveset?: LevelMoveset;
  /** The heal item NPCs carry from kit tier 1; none when omitted. */
  healItemId?: ItemId;
  /** Defaults to the engine's sfc32. */
  createRng?: CreateRng;
  /**
   * The type a cut first-leg team keeps (a hall's identity). When omitted, the team's most common
   * type is kept.
   */
  keepType?: TypeId;
  /** False builds the whole authored team even in the first leg (the balance harness's player). */
  firstLegCut?: boolean;
  /**
   * The most Kindrels to field (owner decision v0.76): a hall master's size on the difficulty,
   * `hallMasterTeamSize(position, tier, difficulty)`, which the campaign passes. The members are
   * kept as `keptMembers` keeps them. Absent: the authored team on this difficulty.
   */
  teamSize?: number;
}

export class NpcTeamError extends Error {
  override name = 'NpcTeamError';
}

/** The seed of a trainer's team stream: the save seed combined with the trainer id. */
export function teamSeed(saveSeed: number, trainerId: string): number {
  return combine32(saveSeed >>> 0, fnv1a32(trainerId));
}

function familyForms(db: NpcTeamDb, m: TeamMemberTemplate): FormDef[] {
  const fam = db.families.get(m.familyId);
  if (!fam) throw new NpcTeamError(`unknown family "${m.familyId}"`);
  return fam.forms.map((id) => {
    const f = db.forms.get(id);
    if (!f) throw new NpcTeamError(`family "${fam.id}" lists unknown form "${id}"`);
    return f;
  });
}

/** The form a member fields: its override, else the stage story position picks (branches drawn). */
export function memberForm(db: NpcTeamDb, m: TeamMemberTemplate, stage: number, rng: Rng): FormDef {
  if (m.formOverride !== undefined) {
    const f = db.forms.get(m.formOverride);
    if (!f) throw new NpcTeamError(`unknown form override "${m.formOverride}"`);
    return f;
  }
  const forms = familyForms(db, m);
  const best = Math.max(...forms.filter((f) => f.stage <= stage).map((f) => f.stage));
  const pool = forms.filter((f) => f.stage === best).sort((a, b) => (a.id < b.id ? -1 : 1));
  return pool.length === 1 ? (pool[0] as FormDef) : rng.pick(pool);
}

/** Number of stages in a member's family. */
export function familyStageCount(db: NpcTeamDb, m: TeamMemberTemplate): number {
  return Math.max(...familyForms(db, m).map((f) => f.stage));
}

/** Attacking types at least 2× against some member (dual types multiply). */
export function threatsTo(forms: readonly Pick<FormDef, 'types'>[], chart: TypeChart): TypeId[] {
  return TYPE_IDS.filter((t) => forms.some((f) => f.types.reduce((x, d) => x * matchup(chart, t, d), 1) > 1));
}

/**
 * Authored talents a member owns: one from `KIT_UNLOCK.authoredTalent`, all of them from
 * `talentsToCap`, within the creature's cap (points = level, one capstone, the tier-4
 * allowance, exclusive groups, stage gates). Nodes the chosen form does not offer are skipped.
 */
export function npcTalents(
  db: Pick<ContentDb, 'archetypes'>,
  form: FormDef,
  level: number,
  authored: readonly TalentId[],
  kit: NpcKitTier,
): TalentId[] {
  if (kit < KIT_UNLOCK.authoredTalent) return [];
  const limit = kit >= KIT_UNLOCK.talentsToCap ? Number.POSITIVE_INFINITY : 1;
  const nodes = formTalentNodes(db, form);
  const out: TalentId[] = [];
  const groups = new Set<string>();
  let budget = level;
  let tier4 = 0;
  let capstones = 0;
  for (const id of authored) {
    if (out.length >= limit) break;
    const n = nodes.get(id);
    if (!n || out.includes(id) || n.cost > budget) continue;
    if (n.minStage !== undefined && form.stage < n.minStage) continue;
    if (n.tier === 4 && tier4 >= TALENT_ALLOWANCE.tier4) continue;
    if (n.tier === 5 && capstones >= TALENT_ALLOWANCE.capstones) continue;
    if (n.exclusiveGroup !== undefined && groups.has(n.exclusiveGroup)) continue;
    out.push(id);
    budget -= n.cost;
    if (n.tier === 4) tier4++;
    if (n.tier === 5) capstones++;
    if (n.exclusiveGroup !== undefined) groups.add(n.exclusiveGroup);
  }
  return out;
}

/**
 * The equipped moves. From `KIT_UNLOCK.authoredMoves`, authored `moves` are a priority list
 * (track LEADERS-CORE, at a region track's request): a move the form learns only above its
 * level, or its anatomy forbids, is dropped; the rest are kept in order (moves outside the
 * learnset, such as manual moves, stay), and the level moveset refills the dropped slots (the
 * list's length, at most 4, is kept). So one authored list scales across every band a trainer is met at. Without
 * `form` (old callers), authored moves are taken as they are. Below kit 2: the provider's (4 at kit 0).
 */
export function npcMoves(
  m: TeamMemberTemplate,
  formId: FormId,
  level: number,
  kit: NpcKitTier,
  moveset: LevelMoveset,
  form?: FormDef,
  moves?: NpcTeamDb['moves'],
): MoveId[] {
  const authored = kit >= KIT_UNLOCK.authoredMoves && m.moves !== undefined && m.moves.length > 0;
  if (authored && (!form || !moves)) return [...new Set(m.moves)].slice(0, LOADOUT_MOVE_SLOTS);
  const usual = [...new Set(moveset(formId, level, movesetKitTier(kit)))];
  if (!authored || !form || !moves)
    return usual.slice(0, kit >= KIT_UNLOCK.authoredMoves ? LOADOUT_MOVE_SLOTS : KIT0_MOVE_COUNT);
  // A move the form learns only above its level is dropped; moves outside its learnset (manuals,
  // coverage) stay as authored.
  const firstAt = new Map<MoveId, number>();
  for (const e of form.learnset) firstAt.set(e.moveId, Math.min(firstAt.get(e.moveId) ?? e.level, e.level));
  const extras = new Set<MoveId>(form.npcExtras ?? []);
  const out: MoveId[] = [];
  for (const id of m.moves ?? []) {
    const def = moves.get(id);
    const early = extras.has(id) || (firstAt.get(id) ?? 0) <= level;
    if (out.length < LOADOUT_MOVE_SLOTS && !out.includes(id) && early && def && canUseMove(form, def))
      out.push(id);
  }
  // Only the slots of dropped authored moves are refilled: an author who lists three gets three.
  const room = Math.min(LOADOUT_MOVE_SLOTS, new Set(m.moves).size);
  for (const id of usual) if (out.length < room && !out.includes(id)) out.push(id);
  return out;
}

/** A planned trainer keeps at least this many attacks after its key moves are slotted in. */
export const PLAN_KIT_MIN_ATTACKS = 2;

/**
 * A planned trainer's kit (track LEADERS-CORE): the plan's key moves the form has learned by its
 * level (its learnset, anatomy allowing) replace the moveset's status moves, then its weakest
 * attacks, keeping `PLAN_KIT_MIN_ATTACKS` attacks. A move raising the user's Attack, Special
 * Attack or Speed goes only to the win condition (`winCon` false skips it); defensive raises suit
 * any member. Authored moves are left as they are; a key move the
 * form cannot learn is skipped, so learnsets never change.
 */
export function planKitMoves(
  base: readonly MoveId[],
  form: FormDef,
  level: number,
  keyMoves: readonly MoveId[],
  moves: NpcTeamDb['moves'],
  winCon = true,
): MoveId[] {
  const out = [...base];
  const isKey = new Set(keyMoves);
  const learned = new Set(form.learnset.filter((e) => e.level <= level).map((e) => e.moveId));
  const attack = (id: MoveId) => moves.get(id)?.category !== 'status';
  for (const id of keyMoves) {
    if (out.includes(id) || !learned.has(id)) continue;
    const m = moves.get(id);
    if (!m || !canUseMove(form, m)) continue;
    const setup =
      m.category === 'status' &&
      m.effects.some(
        (e) =>
          e.kind === 'stages' &&
          (e.self === true || m.target === 'self') &&
          (e.by as number) > 0 &&
          ['atk', 'spa', 'spe'].includes(e.stat as string),
      );
    if (setup && !winCon) continue;
    let drop = -1;
    for (let i = out.length - 1; i >= 0 && drop < 0; i--)
      if (!isKey.has(out[i] as MoveId) && !attack(out[i] as MoveId)) drop = i;
    const attacks = out.filter(attack).length;
    if (drop < 0 && attacks > PLAN_KIT_MIN_ATTACKS)
      for (let i = out.length - 1; i >= 0 && drop < 0; i--)
        if (!isKey.has(out[i] as MoveId) && attack(out[i] as MoveId)) drop = i;
    if (drop < 0) continue;
    out[drop] = id;
  }
  return out;
}

/**
 * The kept members with the plan's lead first (track LEADERS-CORE): a planned trainer sends its
 * setter or opener out first even when the team lists it later. Levels are already set, so only
 * the order changes; without a plan, or when the lead was cut, the order is unchanged.
 */
export function leadFirst(keep: readonly number[], trainer: TrainerDef): number[] {
  const lead = trainer.plan?.lead;
  const at = lead === undefined ? -1 : keep.findIndex((i) => trainer.team.members[i]?.familyId === lead);
  if (at <= 0) return [...keep];
  return [keep[at] as number, ...keep.filter((_, j) => j !== at)];
}

function equip(k: Kindrel, moves: readonly MoveId[]): Kindrel {
  const library = [...k.library];
  for (const id of moves)
    if (!library.some((l) => l.moveId === id)) library.push({ moveId: id, masteryPts: 0 });
  const slots: (MoveId | null)[] = [...moves];
  while (slots.length < LOADOUT_MOVE_SLOTS) slots.push(null);
  return { ...k, library, loadout: { ...k.loadout, moves: slots } };
}

/**
 * The first leg of the first region (track curve1, after five blind playtests in which no
 * first-time player cleared a first hall): at k = 0, trainers up to this story position (every
 * region's first hall and the routes before it) are eased on Casual and Normal.
 */
export const FIRST_LEG_STORY_POS = 200;
/** The highest AI tier a first-leg trainer plays at (Basic: 1). */
export const FIRST_LEG_AI_TIER_MAX = 1;
/**
 * First-leg levels, per mille of the usual level. A deeper cut for route trainers (800) was
 * tried: fewer route losses, but less XP, and fewer first-hall wins in the naive-player check.
 */
export const FIRST_LEG_LEVEL_PERMILLE = 900;
/**
 * The most Kindrels a first-leg trainer fields (owner, via the integrator, after the blind
 * playtests: a first hall a new player beats with the starter and one or two catches). The
 * authored team keeps its 4 or more for Hard and Master and later counts; the first leg fields
 * its first members, the ace among them.
 */
export const FIRST_LEG_TEAM_MAX = 3;
/** First-leg route trainers ramp up to the hall: at most this many Kindrels... */
export const FIRST_LEG_ROUTE_TEAM_MAX = 2;
/**
 * ...and one Kindrel up to this story position, met before the player can have caught anything
 * (route trainers and rivals).
 */
export const FIRST_LEG_OPENING_POS = 60;

/** True when `trainer` is eased as part of the first region's first leg (see above). */
export function isFirstLeg(
  trainer: Pick<TrainerDef, 'storyPos'>,
  ctx: Pick<ScalingCtx, 'k' | 'difficulty'>,
): boolean {
  return (
    ctx.k === 0 &&
    trainer.storyPos <= FIRST_LEG_STORY_POS &&
    (ctx.difficulty === 'casual' || ctx.difficulty === 'normal')
  );
}

/**
 * Route trainers (and hall trainers, which have the route role) past a region's first leg (story
 * position above `FIRST_LEG_STORY_POS`) play this many AI tiers higher (SKILL-AUDIT fix 1a,
 * integrator, 2026-12-09: about 88% of battles needed no decisions). Not in the first region
 * played (k = 0), which opens gently on tier 1 (the regions' own tests pin this).
 */
export const ROUTE_AI_TIER_BONUS = 1;

/** The Call list with the plan's key Calls that are legal in the trainer's format added, sorted. */
function withKeyCalls(ids: readonly CallId[], trainer: TrainerDef, calls: NpcTeamDb['calls']): CallId[] {
  const out = new Set(ids);
  for (const id of trainer.plan?.keyCalls ?? []) {
    const def = calls.get(id);
    if (def?.formats.includes(trainer.format)) out.add(id);
  }
  return [...out].sort();
}

/** The AI tier a trainer's built team gets: the scaling table's, raised for later route trainers, capped in the first leg. */
export function npcAiTierOf(
  trainer: Pick<TrainerDef, 'role' | 'storyPos'>,
  ctx: Pick<ScalingCtx, 'k' | 'difficulty'>,
): NpcAiTier {
  const base = aiTierFor(trainer.role, ctx.k, ctx.difficulty);
  const later = trainer.role === 'route' && ctx.k >= 1 && trainer.storyPos > FIRST_LEG_STORY_POS;
  const t = later ? Math.min(AI_TIER_MAX, base + ROUTE_AI_TIER_BONUS) : base;
  return (isFirstLeg(trainer, ctx) ? Math.min(t, FIRST_LEG_AI_TIER_MAX) : t) as NpcAiTier;
}

/** The level at band position `pos` for this trainer (eased in the first leg), as members get it. */
export function npcLevelAt(
  band: LevelBand,
  pos: number,
  trainer: Pick<TrainerDef, 'storyPos'>,
  ctx: Pick<ScalingCtx, 'k' | 'difficulty'>,
): number {
  const l = levelAt(band, pos);
  return isFirstLeg(trainer, ctx) ? scaleLevel(l, FIRST_LEG_LEVEL_PERMILLE) : l;
}

/** How many Kindrels a trainer fields: the authored count, capped in the first leg. */
export function npcTeamSize(
  trainer: Pick<TrainerDef, 'storyPos' | 'team' | 'role'>,
  ctx: Pick<ScalingCtx, 'k' | 'difficulty'>,
): number {
  const n = trainer.team.members.length;
  if (!isFirstLeg(trainer, ctx)) return n;
  // A rival's first meeting can come before the player has caught anything (track STORY2), so
  // rivals ramp up like route trainers do.
  if (trainer.role !== 'route' && trainer.role !== 'rival') return Math.min(n, FIRST_LEG_TEAM_MAX);
  return Math.min(n, trainer.storyPos <= FIRST_LEG_OPENING_POS ? 1 : FIRST_LEG_ROUTE_TEAM_MAX);
}

/**
 * The members kept when a team is cut to `size`, as indexes in team order: the ace (highest
 * level, first on ties), then members of `keepType` (a hall's identity; else the team's most
 * common type, ties going to the type more non-ace members share), then the rest in team order.
 */
export function keptMembers(
  forms: readonly Pick<FormDef, 'types'>[],
  levels: readonly number[],
  size: number,
  keepType?: TypeId,
): number[] {
  const all = forms.map((_, i) => i);
  if (size >= all.length) return all;
  const ace = all.reduce((a, i) => ((levels[i] ?? 0) > (levels[a] ?? 0) ? i : a), 0);
  let identity = keepType;
  if (identity === undefined) {
    const score = new Map<TypeId, number>();
    for (const [i, f] of forms.entries())
      for (const t of f.types) score.set(t, (score.get(t) ?? 0) + (i === ace ? 2 : 3));
    const top = Math.max(...score.values());
    identity = TYPE_IDS.find((t) => score.get(t) === top);
  }
  const typed = (i: number) => identity !== undefined && (forms[i]?.types.includes(identity) ?? false);
  const order = [
    ace,
    ...all.filter((i) => i !== ace && typed(i)),
    ...all.filter((i) => i !== ace && !typed(i)),
  ];
  return order.slice(0, size).sort((a, b) => a - b);
}

/**
 * A plan member (owner decision v0.76, track DIFFICULTY): the plan's lead, a win condition, or a
 * member whose authored moves carry a plan key move. Hard and Master field plan members exactly as
 * authored (no alternate, no extra stage); their moves may still train ahead (never over a key move).
 */
export function isPlanMember(trainer: Pick<TrainerDef, 'plan'>, m: TeamMemberTemplate): boolean {
  const plan = trainer.plan;
  if (!plan) return false;
  if (plan.lead === m.familyId) return true;
  if (plan.winCondition?.includes(m.familyId)) return true;
  const keys = new Set<MoveId>(plan.keyMoves ?? []);
  return (m.moves ?? []).some((id) => keys.has(id));
}

/** True when `m`'s Hard and Master alternate applies on `difficulty`. */
export function altApplies(trainer: Pick<TrainerDef, 'plan'>, m: TeamMemberTemplate, d: Difficulty): boolean {
  const alt = m.hardAlt;
  return alt !== undefined && atLeastDifficulty(d, alt.from ?? 'hard') && !isPlanMember(trainer, m);
}

/**
 * The team a trainer fields on `difficulty` (owner decision v0.76): the members of that
 * difficulty (`from`), each replaced by its alternate where one applies (`hardAlt`; the level
 * offset stays). Casual and Normal never apply an alternate; content without `from` or `hardAlt`
 * is unchanged on every difficulty.
 */
export function teamOnDifficulty(trainer: TrainerDef, difficulty: Difficulty): TeamMemberTemplate[] {
  return trainer.team.members
    .filter((m) => memberOnDifficulty(m, difficulty))
    .map((m) => {
      if (!altApplies(trainer, m, difficulty) || !m.hardAlt) return m;
      const { from: _from, ...alt } = m.hardAlt;
      return { ...alt, ...(m.offset !== undefined ? { offset: m.offset } : {}) };
    });
}

/** The trainer with its team as fielded on `difficulty` (`teamOnDifficulty`). */
export function trainerOnDifficultyTeam(trainer: TrainerDef, difficulty: Difficulty): TrainerDef {
  const members = teamOnDifficulty(trainer, difficulty);
  const same =
    members.length === trainer.team.members.length && members.every((m, i) => m === trainer.team.members[i]);
  return same ? trainer : { ...trainer, team: { ...trainer.team, members } };
}

/**
 * `form` evolved toward `stage` (owner decision v0.76: Hard and Master field members more
 * evolved). Branches are drawn from `rng`; only forms `allowed` admits (the region's catalog, and
 * for a member with authored moves a form that still learns them by its level) are taken, and it
 * stops at a final form or where no allowed evolution is left.
 */
export function evolvedForm(
  db: NpcTeamDb,
  form: FormDef,
  stage: number,
  rng: Rng,
  allowed?: ReadonlySet<FormId> | ((f: FormDef) => boolean),
): FormDef {
  const ok = (x: FormDef) =>
    allowed === undefined || (typeof allowed === 'function' ? allowed(x) : allowed.has(x.id));
  let f = form;
  while (f.stage < stage && f.evolutions.length > 0) {
    const next = [...f.evolutions]
      .map((e) => db.forms.get(e.to))
      .filter((x): x is FormDef => x !== undefined && ok(x))
      .sort((a, b) => (a.id < b.id ? -1 : 1));
    if (next.length === 0) break;
    f = next.length === 1 ? (next[0] as FormDef) : rng.pick(next);
  }
  return f;
}

/**
 * Trained-ahead moves (`KIT_UNLOCK.trainedAhead`, owner decision v0.76): the next `count` attacks of
 * the form's own learnset above `level` (anatomy allowing), each replacing the weakest attack it
 * outranks (`attackRankValue`). Status moves and `keep` (the plan's key moves) are never replaced,
 * so the number of attacks stays. No new moves, no learnset change.
 */
export function trainedAheadKit(
  base: readonly MoveId[],
  form: FormDef,
  level: number,
  count: number,
  moves: NpcTeamDb['moves'],
  keep: ReadonlySet<MoveId> = new Set(),
): MoveId[] {
  if (count <= 0) return [...base];
  const out = [...base];
  const ahead: MoveDef[] = [];
  for (const e of [...form.learnset].sort((a, b) => a.level - b.level)) {
    if (e.level <= level || ahead.length >= count) continue;
    const m = moves.get(e.moveId);
    if (!m || m.category === 'status' || !canUseMove(form, m) || ahead.includes(m)) continue;
    ahead.push(m);
  }
  const rank = (id: MoveId) => {
    const m = moves.get(id);
    return m && m.category !== 'status' ? attackRankValue(form, m) : Number.POSITIVE_INFINITY;
  };
  for (const m of ahead.sort((a, b) => attackRankValue(form, b) - attackRankValue(form, a))) {
    if (out.includes(m.id)) continue;
    let weakest = -1;
    for (const [i, id] of out.entries())
      if (
        !keep.has(id) &&
        rank(id) < attackRankValue(form, m) &&
        (weakest < 0 || rank(id) < rank(out[weakest] as MoveId))
      )
        weakest = i;
    if (weakest >= 0) out[weakest] = m.id;
  }
  return out;
}

/**
 * The talents a member owns on `difficulty` (owner decision v0.76): its authored talents
 * (`npcTalents`), then, on Hard and Master, `DIFFICULTY_TALENT_SHARE` of its level's points spent
 * along the form's first path by the player's auto-allocation and allowance.
 */
export function npcDifficultyTalents(
  db: Pick<ContentDb, 'archetypes'>,
  form: FormDef,
  level: number,
  authored: readonly TalentId[],
  kit: NpcKitTier,
  difficulty: Difficulty,
): TalentId[] {
  const own = npcTalents(db, form, level, authored, kit);
  const share = DIFFICULTY_TALENT_SHARE[difficulty];
  if (share <= 0) return own;
  const points = Math.floor((level * share) / 1000);
  return autoAllocation(form, points, own, form.talentPaths[0], db);
}

/**
 * Builds a trainer's team for a battle. Throws `NpcTeamError` on bad data, including two
 * members that resolve to the same form.
 */
export function buildNpcTeam(authoredTrainer: TrainerDef, ctx: ScalingCtx, deps: NpcTeamDeps): NpcTeam {
  const { db } = deps;
  // Owner decision v0.76: the members of this difficulty, alternates applied (unchanged on Casual
  // and Normal). Plan members are kept as authored.
  const trainer = trainerOnDifficultyTeam(authoredTrainer, ctx.difficulty);
  const raised = atLeastDifficulty(ctx.difficulty, 'hard');
  const moveset = deps.moveset ?? makeLevelMoveset(db);
  const rng = (deps.createRng ?? createRng)(teamSeed(ctx.saveSeed, trainer.id));
  const band = ctx.band ?? bandFor(ctx.k);
  const firstLeg = isFirstLeg(trainer, ctx);
  const aiTier = npcAiTierOf(trainer, ctx);
  const kit = kitTierFor(trainer.role, ctx.k, ctx.difficulty);
  const masterPlan = ctx.difficulty === 'master' && trainer.plan !== undefined;
  const regionId = trainer.regionId === 'global' ? ctx.regionId : trainer.regionId;
  if (regionId === undefined) throw new NpcTeamError(`trainer "${trainer.id}" needs ctx.regionId`);
  if (trainer.team.members.length === 0) throw new NpcTeamError(`trainer "${trainer.id}" has no team`);

  const catalog = db.catalogs?.get(regionId);
  const inCatalog = catalog ? new Set<FormId>([...catalog.exclusive, ...catalog.shared]) : undefined;

  const [p0, p1] = trainer.relLevel;
  const acePos = rng.int(p0, p1);
  const uidRng = rng.fork('uid');
  const classId = kit >= KIT_UNLOCK.classPerks ? trainer.classId : undefined;

  const forms: FormDef[] = [];
  const usedItems = new Set<ItemId>();
  const uids = new Set<string>();
  const built: Kindrel[] = [];
  for (const [i, m] of trainer.team.members.entries()) {
    const stages = familyStageCount(db, m);
    const stage = npcStage(stages, trainer.storyPos, trainer.role, ctx.stageBias ?? 0);
    const usual = npcMemberLevel(band, acePos, i, m.offset ?? 0, ctx.difficulty, ctx.levelFactors);
    const level = firstLeg ? scaleLevel(usual, FIRST_LEG_LEVEL_PERMILLE) : usual;
    let form = memberForm(db, m, stage, rng.fork(`member:${i}`));
    // Owner decision v0.76: on Hard and Master a member other than a plan member is fielded more
    // evolved, as far as its level allows (`difficultyStage`).
    if (raised && !isPlanMember(trainer, m)) {
      const target = difficultyStage(form.stage, stages, level, ctx.difficulty);
      if (target > form.stage) {
        // An authored kit stays: evolve only into forms that learn its authored moves by this level.
        const learned = (f: FormDef, id: MoveId) =>
          (f.npcExtras ?? []).includes(id) || f.learnset.some((e) => e.moveId === id && e.level <= level);
        const kitMoves = (m.moves ?? []).filter((id) => learned(form, id));
        form = evolvedForm(
          db,
          form,
          target,
          rng.fork(`evolve:${i}`),
          (f) => (inCatalog === undefined || inCatalog.has(f.id)) && kitMoves.every((id) => learned(f, id)),
        );
      }
    }
    if (forms.some((f) => f.id === form.id))
      throw new NpcTeamError(`trainer "${trainer.id}" fields form "${form.id}" twice`);
    forms.push(form);
    let heldItem: ItemId | undefined;
    if (kit >= KIT_UNLOCK.heldItems && m.heldItem !== undefined && !usedItems.has(m.heldItem)) {
      heldItem = m.heldItem;
      usedItems.add(heldItem);
    }
    if (masterPlan && heldItem === undefined) {
      heldItem = masterHeldItem(form, usedItems, db.items);
      if (heldItem !== undefined) usedItems.add(heldItem);
    }
    const uid = mintKindrelUid(uidRng, uids);
    uids.add(uid);
    let k = createKindrel(
      {
        uid,
        formId: form.id,
        level,
        capture: {
          method: 'npc',
          regionId,
          gameDay: 0,
          realTime: 0,
          level,
          formId: form.id,
          originalTrainer: trainer.id,
          ...(classId !== undefined ? { classId } : {}),
        },
        ...(heldItem !== undefined ? { heldItem } : {}),
      },
      db,
    );
    const authored = kit >= KIT_UNLOCK.authoredMoves && m.moves !== undefined && m.moves.length > 0;
    const kitMoves = npcMoves(m, form.id, level, kit, moveset, form, db.moves);
    const keys = trainer.plan?.keyMoves ?? [];
    const win = trainer.plan?.winCondition;
    const isWin = !win || win.length === 0 || win.includes(m.familyId);
    const planned =
      (authored && !masterPlan) || keys.length === 0
        ? kitMoves
        : planKitMoves(kitMoves, form, level, keys, db.moves, isWin);
    // Owner decision v0.76: Hard and Master train one or two attacks ahead (none on Casual, Normal).
    const ahead =
      kit >= KIT_UNLOCK.trainedAhead
        ? trainedAheadKit(planned, form, level, trainedAheadMoves(ctx.difficulty), db.moves, new Set(keys))
        : planned;
    k = equip(k, ahead);
    k = { ...k, talents: npcDifficultyTalents(db, form, level, m.talents ?? [], kit, ctx.difficulty) };
    // Combos by kit tier (track gap-combos: `KIT_UNLOCK.predefinedCombos` and up); the eased
    // first leg fields none, as the player cannot have made one yet.
    if (!firstLeg) k = npcCombos(k, form, kit, db);
    built.push(k);
  }

  const keep = leadFirst(
    keptMembers(
      forms,
      built.map((k) => k.level),
      Math.min(
        deps.firstLegCut === false ? trainer.team.members.length : npcTeamSize(trainer, ctx),
        deps.teamSize ?? Number.POSITIVE_INFINITY,
      ),
      deps.keepType,
    ),
    trainer,
  );
  const fielded = keep.map((i) => built[i] as Kindrel);
  const fieldedForms = keep.map((i) => forms[i] as FormDef);

  const threats = threatsTo(fieldedForms, db.typeChart);
  const expertisePoints = npcExpertisePoints(trainer.role, ctx.k, ctx.difficulty);
  const kindrels =
    expertisePoints > 0 && threats.length > 0
      ? fielded.map((k) => seedNpcExpertise(k, threats, expertisePoints))
      : fielded;

  const items: Partial<Record<ItemId, number>> = {};
  if (kit >= KIT_UNLOCK.healItem && deps.healItemId !== undefined) items[deps.healItemId] = NPC_HEAL_ITEMS;

  return {
    trainerId: trainer.id,
    format: trainer.format,
    aiTier,
    kitTier: kit,
    ...(classId !== undefined ? { classId } : {}),
    callIds: masterPlan
      ? withKeyCalls(npcCallIds(kit, trainer.format, db.calls), trainer, db.calls)
      : npcCallIds(kit, trainer.format, db.calls),
    ...(masterPlan ? { cpBonus: MASTER_PLAN_CP_BONUS } : {}),
    items,
    expertisePoints,
    threats,
    kindrels,
  };
}
