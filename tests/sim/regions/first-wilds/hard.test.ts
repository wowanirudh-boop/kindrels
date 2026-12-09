/**
 * First Wilds Hard and Master content (owner decision v0.76; track LEADERS-first-wilds;
 * `content/regions/first-wilds/trainers/hard.ts`). Casual and Normal field exactly the authored
 * teams; Hard and Master swap the listed non-core members for stronger, on-plan, on-type alternates
 * whose moves their forms learn; the Hard- and Master-only trainers exist only there and build from
 * the region's catalog. Repetition on every difficulty is `tests/sim/trainers/repetition.test.ts`'s,
 * tiles are `trainers.test.ts`'s, and the arrivals are `tests/sim/no-grind/no-grind.test.ts`'s.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../../content/index';
import { FIRST_WILDS_HALLS, FIRST_WILDS_TRAINERS } from '../../../../content/regions/first-wilds/trainers';
import {
  FIRST_WILDS_HARD_ALTERNATES,
  FIRST_WILDS_HARD_ONLY,
} from '../../../../content/regions/first-wilds/trainers/hard';
import { bandFor } from '../../../../src/contracts/bands';
import type { FamilyId } from '../../../../src/contracts/ids';
import type { DIFFICULTIES, TrainerDef } from '../../../../src/contracts/trainer';
import { buildNpcTeam, teamOnDifficulty, trainerOnDifficultyTeam } from '../../../../src/engine/trainers';
import { CATALOG, form } from './region';

const K = 7;
const leader = (slug: string): TrainerDef => {
  const t = FIRST_WILDS_TRAINERS.find((x) => x.id === `first-wilds-${slug}`);
  if (!t) throw new Error(`no trainer ${slug}`);
  return t;
};
const typesOf = (f: string) =>
  new Set(CONTENT.families.get(f as FamilyId)?.forms.flatMap((id) => form(id).types));
const total = (id: string) => {
  const b = form(id).base;
  return b.hp + b.atk + b.def + b.spa + b.spd + b.spe;
};
const build = (t: TrainerDef, difficulty: (typeof DIFFICULTIES)[number]) =>
  buildNpcTeam(
    trainerOnDifficultyTeam(t, difficulty),
    { k: K, band: bandFor(K), difficulty, saveSeed: 7 },
    {
      db: CONTENT,
      firstLegCut: false,
    },
  );

describe('First Wilds Hard and Master alternates', () => {
  it('swap only non-core members, for stronger on-type alternates with learnable moves', () => {
    const issues: string[] = [];
    for (const [slug, swaps] of Object.entries(FIRST_WILDS_HARD_ALTERNATES)) {
      const def = leader(slug);
      const core = new Set<string>([def.plan?.lead ?? '', ...(def.plan?.winCondition ?? [])]);
      const keys = new Set<string>(def.plan?.keyMoves ?? []);
      const normal = teamOnDifficulty(def, 'normal').map((m) => m.familyId as string);
      const hard = teamOnDifficulty(def, 'hard').map((m) => m.familyId as string);
      expect(hard.length, slug).toBe(normal.length);
      for (const s of swaps) {
        if (!normal.includes(s.out) || hard.includes(s.out))
          issues.push(`${slug}: ${s.out} is not swapped out on Hard`);
        if (!hard.includes(s.in.f) || normal.includes(s.in.f))
          issues.push(`${slug}: ${s.in.f} is not swapped in on Hard`);
        if (core.has(s.out)) issues.push(`${slug}: ${s.out} is a plan member`);
        for (const id of s.in.moves ?? [])
          if (keys.has(id)) issues.push(`${slug}: ${s.in.f} carries key move ${id}`);
      }
      const easy = build(def, 'normal').kindrels;
      for (const difficulty of ['hard', 'master'] as const) {
        const team = build(def, difficulty).kindrels;
        for (const s of swaps) {
          const k = team.find((x) => CONTENT.forms.get(x.formId)?.familyId === s.in.f);
          const f = k ? CONTENT.forms.get(k.formId) : undefined;
          if (!k || !f) {
            issues.push(`${slug}: ${s.in.f} not built on ${difficulty}`);
            continue;
          }
          if (!CATALOG.has(f.id)) issues.push(`${slug}: ${f.id} is not in the region's catalog`);
          const was = easy.find((x) => CONTENT.forms.get(x.formId)?.familyId === s.out);
          if (was && total(f.id) < total(was.formId))
            issues.push(`${slug}: ${f.id} is weaker than ${was.formId}`);
          for (const id of s.in.moves ?? []) {
            const e = f.learnset.find((x) => x.moveId === id);
            if (!e) issues.push(`${slug}: ${f.id} does not learn ${id}`);
            else if (e.level > k.level)
              issues.push(`${slug}: ${f.id} learns ${id} at ${e.level} > L${k.level}`);
          }
        }
      }
      const hall = FIRST_WILDS_HALLS.find((h) => h.master.def.id === def.id);
      if (hall?.def.identity) {
        const typed = hard.filter((f) => typesOf(f).has(hall.def.identity as never));
        if (typed.length * 2 <= hard.length) issues.push(`${slug}: ${hall.def.identity} lost its majority`);
      }
    }
    expect(issues).toEqual([]);
  });
});

describe('First Wilds Hard- and Master-only trainers', () => {
  it('exist only on Hard and Master, and build from the region catalog there', () => {
    const issues: string[] = [];
    for (const p of FIRST_WILDS_HARD_ONLY) {
      const t = p.def;
      const on = t.difficulties ?? [];
      if (!on.every((d) => d === 'hard' || d === 'master') || !on.includes('master'))
        issues.push(`${t.id}: on ${on.join(',')}`);
      if (t.role !== 'route') issues.push(`${t.id}: role ${t.role}`);
      if (!FIRST_WILDS_TRAINERS.some((x) => x.id === t.id)) issues.push(`${t.id}: not placed`);
      for (const d of on) {
        for (const k of build(t, d).kindrels) {
          if (!CATALOG.has(k.formId)) issues.push(`${t.id} ${d}: ${k.formId} is not in the region's catalog`);
          if (form(k.formId).legendary) issues.push(`${t.id} ${d}: ${k.formId} is legendary`);
        }
      }
      for (const line of [...t.intro, ...t.defeat]) if (line.length > 90) issues.push(`${t.id}: long line`);
    }
    expect(issues).toEqual([]);
  });
});
