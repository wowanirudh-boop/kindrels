/** Roster generation, the draw and the rating model (track TC6). */
import { describe, expect, it } from 'vitest';
import { bandFor } from '../../../src/contracts/bands';
import {
  checkDraw,
  createBracket,
  drawBracket,
  type EntrantSpec,
  generateEntrants,
  matchSeed,
  openMatches,
  PLAYER_ENTRANT,
  placings,
  RosterError,
  recordWinner,
  S_FROM_ROUND,
  simulateMatch,
  standardSeedOrder,
  TIER_COUNTS_63,
  tierCountsFor,
  validateRoster,
  winChance,
} from '../../../src/engine/competition';
import { createRng } from '../../../src/engine/rng';
import { NAMES, REGION, REGION_FAMILIES, roster, TRAVEL_FAMILIES, TYPES_OF } from './fixtures';

/** A whole bracket by the rating model, the player rated as a B entrant. */
function simulateField(npcs: readonly EntrantSpec[], seed: number): [string, string, string] {
  const player = { rating: 1300 };
  const byId = new Map<string, { rating: number }>(npcs.map((e) => [e.id, e]));
  byId.set(PLAYER_ENTRANT, player);
  let b = createBracket(drawBracket(npcs, PLAYER_ENTRANT, createRng(seed).fork('draw')));
  for (;;) {
    const m = openMatches(b)[0];
    if (!m) break;
    const w = simulateMatch(byId.get(m.a) as never, byId.get(m.b) as never, matchSeed(seed, REGION, 1, m.id));
    b = recordWinner(b, m.id, w === 'a' ? m.a : m.b);
  }
  return placings(b) as [string, string, string];
}

describe('roster generation (TC6)', () => {
  it('makes 63 entrants with the tier counts, deterministic for a seed', () => {
    const a = roster(11);
    expect(a).toHaveLength(63);
    for (const t of ['S', 'A', 'B', 'C', 'D'] as const)
      expect(a.filter((e) => e.tier === t)).toHaveLength(TIER_COUNTS_63[t]);
    expect(roster(11)).toEqual(a);
    expect(roster(12)).not.toEqual(a);
    expect(a.filter((e) => e.source === 'rival')).toHaveLength(5);
    expect(new Set(a.map((e) => e.id)).size).toBe(63);
  });

  it('passes every validator on 200 seeds: type share ≤ 12%, archetypes ≤ 4, no duplicate family', () => {
    for (let seed = 1; seed <= 200; seed++) expect(validateRoster(roster(seed), TYPES_OF)).toEqual([]);
  }, 60_000);

  it('draws about 30% of generated Kindrels from travelling families when there are any', () => {
    const travel = new Set(TRAVEL_FAMILIES.map((f) => f.familyId));
    let n = 0;
    let t = 0;
    for (const e of roster(5).filter((x) => x.source === 'generated'))
      for (const m of e.team.members) {
        n++;
        if (travel.has(m.familyId)) t++;
      }
    expect(t / n).toBeGreaterThan(0.2);
    expect(t / n).toBeLessThan(0.4);
  });

  it('scales to a 31-NPC field for a 32-entrant bracket', () => {
    expect(tierCountsFor(31)).toEqual({ S: 2, A: 4, B: 8, C: 8, D: 9 });
    const a = roster(3, { npcCount: 31 });
    expect(a).toHaveLength(31);
    expect(validateRoster(a, TYPES_OF, 31)).toEqual([]);
  });

  it('fails loudly when the family pool cannot meet the type cap', () => {
    expect(() =>
      generateEntrants({
        regionId: REGION,
        band: bandFor(0),
        k: 0,
        saveSeed: 1,
        regionFamilies: REGION_FAMILIES.slice(0, 6),
        travelFamilies: [],
        rivals: [],
        returning: [],
        names: NAMES,
      }),
    ).toThrow(RosterError);
  });
});

