/**
 * Prices, sell values, shop stock and the buy and sell actions (owner answer M6). Shops sell
 * orbs, healing and held items; finds (minerals, catalysts, fossils without a revival use)
 * sell for marks; manuals, key items and traversal items are never traded. The data is
 * `content/economy/prices.ts` and `shops.ts`; every function takes the tables so tests can
 * pass their own.
 */
import {
  FIND_KINDS,
  FIND_SALES_CAP_BY_K,
  FIND_VALUES,
  SHOP_KINDS,
  SHOP_PRICES,
  UNTRADED_KINDS,
} from '../../../content/economy/prices';
import { MAX_TOWN_TIER, SHOP_TIER_ADDS } from '../../../content/economy/shops';
import type { ItemId } from '../../contracts/ids';
import type { Inventory, ItemDef } from '../../contracts/item';
import { ITEM_KINDS } from '../../contracts/item';
import { addItem, countOf, removeItem } from '../progression/items/inventory';
import { credit, spend, type WalletState } from './wallet';

export type PriceTable = Readonly<Record<string, number>>;
export type TierTable = Readonly<Record<number, readonly string[]>>;

/** What pricing reads from an item. An `ItemDef` satisfies it. */
export type TradeItem = Pick<ItemDef, 'id' | 'kind' | 'revivesTo'>;

export function isShopGood(item: TradeItem): boolean {
  return SHOP_KINDS.includes(item.kind);
}

/** A find with no other use: minerals, catalysts, and fossils that revive to nothing. */
export function isSellable(item: TradeItem): boolean {
  if (!FIND_KINDS.includes(item.kind)) return false;
  return !(item.kind === 'fossil' && item.revivesTo !== undefined);
}

/** The shop price, or undefined for an item no shop sells. */
export function priceOf(item: TradeItem, prices: PriceTable = SHOP_PRICES): number | undefined {
  return isShopGood(item) ? prices[item.id] : undefined;
}

/** What one of this item sells for; 0 when it cannot be sold. */
export function sellValue(item: TradeItem, values: PriceTable = FIND_VALUES): number {
  return isSellable(item) ? (values[item.id] ?? 0) : 0;
}

/** Default town tier: 1 + floor(k / 2), +1 in the second half of the region (story position ≥ 500‰). */
export function townTierFor(k: number, storyPos: number): number {
  if (!Number.isInteger(k) || k < 0 || k > 8) throw new RangeError(`k must be an integer in 0..8, got ${k}`);
  const t = 1 + Math.floor(k / 2) + (storyPos >= 500 ? 1 : 0);
  return Math.min(MAX_TOWN_TIER, Math.max(1, t));
}

/** Everything a town shop of this tier sells, in tier order. */
export function shopStock(tier: number, tiers: TierTable = SHOP_TIER_ADDS): readonly ItemId[] {
  const out: string[] = [];
  for (let t = 1; t <= Math.min(tier, MAX_TOWN_TIER); t++) out.push(...(tiers[t] ?? []));
  return out as ItemId[];
}

/** The lowest tier whose shop stocks this item, or undefined. */
export function stockTierOf(id: string, tiers: TierTable = SHOP_TIER_ADDS): number | undefined {
  for (let t = 1; t <= MAX_TOWN_TIER; t++) if (tiers[t]?.includes(id)) return t;
  return undefined;
}

export type TradeRefusal =
  | 'notStocked'
  | 'notSellable'
  | 'cannotAfford'
  | 'notHeld'
  | 'badCount'
  /** The region's find allowance (`FIND_SALES_CAP_BY_K`) would be passed. */
  | 'overAllowance';

export type TradeResult =
  | { readonly ok: true; readonly wallet: WalletState; readonly inventory: Inventory; readonly marks: number }
  | { readonly ok: false; readonly reason: TradeRefusal };

/** Buys `count` of an item from a shop of `tier`. */
export function buy(
  wallet: WalletState,
  inventory: Inventory,
  item: TradeItem,
  count: number,
  tier: number,
  prices: PriceTable = SHOP_PRICES,
  tiers: TierTable = SHOP_TIER_ADDS,
): TradeResult {
  if (!Number.isInteger(count) || count < 1) return { ok: false, reason: 'badCount' };
  const price = priceOf(item, prices);
  if (price === undefined || !shopStock(tier, tiers).includes(item.id))
    return { ok: false, reason: 'notStocked' };
  const after = spend(wallet, price * count);
  if (!after) return { ok: false, reason: 'cannotAfford' };
  return { ok: true, wallet: after, inventory: addItem(inventory, item.id, count), marks: price * count };
}

