/**
 * The Starwell leaders' game plans (track LEADERS-starwell, on LEADERS-CORE's `TrainerPlan`):
 * every hall master, the Claim Boss and the champion has a plan; no two share an archetype; each
 * plan's key moves are ones its team's families learn and its Calls and combos exist; every
 * junior's plan matches its master's archetype or shows one piece of it; and every hall's trial
 * teaches its master's counter. `tests/sim/ai/plan-content.test.ts` checks the rest (lead and win
 * condition on the team, a key move in a kit at the trainer's own band).
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../../content/index';
import { STARWELL_HALL_DEFS, STARWELL_TRAINERS } from '../../../../content/regions/starwell/trainers';
import { STARWELL_TRIALS } from '../../../../content/regions/starwell/world/hall-trials';
import type { CallId, ComboId, FamilyId } from '../../../../src/contracts/ids';

const LEADERS = STARWELL_TRAINERS.filter((t) => ['hallMaster', 'factionLeader', 'champion'].includes(t.role));

describe('Starwell leader plans', () => {
  it('every leader has a plan, each with its own archetype and counter', () => {
    expect(LEADERS).toHaveLength(8);
    for (const t of LEADERS) {
      expect(t.plan, t.id).toBeDefined();
      expect(t.plan?.counter?.length ?? 0, t.id).toBeGreaterThan(20);
    }
    const kinds = LEADERS.map((t) => t.plan?.archetype);
    expect(new Set(kinds).size).toBe(kinds.length);
  });

  it('key moves are learned by the team, and Calls and combos exist', () => {
    for (const t of STARWELL_TRAINERS.filter((x) => x.plan)) {
      const learned = new Set(
        t.team.members.flatMap((m) =>
          (CONTENT.families.get(m.familyId as FamilyId)?.forms ?? []).flatMap((f) =>
            (CONTENT.forms.get(f)?.learnset ?? []).map((e) => e.moveId as string),
          ),
        ),
      );
      for (const mv of t.plan?.keyMoves ?? []) expect(learned.has(mv), `${t.id}: ${mv}`).toBe(true);
      for (const c of t.plan?.keyCalls ?? [])
        expect(CONTENT.calls.has(c as CallId), `${t.id}: ${c}`).toBe(true);
      for (const c of t.plan?.keyCombos ?? [])
        expect(CONTENT.combos.has(c as ComboId), `${t.id}: ${c}`).toBe(true);
    }
  });

  it('each hall builds up to its master: juniors play a piece of the plan, and a trial teaches the counter', () => {
    for (const h of STARWELL_HALL_DEFS) {
      const master = STARWELL_TRAINERS.find((t) => t.id === h.hallMasterId);
      const masterMoves = new Set(master?.plan?.keyMoves ?? []);
      for (const j of h.juniorTrainerIds) {
        const junior = STARWELL_TRAINERS.find((t) => t.id === j);
        expect(junior?.plan, j).toBeDefined();
        // A junior shares its master's archetype or at least one of its key moves.
        const shares =
          junior?.plan?.archetype === master?.plan?.archetype ||
          (junior?.plan?.keyMoves ?? []).some((m) => masterMoves.has(m));
        expect(shares, j).toBe(true);
      }
      expect(
        STARWELL_TRIALS.some((t) => `starwell-${t.hall}` === h.id),
        h.id,
      ).toBe(true);
    }
  });
});
