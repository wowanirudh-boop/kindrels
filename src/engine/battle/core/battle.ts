/**
 * The synchronous singles engine (combat draft §3.1–3.3, §3.8, §3.12). One battle runs from
 * a `BattleSetup` to a `BattleResult`, asking the two agents for sealed commands each turn.
 *
 * Seams for later tracks (T7): Calls, combos, items, capture, run, statuses beyond the damage
 * and Speed multipliers, weather, terrain, side conditions, hooks and doubles. Each is
 * rejected up front or is a marked no-op below, never half applied.
 */
import type {
  BattleAction,
  BattleAgent,
  BattleData,
  BattleEvent,
  BattleResult,
  BattleSetup,
  KindrelBattleReport,
  ReplacementLogEntry,
  RunBattle,
  SideId,
  SideView,
  SlotIndex,
  TurnCommand,
} from '../../../contracts/battle';
import type { MoveId, TypeId } from '../../../contracts/ids';
import type { MoveCategory } from '../../../contracts/move';
import type { CreateRng, Rng } from '../../../contracts/rng';
import { effectiveness } from '../types/effectiveness';
import {
  BURN_FROSTBITE_MUL,
  CRIT_CHANCE,
  DEFAULT_TURN_LIMIT,
  ROLL_MAX,
  ROLL_MIN,
  STAGE_LIMIT,
  STRAIN_POWER,
  STRAIN_RECOIL_DIVISOR,
} from './constants';
import { computeDamage, expertiseAgainst } from './damage';
import type { CoreEvent, SwitchReason, Who } from './events';
import { IllegalCommandError, validateCommand } from './legal';
import { bracketOf, effectiveSpeed, orderQueue, type QueueEntry } from './order';
import { moveStaminaCost, type RegenCase, recoversFromExhaustion, regenAmount } from './stamina';
import {
  activeAt,
  type BattleState,
  foeOf,
  isAble,
  type KindrelState,
  maxHp,
  type SideState,
  zeroStages,
} from './state';
import { buildSideView } from './view';

export class BattleSetupError extends Error {
  override name = 'BattleSetupError';
}

export interface SimulateOptions {
  /** Builds the root stream from `setup.seed` (the engine's RNG, track T2). */
  createRng: CreateRng;
  /** The order commands are collected in. It never changes the outcome; tests vary it. */
  collectOrder?: readonly [SideId, SideId];
}

export interface Simulation {
  result: BattleResult;
  /** The full event log, in order. */
  events: BattleEvent[];
}

/** Runs one battle to completion and returns the result with its event log. */
export function simulateBattle(
  setup: BattleSetup,
  agents: readonly [BattleAgent, BattleAgent],
  data: BattleData,
  options: SimulateOptions,
): Simulation {
  return new CoreBattle(setup, agents, data, options).run();
}

/** Binds an RNG implementation to the `RunBattle` contract. */
export function makeRunBattle(createRng: CreateRng): RunBattle {
  return (setup, agents, data) => simulateBattle(setup, agents, data, { createRng }).result;
}

interface HitSpec {
  power: number;
  type: TypeId | null;
  category: Exclude<MoveCategory, 'status'>;
  accuracy: number | null;
}

class CoreBattle {
  private readonly state: BattleState;
  private readonly events: CoreEvent[] = [];
  private readonly commandLog: [TurnCommand, TurnCommand][] = [];
  private readonly replacementLog: ReplacementLogEntry[] = [];
  private readonly streams: { order: Rng; hit: Rng; crit: Rng; roll: Rng };
  private readonly aiRng: [Rng, Rng];
  private readonly collectOrder: readonly [SideId, SideId];
  private readonly turnLimit: number;

