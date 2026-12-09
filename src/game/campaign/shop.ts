/**
 * The town shop (track STORY1) behind the script command `shop { shop }`: the campus store and
 * every region's shop clerks (content/_lib/townsfolk.ts) run it. It works in the dialogue box,
 * so it needs no screen of its own: pick an item, pick how many, pay in marks.
 *
 * Stock and prices are the economy's (content/economy, src/engine/economy): a shop sells every
 * item of its town tier and below, and the tier comes from the completed-region count k
 * (`townTierFor(k, 0)`), so the stock grows as the player does. Buying is the engine's `buy`.
 *
 * Selling (track ECON; design document §19 v0.56): "Sell finds" lists the bag's sellable finds
 * (minerals, catalysts, fossils with no revival use) at the engine's `sellValue`; key items,
 * manuals and shop goods never appear. The player picks a find, how many and confirms. Under
 * the no-farming rule a store buys finds only up to the region's allowance
 * (`findSalesCap`), counted in the flag `findsSoldFlag(k)`.
 */

import { SHOP_PRICES } from '../../../content/economy/prices';
import type { ItemId } from '../../contracts/ids';
import type { ItemDef } from '../../contracts/item';
import {
  buy,
  findSalesLeft,
  isSellable,
  maxSellable,
  priceOf,
  sellCapped,
  sellValue,
  shopStock,
  townTierFor,
} from '../../engine/economy';
import { classShopPrices } from '../../engine/trainers/classes';
import type { SliceGame } from '../slice/game';
import { walletDeltaText } from '../slice/walletToast';
import type { WorldUi } from '../world/systems/ui';

/** The shop's speaker in the dialogue box. */
export const SHOP_SPEAKER = 'Shop';

/** How many of an item one pick buys (the dialogue-box shop, used where no screen is given). */
const AMOUNTS = [1, 5] as const;

/** The most of one item the shop screen buys at once (FIX-MENUS: a quantity of 1–99). */
export const SHOP_MAX_QTY = 99;

/** The most of an item at `price` the player can buy now: 1–99, or 0 when one is too dear. */
export function maxBuyable(price: number, marks: number): number {
  if (price <= 0) return SHOP_MAX_QTY;
  return Math.max(0, Math.min(SHOP_MAX_QTY, Math.floor(marks / price)));
}

/** The shop screen's sections, in this order (FIX-MENUS: a flat list of about 40 buttons). */
export const SHOP_SECTIONS = [
  { id: 'healing', title: 'Healing', kinds: ['healing'] },
  { id: 'orbs', title: 'Orbs', kinds: ['orb'] },
  { id: 'held', title: 'Battle items', kinds: ['held'] },
  { id: 'catalysts', title: 'Evolution catalysts', kinds: ['catalyst'] },
  { id: 'manuals', title: 'Move manuals', kinds: ['manual'] },
] as const;

export interface ShopSection {
  id: string;
  title: string;
  lines: ShopLine[];
}

/** Groups the stock into sections by item kind; kinds no section names go under "Other". */
export function shopSections(g: Pick<SliceGame, 'db'>, lines: readonly ShopLine[]): ShopSection[] {
  const kindOf = (l: ShopLine) => g.db.items.get(l.id)?.kind as string | undefined;
  const named = new Set<string>(SHOP_SECTIONS.flatMap((s) => [...s.kinds]));
  const out: ShopSection[] = SHOP_SECTIONS.map((s) => ({
    id: s.id,
    title: s.title,
    lines: lines.filter((l) => (s.kinds as readonly string[]).includes(kindOf(l) ?? '')),
  }));
  out.push({ id: 'other', title: 'Other', lines: lines.filter((l) => !named.has(kindOf(l) ?? '')) });
  return out.filter((s) => s.lines.length > 0);
}

/** What the shop screen needs from the game; buying stays here, in `runShop`. */
export interface ShopScreenModel {
  sections: ShopSection[];
  marks(): number;
  /** How many the bag holds. */
  owned(id: ItemId): number;
  /** Buys `count`; null when done, else why not. */
  buy(id: ItemId, count: number): string | null;
  /** The item to focus first (the last one bought). */
  initial?: ItemId;
}

/** Opens the shop screen; resolves with what the player chose to do next. */
export type ShopScreen = (m: ShopScreenModel) => Promise<'sell' | 'done'>;

export interface ShopLine {
  id: ItemId;
  name: string;
  price: number;
}

/**
 * The prices this player pays (owner decision v0.68): an Artificer's orbs are cheaper
 * (`classShopPrices`); everyone else pays the economy's table.
 */
export function shopPrices(g: Pick<SliceGame, 'db'> & Partial<Pick<SliceGame, 'classes'>>) {
  return classShopPrices(
    g.classes?.().primary ?? null,
    SHOP_PRICES,
    (id) => g.db.items.get(id as ItemId)?.kind === 'orb',
  );
}

