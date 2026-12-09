/**
 * The Terrace Highlands' Hard and Master content (owner decision GDD v0.76, §20; track
 * LEADERS-terrace), prepared in `content/regions/terrace/trainers/difficulty.ts` and not live
 * until DIFFICULTY's engine filters by difficulty. This file checks the data as it will play:
 * each difficulty's team is the members whose `difficulties` include it.
 */
import { describe, expect, it } from 'vitest';
import {
  TERRACE_CHAMPION,
  TERRACE_ENTRANT_NAMES,
  TERRACE_FACTION_TRAINERS,
  TERRACE_HALL_TRAINERS,
  TERRACE_PLACEMENTS,
  TERRACE_TRAINERS,
} from '../../../../content/regions/terrace/trainers';
import {
  TERRACE_DIFFICULTY_CHANGES,
  TERRACE_DIFFICULTY_LIVE,
  TERRACE_HARD_ROUTE_DEFS,
  TERRACE_HARD_ROUTE_HALLS,
  TERRACE_HARD_ROUTE_SPOTS,
  withDifficultyMembers,
} from '../../../../content/regions/terrace/trainers/difficulty';
import { TERRACE_AREA_STORY } from '../../../../content/regions/terrace/trainers/story';
import { STORY_BANNED_WORDS } from '../../../../content/story/tone';
import type { AreaId } from '../../../../src/contracts/ids';
import { DIFFICULTIES, type Difficulty, type TrainerDef } from '../../../../src/contracts/trainer';
import type { Capability } from '../../../../src/contracts/world';
import { lintScriptTone } from '../../../../src/engine/story/tone';
import { TILE_FLAGS } from '../../../../src/engine/world/format';
import { floodFill } from '../../../../src/engine/world/validate';
import { regionPacks } from '../../../../src/game/campaign/regions';
import { FAMILY_TRAINER_CAP, TEAM_OVERLAP_FLAG, teamOverlap } from '../../trainers/repetition';
import { REPETITION_BASELINE } from '../../trainers/repetitionBaseline';
import { AREAS, area, CATALOG_FAMILIES, CATALOG_FORMS, form, resolveMember } from './fixture';

const MASTERS = TERRACE_HALL_TRAINERS.map((h) => h.master);
const NESS = TERRACE_FACTION_TRAINERS.find((t) => t.role === 'factionLeader') as TrainerDef;
const BOSSES: readonly TrainerDef[] = [...MASTERS, NESS, TERRACE_CHAMPION];

/** The trainer as a difficulty fields it: only the members tagged for it (untagged: all). */
function on(def: TrainerDef, d: Difficulty): TrainerDef {
  return {
    ...def,
    team: {
      ...def.team,
      members: def.team.members.filter((m) => !m.difficulties || m.difficulties.includes(d)),
    },
  };
}

/** GDD v0.72 and v0.76: hall master sizes by difficulty, in hall order (a standard region). */
const SIZES: Readonly<Record<Difficulty, readonly number[]>> = {
  casual: [3, 3, 6, 6, 8, 8],
  normal: [3, 3, 6, 6, 8, 8],
  hard: [6, 6, 6, 6, 8, 8],
  master: [8, 8, 8, 8, 8, 8],
};