  constructor(
    private readonly setup: BattleSetup,
    private readonly agents: readonly [BattleAgent, BattleAgent],
    private readonly data: BattleData,
    options: SimulateOptions,
  ) {
    validateSetup(setup, data);
    const root = options.createRng(setup.seed);
    this.streams = {
      order: root.fork('order'),
      hit: root.fork('hit'),
      crit: root.fork('crit'),
      roll: root.fork('roll'),
    };
    this.aiRng = [root.fork('ai:0'), root.fork('ai:1')];
    this.collectOrder = options.collectOrder ?? [0, 1];
    const limit = setup.rules.turnLimit;
    this.turnLimit = Number.isInteger(limit) && limit > 0 ? limit : DEFAULT_TURN_LIMIT;
    this.state = {
      turn: 0,
      sides: [initSide(setup, 0), initSide(setup, 1)],
      end: null,
    };
  }

  run(): Simulation {
    const { state } = this;
    this.emit({
      kind: 'battleStart',
      seed: this.setup.seed,
      format: this.setup.format,
      battleKind: this.setup.kind,
    });
    for (const side of [0, 1] as const) {
      const lead = state.sides[side].roster.find(isAble) as KindrelState;
      this.sendIn(side, 0, lead.rosterIndex, 'lead');
    }
    this.observe(0);

    while (state.end === null) {
      const mark = this.events.length;
      this.playTurn();
      if (state.end === null && state.turn >= this.turnLimit) this.endByHpFraction();
      if (state.end === null) this.replacements();
      const end = state.end as BattleState['end'];
      if (end !== null)
        this.emit({ kind: 'battleEnd', winner: end.winner, reason: end.reason, turns: state.turn });
      this.observe(mark);
    }
    return { result: this.report(), events: this.events };
  }

  // ---- turn ---------------------------------------------------------------------------

  private playTurn(): void {
    const { state } = this;
    state.turn++;
    this.emit({ kind: 'turnStart', turn: state.turn });
    for (const side of [0, 1] as const) {
      const ks = activeAt(state, side, 0);
      if (ks) this.markActive(ks);
    }
    this.facePairs();

    // Sealed commit: both views exist before either agent is asked.
    const views = [this.view(0), this.view(1)] as const;
    const commands: TurnCommand[] = [];
    for (const side of this.collectOrder)
      commands[side] = this.agents[side].chooseTurn(
        views[side],
        { side, turn: state.turn, slots: [0] },
        this.aiRng[side],
      );
    const actions = ([0, 1] as const).map((side) =>
      validateCommand(state, side, commands[side] as TurnCommand, this.data),
    );
    this.commandLog.push([commands[0] as TurnCommand, commands[1] as TurnCommand]);

    const entries: QueueEntry[] = ([0, 1] as const).map((side) => {
      const ks = activeAt(state, side, 0) as KindrelState;
      const action = actions[side] as BattleAction;
      return {
        side,
        slot: 0,
        uid: ks.k.uid,
        action,
        bracket: bracketOf(action),
        priority: action.kind === 'move' ? (this.data.moves.get(action.moveId)?.priority ?? 0) : 0,
        speed: effectiveSpeed(ks),
      };
    });
    for (const entry of orderQueue(entries, this.streams.order)) {
      this.execute(entry);
      this.checkEnd();
      if (state.end !== null) return;
    }
    this.endOfTurn();
  }