describe('the draw (TC6)', () => {
  it('seeds 1–4 into separate quarters', () => {
    const order = standardSeedOrder(64);
    expect(order.slice(0, 4)).toEqual([1, 64, 32, 33]);
    const quarters = [1, 2, 3, 4].map((s) => Math.floor(order.indexOf(s) / 16));
    expect(new Set(quarters).size).toBe(4);
    expect(Math.floor(order.indexOf(2) / 32)).not.toBe(Math.floor(order.indexOf(1) / 32));
  });

  it('holds the ramp constraint and separates S entrants on 1000 seeds', () => {
    const npcs = roster(7);
    const byId = new Map(npcs.map((e) => [e.id as string, e]));
    for (let seed = 0; seed < 1000; seed++) {
      const slots = drawBracket(npcs, PLAYER_ENTRANT, createRng(seed));
      expect(checkDraw(slots, PLAYER_ENTRANT, byId)).toEqual({ ok: true });
      const first = byId.get(slots[slots.indexOf(PLAYER_ENTRANT) ^ 1] as string);
      expect(['D', 'C']).toContain(first?.tier);
    }
  }, 60_000);

  it('keeps S entrants away from the player before round 4 (P6, provisional)', () => {
    expect(S_FROM_ROUND).toBe(4);
    const npcs = roster(7);
    const byId = new Map(npcs.map((e) => [e.id as string, e]));
    for (let seed = 0; seed < 300; seed++) {
      const slots = drawBracket(npcs, PLAYER_ENTRANT, createRng(seed));
      const p = slots.indexOf(PLAYER_ENTRANT);
      const block = slots.slice(p - (p % 8), p - (p % 8) + 8);
      expect(block.filter((id) => byId.get(id)?.tier === 'S')).toEqual([]);
    }
    // A hand-made draw with an S entrant in the player's round-3 block is rejected.
    const slots = drawBracket(npcs, PLAYER_ENTRANT, createRng(1));
    const p = slots.indexOf(PLAYER_ENTRANT);
    const s = slots.findIndex((id) => byId.get(id)?.tier === 'S');
    const near = p - (p % 8) + (((p % 8) + 2) % 8);
    const bad = [...slots];
    [bad[near], bad[s]] = [bad[s] as string, bad[near] as string];
    expect(checkDraw(bad, PLAYER_ENTRANT, byId)).toMatchObject({ ok: false });
  });

  it('works for a 32-entrant field', () => {
    const npcs = roster(4, { npcCount: 31 });
    const byId = new Map(npcs.map((e) => [e.id as string, e]));
    for (let seed = 0; seed < 200; seed++)
      expect(checkDraw(drawBracket(npcs, PLAYER_ENTRANT, createRng(seed)), PLAYER_ENTRANT, byId).ok).toBe(
        true,
      );
  });
});

describe('the rating model (TC6)', () => {
  it('is logistic with a 400-point scale, in units of 1/10000', () => {
    expect(winChance(1000, 1000)).toBe(5000);
    expect(winChance(1400, 1000)).toBe(9091);
    expect(winChance(1000, 1400)).toBe(909);
  });

  it('is deterministic for a match seed', () => {
    const a = { rating: 1200 };
    const b = { rating: 1250 };
    for (let s = 0; s < 50; s++) expect(simulateMatch(a, b, s)).toBe(simulateMatch(a, b, s));
  });

  it('puts an S entrant in the top three in at least 70% of 1000 simulated fields', () => {
    let hits = 0;
    const sims = 1000;
    for (let seed = 1; seed <= sims; seed++) {
      const npcs = roster(seed, { rivals: false });
      const s = new Set(npcs.filter((e) => e.tier === 'S').map((e) => e.id as string));
      if (simulateField(npcs, seed).some((id) => s.has(id))) hits++;
    }
    expect(hits / sims).toBeGreaterThanOrEqual(0.7);
  }, 120_000);
});
