import { describe, expect, it } from 'vitest';
import { PENDING_EFFECTS } from '../../../content/calls/calls';
import { CONTENT } from '../../../content/index';
import { BATTLE_FORMATS } from '../../../src/contracts/battle';
import { callId } from '../../../src/contracts/ids';
import { DEFAULT_EFFECTS } from '../../../src/engine/battle/effects';
import { CP_RULES, isCallLegalIn, npcCallIds, validateCall } from '../../../src/engine/trainers';

/** trainers-competition draft §3.4. */
const CP: Record<string, number> = {
  analyse: 1,
  focus: 2,
  rally: 2,
  withdraw: 1,
  coordinate: 2, // owner decision, GDD v0.59 (draft §3.4 had 3)
  brace: 2,
  disrupt: 2,
  recover: 2,
};

describe('Calls (TC2)', () => {
  const calls = [...CONTENT.calls.values()];

  it('are the eight Calls with the draft CP costs', () => {
    expect(calls.map((c) => c.id).sort()).toEqual(Object.keys(CP).sort());
    for (const c of calls) expect(c.cpCost, c.id).toBe(CP[c.id]);
  });

  it('each validate against CallDef and the effect registry', () => {
    for (const c of calls) expect(validateCall(c, DEFAULT_EFFECTS), c.id).toEqual([]);
  });

  it('each are legal in at least one format; Coordinate only in doubles', () => {
    for (const c of calls)
      expect(
        BATTLE_FORMATS.some((f) => isCallLegalIn(c, f)),
        c.id,
      ).toBe(true);
    expect(CONTENT.calls.get(callId('coordinate'))?.formats).toEqual(['doubles']);
  });

  it('never deal damage or heal HP', () => {
    for (const c of calls)
      for (const e of [...c.effects, ...(PENDING_EFFECTS[c.id]?.effects ?? [])])
        expect(['heal', 'drain', 'damage'], c.id).not.toContain(e.kind);
  });

  it('each carry effects or a pending proposal for a kind combat has not registered', () => {
    for (const c of calls)
      expect(c.effects.length + (PENDING_EFFECTS[c.id]?.effects?.length ?? 0), c.id).toBeGreaterThan(0);
    for (const id of Object.keys(PENDING_EFFECTS)) expect(CONTENT.calls.has(callId(id)), id).toBe(true);
  });

  it('pending proposals validate once their kind is registered', () => {
    for (const [id, p] of Object.entries(PENDING_EFFECTS))
      for (const e of p.effects ?? [])
        if (DEFAULT_EFFECTS.has(e.kind)) expect(DEFAULT_EFFECTS.validate(e, 'call', id)).toEqual([]);
  });

  it('CP rules are the draft numbers', () => {
    expect(CP_RULES).toEqual({ start: 2, max: 5, regenEveryTurns: 2, onFaint: 1, maxCallsPerTurn: 1 });
    for (const c of calls) expect(c.cpCost).toBeLessThanOrEqual(CP_RULES.max);
  });

  it('NPCs get Rally and Recover from kit 2 and every legal Call from kit 4', () => {
    expect(npcCallIds(1, 'singles', CONTENT.calls)).toEqual([]);
    expect(npcCallIds(2, 'singles', CONTENT.calls)).toEqual(['rally', 'recover']);
    expect(npcCallIds(3, 'doubles', CONTENT.calls)).toEqual(['rally', 'recover']);
    expect(npcCallIds(4, 'singles', CONTENT.calls)).not.toContain('coordinate');
    expect(npcCallIds(4, 'singles', CONTENT.calls)).toHaveLength(7);
    expect(npcCallIds(9, 'doubles', CONTENT.calls)).toHaveLength(8);
  });
});
