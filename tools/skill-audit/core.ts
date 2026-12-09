/**
 * The skill audit's core (track SKILL-AUDIT): the player arms (a "masher" and the smart AI
 * tiers standing in for a thinking player), par-level player teams, and one battle with the
 * statistics the report reads (turns, the player's action mix, how often the smart choice was
 * the obvious one).
 *
 * Measurement only: nothing here changes a rule or a piece of content. Every battle is seeded,
 * so the same arguments always give the same battle.
 */
import { CONTENT } from '../../content/index';
import { bandFor } from '../../src/contracts/bands';
import type {
  BattleAction,
  BattleAgent,
  BattleFormat,
  BattleKind,
  BattleKindrel,
  BattleResult,
  BattleSetup,
  SideId,
  SideView,
  SlotIndex,
  TurnCommand,
} from '../../src/contracts/battle';
import type { CallId, RegionId } from '../../src/contracts/ids';
import type { AiTier, Difficulty, TrainerDef } from '../../src/contracts/trainer';
import { createAiAgent } from '../../src/engine/ai';
import { presetIdFor, rulesFor } from '../../src/engine/battle/features';
import { greedyAgent } from '../../src/engine/battle/view';
import { statsAt } from '../../src/engine/progression/stats/stats';
import { createRng } from '../../src/engine/rng';
import { buildNpcTeam, FIRST_LEG_STORY_POS, type NpcTeam } from '../../src/engine/trainers';
import { hallOfTrainer, teamSizeDeps } from '../../src/game/campaign/regions';
import { play } from '../balance/sims';
import { agent, BALANCE_DATA, bag, battleRoster, npcTeam } from '../balance/teams';

/**
 * The player arms. `masher`: the strongest affordable damaging move by power × accuracy (type
 * and target ignored), Rest when none; never switches by choice, no items, Calls or combos.
 * `first`: the same, but the first affordable damaging move in its list. `t2`, `t4`: the
 * Smart and Master AI tiers with the player's Calls, combos and one heal item.
 */
export const ARMS = ['masher', 'first', 't2', 't4'] as const;
export type Arm = (typeof ARMS)[number];
export const SMART_TIER: Record<'t2' | 't4', AiTier> = { t2: 2, t4: 4 };
export const isMasher = (a: Arm) => a === 'masher' || a === 'first';

/** Power × accuracy of a move as a masher sees it (0 for status moves). */
function rawPower(moveId: string): number {
  const m = CONTENT.moves.get(moveId as never);
  if (!m || m.category === 'status' || m.power <= 0) return 0;
  return m.power * ((m.accuracy ?? 100) / 100);
}

/** The masher: no thought about types, switching, items, Calls or combos. */
export function masherAgent(id: string, mode: 'strongest' | 'first' = 'strongest'): BattleAgent {
  const pick = (view: SideView, slot: SlotIndex): BattleAction => {
    const me = view.own.active[slot];
    if (!me) return { kind: 'rest', slot };
    let best: { moveId: string; score: number } | null = null;
    for (const { moveId, cost } of me.moveCosts) {
      if (cost > me.kindrel.stamina) continue;
      const s = rawPower(moveId);
      if (s <= 0) continue;
      if (!best || s > best.score) best = { moveId, score: s };
      if (mode === 'first') break;
    }
    if (!best) return { kind: 'rest', slot };
    const m = CONTENT.moves.get(best.moveId as never);
    const foe = view.foe.active.findIndex((f) => f && f.hpPct > 0);
    const aims = m && (m.target === 'foe' || m.target === 'anyOther' || m.target === 'randomFoe');
    return view.format === 'doubles' && aims && foe >= 0
      ? {
          kind: 'move',
          slot,
          moveId: best.moveId as never,
          target: { side: (1 - view.side) as SideId, slot: foe as SlotIndex },
        }
      : { kind: 'move', slot, moveId: best.moveId as never };
  };
  return {
    id,
    chooseTurn: (view, req): TurnCommand => ({ actions: req.slots.map((s) => pick(view, s)) }),
    chooseReplacements: (view, req) => {
      const free = view.own.bench.filter((b) => b.kindrel.hp > 0).map((b) => b.rosterIndex);
      return req.slots.map((_, i) => free[i]).filter((x): x is number => x !== undefined);
    },
  };
}

/** Per-battle tallies of the player's decisions (side 0 of the arm's own view). */
export interface DecisionStats {
  /** Player turns (one per command). */
  turns: number;
  /** Slot actions by kind. */
  moves: number;
  statusMoves: number;
  /** Status moves that raise the user's own stats (setup) or set weather, terrain or a side condition. */
  setupMoves: number;
  combos: number;
  switches: number;
  items: number;
  rests: number;
  calls: number;
  /** Slot actions where a smart arm chose what the greedy best-damage agent chose. */
  greedySame: number;
  /** Slot actions where a smart arm chose what the masher chose. */
  masherSame: number;
  /** Slot actions compared (smart arms only). */
  compared: number;
}

