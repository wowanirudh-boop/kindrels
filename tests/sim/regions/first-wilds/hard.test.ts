/**
 * First Wilds Hard and Master content (owner decision v0.76; track LEADERS-first-wilds), staged
 * until track DIFFICULTY's team builder reads `difficulties` (see `trainers/hard.ts`). Checked now:
 * every alternate is a legal, stronger-or-equal, on-plan, on-type member with moves its form learns
 * on Hard and Master; the plan's members are never swapped; Hard-only trainers stand on free,
 * reachable tiles with in-region teams; and once wired, the region's repetition stays within its
 * baseline and every family within its cap.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../../content/index';
import { FIRST_WILDS_REGION } from '../../../../content/regions/first-wilds/region';
import {
  FIRST_WILDS_HALLS,
  FIRST_WILDS_PLACED,
  FIRST_WILDS_TRAINER_SPOTS,
  FIRST_WILDS_TRAINERS,
} from '../../../../content/regions/first-wilds/trainers';
import {
  FIRST_WILDS_HARD_ALTERNATES,
  FIRST_WILDS_HARD_ONLY,
  withHardAlternates,
} from '../../../../content/regions/first-wilds/trainers/hard';
import { bandFor } from '../../../../src/contracts/bands';
import type { AreaId, FamilyId } from '../../../../src/contracts/ids';
import type { TrainerDef } from '../../../../src/contracts/trainer';
import { npcStage } from '../../../../src/engine/scaling';
import { buildNpcTeam } from '../../../../src/engine/trainers';
import { TILE_FLAGS } from '../../../../src/engine/world/format';
import { floodFill } from '../../../../src/engine/world/validate';
import { regionPacks } from '../../../../src/game/campaign/regions';
import { FAMILY_TRAINER_CAP, TEAM_OVERLAP_FLAG, teamOverlap } from '../../trainers/repetition';
import { REPETITION_BASELINE } from '../../trainers/repetitionBaseline';
import { CATALOG, compileAreas, form, stageCount } from './region';

const K = 7;
const leader = (slug: string): TrainerDef => {
  const t = FIRST_WILDS_TRAINERS.find((x) => x.id === `first-wilds-${slug}`);
  if (!t) throw new Error(`no trainer ${slug}`);
  return t;
};
/** The team a Hard or Master player meets once the builder reads `difficulties`. */
const hardTeam = (def: TrainerDef): TrainerDef => ({
  ...def,
  team: {
    ...def.team,
    members: def.team.members.filter((m) => !m.difficulties || m.difficulties.includes('hard')),
  },
});
const typesOf = (f: string) =>
  new Set(CONTENT.families.get(f as FamilyId)?.forms.flatMap((id) => form(id).types));
const total = (id: string) => {
  const b = form(id).base;
  return b.hp + b.atk + b.def + b.spa + b.spd + b.spe;
};

describe('First Wilds Hard and Master alternates (staged)', () => {
  it('swap only non-core members, for legal on-type alternates with learnable moves', () => {
    const issues: string[] = [];
    for (const [slug, swaps] of Object.entries(FIRST_WILDS_HARD_ALTERNATES)) {
      const def = leader(slug);
      const core = new Set<string>([def.plan?.lead ?? '', ...(def.plan?.winCondition ?? [])]);
      const families = new Set<string>(def.team.members.map((m) => m.familyId));
      for (const s of swaps) {
        if (!families.has(s.out)) issues.push(`${slug}: ${s.out} is not on the team`);
        if (core.has(s.out)) issues.push(`${slug}: ${s.out} is a plan member`);
        if (families.has(s.in.f)) issues.push(`${slug}: ${s.in.f} is already on the team`);
      }
      const wired = withHardAlternates(def, slug);
      // Casual and Normal: exactly the authored team.
      const easy = wired.team.members.filter((m) => !m.difficulties || m.difficulties.includes('normal'));
      expect(
        easy.map((m) => m.familyId),
        slug,
      ).toEqual(def.team.members.map((m) => m.familyId));
      const hard = hardTeam(wired);
      expect(hard.team.members, slug).toHaveLength(def.team.members.length);
      for (const difficulty of ['hard', 'master'] as const) {
        const team = buildNpcTeam(
          hard,
          { k: K, band: bandFor(K), difficulty, saveSeed: 7 },
          { db: CONTENT, firstLegCut: false },
        );
        for (const s of swaps) {
          const k = team.kindrels.find((x) => CONTENT.forms.get(x.formId)?.familyId === s.in.f);
          const f = k ? CONTENT.forms.get(k.formId) : undefined;
          if (!k || !f) {
            issues.push(`${slug}: ${s.in.f} not built on ${difficulty}`);
            continue;
          }
          if (!CATALOG.has(f.id)) issues.push(`${slug}: ${f.id} is not in the region's catalog`);
          const outForm = buildNpcTeam(
            def,
            { k: K, band: bandFor(K), difficulty: 'normal', saveSeed: 7 },
            {
              db: CONTENT,
              firstLegCut: false,
            },
          ).kindrels.find((x) => CONTENT.forms.get(x.formId)?.familyId === s.out);
          if (outForm && total(f.id) < total(outForm.formId))
            issues.push(`${slug}: ${f.id} is weaker than ${outForm.formId}`);
          for (const id of s.in.moves ?? []) {
            const e = f.learnset.find((x) => x.moveId === id);
            if (!e) issues.push(`${slug}: ${f.id} does not learn ${id}`);
            else if (e.level > k.level)
              issues.push(`${slug}: ${f.id} learns ${id} at ${e.level} > L${k.level}`);
          }
        }
      }
      // The hall's type keeps its majority on Hard and Master.
      const hall = FIRST_WILDS_HALLS.find((h) => h.master.def.id === def.id);
      if (hall?.def.identity) {
        const typed = hard.team.members.filter((m) => typesOf(m.familyId).has(hall.def.identity as never));
        if (typed.length * 2 <= hard.team.members.length)
          issues.push(`${slug}: ${hall.def.identity} lost its majority`);
      }
    }
    expect(issues).toEqual([]);
  });
});

