/**
 * What the player can do, per active slot, from the player's own side view (REVIEW C13): Moves
 * and Combos with their costs, Rest or Strain, switching, items under the rules preset's policy,
 * capture and run where the preset allows, and Calls with their CP cost. Nothing is hidden for
 * being unusable: a disabled option carries its reason ("Needs 40 stamina").
 *
 * The engine's own view-legality functions have the last word: an option this module would
 * enable but the engine does not list is disabled.
 */
import type {
  BattleAction,
  BattleData,
  BattleRules,
  CallDef,
  OwnKindrelView,
  SideId,
  SideView,
  SlotIndex,
  SlotRef,
} from '../../contracts/battle';
import type { CallId, ComboId, ItemId, KindrelUid, MoveId, TypeId } from '../../contracts/ids';
import type { ItemDef } from '../../contracts/item';
import type { Target } from '../../contracts/move';
import { legalActionsFromView, switchBlockFromView } from '../../engine/battle/core';
import { DEFAULT_EFFECTS } from '../../engine/battle/effects';
import {
  BATTLE_ITEM_KINDS,
  comboCost,
  comboMoves,
  comboPriority,
  WITHDRAW_KIND,
} from '../../engine/battle/features';
import { type ComboMemory, legalCombosFromView, lockedComboOf } from '../../engine/battle/view';
import { bt } from './strings';

export type OptionGroup =
  | 'move'
  | 'combo'
  | 'rest'
  | 'strain'
  | 'switch'
  | 'item'
  | 'capture'
  | 'run'
  | 'call';

/** One target the player can pick: a slot on the field, or a roster index (bench items). */
export interface TargetChoice {
  key: string;
  label: string;
  ref: SlotRef | number;
  /** For a Withdraw Call: the slot that withdraws and who comes in. */
  withdraw?: { slot: SlotIndex; rosterIndex: number };
}

export type TargetRule = { kind: 'none'; note?: string } | { kind: 'one'; choices: TargetChoice[] };

export interface CommandOption {
  id: string;
  group: OptionGroup;
  label: string;
  type?: TypeId;
  /** Stamina cost. */
  cost?: number;
  cpCost?: number;
  count?: number;
  /** A combo's priority (the higher of its moves') or a move's, shown when not 0. */
  priority?: number;
  /** A short second line (a description or a hint). */
  info?: string;
  disabledReason?: string;
  targets: TargetRule;
  /** The action for this option and target (Calls build theirs separately). */
  build(target: TargetChoice | undefined, slot: SlotIndex): BattleAction | null;
  /** Ids the turn builder needs. */
  moveId?: MoveId;
  comboId?: ComboId;
  itemId?: ItemId;
  callId?: CallId;
  rosterIndex?: number;
  /** A Call one of the side's classes enhances (track CLASS). */
  enhanced?: boolean;
}

/** Everything the options need besides the view. */
export interface OptionContext {
  data: BattleData;
  rules: BattleRules;
  items: ReadonlyMap<ItemId, ItemDef>;
  /** Item counts the player has left this battle. */
  bag: Readonly<Partial<Record<ItemId, number>>>;
  /** Items used so far this battle (for a capped policy). */
  itemsUsed: number;
  comboMemory: ComboMemory;
  nameOf(uid: KindrelUid, formId: string): string;
  /** The Calls the side's classes enhance (track CLASS), marked in the Call list. */
  enhancedCalls?: readonly CallId[];
}

/** Choices made by other slots this turn that limit this slot's options. */
export interface TurnTaken {
  switches: number[];
  combo: boolean;
  items: number;
  /** Item counts already spent by other slots this turn. */
  itemCounts: Partial<Record<ItemId, number>>;
}

export const NOTHING_TAKEN: TurnTaken = { switches: [], combo: false, items: 0, itemCounts: {} };

const foeSide = (view: SideView): SideId => (view.side === 0 ? 1 : 0);
const sameRef = (a: SlotRef, b: SlotRef | undefined) => !!b && a.side === b.side && a.slot === b.slot;

/** Slot labels, "A" and "B", for the player's two Kindrels in doubles. */
export const slotLabel = (slot: number): string => (slot === 0 ? bt('cmd.slotA') : bt('cmd.slotB'));

