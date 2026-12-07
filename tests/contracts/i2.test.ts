import { describe, expect, it } from 'vitest';
import { LEVEL_CAP } from '../../src/contracts/kindrel';
import { ACCOMPLISHMENT_KINDS, KIT_TIER_MAX, type KitTier } from '../../src/contracts/trainer';
import { DIG_KINDS, DISCOVERY_KINDS, type WorldEvents } from '../../src/contracts/world';
import { LEVEL_CAP as STATS_LEVEL_CAP } from '../../src/engine/progression/stats';
import { movesetKitTier, NPC_KIT_TIER_MAX } from '../../src/engine/scaling';

describe('contract batch I2', () => {
  it('kit tiers run 0–9 and reach movesets uncapped', () => {
    expect(KIT_TIER_MAX).toBe(9);
    expect(NPC_KIT_TIER_MAX).toBe(KIT_TIER_MAX);
    const top: KitTier = 9;
    expect(movesetKitTier(top)).toBe(9);
  });

  it('holds the level cap the stats engine uses', () => {
    expect(LEVEL_CAP).toBe(1000);
    expect(STATS_LEVEL_CAP).toBe(LEVEL_CAP);
  });

  it('lists the ledger, dig and discovery kinds', () => {
    expect(ACCOMPLISHMENT_KINDS).toContain('hallWin');
    expect(DIG_KINDS).toEqual(['mineral', 'catalyst', 'fossil', 'astra', 'encounter']);
    const e: WorldEvents['discover'] = { kind: DISCOVERY_KINDS[0], id: 'x' };
    expect(e.kind).toBe('area');
  });
});