  private execute(e: QueueEntry): void {
    const ks = activeAt(this.state, e.side, e.slot);
    if (!ks || ks.k.uid !== e.uid || !isAble(ks)) return;
    const a = e.action;
    switch (a.kind) {
      case 'switch': {
        ks.guardChain = 0;
        ks.stages = zeroStages();
        this.emit({ kind: 'switchOut', who: this.who(ks, e.slot) });
        this.state.sides[e.side].switches++;
        this.sendIn(e.side, e.slot, a.rosterIndex, 'switch');
        this.facePairs();
        return;
      }
      case 'rest':
        ks.guardChain = 0;
        ks.restedTurn = this.state.turn;
        this.acted(ks);
        this.emit({ kind: 'rest', who: this.who(ks, e.slot) });
        return;
      case 'strain': {
        ks.guardChain = 0;
        this.acted(ks);
        this.emit({ kind: 'strain', who: this.who(ks, e.slot) });
        const target = activeAt(this.state, foeOf(e.side), 0);
        if (target && isAble(target)) {
          this.recordUse(ks, null, target);
          this.hit(ks, e.slot, target, {
            power: STRAIN_POWER,
            type: null,
            category: 'physical',
            accuracy: null,
          });
        } else this.emit({ kind: 'noTarget', who: this.who(ks, e.slot) });
        const recoil = Math.min(ks.k.hp, Math.max(1, Math.floor(maxHp(ks) / STRAIN_RECOIL_DIVISOR)));
        ks.k.hp -= recoil;
        this.emit({ kind: 'recoil', who: this.who(ks, e.slot), amount: recoil, hp: ks.k.hp });
        if (ks.k.hp === 0) this.faint(ks, e.slot, null);
        return;
      }
      case 'move':
        this.useMove(ks, e.slot, a.moveId);
        return;
      default:
        throw new IllegalCommandError(`action "${a.kind}" reached execution`);
    }
  }

  private useMove(ks: KindrelState, slot: SlotIndex, moveId: MoveId): void {
    const em = ks.k.moves.find((m) => m.moveId === moveId);
    const def = this.data.moves.get(moveId);
    if (!em || !def) throw new IllegalCommandError(`unknown move "${moveId}"`);
    const cost = moveStaminaCost(def, em, ks);
    if (cost > ks.k.stamina) throw new IllegalCommandError(`"${moveId}" is not affordable`);
    const who = this.who(ks, slot);
    this.emit({ kind: 'move', who, moveId });
    if (!ks.revealedMoves.includes(moveId)) ks.revealedMoves.push(moveId);
    this.acted(ks);
    this.pay(ks, slot, cost);
    ks.guardChain = def.tags.includes('guard') ? ks.guardChain + 1 : 0;
    if (def.tags.includes('heal')) ks.healUses++;

    const target = activeAt(this.state, foeOf(ks.side), 0);
    this.recordUse(ks, moveId, target);
    // Status moves and move effects resolve through the effect registry (T7).
    if (def.category === 'status') return;
    if (!target || !isAble(target)) {
      this.emit({ kind: 'noTarget', who });
      return;
    }
    this.hit(ks, slot, target, {
      power: def.power * (em.powerMul ?? 1),
      type: def.type,
      category: def.category,
      accuracy: def.accuracy === null ? null : def.accuracy + (em.accuracyAdd ?? 0),
    });
  }

  private hit(user: KindrelState, slot: SlotIndex, target: KindrelState, spec: HitSpec): void {
    const who = this.who(user, slot);
    const tWho = this.who(target, 0);
    if (spec.accuracy !== null) {
      const n = Math.max(-STAGE_LIMIT, Math.min(STAGE_LIMIT, user.stages.accuracy - target.stages.evasion));
      // Hit chance = accuracy% × (3+n)/3 for n ≥ 0, × 3/(3−n) below, as an integer fraction.
      const num = Math.max(0, spec.accuracy) * (n >= 0 ? 3 + n : 3);
      const den = 100 * (n >= 0 ? 3 : 3 - n);
      if (!this.streams.hit.chance(Math.min(num, den), den)) {
        this.emit({ kind: 'miss', who, target: tWho });
        return;
      }
    }
    const eff = effectiveness(this.data.typeChart, spec.type, target.k.types);
    if (eff === 0) {
      this.emit({ kind: 'immune', who, target: tWho });
      return;
    }
    const [cn, cd] = CRIT_CHANCE[0] as readonly [number, number];
    const crit = this.streams.crit.chance(cn, cd);
    const roll = this.streams.roll.int(ROLL_MIN, ROLL_MAX);
    const physical = spec.category === 'physical';
    const status = user.k.status;
    const damage = computeDamage({
      power: spec.power,
      category: spec.category,
      attackerLevel: user.k.level,
      attack: physical ? user.k.stats.atk : user.k.stats.spa,
      defence: physical ? target.k.stats.def : target.k.stats.spd,
      attackStage: physical ? user.stages.atk : user.stages.spa,
      defenceStage: physical ? target.stages.def : target.stages.spd,
      expertiseA: expertiseAgainst(user.k.expertise, target.k.types),
      expertiseD: expertiseAgainst(target.k.expertise, user.k.types),
      stab: spec.type !== null && user.k.types.includes(spec.type),
      effectiveness: eff,
      crit,
      roll,
      statusMul:
        (physical && status === 'burn') || (!physical && status === 'frostbite') ? BURN_FROSTBITE_MUL : 1,
    });
    const applied = Math.min(damage, target.k.hp);
    target.k.hp -= applied;
    this.pair(user, target).dealt += applied;
    this.pair(target, user).taken += applied;
    this.emit({
      kind: 'damage',
      who,
      target: tWho,
      amount: applied,
      hp: target.k.hp,
      effectiveness: eff,
      crit,
    });
    if (target.k.hp === 0) this.faint(target, 0, user);
  }

