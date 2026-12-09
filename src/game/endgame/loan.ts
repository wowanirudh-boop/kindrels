/**
 * The Loan Ladder in the game layer (owner decision 2026-12-09, GDD v0.70; track FRONTIER;
 * content: content/endgame/rentals.ts). The one rental format, hosted by the Horizon Spire:
 *
 *   enter (three Kindrels drawn from the loan pool) → four battles at level 420, set style →
 *   after each win, optionally swap one loaned Kindrel for one of the beaten team's → the run
 *   ends at the fourth win, at a loss, or when the player leaves mid-run.
 *
 * Rules (track FRONTIER minor decisions, planning/DECISIONS.md):
 * - **Nothing of the player's counts.** The loaned team is built from the pool at the format's
 *   level with the last four moves each form knows; no held items, no bag, no trainer classes.
 * - **No trace beyond progress and records.** Loaned Kindrels never enter the party or storage.
 *   The run lives in the `endgame` slice as an ordinary facility record under the format's id;
 *   its entry holds pool ids (`<id>`, or `<id>@<battle>` for one taken from that battle's
 *   opponent), so a suspended run resumes with the same team and nothing else is stored.
 * - **Draws.** The team is fixed by the save seed and the run number; each opponent by the save
 *   seed, run and battle (the facilities' `facilitySeed`), from the same pool, independent of
 *   any swap. Each side has distinct families; the two sides may share a form.
 * - **One swap per win**, made before the next battle, keeping families distinct.
 * - **Rewards** are the format's items, each granted once (facility rules: no money, M6).
 */
import {
  LOAN_LADDER,
  LOAN_POOL,
  LOAN_STREAK,
  type LoanKindrelDef,
  loanById,
} from '../../../content/endgame/rentals';
import type { BattleKindrel, BattleRequest, BattleResult, SideSetup } from '../../contracts/battle';
import type { FacilityDef, FacilityReward } from '../../contracts/endgame';
import {
  type FamilyId,
  type FormId,
  type KindrelUid,
  rulesPresetId,
  type TrainerId,
  trainerId,
} from '../../contracts/ids';
import type { Kindrel } from '../../contracts/kindrel';
import type { TrainerDef } from '../../contracts/trainer';
import { createAiAgent } from '../../engine/ai';
import {
  beginFacilityBattle,
  checkEntry,
  type EntryIssue,
  enterFacility,
  type FacilityEntrant,
  FacilityError,
  type FacilityOpponent,
  type FacilityRecord,
  type FacilityReport,
  facilityLevel,
  facilityRecordOf,
  facilitySeed,
  leaveFacility,
  reportFacilityBattle,
} from '../../engine/endgame';
import { addItem } from '../../engine/progression/items/inventory';
import { createKindrel, toBattleKindrel } from '../../engine/progression/kindrel';
import { combine32, createRng, fnv1a32 } from '../../engine/rng';
import { buildBattleSetup } from '../battle/launcher';
import { formName } from '../slice/catalog';
import { PLAYER_CALLS, PLAYER_ID, type PreparedBattle, type SliceGame } from '../slice/game';
import { ENDGAME_SLICE } from './endgameSlice';
import { facilityRules } from './spire';

/** The format's battle kind: a facility kind never moves money (M6). */
const LOAN_KIND = 'facility' as const;

// ---- Pure rules -----------------------------------------------------------------------------

/** The pool id of an entry slot (`<id>` or `<id>@<battle>`). */
export function loanPoolId(slot: string): string {
  const at = slot.indexOf('@');
  return at < 0 ? slot : slot.slice(0, at);
}

/** The battle a slot was taken from, or null for a slot loaned at entry. */
export function loanTakenFrom(slot: string): number | null {
  const at = slot.indexOf('@');
  return at < 0 ? null : Number(slot.slice(at + 1));
}

/** Draws `n` pool ids of distinct families. */
function drawPool(
  seed: number,
  n: number,
  familyOf: (formId: FormId) => FamilyId,
  pool: readonly LoanKindrelDef[] = LOAN_POOL,
): string[] {
  const rng = createRng(seed >>> 0);
  const left = [...pool];
  const out: string[] = [];
  const families = new Set<string>();
  while (out.length < n && left.length > 0) {
    const k = left.splice(rng.int(0, left.length - 1), 1)[0] as LoanKindrelDef;
    const fam = familyOf(k.formId);
    if (families.has(fam)) continue;
    families.add(fam);
    out.push(k.id);
  }
  if (out.length < n) throw new FacilityError(`the loan pool cannot field ${n} distinct families`);
  return out;
}