export const emptyStats = (): DecisionStats => ({
  turns: 0,
  moves: 0,
  statusMoves: 0,
  setupMoves: 0,
  combos: 0,
  switches: 0,
  items: 0,
  rests: 0,
  calls: 0,
  greedySame: 0,
  masherSame: 0,
  compared: 0,
});

export function addStats(a: DecisionStats, b: DecisionStats): DecisionStats {
  const out = { ...a };
  for (const k of Object.keys(b) as (keyof DecisionStats)[]) out[k] += b[k];
  return out;
}

const SETUP_KINDS = new Set(['weather', 'terrain', 'sideCondition']);
/** A status move that sets up: raises the user's stats or sets weather, terrain or a side condition. */
export function isSetupMove(moveId: string): boolean {
  const m = CONTENT.moves.get(moveId as never);
  if (m?.category !== 'status') return false;
  return m.effects.some(
    (e) => SETUP_KINDS.has(e.kind) || (e.kind === 'stages' && e.self === true && Number(e.by) > 0),
  );
}

const sameAction = (a: BattleAction | undefined, b: BattleAction | undefined): boolean => {
  if (!a || !b || a.kind !== b.kind) return false;
  if (a.kind === 'move' && b.kind === 'move') return a.moveId === b.moveId;
  if (a.kind === 'combo' && b.kind === 'combo') return a.comboId === b.comboId;
  return a.kind === 'rest';
};

/**
 * Wraps a smart agent: every decision is compared with what the greedy best-damage agent and
 * the masher would have done in the same view (the "obvious move" measure).
 */
export function comparingAgent(inner: BattleAgent, stats: DecisionStats): BattleAgent {
  const greedy = greedyAgent('greedy', BALANCE_DATA);
  const masher = masherAgent('masher');
  return {
    id: inner.id,
    chooseTurn(view, req, rng) {
      const cmd = inner.chooseTurn(view, req, rng);
      const g = greedy.chooseTurn(view, req, rng.fork('greedy'));
      const m = masher.chooseTurn(view, req, rng.fork('masher'));
      cmd.actions.forEach((a, i) => {
        stats.compared++;
        if (sameAction(a, g.actions[i])) stats.greedySame++;
        if (sameAction(a, m.actions[i])) stats.masherSame++;
      });
      return cmd;
    },
    chooseReplacements: (view, req, rng) => inner.chooseReplacements(view, req, rng),
    ...(inner.chooseSwitchOffer ? { chooseSwitchOffer: inner.chooseSwitchOffer.bind(inner) } : {}),
    observe: (events) => inner.observe?.(events),
  } as BattleAgent;
}

/** The player's decisions read from the command log. */
export function commandStats(result: BattleResult, side: SideId, into: DecisionStats): void {
  for (const pair of result.commandLog) {
    const cmd = pair[side];
    into.turns++;
    if (cmd.call) into.calls++;
    for (const a of cmd.actions) {
      if (a.kind === 'move') {
        into.moves++;
        const m = CONTENT.moves.get(a.moveId);
        if (m?.category === 'status') {
          into.statusMoves++;
          if (isSetupMove(a.moveId)) into.setupMoves++;
        }
      } else if (a.kind === 'combo') into.combos++;
      else if (a.kind === 'switch') into.switches++;
      else if (a.kind === 'item') into.items++;
      else if (a.kind === 'rest') into.rests++;
    }
  }
}

/**
 * Ablations of a smart arm: what it loses. `noCalls`, `noItems` and `noCombos` take them out of
 * the battle; `noSwitch` and `noStatus` replace a voluntary switch or a status move by the
 * greedy best-damage action for that slot.
 */
export const ABLATIONS = ['noSwitch', 'noStatus', 'noCalls', 'noItems', 'noCombos'] as const;
export type Ablation = (typeof ABLATIONS)[number];

export function ablatedAgent(inner: BattleAgent, ablate: Ablation): BattleAgent {
  if (ablate !== 'noSwitch' && ablate !== 'noStatus') return inner;
  const greedy = greedyAgent('greedy', BALANCE_DATA);
  const banned = (a: BattleAction) =>
    ablate === 'noSwitch'
      ? a.kind === 'switch'
      : a.kind === 'move' && CONTENT.moves.get(a.moveId)?.category === 'status';
  return {
    id: inner.id,
    chooseTurn(view, req, rng) {
      const cmd = inner.chooseTurn(view, req, rng);
      if (!cmd.actions.some(banned)) return cmd;
      const g = greedy.chooseTurn(view, req, rng.fork('greedy'));
      return { ...cmd, actions: cmd.actions.map((a, i) => (banned(a) ? (g.actions[i] ?? a) : a)) };
    },
    chooseReplacements: (view, req, rng) => inner.chooseReplacements(view, req, rng),
    observe: (events) => inner.observe?.(events),
  };
}

