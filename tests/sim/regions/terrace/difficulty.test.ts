/**
 * The Terrace Highlands' Hard and Master content (owner decision GDD v0.76, §20; track
 * LEADERS-terrace; `content/regions/terrace/trainers/difficulty.ts`). Each difficulty's team is
 * the members whose `difficulties` include it (`teamOnDifficulty`). Repetition on every
 * difficulty is the shared check's (`tests/sim/trainers/repetition.test.ts`).
 */
import { describe, expect, it } from 'vitest';
import {
  TERRACE_CHAMPION,
  TERRACE_FACTION_TRAINERS,
  TERRACE_HALL_TRAINERS,
} from '../../../../content/regions/terrace/trainers';
import { TERRACE_DIFFICULTY_CHANGES } from '../../../../content/regions/terrace/trainers/difficulty';
import { DIFFICULTIES, type Difficulty, type TrainerDef } from '../../../../src/contracts/trainer';
import { teamOnDifficulty } from '../../../../src/engine/trainers';
import { CATALOG_FAMILIES, CATALOG_FORMS, form, resolveMember } from './fixture';

const MASTERS = TERRACE_HALL_TRAINERS.map((h) => h.master);
const NESS = TERRACE_FACTION_TRAINERS.find((t) => t.role === 'factionLeader') as TrainerDef;
const BOSSES: readonly TrainerDef[] = [...MASTERS, NESS, TERRACE_CHAMPION];

/** The trainer as a difficulty fields it. */
const on = (def: TrainerDef, d: Difficulty): TrainerDef => ({
  ...def,
  team: { ...def.team, members: teamOnDifficulty(def, d) },
});

/** GDD v0.72 and v0.76: hall master sizes by difficulty, in hall order (a standard region). */
const SIZES: Readonly<Record<Difficulty, readonly number[]>> = {
  casual: [3, 3, 6, 6, 8, 8],
  normal: [3, 3, 6, 6, 8, 8],
  hard: [6, 6, 6, 6, 8, 8],
  master: [8, 8, 8, 8, 8, 8],
};

describe('Terrace Hard and Master: stronger alternates and bigger masters', () => {
  it('fields the same team on Casual and Normal, the v0.72 sizes (3, 3, 6, 6, 8, 8)', () => {
    for (const def of BOSSES)
      expect(teamOnDifficulty(def, 'casual'), def.id).toEqual(teamOnDifficulty(def, 'normal'));
    // Every member is untagged or fielded on Casual and Normal both, or on neither.
    for (const def of BOSSES)
      for (const m of def.team.members)
        if (m.difficulties)
          expect(m.difficulties.includes('casual'), def.id).toBe(m.difficulties.includes('normal'));
  });

  it('lists the Hard and Master extras after every member all difficulties field', () => {
    for (const def of BOSSES) {
      const ms = def.team.members;
      const lastShared = ms
        .map((m) => !m.difficulties || m.difficulties.includes('normal'))
        .lastIndexOf(true);
      const firstExtra = ms.findIndex(
        (m, i) =>
          m.difficulties &&
          !m.difficulties.includes('normal') &&
          !(ms[i - 1]?.difficulties?.join() === 'casual,normal'),
      );
      if (firstExtra >= 0) expect(firstExtra, def.id).toBeGreaterThan(lastShared);
    }
  });

  it('fields 6, 6, 6, 6, 8, 8 on Hard and eight at every hall on Master', () => {
    for (const d of DIFFICULTIES)
      expect(
        MASTERS.map((m) => teamOnDifficulty(m, d).length),
        d,
      ).toEqual([...SIZES[d]]);
  });

  it('gives every hall master, Ness and the champion at least one stronger alternate', () => {
    for (const def of BOSSES) {
      const alts = TERRACE_DIFFICULTY_CHANGES.filter((c) => c.trainerId === def.id && c.replaces);
      // Cinder has no fire family left under the repetition cap that is stronger (STATUS.md).
      if (def.id === 'te-hall-cinder-master') {
        expect(alts).toEqual([]);
        continue;
      }
      expect(alts.length, def.id).toBeGreaterThanOrEqual(1);
      expect(alts.length, def.id).toBeLessThanOrEqual(3);
    }
  });

  it('swaps only non-core members, for a stronger form at the same story stage', () => {
    for (const def of BOSSES) {
      const core = new Set<string>([
        ...(def.plan?.winCondition ?? []),
        ...(def.plan?.lead ? [def.plan.lead] : []),
      ]);
      for (const c of TERRACE_DIFFICULTY_CHANGES.filter((x) => x.trainerId === def.id && x.replaces)) {
        expect(core.has(c.replaces as string), `${def.id}: ${c.replaces} is core`).toBe(false);
        // The alternate follows the member it replaces.
        const all = def.team.members;
        const i = all.findIndex((m) => m.familyId === c.replaces);
        const was = all[i];
        const now = all[i + 1];
        expect(was?.difficulties, def.id).toEqual(['casual', 'normal']);
        expect(now?.difficulties, def.id).toEqual(['hard', 'master']);
        const bst = (id: string) => {
          const b = form(id).base;
          return b.hp + b.atk + b.def + b.spa + b.spd + b.spe;
        };
        const before = resolveMember(def, was as never).candidates.map((f) => bst(f.id));
        const after = resolveMember(def, now as never).candidates.map((f) => bst(f.id));
        expect(Math.min(...after), `${def.id}: ${String(c.add)}`).toBeGreaterThan(Math.max(...before));
      }
    }
  });

  it('keeps every plan’s lead and win condition, and no family twice, on every difficulty', () => {
    for (const def of BOSSES)
      for (const d of DIFFICULTIES) {
        const t = on(def, d);
        const fams = t.team.members.map((m) => m.familyId as string);
        expect(new Set(fams).size, `${def.id} ${d}`).toBe(fams.length);
        for (const f of [...(def.plan?.winCondition ?? []), ...(def.plan?.lead ? [def.plan.lead] : [])])
          expect(fams, `${def.id} ${d}`).toContain(f);
      }
  });

  it('fields only catalog forms, at the stage the story gives', () => {
    const problems: string[] = [];
    for (const def of BOSSES)
      for (const m of def.team.members) {
        if (!CATALOG_FAMILIES.has(m.familyId)) problems.push(`${def.id}: ${m.familyId} not in the catalog`);
        const r = resolveMember(def, m);
        for (const f of r.candidates)
          if (!CATALOG_FORMS.has(f.id)) problems.push(`${def.id}: could field ${f.id}`);
        if (m.formOverride && form(m.formOverride).stage !== r.best)
          problems.push(`${def.id}: pins ${m.formOverride} off its story stage`);
      }
    expect(problems).toEqual([]);
  });
});
