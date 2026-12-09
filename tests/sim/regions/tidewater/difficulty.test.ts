/**
 * Tidewater's Hard and Master content (owner decision GDD v0.76; track LEADERS-tidewater). The
 * content is not live until the engine filters by difficulty (`TIDEWATER_DIFFICULTY_CONTENT_LIVE`),
 * so these checks apply it and filter it themselves, the way the contract says: a member or
 * trainer with `difficulties` exists only on those.
 */
import { describe, expect, it } from 'vitest';
import {
  ALTERNATE_FAMILIES,
  applyDifficultyContent,
  TIDEWATER_DIFFICULTY_CONTENT_LIVE,
  TIDEWATER_HALL_ORDER,
  TIDEWATER_HALLS,
  TIDEWATER_ROSTER_FAMILIES,
  TIDEWATER_TRAINER_PLACEMENTS,
  TIDEWATER_TRAINER_SPOTS,
  tidewaterHardTrainers,
} from '../../../../content/regions/tidewater/trainers';
import { TILE_FLAGS } from '../../../../src/contracts/area';
import { bandFor } from '../../../../src/contracts/bands';
import type { Difficulty, TrainerDef } from '../../../../src/contracts/trainer';
import { teachProblem } from '../../../../src/engine/progression/items/use';
import { buildNpcTeam } from '../../../../src/engine/trainers';
import { regionPacks } from '../../../../src/game/campaign/regions';
import { FAMILY_TRAINER_CAP, TEAM_OVERLAP_FLAG, teamOverlap } from '../../trainers/repetition';
import { REPETITION_BASELINE } from '../../trainers/repetitionBaseline';
import { AREAS, CONTENT } from './fixture';

const DIFFS: readonly Difficulty[] = ['casual', 'normal', 'hard', 'master'];

/** The trainer as a difficulty sees it (contract: members and trainers with `difficulties`). */
function on(def: TrainerDef, d: Difficulty): TrainerDef | null {
  if (def.difficulties && !def.difficulties.includes(d)) return null;
  const members = def.team.members
    .filter((m) => !m.difficulties || m.difficulties.includes(d))
    .map(({ difficulties: _d, ...m }) => m);
  return { ...def, team: { ...def.team, members } };
}

const HARD_TRAINERS = tidewaterHardTrainers();
const applied = [
  ...TIDEWATER_TRAINER_SPOTS.map(applyDifficultyContent),
  ...(TIDEWATER_DIFFICULTY_CONTENT_LIVE ? [] : HARD_TRAINERS),
].map((s) => s.def);
const authored = new Map(TIDEWATER_TRAINER_SPOTS.map((s) => [s.def.id as string, s.def]));
const masters = TIDEWATER_HALL_ORDER.map(
  (h) => TIDEWATER_HALLS.find((x) => x.id === h.hallId)?.hallMasterId as string,
);
const byId = new Map(applied.map((d) => [d.id as string, d]));
const LEADERS = [...masters, 'tidewater-teague', 'tidewater-champion-sallow'];