/** The arm's agent. */
export function armAgent(arm: Arm, seed: number, stats?: DecisionStats, noItems = false): BattleAgent {
  if (arm === 'masher') return masherAgent('player', 'strongest');
  if (arm === 'first') return masherAgent('player', 'first');
  // Without items the agent must not believe it carries the heal item.
  const a = noItems
    ? createAiAgent('player', { tier: SMART_TIER[arm], data: BALANCE_DATA, seed, forms: CONTENT.forms })
    : agent(SMART_TIER[arm], 'player', seed);
  return stats ? comparingAgent(a, stats) : a;
}

// ---- teams -----------------------------------------------------------------------------------

/** Shifts every Kindrel of a roster by `by` levels, at full HP. */
export function shiftLevels(roster: readonly BattleKindrel[], by: number): BattleKindrel[] {
  if (by === 0) return roster.map((k) => ({ ...k }));
  return roster.map((k) => {
    const level = Math.max(1, k.level + by);
    // Stats come from base stats and level, as toBattleKindrel computes them.
    const f = CONTENT.forms.get(k.formId);
    if (!f) return { ...k, level };
    const stats = statsAt(f.base, level);
    return { ...k, level, stats, hp: stats.hp };
  });
}

export const aceLevel = (r: readonly BattleKindrel[]) => Math.max(0, ...r.map((k) => k.level));

/** Player team size: six, three in the first region's eased first leg. */
export function playerSize(k: number, storyPos: number): number {
  return k === 0 && storyPos <= FIRST_LEG_STORY_POS ? 3 : 6;
}

/** A trainer's team as the game builds it at k on a difficulty. */
export function trainerTeam(def: TrainerDef, k: number, difficulty: Difficulty, seed: number): NpcTeam {
  const keepType = hallOfTrainer(def.id)?.identity;
  return buildNpcTeam(
    def,
    { k, band: bandFor(k), difficulty, saveSeed: seed, regionId: def.regionId as RegionId },
    { db: CONTENT, ...(keepType ? { keepType } : {}), ...teamSizeDeps(def.id, difficulty) },
  );
}

/**
 * The player's team: `size` families from `pool`, built like a story trainer's at the foe's
 * position, then shifted so its ace stands `delta` levels above `foeAce` (par is delta 0).
 */
export function playerTeam(o: {
  pool: readonly string[];
  size: number;
  k: number;
  relPos: number;
  storyPos: number;
  foeAce: number;
  delta: number;
  seed: number;
  regionId: RegionId;
  format: BattleFormat;
}): { team: NpcTeam; roster: BattleKindrel[] } {
  const rng = createRng(o.seed);
  const left = [...o.pool];
  const fams: string[] = [];
  while (fams.length < o.size && left.length > 0)
    fams.push(left.splice(rng.int(0, left.length - 1), 1)[0] as string);
  const team = npcTeam(
    {
      members: fams.map((f) => ({ family: f })),
      k: o.k,
      role: 'story',
      relPos: Math.max(0, Math.min(1000, o.relPos)),
      storyPos: o.storyPos,
      seed: o.seed,
      difficulty: 'normal',
      regionId: o.regionId,
      format: o.format,
      uncut: true,
    },
    `player-${o.seed}`,
  );
  const base = battleRoster(team, 'p');
  return { team, roster: shiftLevels(base, o.foeAce + o.delta - aceLevel(base)) };
}

// ---- one battle ------------------------------------------------------------------------------

export interface BattleOut {
  win: 0 | 0.5 | 1;
  turns: number;
  stats: DecisionStats;
  /** The foe's decisions (does a boss play its plan?). */
  foeStats: DecisionStats;
  /** Player Kindrels fainted. */
  faints: number;
  /** Knock-outs on either side, and those that took a single damaging hit. */
  kos: number;
  oneHitKos: number;
  /**
   * The turn after which the winner never trailed again in remaining HP share (whole team, both
   * sides); 0 when the winner led from the first turn. Null on a draw.
   */
  decidedAt: number | null;
}

interface Ev {
  kind: string;
  who?: { side: SideId; uid: string };
  target?: { side: SideId; uid: string };
  amount?: number;
  hp?: number;
  turn?: number;
}

