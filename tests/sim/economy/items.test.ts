/**
 * Every item validates for trade: shop goods have a price and a shop tier, sellable finds
 * have a sell value, and manuals, key items and traversal items have neither. Crafting never
 * makes money.
 */
import { describe, expect, it } from 'vitest';
import {
  FIND_KINDS,
  FIND_VALUES,
  SHOP_KINDS,
  SHOP_PRICES,
  UNTRADED_KINDS,
} from '../../../content/economy/prices';
import { SHOP_TIER_ADDS } from '../../../content/economy/shops';
import { CONTENT } from '../../../content/index';
import { CRAFT_RECIPES } from '../../../content/items/recipes';
import { formId, type ItemId } from '../../../src/contracts/ids';
import { ITEM_KINDS, type ItemDef } from '../../../src/contracts/item';
import { economyProblems, isSellable, isShopGood, priceOf, sellValue } from '../../../src/engine/economy';

const items = [...CONTENT.items.values()];
const byId = (id: string) => CONTENT.items.get(id as ItemId) as ItemDef;

describe('item prices and sell values', () => {
  it('every item in content validates', () => {
    expect(items.length).toBeGreaterThan(60);
    expect(economyProblems(items)).toEqual([]);
  });

  it('splits the item kinds into shop goods, finds and untraded kinds', () => {
    expect([...SHOP_KINDS, ...FIND_KINDS, ...UNTRADED_KINDS].sort()).toEqual([...ITEM_KINDS].sort());
    expect(UNTRADED_KINDS).toEqual(expect.arrayContaining(['manual', 'key', 'traversal']));
    expect(SHOP_KINDS).toEqual(['orb', 'healing', 'held']);
  });

  it('gives buyable items a price, sellable items a sell value and others neither', () => {
    for (const i of items) {
      const price = priceOf(i);
      const value = sellValue(i);
      if (isShopGood(i)) expect(price, i.id).toBeGreaterThan(0);
      else expect(price, i.id).toBeUndefined();
      if (isSellable(i)) expect(value, i.id).toBeGreaterThan(0);
      else expect(value, i.id).toBe(0);
      expect(isShopGood(i) && isSellable(i)).toBe(false);
    }
  });

  it('catches missing and misplaced prices', () => {
    const orb = byId('field-orb');
    const quartz = byId('raw-quartz');
    const manual = items.find((i) => i.kind === 'manual') as ItemDef;
    const fossil = byId('fernspine-fossil');
    const revives = { ...fossil, revivesTo: formId('some-form') };
    const { 'field-orb': _o, ...noOrb } = SHOP_PRICES;
    const { 'raw-quartz': _q, ...noQuartz } = FIND_VALUES;
    expect(economyProblems([orb], noOrb)).toContain('item field-orb (orb): needs a whole positive price');
    expect(economyProblems([quartz], {}, noQuartz)).toContain(
      'item raw-quartz (mineral): needs a whole positive sell value',
    );
    expect(economyProblems([manual], { [manual.id]: 10 }, {}, {})).toContain(
      `item ${manual.id} (manual): is not sold in shops, so it cannot have a price`,
    );
    expect(economyProblems([quartz], { 'raw-quartz': 5 }, FIND_VALUES, {})).toContain(
      'item raw-quartz (mineral): is not sold in shops, so it cannot have a price',
    );
    expect(economyProblems([orb], SHOP_PRICES, { 'field-orb': 5 })).toContain(
      'item field-orb (orb): cannot be sold, so it cannot have a sell value',
    );
    // A fossil that revives has a use, so it is not sold.
    expect(sellValue(revives)).toBe(0);
    expect(economyProblems([revives], {}, { [fossil.id]: 150 }, {})).toContain(
      'item fernspine-fossil (fossil): cannot be sold, so it cannot have a sell value',
    );
    expect(economyProblems([orb], { 'field-orb': 1.5 }, {}, { 1: ['field-orb'] })).toHaveLength(1);
    expect(economyProblems([orb], SHOP_PRICES, {}, {})).toContain(
      'item field-orb (orb): no shop tier stocks it',
    );
    expect(economyProblems([orb], { 'field-orb': 100, ghost: 3 }, {}, { 1: ['field-orb'] })).toEqual([
      'price for unknown item ghost',
    ]);
    expect(economyProblems([orb], SHOP_PRICES, {}, { 1: ['field-orb'], 2: ['field-orb'] })).toContain(
      'shop item field-orb is listed at two tiers',
    );
  });

  it('makes no money from crafting: inputs sell for at least what the output does', () => {
    for (const r of CRAFT_RECIPES) {
      const inputs = Object.entries(r.inputs).reduce((s, [id, n]) => s + sellValue(byId(id)) * n, 0);
      const output = sellValue(byId(r.output.itemId)) * r.output.count;
      expect(inputs, r.id).toBeGreaterThanOrEqual(output);
    }
  });

  it('keeps every shop tier list to known shop goods', () => {
    for (const ids of Object.values(SHOP_TIER_ADDS))
      for (const id of ids) expect(isShopGood(byId(id)), id).toBe(true);
  });
});