/** The team a run is loaned at entry: fixed by the save seed and the run number. */
export function loanTeamIds(
  saveSeed: number,
  runNumber: number,
  familyOf: (formId: FormId) => FamilyId,
  def: FacilityDef = LOAN_LADDER,
): string[] {
  return drawPool(
    combine32(combine32(saveSeed >>> 0, fnv1a32(`loan:${def.id}`)), runNumber >>> 0),
    def.entrySize,
    familyOf,
  );
}

/** A battle's opponent team: fixed by the save seed, run and battle; independent of swaps. */
export function loanOpponentIds(
  saveSeed: number,
  runNumber: number,
  battle: number,
  familyOf: (formId: FormId) => FamilyId,
  def: FacilityDef = LOAN_LADDER,
): string[] {
  return drawPool(facilitySeed(saveSeed, def.id, runNumber, battle), def.opponentSize, familyOf);
}

// ---- The save ------------------------------------------------------------------------------

function endgame(g: SliceGame) {
  return g.system.handle(g.save, ENDGAME_SLICE);
}

const familyOfIn =
  (g: SliceGame) =>
  (formId: FormId): FamilyId =>
    (g.db.forms.get(formId)?.familyId ?? formId) as FamilyId;

/** The Loan Ladder's record (a copy). */
export function loanRecord(g: SliceGame): FacilityRecord {
  return structuredClone(facilityRecordOf(endgame(g).get(), LOAN_LADDER.id));
}

function setLoanRecord(g: SliceGame, r: FacilityRecord): void {
  const s = endgame(g).get();
  endgame(g).set({ ...s, facilities: { ...s.facilities, [LOAN_LADDER.id]: r } });
}

function poolDef(id: string): LoanKindrelDef {
  const d = loanById(id);
  if (!d) throw new FacilityError(`"${id}" is not in the loan pool`);
  return d;
}

/** Entry slots as facility entrants (for the entry check). */
function entrants(g: SliceGame, slots: readonly string[]): FacilityEntrant[] {
  return slots.map((slot) => {
    const d = poolDef(loanPoolId(slot));
    const form = g.db.forms.get(d.formId);
    return {
      uid: slot,
      familyId: (form?.familyId ?? d.formId) as FamilyId,
      legendary: form?.legendary === true,
      level: facilityLevel(LOAN_LADDER, 1),
      types: form?.types ?? [],
    };
  });
}

/** The loaned team (pool defs, in entry order), or null when no run is under way. */
export function loanTeam(g: SliceGame): LoanKindrelDef[] | null {
  const run = loanRecord(g).run;
  return run ? run.entry.map((s) => poolDef(loanPoolId(s))) : null;
}

/** Starts a run with a freshly drawn team, or resumes a suspended one with its team. */
export function enterLoan(g: SliceGame): FacilityRecord {
  const r0 = loanRecord(g);
  const slots = r0.run?.suspended ? r0.run.entry : loanTeamIds(g.save.seed, r0.runs + 1, familyOfIn(g));
  const r = enterFacility(r0, LOAN_LADDER, entrants(g, slots));
  setLoanRecord(g, r);
  return structuredClone(r);
}

/** The next opponent: a facility opponent whose team is drawn from the loan pool. */
export interface LoanOpponent extends FacilityOpponent {
  /** The opponent's pool ids. */
  members: string[];
}

/** The run's next opponent, or null when no run is under way. */
export function loanOpponent(g: SliceGame): LoanOpponent | null {
  const run = loanRecord(g).run;
  if (!run || run.suspended) return null;
  const def = LOAN_LADDER;
  const battle = run.streak;
  const members = loanOpponentIds(g.save.seed, run.number, battle, familyOfIn(g));
  const trainer: TrainerDef = {
    id: trainerId(`${def.id}-r${run.number}-b${battle}`),
    name: `Challenger ${battle + 1}`,
    title: `${def.name}, battle ${battle + 1} of ${LOAN_STREAK}`,
    role: def.roleBySet[0] ?? 'entrantB',
    regionId: 'global',
    relLevel: [1000, 1000],
    storyPos: 1000,
    aiProfile: 'adaptive',
    team: { members: members.map((id) => ({ familyId: familyOfIn(g)(poolDef(id).formId) })) },
    format: def.format,
    intro: [],
    defeat: [],
  };
  return {
    battle,
    setIndex: 0,
    setEnd: battle + 1 === LOAN_STREAK,
    trainer,
    aiTier: def.aiTierBySet[0] ?? 2,
    level: facilityLevel(def, 1),
    seed: facilitySeed(g.save.seed, def.id, run.number, battle),
    kind: 'facility',
    members,
  };
}