  private endOfTurn(): void {
    const { state } = this;
    // Weather, terrain, status damage and side-condition timers resolve here (T7).
    for (const side of state.sides) {
      for (const ks of side.roster) {
        if (!isAble(ks)) continue;
        const regen = regenAmount(this.regenCase(side, ks));
        const amount = Math.min(regen, ks.k.staminaMax - ks.k.stamina);
        if (amount > 0) {
          ks.k.stamina += amount;
          this.emit({ kind: 'regen', side: side.side, uid: ks.k.uid, amount, stamina: ks.k.stamina });
        }
        if (ks.exhausted && recoversFromExhaustion(ks.k.stamina)) {
          ks.exhausted = false;
          this.emit({ kind: 'recovered', who: this.who(ks, 0) });
        }
      }
    }
    // Duration ticks (T7), then the faint check.
    this.checkEnd();
    this.emit({ kind: 'turnEnd', turn: state.turn });
  }

  private regenCase(side: SideState, ks: KindrelState): RegenCase {
    if (!isAble(ks)) return 'fainted';
    if (!side.active.includes(ks.rosterIndex)) return 'benched';
    if (ks.switchedInTurn === this.state.turn) return 'switchedIn';
    if (ks.restedTurn === this.state.turn) return 'rested';
    return 'active';
  }

  private replacements(): void {
    const { state } = this;
    const needing = ([0, 1] as const).filter(
      (s) => state.sides[s].active[0] === null && state.sides[s].roster.some(isAble),
    );
    if (needing.length === 0) return;
    const views: Partial<Record<SideId, SideView>> = {};
    for (const s of needing) views[s] = this.view(s);
    const picks: Partial<Record<SideId, number>> = {};
    for (const s of this.collectOrder) {
      const view = views[s];
      if (!view) continue;
      const chosen = this.agents[s].chooseReplacements(view, { side: s, slots: [0] }, this.aiRng[s]);
      const idx = chosen[0];
      const ks = idx === undefined ? undefined : state.sides[s].roster[idx];
      if (chosen.length !== 1 || !ks || !isAble(ks))
        throw new IllegalCommandError(`side ${s}: illegal replacement ${JSON.stringify(chosen)}`);
      picks[s] = idx;
    }
    for (const s of needing) {
      const rosterIndex = picks[s] as number;
      this.replacementLog.push({ turn: state.turn, side: s, slot: 0, rosterIndex });
      this.sendIn(s, 0, rosterIndex, 'replacement');
    }
  }

  // ---- helpers ------------------------------------------------------------------------

