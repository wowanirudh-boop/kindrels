/**
 * Starwell's Hard and Master content (owner decision GDD v0.76; track LEADERS-starwell), live
 * since DIFFICULTY's milestone 1: per difficulty, the masters' sizes, plan members, catalog forms
 * and hall elements; the alternates; and the Master-only trainers. Casual and Normal digests,
 * repetition on all four difficulties and placement reachability are checked by the shared and
 * region tests.
 */
import { describe, expect, it } from 'vitest';
import {
  STARWELL_HALL_DEFS,
  STARWELL_PLACEMENTS,
  STARWELL_TRAINERS,
} from '../../../../content/regions/starwell/trainers';
import {
  STARWELL_DIFFICULTY_CONTENT,
  STARWELL_DIFFICULTY_CONTENT_LIVE,
  STARWELL_DIFFICULTY_PLACEMENTS,
  STARWELL_DIFFICULTY_TRAINERS,
} from '../../../../content/regions/starwell/trainers/difficulty';
import type { Difficulty, TeamMemberTemplate, TrainerDef } from '../../../../src/contracts/trainer';
import { CATALOG_FORMS, possibleForms } from './_region';

const DIFFS: readonly Difficulty[] = ['casual', 'normal', 'hard', 'master'];
const on = (m: TeamMemberTemplate, d: Difficulty) =>
  m.difficulties === undefined || m.difficulties.includes(d);
const view = (t: TrainerDef, d: Difficulty): TeamMemberTemplate[] => t.team.members.filter((m) => on(m, d));
const byId = new Map(STARWELL_TRAINERS.map((t) => [t.id as string, t]));
const applied = (id: string) => byId.get(id) as TrainerDef;
const bst = (t: TrainerDef, m: TeamMemberTemplate) =>
  Math.max(
    ...possibleForms(t, m).map(
      (f) => f.base.hp + f.base.atk + f.base.def + f.base.spa + f.base.spd + f.base.spe,
    ),
  );

/** v0.72 sizes on Casual and Normal; v0.76 on Hard (6, 6, 6, 6, 8, 8) and Master (8). */
const SIZE: Readonly<Record<Difficulty, readonly number[]>> = {
  casual: [3, 3, 6, 6, 8, 8],
  normal: [3, 3, 6, 6, 8, 8],
  hard: [6, 6, 6, 6, 8, 8],
  master: [8, 8, 8, 8, 8, 8],
};

describe('Starwell Hard and Master content (not live yet)', () => {
  it('is live, and Casual and Normal see no Hard- or Master-only member', () => {
    expect(STARWELL_DIFFICULTY_CONTENT_LIVE).toBe(true);
    for (const id of Object.keys(STARWELL_DIFFICULTY_CONTENT)) {
      const t = applied(id);
      for (const d of ['casual', 'normal'] as const)
        for (const m of view(t, d))
          expect(m.difficulties === undefined || m.difficulties.includes('normal'), id).toBe(true);
    }
  });

  it('masters field 3, 3, 6, 6, 8, 8 on Normal, 6, 6, 6, 6, 8, 8 on Hard and 8 on Master', () => {
    STARWELL_HALL_DEFS.forEach((h, i) => {
      const t = applied(h.hallMasterId);
      for (const d of DIFFS) expect(view(t, d).length, `${h.id} ${d}`).toBe(SIZE[d][i]);
    });
  });

  it('keep the plan members, the hall’s element, catalog forms and no repeated family on every difficulty', () => {
    for (const id of Object.keys(STARWELL_DIFFICULTY_CONTENT)) {
      const t = applied(id);
      const hall = STARWELL_HALL_DEFS.find((h) => h.hallMasterId === t.id);
      for (const d of DIFFS) {
        const fams = view(t, d).map((m) => m.familyId as string);
        expect(new Set(fams).size, `${id} ${d}`).toBe(fams.length);
        for (const f of [t.plan?.lead, ...(t.plan?.winCondition ?? [])].filter((x) => x !== undefined))
          expect(fams, `${id} ${d} plan member ${f}`).toContain(f);
        for (const m of view(t, d))
          for (const f of possibleForms(t, m))
            expect(CATALOG_FORMS.has(f.id), `${id} ${d} ${f.id}`).toBe(true);
        if (hall?.identity) {
          const typed = view(t, d).filter((m) =>
            possibleForms(t, m).every((f) => f.types.includes(hall.identity as never)),
          );
          expect(typed.length * 2, `${id} ${d}`).toBeGreaterThanOrEqual(view(t, d).length);
        }
      }
    }
  });

  it('alternates share a type with the member they replace and are stronger', () => {
    for (const [id, c] of Object.entries(STARWELL_DIFFICULTY_CONTENT)) {
      const t = applied(id);
      for (const fam of Object.keys(c.alternates ?? {})) {
        const i = t.team.members.findIndex((m) => m.familyId === fam);
        const easy = t.team.members[i] as TeamMemberTemplate;
        const hard = t.team.members[i + 1] as TeamMemberTemplate;
        expect(hard.difficulties, `${id} ${fam}`).toEqual(['hard', 'master']);
        const types = (m: TeamMemberTemplate) =>
          new Set(possibleForms(t, m).flatMap((f) => [...f.types] as string[]));
        expect(
          [...types(hard)].some((x) => types(easy).has(x)),
          `${id}: ${fam} → ${hard.familyId}`,
        ).toBe(true);
        expect(bst(t, hard), `${id}: ${fam} → ${hard.familyId}`).toBeGreaterThan(bst(t, easy));
      }
    }
  });

  it('Master-only trainers exist only there, field three catalog forms and are placed', () => {
    const placed = new Set(STARWELL_PLACEMENTS.map((p) => p.trainer));
    for (const t of STARWELL_DIFFICULTY_TRAINERS) {
      expect(t.difficulties, t.id).toEqual(['master']);
      expect(t.team.members).toHaveLength(3);
      for (const m of t.team.members)
        for (const f of possibleForms(t, m)) expect(CATALOG_FORMS.has(f.id), `${t.id} ${f.id}`).toBe(true);
      expect(placed.has(t.id.replace(/^starwell-/, '')), t.id).toBe(true);
      expect(byId.has(t.id), t.id).toBe(true);
    }
    expect(STARWELL_DIFFICULTY_PLACEMENTS).toHaveLength(STARWELL_DIFFICULTY_TRAINERS.length);
  });
});
