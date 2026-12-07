/**
 * The income simulation (track T28). At the expected trainer counts (content/economy/
 * expected.ts), each region's target kit must be:
 * - affordable before that region's championship (the balance after buying it is ≥ 0);
 * - a real share of what the region earned before its championship (40–100 %), so money
 *   matters and the region's own earnings pay for it;
 * - bought at shops the player can reach in that region (stock tier ≤ the region's last town tier).
 * Across the game the kit takes at least 30 % of all income. Finds stay a side income
 * (under 10 % of a region's net), and the first purchases are affordable early.
 */
import { describe, expect, it } from 'vitest';
import { KIT_BY_K } from '../../../content/economy/expected';
import { SHOP_PRICES, STARTING_MARKS } from '../../../content/economy/prices';
import { incomeCurve, kitCost, prizeFor, stockTierOf, townTierFor } from '../../../src/engine/economy';

const curve = incomeCurve();

describe('income curve', () => {
  it('prints the curve', () => {
    const rows = curve.map((r) => ({
      k: r.k,
      beforeChamp: r.beforeChampionship,
      champ: r.championship,
      penalties: r.penalties,
      net: r.net,
      kit: r.kitCost,
      kitShare: Number.isFinite(r.kitShare) ? r.kitShare.toFixed(2) : '-',
      afterKit: r.afterKit,
      end: r.end,
      cumulativeNet: r.cumulativeNet,
      cumulativeKit: r.cumulativeKit,
    }));
    console.info(`income curve\n${JSON.stringify(rows, null, 1)}`);
    expect(curve).toHaveLength(9);
  });

  it('affords every region’s kit before its championship', () => {
    for (const r of curve) expect(r.afterKit, `k${r.k}`).toBeGreaterThanOrEqual(0);
  });

  it('makes each standard and advanced region’s kit 40–100 % of its pre-championship earnings', () => {
    for (const r of curve.slice(0, 8)) {
      expect(r.kitShare, `k${r.k}`).toBeGreaterThanOrEqual(0.4);
      expect(r.kitShare, `k${r.k}`).toBeLessThanOrEqual(1);
    }
  });

  it('spends at least 30 % of all income on the kit', () => {
    const last = curve[curve.length - 1];
    expect(last && last.cumulativeKit / last.cumulativeNet).toBeGreaterThanOrEqual(0.3);
  });

  it('buys each kit at shops reachable in its region', () => {
    KIT_BY_K.forEach((kit, k) => {
      const reach = townTierFor(k, 1000);
      for (const id of Object.keys(kit)) {
        const tier = stockTierOf(id);
        expect(tier, `${id} at k${k}`).toBeDefined();
        expect(tier ?? 99, `${id} at k${k}`).toBeLessThanOrEqual(reach);
      }
    });
  });

  it('keeps finds a side income', () => {
    for (const r of curve) expect(r.finds, `k${r.k}`).toBeLessThanOrEqual(0.1 * r.net);
  });

  it('affords a first kit after a handful of route trainers', () => {
    const earned = STARTING_MARKS + 8 * prizeFor({ role: 'route' }, { k: 0 });
    expect(earned).toBeGreaterThanOrEqual(kitCost({ 'field-orb': 10, 'mending-salve': 5 }, SHOP_PRICES));
  });
});