/** A loaned Kindrel: the pool form at the format's level, its last four moves, nothing held. */
function loaned(g: SliceGame, d: LoanKindrelDef, uid: string): Kindrel {
  const level = facilityLevel(LOAN_LADDER, 1);
  return createKindrel(
    {
      uid: uid as KindrelUid,
      formId: d.formId,
      level,
      capture: {
        method: 'starter',
        regionId: 'first-wilds',
        gameDay: 0,
        realTime: 0,
        level,
        formId: d.formId,
        originalTrainer: 'loan' as TrainerId,
      },
    },
    g.db,
  );
}

function roster(g: SliceGame, ids: readonly string[], prefix: string): BattleKindrel[] {
  return ids.map((id) => toBattleKindrel(loaned(g, poolDef(id), `${prefix}-${id}`), g.db));
}

export interface LoanBattle extends PreparedBattle {
  opponent: LoanOpponent;
}

/** The next Loan Ladder battle, ready for the view. Changes nothing in the save. */
export function prepareLoanBattle(g: SliceGame): LoanBattle {
  const run = loanRecord(g).run;
  const opponent = loanOpponent(g);
  if (!run || !opponent) throw new FacilityError(`no ${LOAN_LADDER.name} run is under way`);
  const foeId = opponent.trainer.id;
  const controller = `npc:${foeId}`;
  const foeSide: SideSetup = {
    trainerId: foeId,
    roster: roster(g, opponent.members, 'loan-foe'),
    controllers: [controller],
    callIds: [...PLAYER_CALLS],
  };
  const request: BattleRequest = {
    kind: LOAN_KIND,
    format: LOAN_LADDER.format,
    trainerIds: [foeId],
    rulesPreset: rulesPresetId(LOAN_KIND),
    environment: { weather: 'clear' },
  };
  const setup = buildBattleSetup(request, {
    seed: opponent.seed,
    // No bag and no trainer classes: the player's own preparation does not count here.
    player: {
      trainerId: PLAYER_ID,
      roster: roster(g, run.entry.map(loanPoolId), 'loan'),
      callIds: [...PLAYER_CALLS],
    },
    trainerSide: () => foeSide,
    wildSide: () => {
      throw new Error('a loan battle has no wild side');
    },
    rules: facilityRules(LOAN_LADDER, opponent),
  });
  return {
    opponent,
    request,
    setup,
    data: g.data,
    features: { items: g.db.items },
    foe: () => createAiAgent(controller, { tier: opponent.aiTier, data: g.data, forms: g.db.forms }),
    items: g.db.items,
    trainerName: `${opponent.trainer.title}: ${opponent.trainer.name}`,
    nameOfForm: (fid: FormId) => formName(g.db, fid),
  };
}

export interface LoanReport {
  report: FacilityReport;
  /** Rewards added to the bag by this battle. */
  rewards: FacilityReward[];
  /** True when this win completed the ladder (the run is over). */
  completed: boolean;
  lines: string[];
}

/** Reports the next battle as won or lost; rewards go to the bag. Never moves money. */
export function reportLoan(g: SliceGame, opponent: LoanOpponent, won: boolean): LoanReport {
  const report = reportFacilityBattle(beginFacilityBattle(loanRecord(g)), LOAN_LADDER, opponent, won);
  let record = report.record;
  const completed = won && (record.run?.streak ?? 0) >= LOAN_STREAK;
  // The ladder is one short set: its last win ends the run.
  if (completed) record = { ...record, run: null };
  setLoanRecord(g, record);
  let items = g.items();
  for (const x of report.rewards) items = addItem(items, x.itemId, x.count);
  g.setItems(items);
  const lines: string[] = [];
  if (!won) lines.push(`The run ends at ${opponent.battle}.`);
  else if (completed) lines.push(`${LOAN_LADDER.name} cleared: ${LOAN_STREAK} wins.`);
  else lines.push('Victory. You may swap one loaned Kindrel for one of theirs.');
  for (const x of report.rewards)
    lines.push(`Reward: ${g.db.items.get(x.itemId)?.name ?? x.itemId} ×${x.count}`);
  return {
    report: { ...report, record: structuredClone(record) },
    rewards: report.rewards,
    completed,
    lines,
  };
}

