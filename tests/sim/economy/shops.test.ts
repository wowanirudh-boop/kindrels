/** Shops: stock per town tier, buying and selling, and the screens' view models. */
import { describe, expect, it } from 'vitest';
import { FIND_VALUES, SHOP_PRICES } from '../../../content/economy/prices';
import { MAX_TOWN_TIER } from '../../../content/economy/shops';
import { CONTENT } from '../../../content/index';
import type { ItemId } from '../../../src/contracts/ids';
import type { Inventory, ItemDef } from '../../../src/contracts/item';
import {
  buy,
  newWallet,
  sell,
  sellView,
  shopStock,
  shopView,
  stockTierOf,
  townTierFor,
  walletView,
} from '../../../src/engine/economy';

const byId = (id: string) => CONTENT.items.get(id as ItemId) as ItemDef;
const lookup = (id: ItemId) => CONTENT.items.get(id);

describe('shops', () => {
  it('stocks more at each tier, and only shop goods', () => {
    let prev = 0;
    for (let t = 1; t <= MAX_TOWN_TIER; t++) {
      const s = shopStock(t);
      expect(s.length).toBeGreaterThan(prev);
      expect(new Set(s).size).toBe(s.length);
      prev = s.length;
    }
    expect(shopStock(1)).toEqual(['field-orb', 'mending-salve', 'clearwater-drops']);
    expect(shopStock(MAX_TOWN_TIER + 3)).toEqual(shopStock(MAX_TOWN_TIER));
    for (const i of CONTENT.items.values())
      if (['manual', 'key', 'traversal', 'mineral', 'catalyst', 'fossil'].includes(i.kind))
        expect(stockTierOf(i.id), i.id).toBeUndefined();
  });

  it('sets the default town tier from k and the story position', () => {
    expect(townTierFor(0, 0)).toBe(1);
    expect(townTierFor(0, 600)).toBe(2);
    expect(townTierFor(2, 0)).toBe(2);
    expect(townTierFor(4, 500)).toBe(4);
    expect(townTierFor(8, 999)).toBe(MAX_TOWN_TIER);
    for (let k = 1; k <= 8; k++) expect(townTierFor(k, 0)).toBeGreaterThanOrEqual(townTierFor(k - 1, 0));
    expect(() => townTierFor(9, 0)).toThrow(RangeError);
  });

  it('buys stocked goods for exactly their price and refuses the rest', () => {
    const orb = byId('field-orb');
    const bought = buy(newWallet(1000), {}, orb, 3, 1);
    expect(bought).toMatchObject({ ok: true, marks: 300 });
    if (!bought.ok) return;
    expect(bought.wallet.marks).toBe(700);
    expect(bought.inventory).toEqual({ 'field-orb': 3 });
    expect(buy(newWallet(299), {}, orb, 3, 1)).toEqual({ ok: false, reason: 'cannotAfford' });
    expect(buy(newWallet(1e6), {}, byId('summit-orb'), 1, 1)).toEqual({ ok: false, reason: 'notStocked' });
    expect(buy(newWallet(1e6), {}, byId('raw-quartz'), 1, 5)).toEqual({ ok: false, reason: 'notStocked' });
    expect(buy(newWallet(1e6), {}, orb, 0, 1)).toEqual({ ok: false, reason: 'badCount' });
  });

  it('sells finds and nothing else', () => {
    const inv: Inventory = { ['glow-amber' as ItemId]: 3, ['field-orb' as ItemId]: 2 };
    const sold = sell(newWallet(0), inv, byId('glow-amber'), 2);
    expect(sold).toMatchObject({ ok: true, marks: 2 * (FIND_VALUES['glow-amber'] ?? 0) });
    if (!sold.ok) return;
    expect(sold.inventory).toEqual({ 'glow-amber': 1, 'field-orb': 2 });
    expect(sell(newWallet(0), inv, byId('glow-amber'), 4)).toEqual({ ok: false, reason: 'notHeld' });
    expect(sell(newWallet(0), inv, byId('field-orb'), 1)).toEqual({ ok: false, reason: 'notSellable' });
    expect(sell(newWallet(0), inv, byId('survey-pick'), 1)).toEqual({ ok: false, reason: 'notSellable' });
  });

  it('gives the screens plain view models', () => {
    const w = newWallet(450);
    expect(walletView(w)).toEqual({ marks: 450, currencyStringId: 'economy.currency' });
    const shop = shopView(w, { ['field-orb' as ItemId]: 4 }, 1, lookup);
    expect(shop.rows.map((r) => r.itemId)).toEqual(shopStock(1));
    expect(shop.rows[0]).toEqual({
      itemId: 'field-orb',
      name: 'Field Orb',
      kind: 'orb',
      price: SHOP_PRICES['field-orb'],
      held: 4,
      maxAffordable: 4,
    });
    const sv = sellView(
      w,
      { ['raw-quartz' as ItemId]: 5, ['field-orb' as ItemId]: 1, ['glow-amber' as ItemId]: 1 },
      lookup,
    );
    expect(sv.rows.map((r) => r.itemId)).toEqual(['glow-amber', 'raw-quartz']);
    expect(sv.rows[1]).toMatchObject({ held: 5, each: 10, all: 50 });
  });
});
