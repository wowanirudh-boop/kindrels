/**
 * Builds one turn's sealed command (ui-ux §3.4 "Commit"): one entry per active slot plus at most
 * one Call. Entries can be edited in any order until the turn is committed; each slot's options
 * account for what the other slots already took (one Combo per turn, no two slots switching to
 * the same Kindrel, the item allowance).
 */
import type {
  BattleAction,
  OwnKindrelView,
  SideView,
  SlotIndex,
  TurnCommand,
  TurnRequest,
} from '../../contracts/battle';
import type { ItemId } from '../../contracts/ids';
import {
  type CommandOption,
  callOptions,
  captureOptions,
  fightOptions,
  isWithdraw,
  itemOptions,
  type OptionContext,
  runOption,
  slotLabel,
  switchOptions,
  type TargetChoice,
  type TurnTaken,
} from './options';
import { bt } from './strings';

export interface TurnEntry {
  slot: SlotIndex;
  option: CommandOption;
  target?: TargetChoice;
  action: BattleAction;
}

export interface CallEntry {
  option: CommandOption;
  target?: TargetChoice;
}

export type MenuGroup = 'fight' | 'switch' | 'bag' | 'capture';

export class TurnBuilder {
  /** The slots to command, in order (a slot asked twice by a boss rule appears twice). */
  readonly slots: SlotIndex[];
  private readonly entries: (TurnEntry | null)[];
  private callEntry: CallEntry | null = null;

  constructor(
    readonly view: SideView,
    readonly req: TurnRequest,
    readonly ctx: OptionContext,
  ) {
    this.slots = [...req.slots];
    this.entries = this.slots.map(() => null);
  }

  get size(): number {
    return this.slots.length;
  }

  slotOf(i: number): SlotIndex {
    return this.slots[i] as SlotIndex;
  }

  /** The Withdraw Call's switch, if one is chosen. */
  withdraw(): { slot: SlotIndex; rosterIndex: number } | null {
    return this.callEntry?.target?.withdraw ?? null;
  }

  /** The view a slot's options come from: after a Withdraw, the incoming Kindrel is active. */
  viewFor(i: number): SideView {
    const w = this.withdraw();
    const slot = this.slotOf(i);
    if (!w || w.slot !== slot) return this.view;
    const incoming = this.view.own.bench.find((b) => b.rosterIndex === w.rosterIndex);
    const outgoing = this.view.own.active[slot];
    if (!incoming) return this.view;
    const active = [...this.view.own.active];
    active[slot] = incoming;
    const bench = this.view.own.bench.filter((b) => b !== incoming);
    if (outgoing) bench.push(outgoing as OwnKindrelView);
    return { ...this.view, own: { ...this.view.own, active, bench } };
  }

  /** The Kindrel in a slot as it will act this turn. */
  actor(i: number): OwnKindrelView | null {
    return this.viewFor(i).own.active[this.slotOf(i)] ?? null;
  }

  /** What the other entries took. */
  taken(except = -1): TurnTaken {
    const out: TurnTaken = { switches: [], combo: false, items: 0, itemCounts: {} };
    const w = this.withdraw();
    if (w) out.switches.push(w.rosterIndex);
    this.entries.forEach((e, i) => {
      if (!e || i === except) return;
      const a = e.action;
      if (a.kind === 'switch') out.switches.push(a.rosterIndex);
      if (a.kind === 'combo') out.combo = true;
      if (a.kind === 'item') {
        out.items++;
        out.itemCounts[a.itemId] = (out.itemCounts[a.itemId] ?? 0) + 1;
      }
      if (a.kind === 'capture') out.itemCounts[a.orbId] = (out.itemCounts[a.orbId] ?? 0) + 1;
    });
    return out;
  }

  /** A slot's options in one menu group. */
  options(i: number, group: MenuGroup): CommandOption[] {
    const view = this.viewFor(i);
    const slot = this.slotOf(i);
    const taken = this.taken(i);
    switch (group) {
      case 'fight':
        return fightOptions(view, slot, this.ctx, taken);
      case 'switch': {
        const list = switchOptions(view, slot, this.ctx, taken);
        // The Kindrel coming in by Withdraw cannot switch again this turn.
        const w = this.withdraw();
        return w && w.slot === slot ? list.map((o) => ({ ...o, disabledReason: bt('why.switching') })) : list;
      }
      case 'bag':
        return itemOptions(view, this.ctx, taken);
      case 'capture':
        return captureOptions(view, this.ctx, taken);
    }
  }

