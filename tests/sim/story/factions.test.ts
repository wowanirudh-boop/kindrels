/**
 * Owner answer M3 d: every standard region has one or two local factions, and exactly one of
 * the two global factions is active there, shown only in part; the full reveals are in the
 * advanced regions.
 */
import { describe, expect, it } from 'vitest';
import { FACTIONS, GLOBAL_FACTIONS, REGION_FACTIONS } from '../../../content/story/factions';
import { ADVANCED_REGION_IDS, REGION_IDS, STANDARD_REGION_IDS } from '../../../src/contracts/ids';

const byId = new Map(FACTIONS.map((f) => [f.id as string, f]));

describe('factions', () => {
  it('lists every region once', () => {
    expect(REGION_FACTIONS.map((r) => r.regionId).sort()).toEqual([...REGION_IDS].sort());
  });

  it('has unique faction ids, and exactly the two global factions', () => {
    expect(new Set(FACTIONS.map((f) => f.id)).size).toBe(FACTIONS.length);
    expect(FACTIONS.filter((f) => f.scope === 'global').map((f) => f.id)).toEqual([...GLOBAL_FACTIONS]);
  });

  it.each([...STANDARD_REGION_IDS])(
    '%s: 1–2 local factions and exactly one global faction, partly shown',
    (r) => {
      const rf = REGION_FACTIONS.find((x) => x.regionId === r);
      expect(rf).toBeDefined();
      if (!rf) return;
      expect(rf.local.length).toBeGreaterThanOrEqual(1);
      expect(rf.local.length).toBeLessThanOrEqual(2);
      for (const id of rf.local) {
        const fac = byId.get(id);
        expect(fac, id).toBeDefined();
        expect(fac?.scope).not.toBe('global');
        expect(fac?.home).toBe(r);
      }
      expect(GLOBAL_FACTIONS).toContain(rf.global);
      expect(rf.reveal).toBe('partial');
      expect(rf.alsoPresent ?? []).toEqual([]);
      expect(rf.presence.length).toBeGreaterThan(20);
    },
  );

  it('shows both global factions in the standard regions', () => {
    const seen = new Set(
      REGION_FACTIONS.filter((r) => (STANDARD_REGION_IDS as readonly string[]).includes(r.regionId)).map(
        (r) => r.global,
      ),
    );
    expect([...seen].sort()).toEqual([...GLOBAL_FACTIONS].sort());
  });

  it('keeps the full reveals for the advanced regions: Ascendancy first, then the Dominion', () => {
    const adv = ADVANCED_REGION_IDS.map((r) => REGION_FACTIONS.find((x) => x.regionId === r));
    expect(adv.map((r) => r?.reveal)).toEqual(['full', 'full', 'full']);
    expect(adv.map((r) => r?.global)).toEqual(['ascendancy', 'dominion', 'dominion']);
  });

  it('keeps some standard-region plots without villains', () => {
    const villainless = REGION_FACTIONS.filter(
      (r) =>
        (STANDARD_REGION_IDS as readonly string[]).includes(r.regionId) &&
        r.local.every((id) => byId.get(id)?.antagonist === false),
    ).map((r) => r.regionId);
    expect(villainless.sort()).toEqual(['canopy', 'starwell']);
  });

  it('places every regional faction as local in its home standard region', () => {
    for (const f of FACTIONS.filter((x) => x.scope === 'regional')) {
      const home = REGION_FACTIONS.find((r) => r.regionId === f.home);
      expect(home?.local, f.id).toContain(f.id);
    }
  });
});
