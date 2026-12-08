/**
 * Selling finds and the other ECON gaps (design document §19 v0.56, §14 v0.29 and v0.32):
 * - the no-farming rule: stores buy finds only up to a per-region allowance, which is above
 *   ordinary play and at most 10 % of the region's net, so a player who digs without end still
 *   earns only a side income;
 * - key items, manuals and traversal items never sell;
 * - move manuals come with crests during the campaign (never from shops);
 * - mastery training fees stay a modest, optional cost.
 */
import { describe, expect, it } from 'vitest';
import { EXPECTED_DIGS_PER_REGION, HALLS_BY_K } from '../../../content/economy/expected';
import {
  FIND_SALES_CAP_BY_K,
  SHOP_PRICES,
  TRAINING_FEE_BY_RANK,
  UNTRADED_KINDS,
} from '../../../content/economy/prices';
import { SHOP_TIER_ADDS } from '../../../content/economy/shops';
import { FACILITIES } from '../../../content/endgame/facilities';
import { CONTENT } from '../../../content/index';
import { CREST_MANUAL_EVERY, CREST_MANUALS } from '../../../content/items/manual-rewards';
import type { ItemId } from '../../../src/contracts/ids';
import type { ItemDef } from '../../../src/contracts/item';
import {
  findSalesCap,
  findSalesLeft,
  incomeCurve,
  isSellable,
  maxSellable,
  newWallet,
  sellCapped,
  sellValue,
} from '../../../src/engine/economy';
import { manualsDueForCrests } from '../../../src/engine/halls';
import { TRAINING_MAX_RANK } from '../../../src/engine/progression/library';

const curve = incomeCurve();
const items = [...CONTENT.items.values()];
const byId = (id: string) => CONTENT.items.get(id as ItemId) as ItemDef;

describe('selling finds: the no-farming rule', () => {
  it('has an allowance for every k', () => {
    expect(FIND_SALES_CAP_BY_K).toHaveLength(curve.length);
    for (const c of FIND_SALES_CAP_BY_K) expect(Number.isInteger(c) && c > 0).toBe(true);
  });

  it('never caps ordinary play: each allowance covers the expected digs', () => {
    for (const r of curve) expect(findSalesCap(r.k), `k${r.k}`).toBeGreaterThanOrEqual(r.finds);
    expect(EXPECTED_DIGS_PER_REGION).toBeGreaterThan(0);
  });

  it('keeps a farming player’s finds a side income (≤ 10 % of the region’s net)', () => {
    for (const r of curve) {
      const farmedNet = r.net - r.finds + findSalesCap(r.k);
      expect(findSalesCap(r.k), `k${r.k}`).toBeLessThanOrEqual(0.1 * farmedNet);
    }
  });

  it('endless digging earns no more than the allowance in a region', () => {
    const quartz = byId('raw-quartz');
    const each = sellValue(quartz);
    let wallet = newWallet(0);
    let sold = 0;
    // A farmer digs 10,000 quartz and tries to sell it all, 5 at a time.
    let bag = { [quartz.id]: 10_000 } as Record<string, number>;
    for (let i = 0; i < 2000; i++) {
      const r = sellCapped(wallet, bag as never, quartz, 5, 0, sold);
      if (!r.ok) {
        expect(r.reason).toBe('overAllowance');
        break;
      }
      wallet = r.wallet;
      bag = r.inventory as never;
      sold += r.marks;
    }
    expect(sold).toBeLessThanOrEqual(findSalesCap(0));
    expect(sold).toBeGreaterThan(findSalesCap(0) - 5 * each);
    expect(findSalesLeft(0, sold)).toBeLessThan(5 * each);
    expect(maxSellable(bag as never, quartz, findSalesLeft(0, sold))).toBe(
      Math.floor(findSalesLeft(0, sold) / each),
    );
    // The next region starts a fresh allowance.
    expect(findSalesLeft(1, 0)).toBe(findSalesCap(1));
  });

  it('never buys key items, manuals, traversal items or shop goods', () => {
    for (const i of items) {
      if (UNTRADED_KINDS.includes(i.kind) || SHOP_PRICES[i.id] !== undefined) {
        expect(isSellable(i), i.id).toBe(false);
        expect(sellCapped(newWallet(0), { [i.id]: 1 } as never, i, 1, 0, 0)).toEqual({
          ok: false,
          reason: 'notSellable',
        });
      }
    }
  });
});

describe('move manuals during the campaign', () => {
  it('shops never stock manuals (owner answer M6)', () => {
    for (const ids of Object.values(SHOP_TIER_ADDS))
      for (const id of ids) expect(byId(id)?.kind, id).not.toBe('manual');
  });

  it('gives every campaign manual once, by the end of the halls, without the facility’s', () => {
    const manuals = items.filter((i) => i.kind === 'manual').map((i) => i.id as string);
    const facility = new Set(FACILITIES.flatMap((f) => f.rewards.map((r) => r.itemId as string)));
    expect(new Set(CREST_MANUALS).size).toBe(CREST_MANUALS.length);
    for (const id of CREST_MANUALS) {
      expect(manuals, id).toContain(id);
      expect(facility.has(id), id).toBe(false);
    }
    expect([...CREST_MANUALS, ...[...facility].filter((id) => manuals.includes(id))].sort()).toEqual(
      [...manuals].sort(),
    );
    const crests = HALLS_BY_K.reduce((s, n) => s + n, 0);
    expect(manualsDueForCrests(crests)).toEqual(CREST_MANUALS);
    expect(CREST_MANUALS.length * CREST_MANUAL_EVERY).toBeLessThanOrEqual(crests);
  });

  it('hands them out every third crest, in learn-tier order', () => {
    expect(manualsDueForCrests(0)).toEqual([]);
    expect(manualsDueForCrests(2)).toEqual([]);
    expect(manualsDueForCrests(3)).toEqual([CREST_MANUALS[0]]);
    expect(manualsDueForCrests(7)).toHaveLength(2);
    const tierOf = (id: string) => {
      const effect = byId(id).effects[0] as unknown as { moveId: string };
      return CONTENT.moves.get(effect.moveId as never)?.learnTier ?? 0;
    };
    const tiers = CREST_MANUALS.map(tierOf);
    expect([...tiers].sort((a, b) => a - b)).toEqual(tiers);
  });
});

describe('mastery training fees', () => {
  it('has a whole positive fee for each trainable rank', () => {
    expect(TRAINING_FEE_BY_RANK).toHaveLength(TRAINING_MAX_RANK + 1);
    for (const f of TRAINING_FEE_BY_RANK.slice(1)) expect(Number.isInteger(f) && f > 0).toBe(true);
  });

  it('keeps training optional and modest: a full party’s equipped moves to rank 2 is under half the first region’s net', () => {
    const perMove = TRAINING_FEE_BY_RANK.reduce((s, f) => s + f, 0);
    const party = 8 * 4 * perMove;
    expect(party).toBeLessThan(0.5 * (curve[0]?.net ?? 0));
  });
});