function foeChoices(view: SideView, ctx: OptionContext): TargetChoice[] {
  const foe = foeSide(view);
  const out: TargetChoice[] = [];
  view.foe.active.forEach((k, slot) => {
    if (k && k.hpPct > 0)
      out.push({
        key: `f${slot}`,
        label: bt('cmd.foeSlot', { name: ctx.nameOf(k.uid, k.formId) }),
        ref: { side: foe, slot: slot as SlotIndex },
      });
  });
  return out;
}

function ownChoices(view: SideView, ctx: OptionContext, except?: KindrelUid): TargetChoice[] {
  const out: TargetChoice[] = [];
  view.own.active.forEach((k, slot) => {
    if (k && k.kindrel.hp > 0 && k.uid !== except)
      out.push({
        key: `o${slot}`,
        label: bt('cmd.allySlot', { name: ctx.nameOf(k.uid, k.formId) }),
        ref: { side: view.side, slot: slot as SlotIndex },
      });
  });
  return out;
}

/** The target rule of a move shape for the Kindrel in a slot. */
export function targetRule(
  view: SideView,
  me: OwnKindrelView,
  shape: Target,
  ctx: OptionContext,
): TargetRule {
  if (view.format === 'singles') return { kind: 'none' };
  switch (shape) {
    case 'foe':
    case 'randomFoe':
      return shape === 'foe' ? { kind: 'one', choices: foeChoices(view, ctx) } : { kind: 'none' };
    case 'anyOther':
      return { kind: 'one', choices: [...ownChoices(view, ctx, me.uid), ...foeChoices(view, ctx)] };
    case 'selfOrAlly':
      return { kind: 'one', choices: ownChoices(view, ctx) };
    case 'allFoes':
      return { kind: 'none', note: bt('cmd.allFoes') };
    case 'allOthers':
      return { kind: 'none', note: bt('cmd.allOthers') };
    case 'self':
      return { kind: 'none', note: bt('cmd.self') };
    default:
      return { kind: 'none' };
  }
}

const targetOf = (t: TargetChoice | undefined): SlotRef | undefined =>
  t && typeof t.ref !== 'number' ? t.ref : undefined;

