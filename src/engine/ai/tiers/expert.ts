/**
 * Tier 3, Expert: a simultaneous-move payoff matrix over own candidate commands × predicted
 * foe commands (from believed moves), solved by maximin with a prediction bias. Combos,
 * Calls, items and Withdraw switches are rows of the matrix; doubles build joint commands
 * from a beam of the top `BEAM_PER_SLOT` options per slot.
 */
import type { SlotIndex, TurnCommand, TurnRequest } from '../../../contracts/battle';
import {
  biasedMaximin,
  type Ctx,
  callVariants,
  commandOf,
  compatible,
  type FoeCommand,
  type Option,
  ownOptions,
  type PairResult,
  payoff,
  predictFoe,
} from '../search';
import { allowed } from './common';

/** Joint doubles commands: the top options per slot. */
export const BEAM_PER_SLOT = 4;
/** Predicted foe options per foe slot in doubles (singles keep them all). */
export const FOE_BEAM_PER_SLOT = 2;
/** Rows that also get Call variants. */
export const CALL_VARIANT_ROWS = 4;
export const CALL_VARIANT_ROWS_DOUBLES = 2;
/** Weight of the prediction against the worst case, before the profile's risk. */
export const EXPERT_PREDICTION_BIAS = 0.6;

export interface Matrix {
  rows: TurnCommand[];
  cols: FoeCommand[];
  prior: number[];
  /** cells[r][c] */
  cells: PairResult[][];
  /** Expert score per row. */
  scores: number[];
  lambda: number;
}

export function predictionLambda(ctx: Ctx): number {
  return Math.max(0.2, Math.min(0.9, EXPERT_PREDICTION_BIAS * ctx.profile.risk));
}

const FULL = { switches: true, combos: true, items: true, withdraw: true, statusMoves: true };

/** Candidate own commands for the request. */
function candidateRows(ctx: Ctx, req: TurnRequest, top: TurnCommand): TurnCommand[] {
  const perSlotOpts: Option[][] = [];
  const seen = new Set<SlotIndex>();
  // A slot asked twice (a boss) cannot Withdraw (the incoming Kindrel would take both actions)
  // or use an item (an item takes the slot's first action).
  const repeated = new Set(req.slots).size !== req.slots.length;
  for (const slot of req.slots) {
    const again = seen.has(slot);
    seen.add(slot);
    const opts = ownOptions(
      ctx,
      slot,
      again
        ? { ...FULL, switches: false, combos: false, items: false, withdraw: false }
        : { ...FULL, withdraw: !repeated, items: !repeated },
    ).filter((o) => allowed(o.action, again, { switched: new Set(), combo: false, item: false }));
    perSlotOpts.push(opts.length > 0 ? opts : [{ slot, action: { kind: 'rest', slot } }]);
  }
  if (perSlotOpts.length === 1) return (perSlotOpts[0] as Option[]).map((o) => commandOf([o]));
  // Beam: rank each slot's options alone against the most likely foe command. Each beam keeps
  // its best plain option (a move, Strain or Rest) so a joint command always exists.
  const plain = (o: Option) =>
    !o.call && (o.action.kind === 'move' || o.action.kind === 'strain' || o.action.kind === 'rest');
  const beams = perSlotOpts.map((opts) => {
    const ranked = opts
      .map((o) => ({ o, v: payoff(ctx, commandOf([o]), top).value }))
      .sort((a, b) => b.v - a.v);
    const beam = ranked.slice(0, BEAM_PER_SLOT).map((x) => x.o);
    const p = ranked.find((x) => plain(x.o));
    if (p && !beam.includes(p.o)) beam.push(p.o);
    return beam;
  });
  let joint: Option[][] = [[]];
  for (const beam of beams) {
    const next: Option[][] = [];
    for (const j of joint) for (const o of beam) if (compatible([...j, o])) next.push([...j, o]);
    joint = next;
  }
  if (joint.length === 0)
    joint = [req.slots.map((slot) => ({ slot, action: { kind: 'rest', slot } }) as Option)];
  return joint.map(commandOf);
}

const cmdKey = (c: TurnCommand) => JSON.stringify(c);

/**
 * Builds and scores the matrix (Expert's solve; Master starts from it). `model` adds foe
 * commands from an opponent model, mixed into the prior with weight `modelWeight`.
 */
export function buildMatrix(ctx: Ctx, req: TurnRequest, model: FoeCommand[] = [], modelWeight = 0): Matrix {
  const doubles = ctx.view.format === 'doubles';
  // Doubles leave predicted foe switches out: the joint space would square.
  let cols = predictFoe(ctx, { switches: !doubles, perSlot: doubles ? FOE_BEAM_PER_SLOT : 8 });
  if (model.length > 0 && modelWeight > 0) {
    const byKey = new Map<string, FoeCommand>();
    for (const c of cols) byKey.set(cmdKey(c.cmd), { cmd: c.cmd, p: c.p * (1 - modelWeight) });
    for (const c of model) {
      const k = cmdKey(c.cmd);
      const cur = byKey.get(k);
      if (cur) cur.p += c.p * modelWeight;
      else byKey.set(k, { cmd: c.cmd, p: c.p * modelWeight });
    }
    cols = [...byKey.values()].sort((a, b) => b.p - a.p);
  }
  const prior = cols.map((c) => c.p);
  const lambda = predictionLambda(ctx);
  const rows = candidateRows(ctx, req, (cols[0] as FoeCommand).cmd);
  const cells = rows.map((r) => cols.map((c) => payoff(ctx, r, c.cmd)));
  const scores = cells.map((row) =>
    biasedMaximin(
      row.map((x) => x.value),
      prior,
      lambda,
    ),
  );
  // Call variants on the best rows.
  const order = scores.map((s, i) => ({ s, i })).sort((a, b) => b.s - a.s);
  for (const { i } of order.slice(0, doubles ? CALL_VARIANT_ROWS_DOUBLES : CALL_VARIANT_ROWS))
    for (const v of callVariants(ctx, rows[i] as TurnCommand)) {
      const row = cols.map((c) => payoff(ctx, v, c.cmd));
      rows.push(v);
      cells.push(row);
      scores.push(
        biasedMaximin(
          row.map((x) => x.value),
          prior,
          lambda,
        ),
      );
    }
  return { rows, cols, prior, cells, scores, lambda };
}

export function bestRow(m: Matrix): number {
  let best = 0;
  for (let i = 1; i < m.scores.length; i++)
    if ((m.scores[i] as number) > (m.scores[best] as number)) best = i;
  return best;
}

export function expertTurn(ctx: Ctx, req: TurnRequest): TurnCommand {
  const m = buildMatrix(ctx, req);
  return m.rows[bestRow(m)] as TurnCommand;
}
