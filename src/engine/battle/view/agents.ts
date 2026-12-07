/**
 * Legal choices from a view, and the reference agents (combat draft §3.13): `randomAgent`
 * and `greedyAgent`. They exist for tests and the simulator; the AI tiers are
 * trainers-competition's. Agents see only their `SideView` and draw only from their own
 * stream.
 */
import type {
  BattleAction,
  BattleAgent,
  BattleData,
  BattleEvent,
  CallDef,
  SideId,
  SideView,
  SlotIndex,
  SlotRef,
  TurnCommand,
  TurnRequest,
} from '../../../contracts/battle';
import type { ComboId, KindrelUid } from '../../../contracts/ids';
import type { Rng } from '../../../contracts/rng';
import { legalActionsFromView, replacementOptions } from '../core/legal';
import { DEFAULT_EFFECTS } from '../effects/kinds';
import type { EffectRegistry } from '../effects/registry';
import { comboCharges, comboCost, comboMoves, comboPairAllowed } from '../features/combos';
import { WITHDRAW_KIND } from '../features/kinds';
import { COMBO_REPEAT_LOCK_TURNS } from '../features/rules';
import { comboModeOf } from '../features/triggers';
import type { ViewPriors } from './estimate';
import { expectedDamage } from './forecast';

/**
 * Remembers each Kindrel's last combo and its turn from the event stream: the repeat rule's
 * fallback for a view without `comboLocked`.
 */
export class ComboMemory {
  private turn = 0;
  private readonly last = new Map<KindrelUid, { comboId: ComboId; turn: number }>();

  observe(events: readonly BattleEvent[]): void {
    for (const e of events) {
      if (e.kind === 'turnStart') this.turn = e.turn as number;
      else if (e.kind === 'combo')
        this.last.set((e.who as { uid: KindrelUid }).uid, { comboId: e.comboId as ComboId, turn: this.turn });
    }
  }

  /** The combo this Kindrel may not use on `turn` (it used it too recently), if any. */
  locked(uid: KindrelUid, turn: number): ComboId | undefined {
    const t = this.last.get(uid);
    if (!t) return undefined;
    const ago = turn - t.turn;
    return ago >= 1 && ago <= COMBO_REPEAT_LOCK_TURNS ? t.comboId : undefined;
  }
}

/** The combo the Kindrel in `slot` may not use this turn under the repeat rule, if any. */
export function lockedComboOf(view: SideView, slot: SlotIndex, memory?: ComboMemory): ComboId | undefined {
  const me = view.own.active[slot];
  if (!me) return undefined;
  return me.comboLocked ?? memory?.locked(me.uid, view.field.turn);
}

/** Combos the Kindrel in `slot` can start, from the view (one entry per foe target in doubles). */
export function legalCombosFromView(
  view: SideView,
  slot: SlotIndex,
  data: BattleData,
  memory?: ComboMemory,
  registry: EffectRegistry = DEFAULT_EFFECTS,
): BattleAction[] {
  const me = view.own.active[slot];
  if (!me || me.kindrel.hp <= 0) return [];
  // A charging Kindrel's only action is its release (`legalActionsFromView` lists it).
  if (me.charging) return [];
  const locked = lockedComboOf(view, slot, memory);
  const holder = { k: me.kindrel, side: view.side };
  const out: BattleAction[] = [];
  const foe: SideId = view.side === 0 ? 1 : 0;
  for (const c of me.kindrel.combos) {
    const mode = comboModeOf(c);
    if (mode === 'invalid' || c.comboId === locked || !comboPairAllowed(data, c)) continue;
    if (mode === 'reactive' && comboCharges(data, c)) continue;
    const moves = comboMoves(data, c);
    if (!moves) continue;
    if (me.volatiles.includes('provoked') && moves.some((m) => m.category === 'status')) continue;
    // The view's price includes the side's class; fall back to pricing it here.
    const cost =
      me.comboCosts?.find((x) => x.comboId === c.comboId)?.cost ?? comboCost(registry, holder, c, data);
    if (cost === null || cost > me.kindrel.stamina) continue;
    // The engine checks a chosen target against the first aimable component (as `comboLegal`).
    const shape = moves
      .map((m) => m.target)
      .find((t) => t === 'foe' || t === 'anyOther' || t === 'selfOrAlly');
    const aimed = shape === 'foe' || shape === 'anyOther';
    if (view.format === 'doubles' && aimed) {
      view.foe.active.forEach((f, s) => {
        if (f && f.hpPct > 0)
          out.push({ kind: 'combo', slot, comboId: c.comboId, target: { side: foe, slot: s as SlotIndex } });
      });
    } else out.push({ kind: 'combo', slot, comboId: c.comboId });
  }
  return out;
}

/** Command Calls the side can make now (Withdraw and reaction Calls left out). */
export function legalCallsFromView(view: SideView, data: BattleData): NonNullable<TurnCommand['call']>[] {
  const out: NonNullable<TurnCommand['call']>[] = [];
  const foe: SideId = view.side === 0 ? 1 : 0;
  for (const id of view.own.callIds) {
    const def = data.calls.get(id) as CallDef | undefined;
    const cp = view.own.callCosts?.find((c) => c.callId === id)?.cp ?? def?.cpCost ?? 0;
    if (def?.timing !== 'command' || cp > view.own.cp || !def.formats.includes(view.format)) continue;
    if (def.effects.some((e) => e.kind === WITHDRAW_KIND)) continue;
    const foeAim = ['foe', 'anyOther', 'allFoes', 'randomFoe', 'foeSide'].includes(def.target);
    const slots = foeAim ? view.foe.active : view.own.active;
    const s = slots.findIndex((k) => k !== null && (k as { hpPct: number }).hpPct > 0);
    if (s < 0) continue;
    out.push({ callId: id, target: { side: foeAim ? foe : view.side, slot: s as SlotIndex } });
  }
  return out;
}