describe('Tidewater Hard and Master content (GDD v0.76)', () => {
  it('is not live until the engine filters by difficulty, and Casual and Normal see today’s teams', () => {
    if (!TIDEWATER_DIFFICULTY_CONTENT_LIVE)
      for (const s of TIDEWATER_TRAINER_SPOTS) expect(JSON.stringify(s.def)).not.toMatch(/"difficulties"/);
    for (const def of applied)
      for (const d of ['casual', 'normal'] as const) {
        const seen = on(def, d);
        const base = authored.get(def.id);
        if (!base) {
          expect(seen, `${def.id} exists only on Hard and Master`).toBeNull();
          continue;
        }
        const strip = (t: TrainerDef) => ({
          ...t,
          team: { ...t.team, members: t.team.members.map(({ difficulties: _d, ...m }) => m) },
        });
        expect(seen, `${def.id} on ${d}`).toEqual(strip(base));
      }
  });

  it('masters field 6, 6, 6, 6, 8, 8 on Hard and 8 on Master; the lieutenant and champion keep their size', () => {
    expect(masters.map((id) => on(byId.get(id) as TrainerDef, 'hard')?.team.members.length)).toEqual([
      6, 6, 6, 6, 8, 8,
    ]);
    expect(masters.map((id) => on(byId.get(id) as TrainerDef, 'master')?.team.members.length)).toEqual([
      8, 8, 8, 8, 8, 8,
    ]);
    for (const id of ['tidewater-teague', 'tidewater-champion-sallow'])
      for (const d of DIFFS)
        expect(on(byId.get(id) as TrainerDef, d)?.team.members.length).toBe(
          authored.get(id)?.team.members.length,
        );
  });

  it('every leader has one to three stronger alternates of the same type, never a plan member', () => {
    for (const id of LEADERS) {
      const fams = ALTERNATE_FAMILIES[id] ?? [];
      expect(fams.length, id).toBeGreaterThanOrEqual(1);
      expect(fams.length, id).toBeLessThanOrEqual(3);
      const plan = authored.get(id)?.plan;
      for (const f of fams) {
        expect(plan?.lead, `${id} ${f}`).not.toBe(f);
        expect(plan?.winCondition ?? [], `${id} ${f}`).not.toContain(f);
      }
      const easy = on(byId.get(id) as TrainerDef, 'normal')?.team.members ?? [];
      const hard = on(byId.get(id) as TrainerDef, 'hard')?.team.members ?? [];
      for (const [i, m] of easy.entries()) {
        if (!fams.includes(m.familyId)) continue;
        const alt = hard[i];
        const types = (f: string) => {
          const fam = CONTENT.families.get(f as never);
          return new Set(fam?.forms.flatMap((x) => [...(CONTENT.forms.get(x)?.types ?? [])]) ?? []);
        };
        const a = types(m.familyId);
        expect(
          [...types(alt?.familyId as string)].some((t) => a.has(t)),
          `${id}: ${m.familyId} → ${alt?.familyId}`,
        ).toBe(true);
      }
    }
  });

  it('builds every difficulty’s team, with authored moves the member could know at its level', () => {
    const problems: string[] = [];
    for (const def0 of applied)
      for (const d of DIFFS)
        for (const k of [0, 1, 4]) {
          const def = on(def0, d);
          if (!def) continue;
          const team = buildNpcTeam(
            def,
            { k, band: bandFor(k), difficulty: d, saveSeed: 3 },
            { db: CONTENT, firstLegCut: false },
          );
          for (const m of def.team.members) {
            if (!m.moves?.length || team.kitTier < 2) continue;
            const kin = team.kindrels.find((x) => CONTENT.forms.get(x.formId)?.familyId === m.familyId);
            const form = kin ? CONTENT.forms.get(kin.formId) : undefined;
            if (!kin || !form) continue;
            for (const id of m.moves) {
              const move = CONTENT.moves.get(id);
              const learned = form.learnset.some((l) => l.moveId === id && l.level <= kin.level);
              if (!move || (!learned && teachProblem(form, kin.level, move)))
                problems.push(`${def.id} ${d} k${k} ${kin.formId} L${kin.level}: ${id}`);
            }
          }
        }
    expect([...new Set(problems)]).toEqual([]);
  });

  it('places the Hard and Master trainers on open, free tiles, with catalog-safe families', () => {
    const blocked =
      TILE_FLAGS.SOLID |
      TILE_FLAGS.WATER |
      TILE_FLAGS.CLIMB |
      TILE_FLAGS.DIVE |
      TILE_FLAGS.STAIRS |
      TILE_FLAGS.BRIDGE |
      TILE_FLAGS.LEDGE_N |
      TILE_FLAGS.LEDGE_E |
      TILE_FLAGS.LEDGE_S |
      TILE_FLAGS.LEDGE_W;
    const safe = new Set<string>(TIDEWATER_ROSTER_FAMILIES);
    for (const s of HARD_TRAINERS) {
      expect(s.def.difficulties).toEqual(['hard', 'master']);
      expect(s.def.team.members).toHaveLength(3);
      for (const m of s.def.team.members)
        expect(safe.has(m.familyId), `${s.def.id} ${m.familyId}`).toBe(true);
      const at = s.at;
      if (!at) throw new Error(`${s.def.id} has no placement`);
      const a = AREAS.get(at.areaId);
      if (!a) throw new Error(`no area ${at.areaId}`);
      expect((a.flags[at.y * a.width + at.x] ?? 0) & blocked, s.def.id).toBe(0);
      const taken = [
        ...a.objects.map((o) => `${o.x},${o.y}`),
        ...TIDEWATER_TRAINER_PLACEMENTS.filter((p) => p.areaId === at.areaId && p.trainerId !== s.def.id).map(
          (p) => `${p.x},${p.y}`,
        ),
      ];
      expect(taken, s.def.id).not.toContain(`${at.x},${at.y}`);
    }
  });

  it('keeps Tidewater within its repetition baseline and every family under its cap', () => {
    const own = applied.filter(
      (t) => t.role !== 'rival' && new Set(t.team.members.map((m) => m.familyId)).size >= 2,
    );
    const flagged = own.filter((a) =>
      own.some((b) => b.id !== a.id && teamOverlap(a, b) >= TEAM_OVERLAP_FLAG),
    );
    expect(flagged.length).toBeLessThanOrEqual(REPETITION_BASELINE.overlapping.tidewater as number);
    const uses = new Map<string, number>();
    for (const p of regionPacks().values()) {
      const ts = p.id === 'tidewater' ? applied : p.trainers;
      for (const t of ts.filter((x) => x.role !== 'rival'))
        for (const f of new Set(t.team.members.map((m) => m.familyId as string)))
          uses.set(f, (uses.get(f) ?? 0) + 1);
    }
    for (const [f, n] of uses)
      expect(n, f).toBeLessThanOrEqual(REPETITION_BASELINE.overused[f] ?? FAMILY_TRAINER_CAP);
  });
});
