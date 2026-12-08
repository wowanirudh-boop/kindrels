/**
 * Tier 4, Master: Expert's matrix, then a 2-ply lookahead on the top lines (each projected
 * onto the next turn's view and valued by a 1-ply search there), a mixed strategy by regret
 * matching so a fixed pattern cannot exploit it, and resource planning across the remaining
 * roster (replacements weigh every seen foe, not only the one on the field).
 */
import type {
  OwnKindrelView,
  PublicKindrelView,
  ReplacementRequest,
  SideView,
  SlotIndex,
  TurnCommand,
  TurnRequest,
} from '../../../contracts/battle';
import type { KindrelUid } from '../../../contracts/ids';
import type { Rng } from '../../../contracts/rng';
import { replacementOptions } from '../../battle/core';
import { modelFoe } from '../opponent';
import { planReplacementBonus } from '../plan';
import {
  biasedMaximin,
  type Ctx,
  commandOf,
  ownOptions,
  type PairResult,
  payoff,
  predictFoe,
  regretMatching,
} from '../search';
import { candidates, matchup, weightedPick } from './common';
import { bestRow, buildMatrix, type Matrix } from './expert';

/** Rows and foe columns the lookahead expands (singles; doubles expand fewer to keep the budget). */
export const MASTER_TOP_ROWS = 6;
export const MASTER_TOP_COLS = 4;
export const MASTER_TOP_ROWS_DOUBLES = 3;
export const MASTER_TOP_COLS_DOUBLES = 2;
/** Weight of the second ply. */
export const LOOKAHEAD_DISCOUNT = 0.6;
/** Regret-matching iterations. */
export const REGRET_ITERATIONS = 50;
/** How much the simulated foe stays anchored to the prediction. */
export const REGRET_ANCHOR = 0.4;
/** Rows within this many payoff units of the best enter the mixed strategy. */
export const MIX_EPSILON = 4;
/** Weight of the regret-matching mix against always playing the best line. */
export const MIX_WEIGHT = 0.3;
/** No action gets more than this share while another row is in the mix. */
export const MAX_ACTION_SHARE = 0.85;
/** Weight of the other seen foes in a replacement choice. */
export const ROSTER_PLAN_WEIGHT = 0.35;

function standIn(f: PublicKindrelView): PublicKindrelView {
  return {
    ...f,
    uid: `standin-${f.uid}` as KindrelUid,
    hpPct: 100,
    staminaPct: 100,
    status: null,
    volatiles: [],
    stages: {},
    windup: false,
    revealedMoves: [],
  };
}

function applyStages(
  stages: Partial<Record<string, number>>,
  effects: readonly { kind: string; [k: string]: unknown }[],
  self: boolean,
): Partial<Record<string, number>> {
  const out = { ...stages };
  for (const e of effects) {
    if (e.kind !== 'stages' || (e.self === true) !== self || ((e.chance as number | undefined) ?? 100) < 50)
      continue;
    const s = e.stat as string;
    out[s] = Math.max(-6, Math.min(6, (out[s] ?? 0) + (e.by as number)));
  }
  return out;
}

/** The expected next view after a pair of commands (faint when the chance is at least half). */
export function project(ctx: Ctx, pr: PairResult, own: TurnCommand): SideView {
  const v = pr.view;
  const me = ctx.me;
  const out = pr.outcome;
  const ownActive: (OwnKindrelView | null)[] = [];
  let bench = v.own.bench.slice();
  for (let s = 0; s < v.own.active.length; s++) {
    const o = v.own.active[s];
    if (!o) {
      ownActive.push(null);
      continue;
    }
    const max = o.kindrel.stats.hp;
    const faint = (out.faintChance[me][s] ?? 0) >= 0.5;
    const hp = faint ? 0 : Math.max(1, Math.round(o.kindrel.hp - ((out.hpLossPct[me][s] ?? 0) * max) / 100));
    const a = own.actions.find((x) => 'slot' in x && x.slot === s);
    const m = a?.kind === 'move' ? ctx.data.moves.get(a.moveId) : undefined;
    const stages = m ? applyStages(o.stages, m.effects, true) : o.stages;
    const next: OwnKindrelView = {
      ...o,
      hpPct: Math.floor((hp * 100) / max),
      stages,
      kindrel: { ...o.kindrel, hp, stamina: pr.stamina[s] ?? o.kindrel.stamina },
    };
    if (!faint) ownActive.push(next);
    else {
      const able = bench.filter((b) => b.kindrel.hp > 0).sort((x, y) => y.hpPct - x.hpPct);
      const r = able[0];
      bench = bench.filter((b) => b !== r).concat([next]);
      ownActive.push(r ?? null);
    }
  }
  const foeActive: (PublicKindrelView | null)[] = [];
  let revealed = v.foe.revealedBench.slice();
  const seen = v.foe.active.filter((f) => f !== null).length + revealed.length;
  let unseen = Math.max(0, v.foe.rosterSize - seen);
  for (let s = 0; s < v.foe.active.length; s++) {
    const f = v.foe.active[s];
    if (!f) {
      foeActive.push(null);
      continue;
    }
    const faint = (out.faintChance[ctx.foe][s] ?? 0) >= 0.5;
    let stages = f.stages;
    for (const a of own.actions)
      if (a.kind === 'move') {
        const m = ctx.data.moves.get(a.moveId);
        if (m && m.category === 'status') stages = applyStages(stages as never, m.effects, false);
      }
    if (!faint) {
      foeActive.push({
        ...f,
        stages,
        hpPct: Math.max(1, Math.round(f.hpPct - (out.hpLossPct[ctx.foe][s] ?? 0))),
      });
      continue;
    }
    const next = revealed.find((b) => b.hpPct > 0);
    if (next) {
      revealed = revealed.filter((b) => b !== next).concat([{ ...f, hpPct: 0 }]);
      foeActive.push(next);
    } else if (unseen > 0) {
      unseen--;
      foeActive.push(standIn(f));
    } else foeActive.push(null);
  }
  return {
    ...v,
    own: { ...v.own, active: ownActive, bench },
    foe: { ...v.foe, active: foeActive, revealedBench: revealed },
    field: { ...v.field, turn: v.field.turn + 1 },
  };
}