/** One action per requested slot; a slot asked twice (a boss) gets no second switch or combo. */
function perSlot(
  req: TurnRequest,
  choose: (slot: SlotIndex, options: BattleAction[]) => BattleAction,
  options: (slot: SlotIndex) => BattleAction[],
): BattleAction[] {
  const seen = new Set<SlotIndex>();
  const switched = new Set<number>();
  let combo = false;
  return req.slots.map((slot) => {
    const again = seen.has(slot);
    seen.add(slot);
    const list = options(slot).filter(
      (a) =>
        !(a.kind === 'switch' && (again || switched.has(a.rosterIndex))) &&
        !(a.kind === 'combo' && (again || combo)),
    );
    const pick = list.length > 0 ? choose(slot, list) : ({ kind: 'rest', slot } as BattleAction);
    if (pick.kind === 'switch') switched.add(pick.rosterIndex);
    if (pick.kind === 'combo') combo = true;
    return pick;
  });
}

function distinctPicks(view: SideView, n: number, rng: Rng | null): number[] {
  const pool = [...replacementOptions(view)];
  const out: number[] = [];
  for (let i = 0; i < n && pool.length > 0; i++) {
    const j = rng ? rng.int(0, pool.length - 1) : 0;
    out.push(pool.splice(j, 1)[0] as number);
  }
  return out;
}

export interface ReferenceAgentOptions {
  /** Chance in per cent of adding a Call when one is legal (Random only; default 25). */
  callPct?: number;
  priors?: ViewPriors;
}

/** A uniformly random legal action per slot (combos included), sometimes with a Call. */
export function randomAgent(id: string, data: BattleData, o: ReferenceAgentOptions = {}): BattleAgent {
  const memory = new ComboMemory();
  const callPct = o.callPct ?? 25;
  return {
    id,
    chooseTurn(view, req, rng) {
      const actions = perSlot(
        req,
        (_slot, list) => rng.pick(list),
        (slot) => [
          ...legalActionsFromView(view, { slot, data }),
          ...legalCombosFromView(view, slot, data, memory, o.priors?.registry),
        ],
      );
      const cmd: TurnCommand = { actions };
      const calls = legalCallsFromView(view, data);
      if (calls.length > 0 && rng.chance(callPct, 100)) cmd.call = rng.pick(calls);
      return cmd;
    },
    chooseReplacements: (view, req, rng) => distinctPicks(view, req.slots.length, rng),
    observe: (events) => memory.observe(events),
  };
}

/**
 * The highest expected damage per slot (combos count both components at full power); Rest
 * when no attack does damage. Never switches by choice, never Calls.
 */
export function greedyAgent(id: string, data: BattleData, o: ReferenceAgentOptions = {}): BattleAgent {
  const memory = new ComboMemory();
  const foeRefs = (view: SideView): SlotRef[] => {
    const foe: SideId = view.side === 0 ? 1 : 0;
    const out: SlotRef[] = [];
    view.foe.active.forEach((f, s) => {
      if (f && f.hpPct > 0) out.push({ side: foe, slot: s as SlotIndex });
    });
    return out;
  };
  const score = (view: SideView, a: BattleAction): number => {
    if (a.kind !== 'move' && a.kind !== 'combo') return -1;
    const targets = a.target && a.target.side !== view.side ? [a.target] : foeRefs(view).slice(0, 1);
    const target = targets[0];
    if (!target) return 0;
    const user = { side: view.side, slot: a.slot };
    if (a.kind === 'move') return expectedDamage(view, user, a.moveId, target, data, o.priors);
    const c = view.own.active[a.slot]?.kindrel.combos.find((x) => x.comboId === (a.comboId as ComboId));
    if (!c) return 0;
    // Both components at full power.
    const one = (m: (typeof c.components)[number]) => expectedDamage(view, user, m, target, data, o.priors);
    return one(c.components[0]) + one(c.components[1]);
  };
  return {
    id,
    chooseTurn(view, req) {
      const actions = perSlot(
        req,
        (slot, list) => {
          let best: BattleAction = list.find((a) => a.kind === 'strain') ?? { kind: 'rest', slot };
          let bestScore = best.kind === 'strain' ? 0.5 : 0;
          for (const a of list) {
            const s = score(view, a);
            if (s > bestScore) {
              best = a;
              bestScore = s;
            }
          }
          return best;
        },
        (slot) => [
          ...legalActionsFromView(view, { slot, data }).filter((a) => a.kind !== 'switch'),
          ...legalCombosFromView(view, slot, data, memory, o.priors?.registry),
        ],
      );
      return { actions };
    },
    chooseReplacements: (view, req) => distinctPicks(view, req.slots.length, null),
    observe: (events) => memory.observe(events),
  };
}
