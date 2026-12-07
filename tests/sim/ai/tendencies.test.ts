/** Adaptation memory (track T15): public observation, profile weights only, scouted leads. */
import { describe, expect, it } from 'vitest';
import type { BattleKindrel } from '../../../src/contracts/battle';
import type { TypeId } from '../../../src/contracts/ids';
import {
  ADAPT_LIMIT,
  adaptProfile,
  createAiAgent,
  emptyTendencies,
  NEUTRAL_PROFILE,
  observeBattle,
  orderForLead,
  PROFILE_WEIGHT_KEYS,
  pickLead,
  selectTeam,
  tendencyRates,
} from '../../../src/engine/ai';
import { createRng } from '../../../src/engine/rng';
import { DATA, madeUpKindrel, mirrorSetup, play, tierAgent } from './fixtures';

function observed(seed: number) {
  const setup = mirrorSetup(seed, { size: 4 });
  const sim = play(setup, [tierAgent(3, 'player', seed), tierAgent(2, 'npc', seed + 1)]);
  return { setup, sim };
}

describe('PlayerTendencies', () => {
  it('counts only the player side from public events', () => {
    const { setup, sim } = observed(1201);
    const t = observeBattle(emptyTendencies(), {
      events: sim.events,
      side: 0,
      roster: setup.sides[0].roster,
      data: DATA,
    });
    expect(t.battles).toBe(1);
    expect(t.turns).toBe(sim.result.turns);
    expect(t.switches).toBe(
      sim.events.filter(
        (e) => e.kind === 'switchIn' && e.reason === 'switch' && (e.who as { side: number }).side === 0,
      ).length,
    );
    const lead = setup.sides[0].roster[0] as BattleKindrel;
    for (const ty of lead.types) expect(t.leadTypes[ty]).toBe(1);
    expect(t.calls).toBe(sim.events.filter((e) => e.kind === 'call' && e.side === 0).length);
    expect(t.physical + t.special).toBeGreaterThan(0);
    // The input is not changed.
    expect(emptyTendencies().battles).toBe(0);
  });

  it('adapts profile weights within the limit and leaves a fresh record alone', () => {
    expect(adaptProfile(NEUTRAL_PROFILE, emptyTendencies())).toBe(NEUTRAL_PROFILE);
    let t = emptyTendencies();
    for (const s of [1301, 1302, 1303, 1304]) {
      const { setup, sim } = observed(s);
      t = observeBattle(t, { events: sim.events, side: 0, roster: setup.sides[0].roster, data: DATA });
    }
    const heavy = { ...t, switches: t.turns, combos: t.turns, physical: 100, special: 0 };
    const p = adaptProfile(NEUTRAL_PROFILE, heavy);
    for (const k of PROFILE_WEIGHT_KEYS) {
      expect(p[k]).toBeGreaterThanOrEqual(1 / ADAPT_LIMIT - 1e-9);
      expect(p[k]).toBeLessThanOrEqual(ADAPT_LIMIT + 1e-9);
    }
    expect(p.setup).toBeGreaterThan(1);
    expect(p.status).toBeGreaterThan(1);
    expect(tendencyRates(heavy).physicalRatio).toBe(1);
  });

  it('never changes stats: an adapted Master fields the same Kindrels', () => {
    const setup = mirrorSetup(1401, { size: 3 });
    const before = structuredClone(setup.sides[1].roster);
    const t = { ...emptyTendencies(), battles: 5, turns: 50, switches: 25 };
    const m = createAiAgent('m', { tier: 4, data: DATA, seed: 3, tendencies: t });
    play(setup, [tierAgent(2, 'p', 1), m]);
    expect(setup.sides[1].roster).toEqual(before);
  });

  it('picks a lead that answers the scouted lead types', () => {
    const rng = createRng(77).fork('x');
    const roster = Array.from({ length: 6 }, (_, i) => madeUpKindrel(rng, `r${i}`, 40));
    const t = { ...emptyTendencies(), battles: 3, leadTypes: { fire: 3 } as Partial<Record<TypeId, number>> };
    const i = pickLead(roster, t, DATA);
    const ordered = orderForLead(roster, t, DATA);
    expect(ordered[0]).toBe(roster[i]);
    expect(ordered).toHaveLength(roster.length);
    const team = selectTeam(roster, 3, t, DATA);
    expect(team).toHaveLength(3);
    expect(team).toContain(roster[i]);
  });
});