describe('First Wilds Hard- and Master-only trainers (staged)', () => {
  it('exist only on Hard and Master, with in-region teams at their stage', () => {
    for (const p of FIRST_WILDS_HARD_ONLY) {
      const t = p.def;
      expect(t.difficulties, t.id).toEqual(['hard', 'master']);
      expect(t.role, t.id).toBe('route');
      expect(t.team.members.length, t.id).toBe(3);
      for (const m of t.team.members) {
        const fam = CONTENT.families.get(m.familyId);
        expect(fam, m.familyId).toBeDefined();
        const stage = npcStage(stageCount(m.familyId), t.storyPos, t.role);
        const forms = (fam?.forms ?? []).filter(
          (id) => form(id).stage === Math.min(stage, stageCount(m.familyId)),
        );
        const at = m.formOverride ? [m.formOverride] : forms;
        for (const id of at) expect(CATALOG.has(id), `${t.id}: ${id}`).toBe(true);
        for (const id of fam?.forms ?? []) expect(form(id).legendary ?? false, id).toBe(false);
      }
      for (const line of [...t.intro, ...t.defeat]) expect(line.length, line).toBeLessThanOrEqual(90);
    }
  });

  it('stand on free, reachable, walkable tiles outside the halls', () => {
    const areas = compileAreas();
    const campus = areas.get('campus' as AreaId);
    if (!campus) throw new Error('no campus');
    const reached = floodFill(
      { areaId: campus.meta.id as AreaId, x: campus.spawn.x, y: campus.spawn.y },
      areas,
      new Set(FIRST_WILDS_REGION.travelItems.map((t) => t.capability)),
      () => true,
    );
    const taken = new Set(FIRST_WILDS_TRAINER_SPOTS.map((s) => `${s.areaId}:${s.x},${s.y}`));
    for (const p of FIRST_WILDS_HARD_ONLY) {
      const s = p.spot;
      if (!s) throw new Error(`${p.def.id} has no tile`);
      const a = areas.get(s.areaId);
      if (!a) throw new Error(`no area ${s.areaId}`);
      expect(a.meta.kind, p.def.id).not.toBe('hall');
      const i = s.y * a.width + s.x;
      expect(((a.flags[i] ?? 0) & TILE_FLAGS.SOLID) === 0, p.def.id).toBe(true);
      expect(reached.get(s.areaId)?.has(i), p.def.id).toBe(true);
      expect(
        a.objects.some((o) => o.x === s.x && o.y === s.y),
        p.def.id,
      ).toBe(false);
      const key = `${s.areaId}:${s.x},${s.y}`;
      expect(taken.has(key), key).toBe(false);
      taken.add(key);
    }
  });
});

describe('First Wilds Hard and Master content, once wired', () => {
  it('keeps the region within its repetition baseline and every family within its cap', () => {
    const slugOf = (id: string) => id.replace(/^first-wilds-/, '');
    const wired = [
      ...FIRST_WILDS_PLACED.map((p) => p.def),
      ...FIRST_WILDS_TRAINERS.filter((t) => !FIRST_WILDS_PLACED.some((p) => p.def.id === t.id)),
    ]
      .filter((t) => t.role !== 'rival')
      .map((t) => withHardAlternates(t, slugOf(t.id)))
      .concat(FIRST_WILDS_HARD_ONLY.map((p) => p.def));
    const multi = wired.filter((t) => new Set(t.team.members.map((m) => m.familyId)).size >= 2);
    const overlapping = multi.filter((a) =>
      multi.some((b) => b.id !== a.id && teamOverlap(a, b) >= TEAM_OVERLAP_FLAG),
    );
    expect(overlapping.length).toBeLessThanOrEqual(REPETITION_BASELINE.overlapping['first-wilds'] ?? 0);

    // Family caps over the whole game, with First Wilds wired.
    const uses = new Map<string, number>();
    for (const pack of regionPacks().values()) {
      const ts = pack.id === 'first-wilds' ? wired : pack.trainers.filter((t) => t.role !== 'rival');
      for (const t of ts)
        for (const f of new Set(t.team.members.map((m) => m.familyId as string)))
          uses.set(f, (uses.get(f) ?? 0) + 1);
    }
    for (const [f, n] of uses) {
      const cap = REPETITION_BASELINE.overused[f] ?? FAMILY_TRAINER_CAP;
      expect(n, `${f} fielded by ${n} trainers`).toBeLessThanOrEqual(cap);
    }
  });
});