/** What a shop sells at this k, with names and prices; items the game lacks are left out. */
export function shopLines(g: Pick<SliceGame, 'db' | 'k'> & Partial<Pick<SliceGame, 'classes'>>): ShopLine[] {
  const tier = townTierFor(Math.min(8, Math.max(0, g.k())), 0);
  const prices = shopPrices(g);
  const out: ShopLine[] = [];
  for (const id of shopStock(tier)) {
    const def = g.db.items.get(id);
    const price = def ? priceOf(def, prices) : undefined;
    if (def && price !== undefined) out.push({ id, name: def.name, price });
  }
  return out;
}

/** The shop list's option that opens selling (before "Done"). */
export const SELL_OPTION = 'Sell finds';

/** Marks earned from selling finds while the completed-region count is k (no-farming rule). */
export const findsSoldFlag = (k: number): string => `econ-finds-sold-k${k}`;

export interface SellLine {
  id: ItemId;
  name: string;
  /** How many the bag holds. */
  held: number;
  /** Marks for one. */
  each: number;
}

/** The bag's sellable finds, with what each sells for, in bag order. */
export function sellLines(g: Pick<SliceGame, 'db' | 'items'>): SellLine[] {
  const out: SellLine[] = [];
  for (const [id, n] of Object.entries(g.items())) {
    const def = g.db.items.get(id as ItemId);
    if (!def || !n || n <= 0 || !isSellable(def)) continue;
    const each = sellValue(def);
    if (each > 0) out.push({ id: def.id, name: def.name, held: n, each });
  }
  return out;
}

/** "You sold 3 Raw Quartz." */
export function soldLine(count: number, name: string): string {
  return `You sold ${count} ${name}.`;
}

const kNow = (g: Pick<SliceGame, 'k'>) => Math.min(8, Math.max(0, g.k()));

/** Marks already earned from finds in this region. */
export function findsSold(g: Pick<SliceGame, 'flags' | 'k'>): number {
  const v = (g.flags.get() as Record<string, unknown>)[findsSoldFlag(kNow(g))];
  return typeof v === 'number' ? v : 0;
}

/**
 * Sells `count` of a find under the region's allowance: the engine's `sellCapped`, then the
 * wallet, the bag and the sold-marks flag. Returns the engine's result.
 */
export function sellFind(g: SliceGame, def: ItemDef, count: number) {
  const k = kNow(g);
  const r = sellCapped(g.wallet.get(), g.items(), def, count, k, findsSold(g));
  if (!r.ok) return r;
  g.wallet.set(r.wallet);
  g.setItems(r.inventory);
  // The flags object is shared with the script engine, so it is set in place.
  const flags = g.flags.get() as Record<string, boolean | number>;
  flags[findsSoldFlag(k)] = findsSold(g) + r.marks;
  g.flags.set(flags as never);
  return r;
}

/** Runs selling in the dialogue box until the player goes back to the shop list. */
async function runSell(g: SliceGame, ui: Pick<WorldUi, 'say' | 'choose' | 'toast'>): Promise<''> {
  let note = '';
  let last: number | undefined;
  for (;;) {
    const lines = sellLines(g);
    if (!lines.length) {
      await ui.say(SHOP_SPEAKER, [
        `${note}You have no finds to sell. I buy minerals, catalysts and spare fossils; key items and manuals stay with you.`,
      ]);
      return '';
    }
    const left = findSalesLeft(kNow(g), findsSold(g));
    if (left <= 0) {
      await ui.say(SHOP_SPEAKER, [
        `${note}I've bought all the finds I can use from this region. Bring me more once you've moved on to a new one.`,
      ]);
      return '';
    }
    const pick = await ui.choose(
      SHOP_SPEAKER,
      [`${note}Which find would you like to sell?`],
      [...lines.map((l) => `${l.name} ×${l.held} · ${l.each} marks each`), 'Back'],
      lines.length, // Cancel (Esc) is Back
      { initial: last !== undefined && last < lines.length ? last : 0, instant: true },
    );
    note = '';
    const line = lines[pick];
    if (!line) return '';
    last = pick;
    const def = g.db.items.get(line.id);
    if (!def) continue;
    const most = maxSellable(g.items(), def, left);
    if (most <= 0) {
      note = `I can only pay ${left} more marks for finds in this region. `;
      continue;
    }
    const amounts = [...new Set([1, Math.min(5, most), most])].filter((a) => a >= 1 && a <= most);
    const n = await ui.choose(
      SHOP_SPEAKER,
      [`${line.name}. How many?`],
      [
        ...amounts.map((a) => (a === most && a > 1 ? `All ${a}` : `${a}`) + ` for ${a * line.each} marks`),
        'Back',
      ],
      amounts.length, // Cancel (Esc) is Back
      { instant: true },
    );
    const count = amounts[n];
    if (count === undefined) continue;
    const ok = await ui.choose(
      SHOP_SPEAKER,
      [`Sell ${count} ${line.name} for ${count * line.each} marks?`],
      ['Sell', 'Back'],
      1,
      { instant: true },
    );
    if (ok !== 0) continue;
    const before = g.marks();
    const r = sellFind(g, def, count);
    if (!r.ok) {
      note =
        r.reason === 'overAllowance'
          ? 'That would be more than I can pay this region. '
          : 'I can’t buy that. ';
      continue;
    }
    const sold = soldLine(count, line.name);
    ui.toast(walletDeltaText(before, g.marks()) ?? sold);
    note = `${sold} `;
  }
}