  private sendIn(side: SideId, slot: SlotIndex, rosterIndex: number, reason: SwitchReason): void {
    const ks = this.state.sides[side].roster[rosterIndex] as KindrelState;
    this.state.sides[side].active[slot] = rosterIndex;
    ks.revealed = true;
    if (reason === 'switch') {
      ks.switchedInTurn = this.state.turn;
      this.markActive(ks);
    }
    this.emit({
      kind: 'switchIn',
      who: this.who(ks, slot),
      rosterIndex,
      hp: ks.k.hp,
      stamina: ks.k.stamina,
      reason,
    });
  }

  private faint(ks: KindrelState, slot: SlotIndex, by: KindrelState | null): void {
    this.emit({ kind: 'faint', who: this.who(ks, slot) });
    if (by && by.side !== ks.side) by.kos++;
    ks.stages = zeroStages();
    ks.guardChain = 0;
    const side = this.state.sides[ks.side];
    side.active = side.active.map((i) => (i === ks.rosterIndex ? null : i));
  }

  private pay(ks: KindrelState, slot: SlotIndex, cost: number): void {
    ks.k.stamina -= cost;
    this.emit({ kind: 'stamina', who: this.who(ks, slot), cost, stamina: ks.k.stamina });
    if (cost > 0 && ks.k.stamina === 0 && !ks.exhausted) {
      ks.exhausted = true;
      this.emit({ kind: 'exhausted', who: this.who(ks, slot) });
    }
  }

  private checkEnd(): void {
    if (this.state.end !== null) return;
    const wiped = this.state.sides.map((s) => !s.roster.some(isAble));
    if (wiped[0] && wiped[1]) this.state.end = { winner: 'draw', reason: 'allFainted' };
    else if (wiped[0]) this.state.end = { winner: 1, reason: 'allFainted' };
    else if (wiped[1]) this.state.end = { winner: 0, reason: 'allFainted' };
  }

  /** D10: the side with the higher remaining HP fraction wins; an exact tie is a draw. */
  private endByHpFraction(): void {
    const [a, b] = this.state.sides.map((s) => {
      let hp = 0;
      let max = 0;
      for (const ks of s.roster) {
        hp += ks.k.hp;
        max += maxHp(ks);
      }
      return { hp, max };
    }) as [{ hp: number; max: number }, { hp: number; max: number }];
    const diff = a.hp * b.max - b.hp * a.max;
    this.state.end = { winner: diff > 0 ? 0 : diff < 0 ? 1 : 'draw', reason: 'turnLimit' };
  }

  private markActive(ks: KindrelState): void {
    if (ks.activeTurn === this.state.turn) return;
    ks.activeTurn = this.state.turn;
    ks.turnsActive++;
  }

  private acted(ks: KindrelState): void {
    if (ks.actedTurn === this.state.turn) return;
    ks.actedTurn = this.state.turn;
    ks.actedTurns++;
  }

  private facePairs(): void {
    const a = activeAt(this.state, 0, 0);
    const b = activeAt(this.state, 1, 0);
    if (!a || !b || !isAble(a) || !isAble(b)) return;
    for (const [x, y] of [
      [a, b],
      [b, a],
    ] as const) {
      const p = this.pair(x, y);
      if (p.faced !== this.state.turn) {
        p.faced = this.state.turn;
        p.turnsFaced++;
      }
    }
  }

  private pair(ks: KindrelState, foe: KindrelState) {
    let p = ks.pairs.get(foe.k.uid);
    if (!p) {
      p = {
        foeUid: foe.k.uid,
        foeFormId: foe.k.formId,
        foeTypes: [...foe.k.types],
        foeLevel: foe.k.level,
        dealt: 0,
        taken: 0,
        turnsFaced: 0,
        faced: -1,
      };
      ks.pairs.set(foe.k.uid, p);
    }
    return p;
  }

  private recordUse(ks: KindrelState, moveId: MoveId | null, target: KindrelState | null): void {
    if (moveId !== null) ks.moveUses.push({ moveId, targetLevel: target?.k.level ?? ks.k.level });
  }

