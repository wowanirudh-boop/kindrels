/**
 * The post-battle pipeline (creatures-progression draft §3.3–3.10; REVIEW.md C11): one
 * `BattleResult` in, the party's XP, levels, EP, expertise, mastery and lifetime record
 * out, with a report the UI turns into messages. Pure: the party is not changed.
 *
 * - A participant acted on the field in at least one turn and dealt or took damage or used
 *   a move (draft §3.3). Participants earn the active XP share (`activeXpShare`), EP, expertise
 *   and mastery.
 * - Every other party member earns `BENCH_XP_SHARE` of the XP and nothing else. Storage is
 *   not passed in and earns nothing (v0.12).
 * - XP comes from every foe that fainted and from a captured foe, each computed at the
 *   recipient's level before the battle. A retreat earns nothing (draft §3.3).
 * - NPC sides (rivals) use the same function with their own side id.
 */
import type { BattleResult, KindrelBattleReport, SideId } from '../../../contracts/battle';
import type { ContentDb } from '../../../contracts/content';
import type { FormId, KindrelUid, MoveId, RegionId, TypeId } from '../../../contracts/ids';
import type { Kindrel, NotableEntry } from '../../../contracts/kindrel';
import { addEp, battleEp } from '../ep/ep';
import { type EvoContext, eligibleEdges } from '../evolution/evolution';
import { accrueExpertise, pairCounts } from '../expertise/expertise';
import {
  addNotable,
  type BattleOutcome,
  hasMetForm,
  meetForms,
  recordBattle,
  recordKos,
  recordMoveMastered,
  visitRegion,
} from '../history/history';
import { formOf, learnsetUpTo, maxHpOf } from '../kindrel/create';
import {
  comboMasteryPoints,
  type MasteryRank,
  masteryPerUse,
  masteryRank,
  roundMastery,
} from '../kindrel/mastery';
import { activeXpShare, addXp, BENCH_XP_SHARE, hallMasterXp, xpReward } from '../xp/xp';

export interface BattleProgressContext {
  /** The side the party fought on. */
  side: SideId;
  /** Where the battle happened, for the lifetime record. */
  regionId: RegionId;
  gameDay: number;
  /**
   * True in the first region's first leg (k = 0, before its first crest): active participants
   * take the full XP share there (v0.70; `activeXpShare`).
   */
  firstLeg?: boolean;
  /** When given, the report flags Kindrels whose first evolution became available. */
  evo?: EvoContext;
}

export interface MasteryRankUp {
  moveId: MoveId;
  from: MasteryRank;
  to: MasteryRank;
}

/** What happened to one party Kindrel. */
export interface KindrelProgress {
  uid: KindrelUid;
  participant: boolean;
  xp: number;
  levelsGained: number;
  level: number;
  ep: number;
  /** Points gained per type. */
  expertise: Partial<Record<TypeId, number>>;
  /** Level-up moves added to the library. */
  movesLearned: MoveId[];
  masteryRanks: MasteryRankUp[];
  notable: NotableEntry[];
  /** True when no evolution was available before the battle and one is now. */
  evolutionNowAvailable: boolean;
}

export interface BattleProgress {
  party: Kindrel[];
  report: KindrelProgress[];
}

/** The participation rule of draft §3.3, from a battle report. */
export function isParticipant(r: KindrelBattleReport | undefined): boolean {
  if (!r || r.actedTurns === 0) return false;
  return r.moveUses.length > 0 || r.pairs.some((p) => p.dealt > 0 || p.taken > 0);
}

interface Foe {
  formId: FormId;
  level: number;
}

function outcomeFor(result: BattleResult, side: SideId): BattleOutcome {
  if (result.endReason === 'run' || result.winner === 'draw') return 'none';
  return result.winner === side ? 'won' : 'lost';
}