  runOption(): CommandOption | null {
    return runOption(this.ctx);
  }

  callOptions(): CommandOption[] {
    const list = callOptions(this.view, this.ctx, this.taken());
    const max = this.ctx.rules.cp.maxCallsPerTurn;
    return max < 1
      ? list.map((o) => ({ ...o, disabledReason: o.disabledReason ?? bt('why.oneCall') }))
      : list;
  }

  entry(i: number): TurnEntry | null {
    return this.entries[i] ?? null;
  }

  call(): CallEntry | null {
    return this.callEntry;
  }

  /** Sets a slot's entry. Throws for a disabled option or a missing target. */
  set(i: number, option: CommandOption, target?: TargetChoice): TurnEntry {
    if (option.disabledReason) throw new Error(`option "${option.id}" is disabled: ${option.disabledReason}`);
    if (option.targets.kind === 'one' && !target) throw new Error(`option "${option.id}" needs a target`);
    const action = option.build(target, this.slotOf(i));
    if (!action) throw new Error(`option "${option.id}" has no action`);
    const e: TurnEntry = { slot: this.slotOf(i), option, action, ...(target ? { target } : {}) };
    this.entries[i] = e;
    return e;
  }

  clear(i: number): void {
    this.entries[i] = null;
  }

  setCall(option: CommandOption, target?: TargetChoice): void {
    if (option.disabledReason) throw new Error(`Call "${option.id}" is disabled: ${option.disabledReason}`);
    if (option.targets.kind === 'one' && !target) throw new Error(`Call "${option.id}" needs a target`);
    const before = this.withdraw();
    this.callEntry = { option, ...(target ? { target } : {}) };
    const after = this.withdraw();
    // A Withdraw changes who acts in its slot: that slot's entry must be chosen again.
    for (const w of [before, after])
      if (w)
        this.slots.forEach((s, i) => {
          if (s === w.slot) this.entries[i] = null;
        });
    this.dropStale();
  }

  clearCall(): void {
    const w = this.withdraw();
    this.callEntry = null;
    if (w)
      this.slots.forEach((s, i) => {
        if (s === w.slot) this.entries[i] = null;
      });
  }

  /** Drops entries that another choice made illegal (a switch to the Kindrel a Withdraw sends in). */
  private dropStale(): void {
    const w = this.withdraw();
    this.entries.forEach((e, i) => {
      if (w && e?.action.kind === 'switch' && e.action.rosterIndex === w.rosterIndex) this.entries[i] = null;
    });
  }

  /** The first slot without an entry, or -1. */
  firstOpen(): number {
    return this.entries.indexOf(null);
  }

  complete(): boolean {
    return this.firstOpen() < 0;
  }

  command(): TurnCommand {
    if (!this.complete()) throw new Error('the turn is not complete');
    const cmd: TurnCommand = { actions: this.entries.map((e) => (e as TurnEntry).action) };
    const c = this.callEntry;
    const def = c?.option.callId ? this.ctx.data.calls.get(c.option.callId) : undefined;
    if (c && def) {
      const call: NonNullable<TurnCommand['call']> = { callId: def.id };
      const t = c.target;
      if (t && typeof t.ref !== 'number') call.target = t.ref;
      if (isWithdraw(def) && t?.withdraw)
        call.withdraw = { kind: 'switch', slot: t.withdraw.slot, rosterIndex: t.withdraw.rosterIndex };
      cmd.call = call;
    }
    return cmd;
  }

  /** "Ember Slash → Foe Spirewhal". */
  describe(i: number): string {
    const e = this.entries[i];
    if (!e) return bt('cmd.waiting');
    const action =
      e.option.group === 'switch' ? bt('cmd.switchTo', { name: e.option.label }) : e.option.label;
    const text = e.target ? bt('cmd.summaryTarget', { action, target: e.target.label }) : action;
    return this.size > 1 ? bt('cmd.summaryEntry', { slot: slotLabel(e.slot), action: text }) : text;
  }

  describeCall(): string {
    const c = this.callEntry;
    if (!c) return bt('cmd.noCall');
    const call = c.target
      ? bt('cmd.summaryTarget', { action: c.option.label, target: c.target.label })
      : c.option.label;
    return bt('cmd.summaryCall', { call });
  }

  /** Item ids this turn uses (for bag bookkeeping after commit). */
  itemsUsed(): ItemId[] {
    return this.entries.flatMap((e) => (e?.action.kind === 'item' ? [e.action.itemId] : []));
  }
}