  private who(ks: KindrelState, slot: SlotIndex): Who {
    return { side: ks.side, slot, uid: ks.k.uid };
  }

  private emit(e: CoreEvent): void {
    this.events.push(e);
  }

  private view(side: SideId): SideView {
    return buildSideView(this.state, side, this.data, {
      kind: this.setup.kind,
      format: this.setup.format,
      weather: this.setup.environment.weather,
      terrain: this.setup.environment.terrain ?? null,
    });
  }

  private observe(from: number): void {
    const slice = this.events.slice(from);
    for (const agent of this.agents) agent.observe?.(slice);
  }

  private report(): BattleResult {
    const { state } = this;
    const perKindrel: KindrelBattleReport[] = [];
    for (const side of state.sides) {
      for (const ks of side.roster) {
        perKindrel.push({
          uid: ks.k.uid,
          side: side.side,
          actedTurns: ks.actedTurns,
          turnsActive: ks.turnsActive,
          pairs: [...ks.pairs.values()].map(({ faced: _faced, ...p }) => p),
          moveUses: ks.moveUses,
          comboUses: [],
          kos: ks.kos,
          fainted: ks.k.hp === 0,
          finalHp: ks.k.hp,
          finalStatus: ks.k.status,
          finalStamina: ks.k.stamina,
        });
      }
    }
    const end = state.end ?? { winner: 'draw' as const, reason: 'turnLimit' as const };
    return {
      kind: this.setup.kind,
      format: this.setup.format,
      winner: end.winner,
      endReason: end.reason,
      turns: state.turn,
      seed: this.setup.seed,
      commandLog: this.commandLog,
      replacementLog: this.replacementLog,
      perKindrel,
      perSide: [
        { callsUsed: [], cpSpent: 0, switches: state.sides[0].switches },
        { callsUsed: [], cpSpent: 0, switches: state.sides[1].switches },
      ],
    };
  }
}

function initSide(setup: BattleSetup, side: SideId): SideState {
  const carry = setup.rules.carryStamina;
  return {
    side,
    active: [null],
    switches: 0,
    cp: setup.rules.cp.start,
    roster: setup.sides[side].roster.map((bk, rosterIndex) => {
      const k = structuredClone(bk);
      k.hp = Math.max(0, Math.min(k.stats.hp, k.hp));
      k.stamina = carry ? Math.max(0, Math.min(k.staminaMax, k.stamina)) : k.staminaMax;
      return {
        side,
        rosterIndex,
        k,
        stages: zeroStages(),
        exhausted: k.stamina === 0,
        guardChain: 0,
        healUses: 0,
        revealedMoves: [],
        revealed: false,
        switchedInTurn: -1,
        restedTurn: -1,
        activeTurn: -1,
        actedTurn: -1,
        actedTurns: 0,
        turnsActive: 0,
        kos: 0,
        moveUses: [],
        pairs: new Map(),
      };
    }),
  };
}

function validateSetup(setup: BattleSetup, data: BattleData): void {
  const fail = (m: string) => {
    throw new BattleSetupError(m);
  };
  if (setup.format !== 'singles') fail(`format "${setup.format}" is not supported by the core yet`);
  if (setup.rules.actionsPerTurn !== 1)
    fail('more than one action per turn is not supported by the core yet');
  if (setup.rules.objective.kind !== 'defeatAll')
    fail(`objective "${setup.rules.objective.kind}" is not supported by the core yet`);
  const uids = new Set<string>();
  for (const side of setup.sides) {
    if (side.roster.length === 0) fail('a side has an empty roster');
    if (!side.roster.some((k) => k.hp > 0)) fail('a side has no able Kindrel');
    for (const k of side.roster) {
      if (uids.has(k.uid)) fail(`duplicate uid "${k.uid}"`);
      uids.add(k.uid);
      for (const m of k.moves)
        if (!data.moves.has(m.moveId)) fail(`unknown move "${m.moveId}" on "${k.uid}"`);
    }
  }
}