export function applyBattle(
  party: readonly Kindrel[],
  result: BattleResult,
  db: Pick<ContentDb, 'forms' | 'moves' | 'archetypes'>,
  ctx: BattleProgressContext,
): BattleProgress {
  const ours = new Map<KindrelUid, KindrelBattleReport>();
  for (const r of result.perKindrel) if (r.side === ctx.side) ours.set(r.uid, r);

  // Foes as our side saw them; their own reports say whether they fainted.
  const foes = new Map<KindrelUid, Foe>();
  for (const r of ours.values())
    for (const p of r.pairs)
      if (!foes.has(p.foeUid)) foes.set(p.foeUid, { formId: p.foeFormId, level: p.foeLevel });
  const defeated: Foe[] = [];
  for (const r of result.perKindrel) {
    const foe = foes.get(r.uid);
    if (r.side !== ctx.side && r.fainted && foe) defeated.push(foe);
  }
  if (result.captured) defeated.push({ formId: result.captured.formId, level: result.captured.level });
  const strongest = Math.max(0, ...[...foes.values()].map((f) => f.level));

  const retreat = result.endReason === 'run';
  const outcome = outcomeFor(result, ctx.side);
  const lost = outcome === 'lost';
  const trainerOwned = result.kind !== 'wild';

  const report: KindrelProgress[] = [];
  const out = party.map((k) => {
    const rep = ours.get(k.uid);
    const active = isParticipant(rep);
    const earns = active && !retreat;
    const form = formOf(db, k.formId);
    const evoBefore = ctx.evo ? eligibleEdges(k, db, ctx.evo).length > 0 : false;

    // XP and levels.
    let xp = 0;
    if (!retreat) {
      const share = active ? activeXpShare(ctx.firstLeg === true) : BENCH_XP_SHARE;
      for (const foe of defeated)
        xp += xpReward({
          recipientLevel: k.level,
          foeLevel: foe.level,
          foeYield: formOf(db, foe.formId).xpYield,
          trainerOwned,
          share,
        });
      // A hall master's battle pays as if the master fielded at most `HALL_MASTER_XP_MEMBERS`.
      if (result.kind === 'hall') xp = hallMasterXp(xp, defeated.length);
    }
    const pos = addXp({ level: k.level, xpInLevel: k.xpInLevel }, xp);
    const movesLearned = learnsetUpTo(form, pos.level, k.level).filter(
      (m) => !k.library.some((l) => l.moveId === m),
    );
    let hp = rep ? rep.finalHp : k.hp;
    if (hp > 0 && pos.levelsGained > 0) hp += maxHpOf(form, pos.level) - maxHpOf(form, k.level);

    // EP.
    const epGain = earns ? battleEp(result.kind, strongest, k.level, lost) : 0;

    // Expertise and forms met, pair by pair, so a second foe of a new form is no longer new.
    let expertise = k.expertise;
    let history = k.history;
    const gained: Partial<Record<TypeId, number>> = {};
    for (const p of rep?.pairs ?? []) {
      const index = formOf(db, p.foeFormId).index;
      if (earns && pairCounts(p)) {
        const before = expertise;
        expertise = accrueExpertise(expertise, p, {
          ratio: p.foeLevel / k.level,
          faintedAndLost: rep?.fainted === true && lost,
          firstMeeting: !hasMetForm(history, index),
        });
        for (const t of new Set(p.foeTypes)) {
          const d = (expertise[t] ?? 0) - (before[t] ?? 0);
          if (d > 0) gained[t] = Math.round(((gained[t] ?? 0) + d) * 100) / 100;
        }
      }
      history = meetForms(history, [index]);
    }

    // Mastery.
    let library = k.library;
    let combos = k.combos;
    const masteryRanks: MasteryRankUp[] = [];
    if (earns && rep) {
      const pts = new Map<MoveId, number>();
      for (const u of rep.moveUses)
        pts.set(u.moveId, (pts.get(u.moveId) ?? 0) + masteryPerUse(u.targetLevel / k.level));
      library = k.library.map((l) => {
        const add = pts.get(l.moveId);
        if (add === undefined) return l;
        const masteryPts = roundMastery(l.masteryPts + add);
        const from = masteryRank(l.masteryPts);
        const to = masteryRank(masteryPts);
        if (to > from) masteryRanks.push({ moveId: l.moveId, from, to });
        return { ...l, masteryPts };
      });
      // Combos earn like moves (track gap-combos v2): at the mean level ratio of the foes faced.
      const faced = rep.pairs.map((p) => p.foeLevel);
      const ratio = faced.length ? faced.reduce((a, b) => a + b, 0) / faced.length / k.level : 1;
      combos = k.combos.map((c) => {
        const use = rep.comboUses.find((u) => u.comboId === c.comboId);
        return use
          ? { ...c, masteryPts: roundMastery(c.masteryPts + comboMasteryPoints(use.count, ratio)) }
          : c;
      });
    }
    library = [...library, ...movesLearned.map((moveId) => ({ moveId, masteryPts: 0 }))];

    // Lifetime record.
    const notable: NotableEntry[] = [];
    if (active) {
      if (ctx.side === result.winner && result.kind === 'hall' && (history.battles.hall?.won ?? 0) === 0)
        notable.push({
          kind: 'hall-win',
          gameDay: ctx.gameDay,
          regionId: ctx.regionId,
          text: 'First hall victory',
        });
      history = recordBattle(history, result.kind, outcome);
    }
    if (rep) history = recordKos(history, rep.kos, rep.fainted ? 1 : 0);
    history = visitRegion(history, ctx.regionId);
    for (const r of masteryRanks)
      if (r.to === 5) history = recordMoveMastered(history, r.moveId, ctx.gameDay);
    for (const r of masteryRanks)
      if (r.to === 5)
        notable.push({
          kind: 'rank-5',
          gameDay: ctx.gameDay,
          regionId: ctx.regionId,
          text: `Mastered ${r.moveId}`,
        });
    for (const n of notable) history = addNotable(history, n);

    const next: Kindrel = {
      ...k,
      level: pos.level,
      xpInLevel: pos.xpInLevel,
      ep: addEp(k.ep, epGain),
      hp,
      status: rep ? rep.finalStatus : k.status,
      expertise,
      library,
      ready: k.ready.filter((m) => !movesLearned.includes(m)),
      combos,
      history,
    };
    report.push({
      uid: k.uid,
      participant: active,
      xp,
      levelsGained: pos.levelsGained,
      level: pos.level,
      ep: epGain,
      expertise: gained,
      movesLearned,
      masteryRanks,
      notable,
      evolutionNowAvailable: ctx.evo ? !evoBefore && eligibleEdges(next, db, ctx.evo).length > 0 : false,
    });
    return next;
  });
  return { party: out, report };
}

/** Exploration EP to every party Kindrel (never storage). */
export function grantExplorationEp(party: readonly Kindrel[], ep: number): Kindrel[] {
  if (!(ep >= 0)) throw new RangeError('exploration EP must be non-negative');
  return party.map((k) => (ep === 0 ? k : { ...k, ep: addEp(k.ep, ep) }));
}
