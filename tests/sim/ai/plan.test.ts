/**
 * Plan-aware play (track LEADERS-CORE; owner decision 2026-12-09, "1+2"): a trainer with a
 * `TrainerPlan` leads with its setter, never resets a field that is up, lays hazards, sets its
 * win condition up while it is safe and then attacks, keeps the setter and the win condition for
 * the right moment, and a trainer without a plan plays exactly as before.
 */
import { describe, expect, it } from 'vitest';
import type { BattleAction, BattleKindrel, SideView, TurnCommand } from '../../../src/contracts/battle';
import type { FormDef } from '../../../src/contracts/form';
import type { FamilyId, FormId, MoveId } from '../../../src/contracts/ids';
import type { AiTier, TrainerPlan } from '../../../src/contracts/trainer';
import {
  basicPlanAction,
  createAiAgent,
  PLAN_VALUE,
  planBonus,
  planReplacementBonus,
  resolvePlan,
} from '../../../src/engine/ai';
import { createRng } from '../../../src/engine/rng';
import { beliefs, DATA, ITEMS, kindrelOf, spot } from './fixtures';

const fam = (s: string) => s as FamilyId;

/** A form catalog just big enough for the plan to tell families apart (`form-<uid>` → `<uid>`). */
function formsFor(uids: readonly string[]): ReadonlyMap<FormId, FormDef> {
  return new Map(uids.map((u) => [`form-${u}` as FormId, { familyId: u } as unknown as FormDef]));
}

function planned(tier: AiTier, plan: TrainerPlan | undefined, uids: readonly string[], seed = 1) {
  return createAiAgent('npc', {
    tier,
    data: DATA,
    seed,
    beliefs: beliefs(),
    items: ITEMS,
    forms: formsFor(uids),
    ...(plan ? { plan } : {}),
  });
}

const firstMove = (cmd: TurnCommand) => {
  const a = cmd.actions[0];
  return a?.kind === 'move' ? (a.moveId as string) : a?.kind;
};

const RAIN: TrainerPlan = {
  archetype: 'weather',
  lead: fam('setter'),
  winCondition: [fam('sweeper')],
  keyMoves: ['rain-chant' as never],
  switchRule: 'preserveWinCondition',
};

const setter = () => kindrelOf('setter', ['water'], ['spray-shot', 'rain-chant', 'undertow']);
const sweeper = () => kindrelOf('sweeper', ['water'], ['undertow', 'spray-shot', 'dark-scheme']);
let foeN = 0;
const foe = () => kindrelOf(`foe${foeN++}`, ['normal'], ['shoulder-bump', 'rolling-charge']);