const SECOND_PLY = { switches: true, combos: true, items: false, withdraw: false, statusMoves: true };
/** Doubles' second ply looks at attacks and Rest only (the joint space is large). */
const SECOND_PLY_DOUBLES = {
  switches: false,
  combos: false,
  items: false,
  withdraw: false,
  statusMoves: false,
};

/** A 1-ply value of a projected view: the best own option against the top two predictions. */
export function secondPly(ctx: Ctx, v: SideView): number {
  const c: Ctx = { ...ctx, view: v };
  const ownAlive = v.own.active.some((o) => o !== null && o.kindrel.hp > 0);
  const foeAlive = v.foe.active.some((f) => f !== null && f.hpPct > 0);
  if (!ownAlive) return -60;
  if (!foeAlive) return 60;
  const cols = predictFoe(c, { switches: false, perSlot: v.format === 'doubles' ? 1 : 2 }).slice(0, 2);
  const tot = cols.reduce((a, x) => a + x.p, 0);
  const prior = cols.map((x) => x.p / tot);
  let total = 0;
  v.own.active.forEach((o, s) => {
    if (!o || o.kindrel.hp <= 0) return;
    let best = Number.NEGATIVE_INFINITY;
    for (const opt of ownOptions(
      c,
      s as SlotIndex,
      v.format === 'doubles' ? SECOND_PLY_DOUBLES : SECOND_PLY,
    )) {
      const row = cols.map((col) => payoff(c, commandOf([opt]), col.cmd).value);
      best = Math.max(best, biasedMaximin(row, prior, 0.6));
    }
    if (Number.isFinite(best)) total += best;
  });
  return total;
}

export interface MasterStrategy {
  rows: TurnCommand[];
  /** Probability per row (sums to 1). */
  probs: number[];
  /** Rows in the mixed strategy. */
  support: number;
}

/** Master's mixed strategy for a turn (exposed for the mixed-strategy test). */
export function masterStrategy(ctx: Ctx, req: TurnRequest, base?: Matrix): MasterStrategy {
  const m = base ?? masterMatrix(ctx, req);
  const doubles = ctx.view.format === 'doubles';
  const order = m.scores
    .map((s, i) => ({ s, i }))
    .sort((a, b) => b.s - a.s)
    .slice(0, doubles ? MASTER_TOP_ROWS_DOUBLES : MASTER_TOP_ROWS);
  const colOrder = m.cols
    .map((c, j) => ({ p: c.p, j }))
    .sort((a, b) => b.p - a.p)
    .slice(0, doubles ? MASTER_TOP_COLS_DOUBLES : MASTER_TOP_COLS);
  const pTot = colOrder.reduce((a, x) => a + x.p, 0);
  const prior = colOrder.map((x) => x.p / pTot);
  // Each expanded cell: the one-turn payoff plus the discounted value of the projected next turn.
  const cells = order.map(({ i }) =>
    colOrder.map(({ j }) => {
      const pr = (m.cells[i] as PairResult[])[j] as PairResult;
      const next = project(ctx, pr, m.rows[i] as TurnCommand);
      return pr.value + LOOKAHEAD_DISCOUNT * secondPly(ctx, next);
    }),
  );
  // A row's score: Expert's score over every predicted column, plus the expected lookahead gain.
  const scores = order.map(({ i }, k) => {
    const row = cells[k] as number[];
    const gain = colOrder.reduce(
      (acc, { j }, c) =>
        acc +
        (prior[c] as number) * ((row[c] as number) - ((m.cells[i] as PairResult[])[j] as PairResult).value),
      0,
    );
    return (m.scores[i] as number) + gain;
  });
  const top = Math.max(...scores);
  const support = order
    .map((_, k) => k)
    .filter((k) => (scores[k] as number) >= top - MIX_EPSILON)
    .sort((a, b) => (scores[b] as number) - (scores[a] as number) || a - b);
  const rows = support.map((k) => m.rows[(order[k] as { i: number }).i] as TurnCommand);
  if (support.length === 1) return { rows, probs: [1], support: 1 };
  const sub = support.map((k) => cells[k] as number[]);
  const rm = regretMatching(sub, prior, REGRET_ITERATIONS, REGRET_ANCHOR);
  // Blend with the best line (support index 0 is the top score), then cap the largest share.
  let probs = rm.map((x, k) => MIX_WEIGHT * x + (k === 0 ? 1 - MIX_WEIGHT : 0));
  probs = capShare(
    probs,
    support.map((k) => scores[k] as number),
  );
  return { rows, probs, support: support.length };
}