/** Reports a played battle. The bag, party and storage are untouched (no bag in the battle). */
export function reportLoanBattle(g: SliceGame, b: LoanBattle, result: BattleResult): LoanReport {
  return reportLoan(g, b.opponent, result.winner === 0);
}

/** The swap on offer between battles: the beaten team's pool ids; null when none is. */
export function loanSwapOffer(g: SliceGame): { battle: number; members: string[] } | null {
  const run = loanRecord(g).run;
  if (!run || run.suspended || run.inBattle || run.streak === 0) return null;
  const battle = run.streak - 1;
  if (run.entry.some((s) => loanTakenFrom(s) === battle)) return null;
  // A beaten Kindrel of a family the team already has is not offered: it could only replace
  // its own family's slot, which changes nothing (the pool holds one Kindrel per family).
  const fam = familyOfIn(g);
  const have = new Set(run.entry.map((s) => fam(poolDef(loanPoolId(s)).formId)));
  const members = loanOpponentIds(g.save.seed, run.number, battle, fam).filter(
    (id) => !have.has(fam(poolDef(id).formId)),
  );
  return members.length > 0 ? { battle, members } : null;
}

/** Every Kindrel of the team just beaten, offered or not (the swap's whole field). */
export function loanBeatenTeam(g: SliceGame): string[] | null {
  const run = loanRecord(g).run;
  if (!run || run.suspended || run.inBattle || run.streak === 0) return null;
  return loanOpponentIds(g.save.seed, run.number, run.streak - 1, familyOfIn(g));
}

/** Why a swap is refused (empty when it may be made). */
export function loanSwapIssues(g: SliceGame, give: number, take: string): EntryIssue[] | string {
  const run = loanRecord(g).run;
  const offer = loanSwapOffer(g);
  if (!run || !offer) return 'No swap is on offer.';
  if (!Number.isInteger(give) || give < 0 || give >= run.entry.length) return 'No such loaned Kindrel.';
  if (!offer.members.includes(take))
    return loanBeatenTeam(g)?.includes(take)
      ? 'Your loaned team already has that family.'
      : 'That Kindrel was not on the team you beat.';
  const next = run.entry.map((s, i) => (i === give ? `${take}@${offer.battle}` : s));
  return checkEntry(LOAN_LADDER, entrants(g, next));
}

/** Swaps loaned Kindrel `give` (entry index) for `take` from the team just beaten. */
export function swapLoan(g: SliceGame, give: number, take: string): FacilityRecord {
  const issues = loanSwapIssues(g, give, take);
  if (typeof issues === 'string') throw new FacilityError(issues);
  if (issues.length > 0) throw new FacilityError(issues.map((i) => i.message).join('; '));
  const r = loanRecord(g);
  const run = r.run as NonNullable<FacilityRecord['run']>;
  const entry = run.entry.map((s, i) => (i === give ? `${take}@${run.streak - 1}` : s));
  const next = { ...r, run: { ...run, entry } };
  setLoanRecord(g, next);
  return structuredClone(next);
}

/** Leaves: before the first battle the run waits with its team; after it, the run ends. */
export function leaveLoan(g: SliceGame): FacilityRecord {
  const r0 = loanRecord(g);
  const run = r0.run;
  // Before the first battle the team waits (no free redraw by leaving); otherwise the
  // facilities' rule: the ladder is one set, so leaving mid-run ends it.
  const r =
    run && !run.suspended && !run.inBattle && run.streak === 0
      ? { ...r0, run: { ...run, suspended: true } }
      : leaveFacility(r0, LOAN_LADDER);
  setLoanRecord(g, r);
  return structuredClone(r);
}

/** A pool Kindrel's display name. */
export function loanName(g: SliceGame, id: string): string {
  return formName(g.db, poolDef(loanPoolId(id)).formId);
}