describe('plan-aware AI (LEADERS-CORE)', () => {
  it.each([1, 2, 3, 4] as const)('tier %i leads with the weather setter on turn 1', (tier) => {
    const { cmd } = spot(planned(tier, RAIN, ['setter', 'sweeper']), [setter(), sweeper()], [foe(), foe()]);
    expect(firstMove(cmd)).toBe('rain-chant');
  });

  it('without a plan the same Smart trainer attacks instead (the plan, not the kit, sets the weather)', () => {
    const { cmd } = spot(planned(2, undefined, ['setter', 'sweeper']), [setter(), sweeper()], [foe(), foe()]);
    expect(firstMove(cmd)).not.toBe('rain-chant');
  });

  it('never resets a weather that is already up', () => {
    const agent = planned(2, RAIN, ['setter', 'sweeper']);
    const { view } = spot(agent, [setter(), sweeper()], [foe(), foe()]);
    const rainy: SideView = { ...view, field: { ...view.field, weather: 'rain' } };
    const cmd = agent.chooseTurn(rainy, { turn: 2, slots: [0] } as never, createRng(1).fork('t'));
    expect(firstMove(cmd)).not.toBe('rain-chant');
    expect(basicPlanAction(resolvePlan(RAIN, DATA.moves, formsFor(['setter'])), rainy, 0)).toBeNull();
  });

  it('renews its weather on the last turn it lasts, not before', () => {
    const agent = planned(2, RAIN, ['setter', 'sweeper']);
    // A bulky foe: no single hit decides the turn, so the plan's weather is worth keeping up.
    const wall = () => kindrelOf(`wall${foeN++}`, ['normal'], ['shoulder-bump'], { base: 120 });
    const { view } = spot(agent, [setter(), sweeper()], [wall(), wall()]);
    agent.observe?.([
      { kind: 'turnStart', turn: 1 },
      { kind: 'weather', weather: 'rain', turns: 5 },
    ] as never);
    const at = (turn: number): SideView => ({ ...view, field: { ...view.field, weather: 'rain', turn } });
    const early = agent.chooseTurn(at(3), { turn: 3, slots: [0] } as never, createRng(1).fork('t'));
    expect(firstMove(early)).not.toBe('rain-chant');
    const last = agent.chooseTurn(at(5), { turn: 5, slots: [0] } as never, createRng(1).fork('t'));
    expect(firstMove(last)).toBe('rain-chant');
  });

  it('lays its hazard on turn 1 against a full team, and not when the foe has no one left to come in', () => {
    const plan: TrainerPlan = {
      archetype: 'hazards',
      lead: fam('layer'),
      keyMoves: ['shard-scatter' as never],
    };
    const layer = () => kindrelOf('layer', ['rock'], ['boulder-roll', 'shard-scatter']);
    const full = spot(planned(2, plan, ['layer']), [layer()], [foe(), foe(), foe(), foe()]);
    expect(firstMove(full.cmd)).toBe('shard-scatter');
    const last = spot(planned(2, plan, ['layer']), [layer()], [foe()]);
    expect(firstMove(last.cmd)).not.toBe('shard-scatter');
  });

  it('sets the win condition up while it is safe, then sweeps once it reaches its stages', () => {
    const plan: TrainerPlan = {
      archetype: 'setupSweeper',
      winCondition: [fam('sweeper')],
      keyMoves: ['dark-scheme' as never],
      setupStages: 2,
    };
    const agent = planned(2, plan, ['sweeper']);
    const weak = () => kindrelOf(`weak${foeN++}`, ['normal'], ['shoulder-bump'], { base: 60 });
    const { view, cmd } = spot(agent, [sweeper()], [weak(), weak()]);
    expect(firstMove(cmd)).toBe('dark-scheme');
    const own = view.own.active[0];
    if (!own) throw new Error('no active');
    const boosted: SideView = {
      ...view,
      own: { ...view.own, active: [{ ...own, stages: { spa: 2 } }] },
    };
    const next = agent.chooseTurn(boosted, { turn: 2, slots: [0] } as never, createRng(1).fork('t'));
    expect(firstMove(next)).not.toBe('dark-scheme');
  });

  it('a non-win-condition member does not set up for the plan', () => {
    const r = resolvePlan(
      { archetype: 'setupSweeper', winCondition: [fam('sweeper')], keyMoves: ['dark-scheme' as never] },
      DATA.moves,
      formsFor(['sweeper', 'other']),
    );
    expect(r.isWinCon('form-sweeper' as FormId)).toBe(true);
    expect(r.isWinCon('form-other' as FormId)).toBe(false);
  });

  it('replacements: brings the setter back when its weather is down, holds the win condition while the foe is healthy', () => {
    const agent = planned(2, RAIN, ['setter', 'sweeper', 'filler']);
    const filler = kindrelOf('filler', ['normal'], ['shoulder-bump']);
    const { view } = spot(agent, [filler, sweeper(), setter()], [foe(), foe()]);
    const r = resolvePlan(RAIN, DATA.moves, formsFor(['setter', 'sweeper', 'filler']));
    const bench = view.own.bench;
    const setterView = bench.find((b) => b.uid === 'setter');
    const sweeperView = bench.find((b) => b.uid === 'sweeper');
    if (!setterView || !sweeperView) throw new Error('bench');
    expect(planReplacementBonus(r, view, setterView, bench)).toBe(PLAN_VALUE.REPLACE_SETTER);
    expect(planReplacementBonus(r, view, sweeperView, bench)).toBe(PLAN_VALUE.REPLACE_HOLD_WINCON);
    const worn: SideView = {
      ...view,
      foe: { ...view.foe, active: view.foe.active.map((f) => (f ? { ...f, hpPct: 30 } : f)) },
    };
    expect(planReplacementBonus(r, worn, sweeperView, bench)).toBe(PLAN_VALUE.REPLACE_CLEANUP);
  });

  it('braces the win condition in proportion to its knockout risk', () => {
    const forms = formsFor(['sweeper']);
    const r = resolvePlan({ archetype: 'setupSweeper', winCondition: [fam('sweeper')] }, DATA.moves, forms);
    const { view } = spot(planned(2, undefined, []), [sweeper()], [foe()], { calls: ['brace' as never] });
    const out = { hpLossPct: [[40], [0]], faintChance: [[0.5], [0]] } as never;
    const ctx = { view, me: 0 as const, plan: r, data: DATA };
    const move: BattleAction = { kind: 'move', slot: 0, moveId: 'undertow' as MoveId };
    const plain = planBonus(ctx, view, { actions: [move] }, out, { cpValue: 4 });
    const braced = planBonus(
      ctx,
      view,
      { actions: [move], call: { callId: 'brace' as never, target: { side: 0, slot: 0 } } },
      out,
      { cpValue: 4 },
    );
    expect(braced - plain).toBeCloseTo(PLAN_VALUE.BRACE_WINCON * 0.5);
  });

  it('a trainer without a plan gets no plan term anywhere', () => {
    const { view } = spot(planned(2, undefined, []), [setter()], [foe()]);
    const b = view.own.active[0];
    if (!b) throw new Error('no active');
    expect(planReplacementBonus(undefined, view, b, [])).toBe(0);
    expect(basicPlanAction(undefined, view, 0)).toBeNull();
  });

  it('is deterministic: the same seed and view give the same command', () => {
    const roster = (): BattleKindrel[] => [setter(), sweeper()];
    const a = spot(planned(4, RAIN, ['setter', 'sweeper'], 7), roster(), [foe(), foe()]).cmd;
    const b = spot(planned(4, RAIN, ['setter', 'sweeper'], 7), roster(), [foe(), foe()]).cmd;
    expect(b).toEqual(a);
  });
});