/** Caps the largest share at `MAX_ACTION_SHARE`, giving the rest to the others by score. */
export function capShare(probs: number[], scores: readonly number[]): number[] {
  const out = probs.slice();
  const iMax = out.indexOf(Math.max(...out));
  const excess = (out[iMax] as number) - MAX_ACTION_SHARE;
  if (excess <= 0) return out;
  out[iMax] = MAX_ACTION_SHARE;
  const others = out.map((_, i) => i).filter((i) => i !== iMax);
  const low = Math.min(...others.map((i) => scores[i] as number));
  const w = others.map((i) => (scores[i] as number) - low + 1);
  const wt = w.reduce((a, b) => a + b, 0);
  others.forEach((i, k) => {
    out[i] = (out[i] as number) + (excess * (w[k] as number)) / wt;
  });
  return out;
}

/** Master trusts its (better) prediction more than Expert does. */
export const MASTER_LAMBDA_BONUS = 0.4;
/** Weight of the opponent model in Master's prediction (the rest is the damage-based prior). */
export const OPPONENT_MODEL_WEIGHT = 0.7;

/** Master's matrix: Expert's, with the opponent model's predicted foe commands mixed in. */
export function masterMatrix(ctx: Ctx, req: TurnRequest): Matrix {
  const model = modelFoe(ctx, [...ctx.memory.foeCalls]);
  const m = buildMatrix(ctx, req, model, OPPONENT_MODEL_WEIGHT);
  m.lambda = Math.min(0.95, m.lambda + MASTER_LAMBDA_BONUS);
  m.scores = m.cells.map((row) =>
    biasedMaximin(
      row.map((x) => x.value),
      m.prior,
      m.lambda,
    ),
  );
  return m;
}

export function masterTurn(ctx: Ctx, req: TurnRequest, rng: Rng): TurnCommand {
  const m = masterMatrix(ctx, req);
  if (m.rows.length === 1) return m.rows[0] as TurnCommand;
  const s = masterStrategy(ctx, req, m);
  if (s.rows.length === 0) return m.rows[bestRow(m)] as TurnCommand;
  return weightedPick(s.rows, s.probs, rng);
}

/** Replacements with roster planning: the matchup now, plus the matchups against the other seen foes. */
export function replaceWithPlanning(ctx: Ctx, req: ReplacementRequest): number[] {
  const pool = replacementOptions(ctx.view);
  const others = ctx.view.foe.revealedBench.filter((f) => f.hpPct > 0);
  const out: number[] = [];
  for (const slot of req.slots) {
    let best = -1;
    let bestScore = Number.NEGATIVE_INFINITY;
    for (const r of pool) {
      if (out.includes(r)) continue;
      const b = ctx.view.own.bench.find((x) => x.rosterIndex === r) as OwnKindrelView;
      let s = matchup(ctx, slot, b) + planReplacementBonus(ctx.plan, ctx.view, b, candidates(ctx, pool, out));
      // Keeping a Kindrel that is the only good answer to a later foe is worth something.
      for (const f of others) {
        const alt = { ...ctx.view, foe: { ...ctx.view.foe, active: [f] } };
        const here = matchup(ctx, slot, b, alt);
        const bestOther = Math.max(
          ...pool
            .filter((x) => x !== r)
            .map((x) =>
              matchup(ctx, slot, ctx.view.own.bench.find((y) => y.rosterIndex === x) as OwnKindrelView, alt),
            ),
          Number.NEGATIVE_INFINITY,
        );
        if (Number.isFinite(bestOther) && here > bestOther)
          s -= (ROSTER_PLAN_WEIGHT * (here - bestOther)) / Math.max(1, others.length);
      }
      if (s > bestScore) {
        bestScore = s;
        best = r;
      }
    }
    if (best >= 0) out.push(best);
  }
  return out;
}
