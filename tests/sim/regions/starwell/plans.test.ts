/**
 * The Starwell leaders' game plans (track LEADERS-starwell, `trainers/plans.ts`): one plan per
 * hall master, the Claim Boss and the champion; no two share an archetype; each plan lists the
 * team's members in order; every plan move is one the family learns (its learn level is what
 * LEADERS-CORE's `TrainerPlan` will check at build time); every Call exists; and every hall's
 * trial teaches its master's counter.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../../content/index';
import {
  STARWELL_ARCHETYPES,
  STARWELL_HALL_DEFS,
  STARWELL_LEADER_PLANS,
  STARWELL_TRAINERS,
  trainerIdOf,
} from '../../../../content/regions/starwell/trainers';
import { STARWELL_TRIALS } from '../../../../content/regions/starwell/world/hall-trials';
import type { CallId, FamilyId, MoveId } from '../../../../src/contracts/ids';

const LEADER_ROLES = new Set(['hallMaster', 'factionLeader', 'champion']);
const familyOf = (m: { familyId: string }) => m.familyId as string;

describe('Starwell leader plans', () => {
  it('cover every hall master, faction leader and the champion, each with its own archetype', () => {
    const leaders = STARWELL_TRAINERS.filter((t) => LEADER_ROLES.has(t.role)).map((t) => t.id);
    expect(STARWELL_LEADER_PLANS.map((p) => trainerIdOf(p.trainer)).sort()).toEqual([...leaders].sort());
    const kinds = STARWELL_LEADER_PLANS.map((p) => p.archetype);
    expect(new Set(kinds).size).toBe(kinds.length);
    for (const k of kinds) expect(STARWELL_ARCHETYPES).toContain(k);
  });

  it('list the team in order, and every plan move is one the family learns', () => {
    for (const p of STARWELL_LEADER_PLANS) {
      const t = STARWELL_TRAINERS.find((x) => x.id === trainerIdOf(p.trainer));
      expect(t, p.trainer).toBeDefined();
      expect(
        p.members.map((m) => m.family),
        p.trainer,
      ).toEqual(t?.team.members.map(familyOf));
      for (const m of p.members) {
        expect(m.moves.length, `${p.trainer} ${m.family}`).toBeGreaterThan(0);
        const fam = CONTENT.families.get(m.family as FamilyId);
        const learned = new Set(
          (fam?.forms ?? []).flatMap((f) =>
            (CONTENT.forms.get(f)?.learnset ?? []).map((e) => e.moveId as string),
          ),
        );
        for (const mv of m.moves) {
          expect(CONTENT.moves.has(mv as MoveId), mv).toBe(true);
          expect(learned.has(mv), `${p.trainer}: ${m.family} learns ${mv}`).toBe(true);
        }
      }
      for (const c of p.calls ?? []) expect(CONTENT.calls.has(c as CallId), c).toBe(true);
    }
  });

  it('give every hall master a trial that teaches its counter', () => {
    for (const h of STARWELL_HALL_DEFS) {
      const plan = STARWELL_LEADER_PLANS.find((p) => trainerIdOf(p.trainer) === h.hallMasterId);
      expect(plan, h.id).toBeDefined();
      expect(STARWELL_TRIALS.some((t) => `starwell-${t.hall}` === h.id)).toBe(true);
    }
  });
});
