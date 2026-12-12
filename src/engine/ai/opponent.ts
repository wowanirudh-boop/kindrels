/**
 * Master's opponent model: the battle seen from the foe's chair, built from the agent's own
 * view only. Foe Kindrels become "own" Kindrels with estimated stats (priors), HP and stamina
 * from their bars and believed moves; the agent's Kindrels become the foe's public view.
 * The foe's Calls are those it has used so far plus the agent's own, and its bag is the
 * agent's own starting bag less what the foe was seen to use (an assumption: "the foe can do
 * what we can"). An Expert-style matrix
 * from that chair gives a prediction of the foe's command.
 */
import type {
  BattleAction,
  BattleKindrel,
  OwnKindrelView,
  PublicKindrelView,
  SideView,
  SlotIndex,
  TurnCommand,
  TurnRequest,
} from '../../contracts/battle';
import type { CallId, KindrelUid } from '../../contracts/ids';
import { STAMINA_COST, STAMINA_POOL } from '../battle/core';
import { NEUTRAL_PROFILE } from './profiles';
import { type Ctx, type FoeCommand, foeSwitch } from './search';
import { buildMatrix } from './tiers/expert';

/** Temperature of the model's prediction over the foe's rows (payoff units). */
export const OPPONENT_MODEL_TEMPERATURE = 4;
/** Foe commands kept from the model. */
export const OPPONENT_MODEL_ROWS = 4;

function estimated(ctx: Ctx, f: PublicKindrelView, rosterIndex: number): OwnKindrelView {
  const stats = ctx.beliefs.priors.stats?.(f.formId, f.level, f.types) as BattleKindrel['stats'];
  const hp = f.hpPct <= 0 ? 0 : Math.max(1, Math.round((f.hpPct * stats.hp) / 100));
  const moves = ctx.beliefs.foeMoves(f);
  const k: BattleKindrel = {
    uid: f.uid,
    formId: f.formId,
    ...(f.ability && { ability: f.ability }),
    ...(f.abilityUsed && { abilityUsed: true }),
    ...(f.exhausted && { exhausted: true }),
    level: f.level,
    types: f.types,
    stats,
    hp,
    status: f.status,
    stamina: Math.round((f.staminaPct * STAMINA_POOL) / 100),
    staminaMax: STAMINA_POOL,
    moves: moves.map((moveId) => ({ moveId })),
    combos: [],
    talents: [],
    expertise: {},
  };
  return {
    ...f,
    kindrel: k,
    rosterIndex,
    moveCosts: moves.flatMap((moveId) => {
      const m = ctx.data.moves.get(moveId);
      return m ? [{ moveId, cost: STAMINA_COST[m.staminaTier] }] : [];
    }),
  };
}

const publicOf = (o: OwnKindrelView): PublicKindrelView => {
  const { kindrel: _k, rosterIndex: _r, moveCosts: _m, ...pub } = o;
  return pub;
};

export interface Flipped {
  view: SideView;
  /** Roster index in the flipped view → the foe Kindrel's uid. */
  uidOf: KindrelUid[];
}

/** The foe's chair, from the agent's view. */
export function flipView(ctx: Ctx, foeCalls: readonly CallId[]): Flipped {
  const v = ctx.view;
  const uidOf: KindrelUid[] = [];
  const active = v.foe.active.map((f) => {
    if (!f) return null;
    uidOf.push(f.uid);
    return estimated(ctx, f, uidOf.length - 1);
  });
  const bench = v.foe.revealedBench.map((f) => {
    uidOf.push(f.uid);
    return estimated(ctx, f, uidOf.length - 1);
  });
  const calls = [...new Set([...foeCalls, ...v.own.callIds])];
  // Own Kindrels the foe has seen: those on the field, and benched ones that have been out.
  const seenBench = v.own.bench.filter(
    (b) => b.revealedMoves.length > 0 || b.hpPct < 100 || b.kindrel.hp <= 0,
  );
  const view: SideView = {
    side: ctx.foe,
    kind: v.kind,
    format: v.format,
    own: { active, bench, cp: v.foe.cp, callIds: calls },
    foe: {
      active: v.own.active.map((o) => (o ? publicOf(o) : null)),
      revealedBench: seenBench.map(publicOf),
      rosterSize: v.own.active.filter((o) => o !== null).length + v.own.bench.length,
      cp: v.own.cp,
    },
    field: { ...v.field, sideConditions: [v.field.sideConditions[1], v.field.sideConditions[0]] },
  };
  return { view, uidOf };
}

/** A flipped-view switch, as the agent's payoff names a foe switch (by the incoming uid). */
function asFoeSwitch(a: BattleAction, uidOf: readonly KindrelUid[]): BattleAction {
  if (a.kind !== 'switch') return a;
  return foeSwitch(a.slot, uidOf[a.rosterIndex] as string);
}

/** The foe's likely commands from its chair, with probabilities (soft-maxed matrix scores). */
export function modelFoe(ctx: Ctx, foeCalls: readonly CallId[]): FoeCommand[] {
  const flipped = flipView(ctx, foeCalls);
  const slots: SlotIndex[] = [];
  flipped.view.own.active.forEach((o, s) => {
    if (o && o.kindrel.hp > 0) slots.push(s as SlotIndex);
  });
  if (slots.length === 0) return [];
  const fctx: Ctx = {
    ...ctx,
    view: flipped.view,
    me: ctx.foe,
    foe: ctx.me,
    profile: NEUTRAL_PROFILE,
    memory: ctx.memory.imaginedFoeMemory(),
  };
  const req: TurnRequest = { side: ctx.foe, turn: ctx.view.field.turn + 1, slots };
  const m = buildMatrix(fctx, req);
  const top = Math.max(...m.scores);
  const ranked = m.scores
    .map((s, i) => ({ i, w: Math.exp((s - top) / OPPONENT_MODEL_TEMPERATURE) }))
    .sort((a, b) => b.w - a.w)
    .slice(0, OPPONENT_MODEL_ROWS);
  const tot = ranked.reduce((a, x) => a + x.w, 0);
  return ranked.map(({ i, w }) => {
    const row = m.rows[i] as TurnCommand;
    const cmd: TurnCommand = { actions: row.actions.map((a) => asFoeSwitch(a, flipped.uidOf)) };
    if (row.call) {
      cmd.call = { ...row.call };
      if (row.call.withdraw) cmd.call.withdraw = asFoeSwitch(row.call.withdraw, flipped.uidOf);
    }
    return { cmd, p: w / tot };
  });
}
