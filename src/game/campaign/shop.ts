/**
 * The town shop (track STORY1) behind the script command `shop { shop }`: the campus store and
 * every region's shop clerks (content/_lib/townsfolk.ts) run it. It works in the dialogue box,
 * so it needs no screen of its own: pick an item, pick how many, pay in marks.
 *
 * Stock and prices are the economy's (content/economy, src/engine/economy): a shop sells every
 * item of its town tier and below, and the tier comes from the completed-region count k
 * (`townTierFor(k, 0)`), so the stock grows as the player does. Buying is the engine's `buy`.
 */
import type { ItemId } from '../../contracts/ids';
import { buy, priceOf, shopStock, townTierFor } from '../../engine/economy';
import type { SliceGame } from '../slice/game';
import type { WorldUi } from '../world/systems/ui';

/** The shop's speaker in the dialogue box. */
export const SHOP_SPEAKER = 'Shop';

/** How many of an item one pick buys. */
const AMOUNTS = [1, 5] as const;

export interface ShopLine {
  id: ItemId;
  name: string;
  price: number;
}

/** What a shop sells at this k, with names and prices; items the game lacks are left out. */
export function shopLines(g: Pick<SliceGame, 'db' | 'k'>): ShopLine[] {
  const tier = townTierFor(Math.min(8, Math.max(0, g.k())), 0);
  const out: ShopLine[] = [];
  for (const id of shopStock(tier)) {
    const def = g.db.items.get(id);
    const price = def ? priceOf(def) : undefined;
    if (def && price !== undefined) out.push({ id, name: def.name, price });
  }
  return out;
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
export async function runShop(g: SliceGame, ui: Pick<WorldUi, 'say' | 'choose' | 'toast'>): Promise<void> {
  // The flags object is shared with the script engine, so it is set in place (as `SliceGame` does).
  const flags = g.flags.get() as Record<string, boolean | number>;
  if (flags[MARKS_INTRO_FLAG] !== true) {
    await ui.say(SHOP_SPEAKER, [MARKS_INTRO_LINE]);
    flags[MARKS_INTRO_FLAG] = true;
    g.flags.set(flags as never);
  }
  const lines = shopLines(g);
  const tier = townTierFor(Math.min(8, Math.max(0, g.k())), 0);
  let note = '';
  let last: number | undefined;
  for (;;) {
    const pick = await ui.choose(
      SHOP_SPEAKER,
      [`${note}You have ${g.marks()} marks. What would you like?`],
      [...lines.map((l) => `${l.name} · ${l.price} marks`), 'Done'],
      lines.length, // Cancel (Esc) is Done (FIX2)
      last === undefined ? undefined : { initial: last, instant: true },
    );
    note = '';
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
    const r = buy(g.wallet.get(), g.items(), def, count, tier);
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