/** The Moves, Combos and Rest/Strain of the Kindrel in a slot. */
export function fightOptions(
  view: SideView,
  slot: SlotIndex,
  ctx: OptionContext,
  taken: TurnTaken = NOTHING_TAKEN,
): CommandOption[] {
  const me = view.own.active[slot];
  if (!me || me.kindrel.hp <= 0) return [];
  const legal = legalActionsFromView(view, { slot, data: ctx.data });
  // A charging Kindrel releases its charge this turn; everything else is disabled.
  const charging = me.charging;
  const isCharged = (a: BattleAction) =>
    charging !== undefined &&
    ((a.kind === 'move' && charging.kind === 'move' && a.moveId === charging.moveId) ||
      (a.kind === 'combo' && charging.kind === 'combo' && a.comboId === charging.comboId));
  const out: CommandOption[] = [];
  for (const { moveId, cost } of me.moveCosts) {
    const def = ctx.data.moves.get(moveId);
    if (!def) continue;
    let reason: string | undefined;
    if (charging && !isCharged({ kind: 'move', slot, moveId })) reason = bt('why.charging');
    else if (charging) reason = undefined;
    else if (cost > me.kindrel.stamina) reason = bt('why.stamina', { cost });
    else if (def.category === 'status' && me.volatiles.includes('provoked')) reason = bt('why.provoked');
    else if (!legal.some((a) => a.kind === 'move' && a.moveId === moveId)) reason = bt('why.noUse');
    const targets = targetRule(view, me, def.target, ctx);
    out.push({
      id: `move:${moveId}`,
      group: 'move',
      label: def.name,
      type: def.type,
      cost,
      moveId,
      ...(def.priority !== 0 ? { priority: def.priority } : {}),
      ...(def.description ? { info: def.description } : {}),
      ...(reason ? { disabledReason: reason } : {}),
      targets,
      build: (t, s) => {
        const target = targetOf(t);
        return target ? { kind: 'move', slot: s, moveId, target } : { kind: 'move', slot: s, moveId };
      },
    });
  }
  const combosLegal = legalCombosFromView(view, slot, ctx.data, ctx.comboMemory);
  const locked = lockedComboOf(view, slot, ctx.comboMemory);
  const holder = { k: me.kindrel, side: view.side };
  for (const c of me.kindrel.combos) {
    const moves = comboMoves(ctx.data, c);
    if (!moves) continue;
    // The view's price (both moves summed, class included); else priced here.
    const cost =
      me.comboCosts?.find((x) => x.comboId === c.comboId)?.cost ??
      comboCost(DEFAULT_EFFECTS, holder, c, ctx.data);
    const priority = comboPriority(DEFAULT_EFFECTS, holder, c, ctx.data);
    const released = isCharged({ kind: 'combo', slot, comboId: c.comboId });
    let reason: string | undefined;
    if (charging) reason = released ? undefined : bt('why.charging');
    else if (locked === c.comboId) reason = bt('why.repeat');
    else if (cost !== null && cost > me.kindrel.stamina) reason = bt('why.stamina', { cost });
    else if (taken.combo) reason = bt('why.oneCombo');
    else if (!combosLegal.some((a) => a.kind === 'combo' && a.comboId === c.comboId))
      reason = bt('why.noUse');
    if (released) reason = undefined;
    const aimed = moves.find((m) => m.target === 'foe' || m.target === 'anyOther');
    const targets: TargetRule =
      view.format === 'doubles' && aimed ? { kind: 'one', choices: foeChoices(view, ctx) } : { kind: 'none' };
    out.push({
      id: `combo:${c.comboId}`,
      group: 'combo',
      label: c.name,
      type: moves[0].type,
      ...(cost !== null ? { cost } : {}),
      comboId: c.comboId,
      ...(priority !== 0 ? { priority } : {}),
      ...(reason ? { disabledReason: reason } : {}),
      targets,
      build: (t, s) => {
        const target = targetOf(t);
        return target
          ? { kind: 'combo', slot: s, comboId: c.comboId, target }
          : { kind: 'combo', slot: s, comboId: c.comboId };
      },
    });
  }
  if (legal.some((a) => a.kind === 'strain'))
    out.push({
      id: 'strain',
      group: 'strain',
      label: bt('cmd.strain'),
      info: bt('cmd.strainInfo'),
      targets: view.format === 'doubles' ? { kind: 'one', choices: foeChoices(view, ctx) } : { kind: 'none' },
      build: (t, s) => {
        const target = targetOf(t);
        return target ? { kind: 'strain', slot: s, target } : { kind: 'strain', slot: s };
      },
    });
  out.push({
    id: 'rest',
    group: 'rest',
    label: bt('cmd.rest'),
    info: bt('cmd.restInfo'),
    ...(charging ? { disabledReason: bt('why.charging') } : {}),
    targets: { kind: 'none' },
    build: (_t, s) => ({ kind: 'rest', slot: s }),
  });
  return out;
}

/**
 * Why the Kindrel in `slot` cannot be switched out by choice (owner direction v0.64): it is
 * settling in, or the battle's switches are used up. Replacements and the switch offer ignore it.
 */
export function switchLimitReason(view: SideView, slot: SlotIndex, ctx: OptionContext): string | undefined {
  const block = switchBlockFromView(view, slot);
  if (!block) return undefined;
  if (block.kind === 'cap') return bt('why.switchCap', { max: block.max });
  const me = view.own.active[slot];
  return bt('why.settling', { count: block.turns, name: me ? ctx.nameOf(me.uid, me.formId) : '' });
}