/** Sells `count` of a find from the bag. */
export function sell(
  wallet: WalletState,
  inventory: Inventory,
  item: TradeItem,
  count: number,
  values: PriceTable = FIND_VALUES,
): TradeResult {
  if (!Number.isInteger(count) || count < 1) return { ok: false, reason: 'badCount' };
  const each = sellValue(item, values);
  if (each <= 0) return { ok: false, reason: 'notSellable' };
  if (countOf(inventory, item.id) < count) return { ok: false, reason: 'notHeld' };
  return {
    ok: true,
    wallet: credit(wallet, each * count),
    inventory: removeItem(inventory, item.id, count),
    marks: each * count,
  };
}

/** The marks stores pay for finds while the completed-region count is k (no-farming rule). */
export function findSalesCap(k: number, caps: readonly number[] = FIND_SALES_CAP_BY_K): number {
  const i = Math.min(caps.length - 1, Math.max(0, Math.floor(k)));
  return caps[i] ?? 0;
}

/** Marks still to be had from selling finds in region k, after `sold` marks already sold there. */
export function findSalesLeft(
  k: number,
  sold: number,
  caps: readonly number[] = FIND_SALES_CAP_BY_K,
): number {
  return Math.max(0, findSalesCap(k, caps) - Math.max(0, sold));
}

/** The most of this item that can be sold now: limited by the bag and by the allowance left. */
export function maxSellable(
  inventory: Inventory,
  item: TradeItem,
  left: number,
  values: PriceTable = FIND_VALUES,
): number {
  const each = sellValue(item, values);
  if (each <= 0) return 0;
  return Math.min(countOf(inventory, item.id), Math.floor(Math.max(0, left) / each));
}

/**
 * Sells a find under the region's allowance (the no-farming rule): `sold` is what was already
 * sold while the completed-region count is k. Refuses rather than paying part of a sale.
 */
export function sellCapped(
  wallet: WalletState,
  inventory: Inventory,
  item: TradeItem,
  count: number,
  k: number,
  sold: number,
  values: PriceTable = FIND_VALUES,
  caps: readonly number[] = FIND_SALES_CAP_BY_K,
): TradeResult {
  const r = sell(wallet, inventory, item, count, values);
  if (!r.ok) return r;
  if (r.marks > findSalesLeft(k, sold, caps)) return { ok: false, reason: 'overAllowance' };
  return r;
}

/**
 * Data checks: every kind is in exactly one trade group; shop goods have a positive whole
 * price and are stocked at some tier; sellable finds have a positive whole sell value;
 * nothing else has either; the tables name only known items.
 */
export function economyProblems(
  items: Iterable<TradeItem>,
  prices: PriceTable = SHOP_PRICES,
  values: PriceTable = FIND_VALUES,
  tiers: TierTable = SHOP_TIER_ADDS,
): string[] {
  const out: string[] = [];
  for (const kind of ITEM_KINDS) {
    const groups = [SHOP_KINDS, FIND_KINDS, UNTRADED_KINDS].filter((g) => g.includes(kind)).length;
    if (groups !== 1) out.push(`item kind ${kind} is in ${groups} trade groups, not 1`);
  }
  const known = new Set<string>();
  const whole = (n: number | undefined) => n !== undefined && Number.isInteger(n) && n > 0;
  for (const i of items) {
    known.add(i.id);
    const at = `item ${i.id} (${i.kind})`;
    const price = prices[i.id];
    const value = values[i.id];
    if (isShopGood(i)) {
      if (!whole(price)) out.push(`${at}: needs a whole positive price`);
      if (stockTierOf(i.id, tiers) === undefined) out.push(`${at}: no shop tier stocks it`);
    } else if (price !== undefined) out.push(`${at}: is not sold in shops, so it cannot have a price`);
    if (isSellable(i)) {
      if (!whole(value)) out.push(`${at}: needs a whole positive sell value`);
    } else if (value !== undefined) out.push(`${at}: cannot be sold, so it cannot have a sell value`);
  }
  for (const id of Object.keys(prices)) if (!known.has(id)) out.push(`price for unknown item ${id}`);
  for (const id of Object.keys(values)) if (!known.has(id)) out.push(`sell value for unknown item ${id}`);
  const seen = new Set<string>();
  for (let t = 1; t <= MAX_TOWN_TIER; t++)
    for (const id of tiers[t] ?? []) {
      if (seen.has(id)) out.push(`shop item ${id} is listed at two tiers`);
      seen.add(id);
      if (prices[id] === undefined) out.push(`shop tier ${t} stocks ${id}, which has no price`);
    }
  for (const t of Object.keys(tiers))
    if (!(Number(t) >= 1 && Number(t) <= MAX_TOWN_TIER))
      out.push(`shop tier ${t} is outside 1..${MAX_TOWN_TIER}`);
  return out;
}