describe('Terrace Hard and Master: stronger alternates and bigger masters', () => {
  it('is not live until the engine filters by difficulty', () => {
    expect(TERRACE_DIFFICULTY_LIVE).toBe(false);
    const ids = new Set((regionPacks().get('terrace')?.trainers ?? []).map((t) => t.id as string));
    for (const t of TERRACE_HARD_ROUTE_DEFS) expect(ids.has(t.id), t.id).toBe(false);
    for (const t of TERRACE_TRAINERS)
      for (const m of t.team.members) expect(m.difficulties, t.id).toBeUndefined();
  });

  it('leaves Casual and Normal exactly as they are', () => {
    for (const def of BOSSES)
      for (const d of ['casual', 'normal'] as const)
        expect(
          on(withDifficultyMembers(def), d).team.members.map((m) => ({ ...m, difficulties: undefined })),
        ).toEqual(def.team.members.map((m) => ({ ...m, difficulties: undefined })));
  });

  it('fields 6, 6, 6, 6, 8, 8 on Hard and eight at every hall on Master', () => {
    for (const d of DIFFICULTIES)
      expect(
        MASTERS.map((m) => on(withDifficultyMembers(m), d).team.members.length),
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
        const all = withDifficultyMembers(def).team.members;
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
        const t = on(withDifficultyMembers(def), d);
        const fams = t.team.members.map((m) => m.familyId as string);
        expect(new Set(fams).size, `${def.id} ${d}`).toBe(fams.length);
        for (const f of [...(def.plan?.winCondition ?? []), ...(def.plan?.lead ? [def.plan.lead] : [])])
          expect(fams, `${def.id} ${d}`).toContain(f);
      }
  });

  it('fields only catalog forms, at the stage the story gives', () => {
    const problems: string[] = [];
    for (const def of [...BOSSES.map(withDifficultyMembers), ...TERRACE_HARD_ROUTE_DEFS])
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

describe('Terrace Hard and Master: repetition on every difficulty', () => {
  it('keeps the overlap count at the baseline and every added family under the cap', () => {
    const live = new Map(BOSSES.map((b) => [b.id, withDifficultyMembers(b)]));
    for (const d of DIFFICULTIES) {
      const terrace = (regionPacks().get('terrace')?.trainers ?? [])
        .filter((t) => t.role !== 'rival')
        .map((t) => on(live.get(t.id) ?? t, d));
      if (d === 'hard' || d === 'master') terrace.push(...TERRACE_HARD_ROUTE_DEFS);
      const fams = (t: TrainerDef) => new Set(t.team.members.map((m) => m.familyId as string));
      const multi = terrace.filter((t) => fams(t).size >= 2);
      const flagged = multi.filter((a) =>
        multi.some((b) => b.id !== a.id && teamOverlap(a, b) >= TEAM_OVERLAP_FLAG),
      );
      expect(flagged.length, d).toBeLessThanOrEqual(REPETITION_BASELINE.overlapping.terrace ?? 0);
      // Game-wide family counts with Terrace as this difficulty fields it.
      const uses = new Map<string, number>();
      for (const pack of regionPacks().values()) {
        const ts = pack.id === 'terrace' ? terrace : pack.trainers.filter((t) => t.role !== 'rival');
        for (const t of ts) for (const f of fams(t)) uses.set(f, (uses.get(f) ?? 0) + 1);
      }
      const added = new Set([
        ...TERRACE_DIFFICULTY_CHANGES.map(
          (c) => (typeof c.add === 'string' ? c.add : c.add.id).split(/[@~]/)[0] as string,
        ),
        ...TERRACE_HARD_ROUTE_DEFS.flatMap((t) => t.team.members.map((m) => m.familyId as string)),
      ]);
      for (const f of added) {
        const cap = (REPETITION_BASELINE.overused as Record<string, number>)[f] ?? FAMILY_TRAINER_CAP;
        expect(uses.get(f) ?? 0, `${d}: ${f}`).toBeLessThanOrEqual(cap);
      }
    }
  });
});

describe('Terrace Hard- and Master-only route trainers', () => {
  const reached = floodFill(
    { areaId: 'stepvale' as AreaId, x: area('stepvale').spawn.x, y: area('stepvale').spawn.y },
    AREAS,
    new Set<Capability>(['climb', 'water', 'light', 'dig', 'sand']),
    (a) => a.meta.regionId === 'terrace',
  );

  it('exist only on Hard and Master, field three, and stand at their area’s story position', () => {
    expect(TERRACE_HARD_ROUTE_DEFS.length).toBeGreaterThanOrEqual(1);
    for (const t of TERRACE_HARD_ROUTE_DEFS) {
      expect(t.difficulties, t.id).toEqual(['hard', 'master']);
      expect(t.role).toBe('route');
      expect(t.team.members, t.id).toHaveLength(3);
      const spot = TERRACE_HARD_ROUTE_SPOTS.find((p) => p.trainerId === t.id);
      expect(t.storyPos, t.id).toBe(TERRACE_AREA_STORY[spot?.areaId as keyof typeof TERRACE_AREA_STORY]);
      const hall = TERRACE_HALL_TRAINERS.find((h) => h.hallId === TERRACE_HARD_ROUTE_HALLS[t.id]);
      expect(hall, t.id).toBeDefined();
      expect(t.storyPos, t.id).toBeLessThan(hall?.master.storyPos ?? 0);
    }
  });

  it('stand on reachable, free floor, apart from every other trainer, door and object', () => {
    const used = new Set(TERRACE_PLACEMENTS.map((p) => `${p.areaId}:${p.x},${p.y}`));
    for (const p of TERRACE_HARD_ROUTE_SPOTS) {
      const a = area(p.areaId);
      const at = `${p.trainerId} at ${p.areaId} (${p.x}, ${p.y})`;
      const f = a.flags[p.y * a.width + p.x] ?? 0;
      expect(f & (TILE_FLAGS.SOLID | TILE_FLAGS.WATER | TILE_FLAGS.ENCOUNTER | TILE_FLAGS.DIG), at).toBe(0);
      expect(reached.get(p.areaId)?.has(p.y * a.width + p.x), at).toBe(true);
      for (const w of a.warps) expect(w.x === p.x && w.y === p.y, at).toBe(false);
      for (const o of a.objects) expect(o.x === p.x && o.y === p.y, at).toBe(false);
      const key = `${p.areaId}:${p.x},${p.y}`;
      expect(used.has(key), at).toBe(false);
      used.add(key);
    }
  });

  it('have unique names and short lines in the region’s voice', () => {
    const names = new Set([...TERRACE_TRAINERS.map((t) => t.name), ...TERRACE_ENTRANT_NAMES]);
    for (const t of TERRACE_HARD_ROUTE_DEFS) {
      expect(names.has(t.name), t.name).toBe(false);
      names.add(t.name);
      const lines = [...t.intro, ...t.defeat, ...(t.after ?? [])];
      for (const l of lines) expect([...l].length, `${t.id}: ${l}`).toBeLessThanOrEqual(75);
      expect(lintScriptTone([{ cmd: 'say', lines }], { banned: STORY_BANNED_WORDS }), t.id).toEqual([]);
    }
  });
});