/** The bench, as switch options for a slot. */
export function switchOptions(
  view: SideView,
  slot: SlotIndex,
  ctx: OptionContext,
  taken: TurnTaken = NOTHING_TAKEN,
): CommandOption[] {
  const me = view.own.active[slot];
  const bound = !!me?.volatiles.includes('bound');
  const limit = switchLimitReason(view, slot, ctx);
  return view.own.bench.map((b) => {
    let reason: string | undefined;
    if (b.kindrel.hp <= 0) reason = bt('why.fainted');
    else if (taken.switches.includes(b.rosterIndex)) reason = bt('why.switching');
    else if (bound) reason = bt('why.bound');
    else if (me?.charging) reason = bt('why.charging');
    else if (limit) reason = limit;
    return {
      id: `switch:${b.rosterIndex}`,
      group: 'switch' as const,
      label: ctx.nameOf(b.uid, b.formId),
      rosterIndex: b.rosterIndex,
      ...(reason ? { disabledReason: reason } : {}),
      targets: { kind: 'none' } as const,
      build: (_t: TargetChoice | undefined, s: SlotIndex): BattleAction => ({
        kind: 'switch',
        slot: s,
        rosterIndex: b.rosterIndex,
      }),
    };
  });
}

/** Items left under the policy, or why none can be used. */
export function itemAllowance(ctx: OptionContext, taken: TurnTaken): { left: number; reason?: string } {
  const p = ctx.rules.itemPolicy;
  if (p.kind === 'none') return { left: 0, reason: bt('why.noItems') };
  if (p.kind === 'unlimited') return { left: Number.POSITIVE_INFINITY };
  const left = p.perBattle - ctx.itemsUsed - taken.items;
  return left > 0 ? { left } : { left: 0, reason: bt('why.itemCap', { max: p.perBattle }) };
}

/** Battle items in the bag (healing and revival), each with the Kindrels it can be used on. */
export function itemOptions(
  view: SideView,
  ctx: OptionContext,
  taken: TurnTaken = NOTHING_TAKEN,
): CommandOption[] {
  const allow = itemAllowance(ctx, taken);
  const out: CommandOption[] = [];
  for (const [id, n] of Object.entries(ctx.bag) as [ItemId, number][]) {
    const def = ctx.items.get(id);
    if (!def || !(BATTLE_ITEM_KINDS as readonly string[]).includes(def.kind)) continue;
    const count = n - (taken.itemCounts[id] ?? 0);
    const revives = def.effects.some((e) => e.kind === 'revive');
    const choices: TargetChoice[] = [];
    view.own.active.forEach((k, slot) => {
      if (k && (revives ? k.kindrel.hp <= 0 : k.kindrel.hp > 0))
        choices.push({
          key: `o${slot}`,
          label: ctx.nameOf(k.uid, k.formId),
          ref: { side: view.side, slot: slot as SlotIndex },
        });
    });
    for (const b of view.own.bench)
      if (revives ? b.kindrel.hp <= 0 : b.kindrel.hp > 0)
        choices.push({ key: `r${b.rosterIndex}`, label: ctx.nameOf(b.uid, b.formId), ref: b.rosterIndex });
    let reason: string | undefined;
    if (count <= 0) reason = bt('why.noneLeft');
    else if (allow.reason) reason = allow.reason;
    else if (choices.length === 0) reason = bt('why.noTarget');
    out.push({
      id: `item:${id}`,
      group: 'item',
      label: def.name,
      info: def.description,
      count: Math.max(0, count),
      itemId: id,
      ...(reason ? { disabledReason: reason } : {}),
      targets: { kind: 'one', choices },
      build: (t) => (t ? { kind: 'item', itemId: id, target: t.ref } : null),
    });
  }
  return out;
}

/** Orbs for a capture, when the preset allows capture (wild battles). */
export function captureOptions(
  view: SideView,
  ctx: OptionContext,
  taken: TurnTaken = NOTHING_TAKEN,
): CommandOption[] {
  if (!ctx.rules.canCapture || view.kind !== 'wild') return [];
  const out: CommandOption[] = [];
  for (const [id, n] of Object.entries(ctx.bag) as [ItemId, number][]) {
    const def = ctx.items.get(id);
    if (def?.kind !== 'orb') continue;
    const count = n - (taken.itemCounts[id] ?? 0);
    const choices = foeChoices(view, ctx);
    out.push({
      id: `capture:${id}`,
      group: 'capture',
      label: def.name,
      info: def.description,
      count: Math.max(0, count),
      itemId: id,
      ...(count <= 0 ? { disabledReason: bt('why.noneLeft') } : {}),
      targets: { kind: 'one', choices },
      build: (t) => {
        const target = targetOf(t);
        return target ? { kind: 'capture', orbId: id, target } : null;
      },
    });
  }
  return out;
}

