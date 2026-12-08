/**
 * What an agent remembers between decisions, from its own side's information and the public
 * event stream only: its combo recovery (not in the view), its bag (the view has no
 * inventory; contract proposal in the T15 report), and nothing about the foe beyond what the
 * view shows. Damage events carry exact HP (DECISIONS.md, T3), so agents never read them.
 */
import type { BattleEvent, ItemPolicy, SideId } from '../../contracts/battle';
import type { CallId, ItemId } from '../../contracts/ids';
import type { ItemDef } from '../../contracts/item';
import { ComboMemory } from '../battle/view';

/** The side's own bag, as its trainer knows it. */
export interface AgentItems {
  defs: ReadonlyMap<ItemId, ItemDef>;
  bag: Partial<Record<ItemId, number>>;
  policy: ItemPolicy;
}

/** Turns a Call rate is measured over at least (`AgentMemory.callRateIfUsed`). */
export const CALL_RATE_MIN_TURNS = 5;

export class AgentMemory {
  readonly combos = new ComboMemory();
  private readonly bag: Partial<Record<ItemId, number>>;
  private used = 0;
  side: SideId | null = null;
  /** Calls the foe has been seen to make (public). */
  readonly foeCalls = new Set<CallId>();
  /** Items the foe has been seen to use (public). */
  readonly foeItems: ItemId[] = [];
  /** Command Calls this side has made, by id (its own record; reactions not counted). */
  readonly ownCalls = new Map<CallId, number>();
  /**
   * The first turn a set weather or terrain is no longer up (public: the event says how many
   * turns it lasts; the view does not). Absent: none set, or it has ended.
   */
  readonly fieldEnds: { weather?: number; terrain?: number } = {};
  private turn = 0;

  constructor(readonly items?: AgentItems) {
    this.bag = { ...(items?.bag ?? {}) };
  }

  observe(events: readonly BattleEvent[]): void {
    this.combos.observe(events);
    for (const e of events) {
      if (e.kind === 'turnStart') this.turn = e.turn as number;
      if (e.kind === 'weather' || e.kind === 'terrain') {
        const turns = e.turns as number | null;
        if (turns === null) delete this.fieldEnds[e.kind];
        else this.fieldEnds[e.kind] = this.turn + turns;
      }
      if (e.kind === 'call' && this.side !== null && e.side !== this.side)
        this.foeCalls.add(e.callId as CallId);
      if (e.kind === 'call' && this.side !== null && e.side === this.side && e.reaction !== true) {
        const id = e.callId as CallId;
        this.ownCalls.set(id, (this.ownCalls.get(id) ?? 0) + 1);
      }
      if (e.kind === 'item' && this.side !== null && e.side !== this.side)
        this.foeItems.push(e.itemId as ItemId);
      if (e.kind === 'item' && e.side === this.side) this.spend(e.itemId as ItemId);
    }
  }

  /**
   * The share of turns in which this side would have made Call `id` if it makes it once more
   * now (turn `turn`, 1-based); the first `CALL_RATE_MIN_TURNS` turns count as played so an
   * early Call is not judged on one turn.
   */
  callRateIfUsed(id: CallId, turn: number): number {
    return ((this.ownCalls.get(id) ?? 0) + 1) / Math.max(CALL_RATE_MIN_TURNS, turn);
  }

  /** Counts one use of an item. */
  spend(id: ItemId): void {
    this.bag[id] = Math.max(0, (this.bag[id] ?? 0) - 1);
    this.used++;
  }

  /**
   * The foe's bag as this side imagines it: the same bag it started with itself (an
   * assumption, like the foe's Calls), less the items the foe was seen to use.
   */
  imaginedFoeMemory(): AgentMemory {
    const m = new AgentMemory(this.items);
    for (const id of this.foeItems) m.spend(id);
    return m;
  }

  /** Items of this id the side may still use this battle. */
  itemsLeft(id: ItemId): number {
    const p = this.items?.policy;
    if (!p || p.kind === 'none') return 0;
    const have = this.bag[id] ?? 0;
    return p.kind === 'unlimited' ? have : Math.min(have, Math.max(0, p.perBattle - this.used));
  }

  /** Healing items in the bag with at least one use left, in id order. */
  usableItems(): ItemDef[] {
    const defs = this.items?.defs;
    if (!defs) return [];
    return [...defs.values()]
      .filter((d) => d.kind === 'healing' && this.itemsLeft(d.id) > 0)
      .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  }
}