/** Set once the clerk has explained marks (the first store visit, in any region). */
export const MARKS_INTRO_FLAG = 'shop-marks-explained';
/** The clerk's one-time explanation of marks (UX-W1: the HUD no longer shows a wallet). */
export const MARKS_INTRO_LINE =
  'Marks are what we trade in here. You earn them by beating trainers and selling finds.';

/** "You bought 5 Field Orbs." */
export function boughtLine(count: number, name: string): string {
  return `You bought ${count} ${name}${count > 1 && !name.endsWith('s') ? 's' : ''}.`;
}

/**
 * Runs the shop in the dialogue box until the player is done. A purchase is acknowledged without
 * a box of its own (FIX3b: six items took about 21 presses): a notice, and the list comes back
 * at once with the new balance and the focus on the item just bought, so one more purchase of it
 * is Confirm, Confirm.
 */
export async function runShop(
  g: SliceGame,
  ui: Pick<WorldUi, 'say' | 'choose' | 'toast'>,
  screen?: ShopScreen,
): Promise<void> {
  // The flags object is shared with the script engine, so it is set in place (as `SliceGame` does).
  const flags = g.flags.get() as Record<string, boolean | number>;
  if (flags[MARKS_INTRO_FLAG] !== true) {
    await ui.say(SHOP_SPEAKER, [MARKS_INTRO_LINE]);
    flags[MARKS_INTRO_FLAG] = true;
    g.flags.set(flags as never);
  }
  const lines = shopLines(g);
  const tier = townTierFor(Math.min(8, Math.max(0, g.k())), 0);
  if (screen) {
    await runShopScreen(g, ui, screen, lines, tier);
    return;
  }
  let note = '';
  let last: number | undefined;
  for (;;) {
    const pick = await ui.choose(
      SHOP_SPEAKER,
      [`${note}You have ${g.marks()} marks. What would you like?`],
      [...lines.map((l) => `${l.name} · ${l.price} marks`), SELL_OPTION, 'Done'],
      lines.length + 1, // Cancel (Esc) is Done (FIX2)
      last === undefined ? undefined : { initial: last, instant: true },
    );
    note = '';
    if (pick === lines.length) {
      note = await runSell(g, ui);
      last = lines.length;
      continue;
    }
    const line = lines[pick];
    if (!line) {
      await ui.say(SHOP_SPEAKER, ['Thanks! Come back any time.']);
      return;
    }
    last = pick;
    const n = await ui.choose(
      SHOP_SPEAKER,
      [`${line.name}. How many?`],
      [...AMOUNTS.map((a) => `${a} for ${a * line.price} marks`), 'Back'],
      AMOUNTS.length, // Cancel (Esc) is Back
      { instant: true },
    );
    const count = AMOUNTS[n];
    if (count === undefined) continue;
    const def = g.db.items.get(line.id);
    if (!def) continue;
    const r = buy(g.wallet.get(), g.items(), def, count, tier, shopPrices(g));
    if (!r.ok) {
      note =
        r.reason === 'cannotAfford'
          ? 'You don’t have enough marks for that. '
          : 'Sorry, that’s not for sale. ';
      continue;
    }
    g.wallet.set(r.wallet);
    g.setItems(r.inventory);
    const bought = boughtLine(count, line.name);
    ui.toast(bought);
    note = `${bought} `;
  }
}

/** The error line for a failed purchase. */
const buyError = (reason: string): string =>
  reason === 'cannotAfford' ? 'You don’t have enough marks for that.' : 'Sorry, that’s not for sale.';

/**
 * The shop on its own screen (FIX-MENUS): sections, a quantity of 1 up to what the player can
 * afford (at most 99), the balance and what the bag holds. "Sell finds" runs selling in the
 * dialogue box and comes back; Done (or Cancel) ends with the clerk's goodbye.
 */
async function runShopScreen(
  g: SliceGame,
  ui: Pick<WorldUi, 'say' | 'choose' | 'toast'>,
  screen: ShopScreen,
  lines: readonly ShopLine[],
  tier: number,
): Promise<void> {
  const sections = shopSections(g, lines);
  for (;;) {
    const next = await screen({
      sections,
      marks: () => g.marks(),
      owned: (id) => g.items()[id] ?? 0,
      buy: (id, count) => {
        const def = g.db.items.get(id);
        const line = lines.find((l) => l.id === id);
        if (!def || !line) return buyError('notStocked');
        const r = buy(g.wallet.get(), g.items(), def, count, tier, shopPrices(g));
        if (!r.ok) return buyError(r.reason);
        g.wallet.set(r.wallet);
        g.setItems(r.inventory);
        ui.toast(boughtLine(count, line.name));
        return null;
      },
    });
    if (next === 'sell') {
      await runSell(g, ui);
      continue;
    }
    await ui.say(SHOP_SPEAKER, ['Thanks! Come back any time.']);
    return;
  }
}
