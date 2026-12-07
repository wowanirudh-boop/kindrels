/**
 * View models for the wallet, shop and sell screens (T20 and T26 build the screens). Plain
 * data: the screens format numbers and look the currency's name up by `currencyStringId`.
 */
import { CURRENCY_STRING_ID } from '../../../content/economy/prices';
import type { ItemId } from '../../contracts/ids';
import type { Inventory, ItemDef, ItemKind } from '../../contracts/item';
import { countOf } from '../progression/items/inventory';
import { type PriceTable, priceOf, sellValue, shopStock, type TierTable } from './trade';
import type { WalletState } from './wallet';

export interface WalletView {
  readonly marks: number;
  readonly currencyStringId: string;
}

export interface ShopRow {
  readonly itemId: ItemId;
  readonly name: string;
  readonly kind: ItemKind;
  readonly price: number;
  /** How many the bag holds now. */
  readonly held: number;
  /** How many the wallet can pay for (0 when it cannot afford one). */
  readonly maxAffordable: number;
}

export interface ShopView extends WalletView {
  readonly tier: number;
  readonly rows: readonly ShopRow[];
}

export interface SellRow {
  readonly itemId: ItemId;
  readonly name: string;
  readonly kind: ItemKind;
  readonly held: number;
  readonly each: number;
  /** What selling every one held would pay. */
  readonly all: number;
}

export interface SellView extends WalletView {
  readonly rows: readonly SellRow[];
}

type ItemLookup = (id: ItemId) => ItemDef | undefined;

export function walletView(w: WalletState): WalletView {
  return { marks: w.marks, currencyStringId: CURRENCY_STRING_ID };
}

/** One row per stocked item, in stock order; items missing from `items` are skipped. */
export function shopView(
  w: WalletState,
  inventory: Inventory,
  tier: number,
  items: ItemLookup,
  prices?: PriceTable,
  tiers?: TierTable,
): ShopView {
  const rows: ShopRow[] = [];
  for (const id of shopStock(tier, tiers)) {
    const item = items(id);
    const price = item ? priceOf(item, prices) : undefined;
    if (!item || price === undefined) continue;
    rows.push({
      itemId: id,
      name: item.name,
      kind: item.kind,
      price,
      held: countOf(inventory, id),
      maxAffordable: Math.floor(w.marks / price),
    });
  }
  return { ...walletView(w), tier, rows };
}

/** One row per sellable item in the bag, sorted by name. */
export function sellView(
  w: WalletState,
  inventory: Inventory,
  items: ItemLookup,
  values?: PriceTable,
): SellView {
  const rows: SellRow[] = [];
  for (const [id, n] of Object.entries(inventory) as [ItemId, number | undefined][]) {
    const item = items(id);
    if (!item || !n) continue;
    const each = sellValue(item, values);
    if (each > 0) rows.push({ itemId: id, name: item.name, kind: item.kind, held: n, each, all: each * n });
  }
  rows.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  return { ...walletView(w), rows };
}
