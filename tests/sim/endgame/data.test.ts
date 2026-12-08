/**
 * Endgame data and save (T27): one expedition site per legendary slot of the catalog plan,
 * facility rewards that exist and cannot be sold, and the versioned, additive `endgame` slice.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SHOP_KINDS, UNTRADED_KINDS } from '../../../content/economy/prices';
import { FACILITIES } from '../../../content/endgame/facilities';
import { LEGENDARIES_PER_REGION, LEGENDARY_SITES } from '../../../content/endgame/legendaries';
import { CONTENT } from '../../../content/index';
import { bandFor } from '../../../src/contracts/bands';
import { CONTENT_ID_PATTERN, familyId, REGION_IDS } from '../../../src/contracts/ids';
import {
  beginExpeditionBattle,
  enterFacility,
  facilityRecordOf,
  initEndgame,
  isEndgameState,
  startExpedition,
} from '../../../src/engine/endgame';
import { createSliceRegistry, decode, encode, newGame, sliceHandle } from '../../../src/engine/save';
import { CHAMPIONSHIP_SLICE } from '../../../src/game/competition';
import { ENDGAME_SLICE } from '../../../src/game/endgame';

interface PlanFamily {
  slot: string;
  shape: string;
  home: string;
}
const plan = JSON.parse(
  readFileSync(new URL('../../../content/catalog/plan.json', import.meta.url), 'utf8'),
) as {
  legendaryCount: number;
  families: PlanFamily[];
};

describe('legendary sites', () => {
  it('match the catalog plan: one site per legendary slot, 40, five per region', () => {
    const slots = plan.families.filter((f) => f.shape === 'legendary');
    expect(plan.legendaryCount).toBe(40);
    expect(LEGENDARY_SITES.map((s) => [s.slot, s.regionId])).toEqual(slots.map((f) => [f.slot, f.home]));
    for (const r of REGION_IDS)
      expect(LEGENDARY_SITES.filter((s) => s.regionId === r)).toHaveLength(LEGENDARIES_PER_REGION);
  });

  it('are endgame-only, at the global band, each with its legendary form and site area', () => {
    const band = bandFor(8);
    for (const s of LEGENDARY_SITES) {
      expect(s.requires.some((c) => c.kind === 'globalChampionship')).toBe(true);
      expect(s.relLevel).toBeGreaterThanOrEqual(0);
      expect(s.relLevel).toBeLessThanOrEqual(1000);
      expect(s.approachBattles).toBeGreaterThan(0);
      expect(s.formId).not.toBeNull();
      expect(s.siteArea).not.toBeNull();
    }
    expect(band).toEqual({ lo: 380, hi: 460 });
  });
});

describe('facilities', () => {
  it('have content ids, sane rules and unsellable rewards that exist', () => {
    expect(FACILITIES.length).toBeGreaterThanOrEqual(1);
    for (const f of FACILITIES) {
      expect(f.id).toMatch(CONTENT_ID_PATTERN);
      expect(f.entrySize).toBeGreaterThan(0);
      expect(f.setLength).toBeGreaterThan(0);
      expect(f.aiTierBySet.length).toBeGreaterThan(0);
      expect(f.roleBySet.length).toBeGreaterThan(0);
      const streaks = f.rewards.map((r) => r.streak);
      expect([...streaks].sort((a, b) => a - b)).toEqual(streaks);
      expect(new Set(streaks).size).toBe(streaks.length);
      for (const r of f.rewards) {
        const item = CONTENT.items.get(r.itemId);
        expect(item, r.itemId).toBeDefined();
        // Shop goods never resell and untraded kinds are never sold: no money from facilities (M6).
        expect([...SHOP_KINDS, ...UNTRADED_KINDS]).toContain(item?.kind);
      }
    }
  });
});

describe('the endgame save slice', () => {
  it('is version 1 with a valid init, and round-trips an expedition and a run', () => {
    expect(ENDGAME_SLICE.version).toBe(1);
    expect(ENDGAME_SLICE.validate(ENDGAME_SLICE.init())).toBe(true);
    const registry = createSliceRegistry([ENDGAME_SLICE]);
    const game = newGame(registry, 9);
    const fac = FACILITIES[0];
    if (!fac) throw new Error('no facility');
    const ctx = { globalChampionshipComplete: true, hasFlag: () => false, hasRegionTitle: () => true };
    const data = {
      expeditions: beginExpeditionBattle(
        startExpedition(initEndgame().expeditions, 'tw-leg-02', LEGENDARY_SITES, ctx),
      ),
      facilities: {
        [fac.id]: enterFacility(
          facilityRecordOf(initEndgame(), fac.id),
          fac,
          ['fa', 'fb', 'fc'].map((f) => ({
            uid: `k-${f}`,
            familyId: familyId(f),
            legendary: false,
            level: 1,
          })),
        ),
      },
    };
    expect(isEndgameState(data)).toBe(true);
    sliceHandle(game, ENDGAME_SLICE).set(data);
    const back = decode(registry, encode(registry, game, { gameVersion: '0', savedAt: 'x' }));
    expect(back.ok).toBe(true);
    if (back.ok) expect(sliceHandle(back.game, ENDGAME_SLICE).get()).toEqual(data);
  });

  it('is additive: a save written before it loads with no expeditions and no runs', () => {
    const old = createSliceRegistry([CHAMPIONSHIP_SLICE]);
    const text = encode(old, newGame(old, 3), { gameVersion: '0', savedAt: 'x' });
    const back = decode(createSliceRegistry([CHAMPIONSHIP_SLICE, ENDGAME_SLICE]), text);
    expect(back.ok).toBe(true);
    if (back.ok) expect(sliceHandle(back.game, ENDGAME_SLICE).get()).toEqual(initEndgame());
  });

  it('rejects malformed data', () => {
    expect(isEndgameState({ expeditions: { sites: {}, active: null }, facilities: [] })).toBe(false);
    expect(isEndgameState({ facilities: {} })).toBe(false);
  });
});