/** Event-based measures: one-hit knock-outs and the turn the battle was decided. */
export function eventMeasures(
  events: readonly { kind: string }[],
  setup: BattleSetup,
  winner: SideId | 'draw',
): Pick<BattleOut, 'kos' | 'oneHitKos' | 'decidedAt'> {
  const maxHp = new Map<string, number>();
  const hp = new Map<string, number>();
  const sideOf = new Map<string, SideId>();
  setup.sides.forEach((s, i) => {
    for (const k of s.roster) {
      maxHp.set(k.uid, k.stats.hp);
      hp.set(k.uid, k.hp);
      sideOf.set(k.uid, i as SideId);
    }
  });
  const total: [number, number] = [0, 0];
  for (const [uid, m] of maxHp) total[sideOf.get(uid) as SideId] += m;
  const share = (side: SideId) => {
    let s = 0;
    for (const [uid, h] of hp) if (sideOf.get(uid) === side) s += h;
    return s / Math.max(1, total[side]);
  };
  const hits = new Map<string, number>();
  let kos = 0;
  let oneHit = 0;
  let lastNotLeading = 0;
  for (const e of events as Ev[]) {
    if (e.kind === 'damage' && e.target) {
      hits.set(e.target.uid, (hits.get(e.target.uid) ?? 0) + 1);
      if (typeof e.hp === 'number') hp.set(e.target.uid, e.hp);
    } else if (e.kind === 'recoil' && e.who && typeof e.hp === 'number') hp.set(e.who.uid, e.hp);
    else if (e.kind === 'faint' && e.who) {
      kos++;
      if ((hits.get(e.who.uid) ?? 0) === 1) oneHit++;
      hp.set(e.who.uid, 0);
    } else if (e.kind === 'turnEnd' && winner !== 'draw') {
      const w = share(winner);
      const l = share((1 - winner) as SideId);
      if (w <= l) lastNotLeading = e.turn ?? 0;
    }
  }
  return { kos, oneHitKos: oneHit, decidedAt: winner === 'draw' ? null : lastNotLeading };
}

/** One battle of `arm` against a foe roster; the player sits on side 0 or 1 by `seed` parity. */
export function fight(o: {
  arm: Arm;
  kind: BattleKind;
  format: BattleFormat;
  player: BattleKindrel[];
  playerCalls: CallId[];
  foe: BattleKindrel[];
  foeCalls: CallId[];
  foeAgent: BattleAgent;
  seed: number;
  errors: string[];
  ablate?: Ablation;
}): BattleOut | null {
  const masher = isMasher(o.arm);
  const ab = o.ablate;
  const stats = emptyStats();
  const side: SideId = o.seed % 2 === 0 ? 0 : 1;
  const ctl = o.format === 'doubles' ? ['a', 'a'] : ['a'];
  const mine = {
    trainerId: 'player' as never,
    roster: ab === 'noCombos' ? o.player.map((k) => ({ ...k, combos: [] })) : o.player,
    controllers: ctl,
    callIds: masher || ab === 'noCalls' ? [] : o.playerCalls,
    items: masher || ab === 'noItems' ? {} : bag(),
  };
  const theirs = {
    trainerId: 'foe' as never,
    roster: o.foe,
    controllers: ctl,
    callIds: o.foeCalls,
    // The foe's agent is built with the balance harness's bag (one heal item), so the side carries it.
    items: bag(),
  };
  const setup: BattleSetup = {
    kind: o.kind,
    format: o.format,
    seed: o.seed,
    sides: side === 0 ? [mine, theirs] : [theirs, mine],
    environment: { weather: 'clear' },
    rules: rulesFor(presetIdFor(o.kind)),
  } as BattleSetup;
  const base = armAgent(o.arm, o.seed + 2, stats, ab === 'noItems');
  const me = ab ? ablatedAgent(base, ab) : base;
  const sim = play(setup, side === 0 ? [me, o.foeAgent] : [o.foeAgent, me], o.errors);
  if (!sim) return null;
  commandStats(sim.result, side, stats);
  const foeStats = emptyStats();
  commandStats(sim.result, (1 - side) as SideId, foeStats);
  const r = sim.result;
  const faints = r.perKindrel.filter((p) => p.side === side && p.fainted).length;
  return {
    win: r.winner === 'draw' ? 0.5 : r.winner === side ? 1 : 0,
    turns: r.turns,
    stats,
    foeStats,
    faints,
    ...eventMeasures(sim.events, setup, r.winner),
  };
}

/** The foe's agent for a built team. */
export const foeAgentOf = (team: NpcTeam, seed: number, profile?: string): BattleAgent =>
  agent(team.aiTier, 'npc', seed + 3, profile);