export function runOption(ctx: OptionContext): CommandOption | null {
  if (!ctx.rules.canRun) return null;
  return {
    id: 'run',
    group: 'run',
    label: bt('cmd.run'),
    targets: { kind: 'none' },
    build: () => ({ kind: 'run' }),
  };
}

/** Whether a Call is a Withdraw (it carries a switch). */
export const isWithdraw = (def: CallDef): boolean => def.effects.some((e) => e.kind === WITHDRAW_KIND);

const FOE_AIM: readonly Target[] = ['foe', 'anyOther', 'allFoes', 'randomFoe', 'foeSide'];
const OWN_AIM: readonly Target[] = ['self', 'ally', 'selfOrAlly'];

/** The side's Calls, with CP costs; a Call's targets are slots (or, for Withdraw, a switch). */
export function callOptions(
  view: SideView,
  ctx: OptionContext,
  taken: TurnTaken = NOTHING_TAKEN,
): CommandOption[] {
  return view.own.callIds.map((id) => {
    const def = ctx.data.calls.get(id);
    if (!def)
      return {
        id: `call:${id}`,
        group: 'call' as const,
        label: id,
        callId: id,
        disabledReason: bt('why.noUse'),
        targets: { kind: 'none' } as const,
        build: () => null,
      };
    let reason: string | undefined;
    // What the Call costs this side now (a class may change it, track CLASS).
    const cpCost = view.own.callCosts?.find((c) => c.callId === id)?.cp ?? def.cpCost;
    if (ctx.rules.cp.maxCallsPerTurn < 1) reason = bt('why.noUse');
    else if (!def.formats.includes(view.format))
      reason = bt('why.notFormat', { format: bt(`format.${view.format}`) });
    else if (cpCost > view.own.cp) reason = bt('why.cp', { cost: cpCost });
    let targets: TargetRule = { kind: 'none' };
    if (def.timing === 'reaction') targets = { kind: 'none', note: bt('why.reaction') };
    else if (isWithdraw(def)) {
      const choices: TargetChoice[] = [];
      let limited: string | undefined;
      view.own.active.forEach((k, slot) => {
        if (!k || k.kindrel.hp <= 0 || k.volatiles.includes('bound')) return;
        const why = switchLimitReason(view, slot as SlotIndex, ctx);
        if (why) {
          limited ??= why;
          return;
        }
        for (const b of view.own.bench)
          if (b.kindrel.hp > 0 && !taken.switches.includes(b.rosterIndex))
            choices.push({
              key: `w${slot}-${b.rosterIndex}`,
              label:
                view.format === 'doubles'
                  ? bt('cmd.summaryEntry', {
                      slot: slotLabel(slot),
                      action: bt('cmd.switchTo', { name: ctx.nameOf(b.uid, b.formId) }),
                    })
                  : bt('cmd.switchTo', { name: ctx.nameOf(b.uid, b.formId) }),
              ref: { side: view.side, slot: slot as SlotIndex },
              withdraw: { slot: slot as SlotIndex, rosterIndex: b.rosterIndex },
            });
      });
      targets = { kind: 'one', choices };
      if (!reason && choices.length === 0) reason = limited ?? bt('why.noBench');
    } else if (FOE_AIM.includes(def.target)) targets = { kind: 'one', choices: foeChoices(view, ctx) };
    else if (OWN_AIM.includes(def.target)) targets = { kind: 'one', choices: ownChoices(view, ctx) };
    if (!reason && targets.kind === 'one' && targets.choices.length === 0) reason = bt('why.noTarget');
    return {
      id: `call:${id}`,
      group: 'call' as const,
      label: def.name,
      cpCost,
      callId: id,
      ...(ctx.enhancedCalls?.includes(id) ? { enhanced: true } : {}),
      ...(reason ? { disabledReason: reason } : {}),
      targets,
      build: () => null,
    };
  });
}

/** Whether two targets are the same slot. */
export const sameTarget = (a: TargetChoice, b: TargetChoice): boolean =>
  typeof a.ref === 'number' || typeof b.ref === 'number' ? a.ref === b.ref : sameRef(a.ref, b.ref);
