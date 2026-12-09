/**
 * Sky Shelf's Hard and Master content (track LEADERS-sky-shelf; owner decision GDD v0.76), live
 * since track DIFFICULTY's milestone 1: the stronger alternates on the leaders' teams and the Hard-
 * and Master-only route trainers. Placement, the catalog-and-stage validator and repetition on all
 * four difficulties are checked by the region's and the shared trainer tests; these add the
 * v0.76-specific rules.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../../content/index';
import {
  SKY_SHELF_DIFFICULTY_ALTERNATES,
  SKY_SHELF_HALLS,
  SKY_SHELF_HARD_ROUTE_DEFS,
  SKY_SHELF_HARD_ROUTE_HALL,
  SKY_SHELF_TRAINERS,
} from '../../../../content/regions/sky-shelf/trainers';
import { DIFFICULTIES, type Difficulty, type TrainerDef } from '../../../../src/contracts/trainer';
import { teamOnDifficulty } from '../../../../src/engine/trainers';
import { regionPack } from '../../../../src/game/campaign/regions';
import { CATALOG_FORMS, REGION_ID } from './fixture';
import { leaderTeam, SKY_SHELF_K } from './skillGap';

const BY_ID = new Map(SKY_SHELF_TRAINERS.map((t) => [t.id as string, t]));

/** The team a difficulty fields, without `difficulties`, so it can be built at Normal levels. */
function fieldedOn(t: TrainerDef, d: Difficulty): TrainerDef {
  const members = teamOnDifficulty(t, d).map((m) => {
    const { difficulties: _d, ...rest } = m;
    return rest;
  });
  const { difficulties: _t, ...def } = t;
  return { ...def, team: { ...t.team, members } };
}

/** Forms outside the catalog or legendary, and authored moves not learned at level. */
function kitProblems(t: TrainerDef): string[] {
  const out: string[] = [];
  const team = leaderTeam(t, SKY_SHELF_K, 'normal', 1);
  t.team.members.forEach((m, i) => {
    const k = team.kindrels[i];
    const form = k ? CONTENT.forms.get(k.formId) : undefined;
    if (!k || !form) {
      out.push(`${t.id} ${m.familyId}: not built`);
      return;
    }
    if (!CATALOG_FORMS.has(form.id)) out.push(`${t.id}: ${form.id} not in the catalog`);
    if (CONTENT.families.get(m.familyId)?.forms.some((f) => CONTENT.forms.get(f)?.legendary))
      out.push(`${t.id}: ${m.familyId} is legendary`);
    for (const mv of m.moves ?? []) {
      const at = form.learnset.find((l) => l.moveId === mv)?.level;
      if (at === undefined && !(form.npcExtras ?? []).includes(mv))
        out.push(`${t.id} ${form.id}: never learns ${mv}`);
      else if (at !== undefined && at > k.level)
        out.push(`${t.id} ${form.id}: ${mv} at ${at} > level ${k.level}`);
    }
  });
  return out;
}

describe('Sky Shelf on Hard and Master: stronger alternates', () => {
  const ids = Object.keys(SKY_SHELF_DIFFICULTY_ALTERNATES);

  it('pairs each alternate with the member it replaces, next to it, never on a plan member', () => {
    for (const id of ids) {
      const t = BY_ID.get(id) as TrainerDef;
      const alts = SKY_SHELF_DIFFICULTY_ALTERNATES[id] ?? [];
      expect(alts.length, id).toBeGreaterThanOrEqual(1);
      expect(alts.length, id).toBeLessThanOrEqual(3);
      const plan = t.plan;
      for (const a of alts) {
        const i = t.team.members.findIndex((m) => m.familyId === a.replaces);
        expect(i, `${id}: ${a.replaces}`).toBeGreaterThanOrEqual(0);
        const replaced = t.team.members[i];
        expect(replaced?.difficulties).toEqual(['casual', 'normal']);
        expect(t.team.members[i + 1]?.familyId).toBe(a.with.familyId);
        expect(t.team.members[i + 1]?.difficulties).toEqual(['hard', 'master']);
        expect(a.replaces).not.toBe(plan?.lead);
        expect((plan?.winCondition ?? []).map(String)).not.toContain(a.replaces);
        expect(
          (replaced?.moves ?? []).some((mv) => (plan?.keyMoves ?? []).includes(mv)),
          `${id}: ${a.replaces} carries a key move`,
        ).toBe(false);
      }
    }
  });

  it('fields the same team size on every difficulty; Casual and Normal field no alternate', () => {
    for (const id of ids) {
      const t = BY_ID.get(id) as TrainerDef;
      const normal = teamOnDifficulty(t, 'normal');
      const alternates = new Set(
        (SKY_SHELF_DIFFICULTY_ALTERNATES[id] ?? []).map((a) => a.with.familyId as string),
      );
      expect(
        normal.some((m) => alternates.has(m.familyId as string)),
        `${id}: an alternate on Normal`,
      ).toBe(false);
      for (const d of DIFFICULTIES) expect(teamOnDifficulty(t, d), `${id} ${d}`).toHaveLength(normal.length);
      expect(teamOnDifficulty(t, 'casual').map((m) => m.familyId)).toEqual(normal.map((m) => m.familyId));
    }
  });

  it('gives every alternate a catalog form and moves it learns at its level', () => {
    expect(ids.flatMap((id) => kitProblems(fieldedOn(BY_ID.get(id) as TrainerDef, 'hard')))).toEqual([]);
  });
});

describe('Sky Shelf on Hard and Master: Hard- and Master-only route trainers', () => {
  it('exist only on Hard and Master, are loaded with the region, and come before their hall', () => {
    const loaded = new Set(regionPack(REGION_ID)?.trainers.map((t) => t.id as string));
    const counts = { hardAndMaster: 0, masterOnly: 0 };
    let loneCount = 0;
    for (const t of SKY_SHELF_HARD_ROUTE_DEFS) {
      expect(['hard,master', 'master']).toContain(t.difficulties?.join(','));
      if (t.difficulties?.includes('hard')) counts.hardAndMaster++;
      else counts.masterOnly++;
      expect(loaded.has(t.id), t.id).toBe(true);
      // Three Kindrels each, except six Master-only lone trainers (one Kindrel, outside the overlap
      // rule) added when the Sky Shelf family pool ran out for three-family teams (integ-w38 d25e77b7).
      const lone = t.team.members.length === 1;
      expect(lone ? t.difficulties : t.team.members.length, t.id).toEqual(lone ? ['master'] : 3);
      if (lone) loneCount++;
      const hall = SKY_SHELF_HALLS.find((h) => h.id === SKY_SHELF_HARD_ROUTE_HALL[t.id]);
      const master = BY_ID.get(hall?.hallMasterId as string) as TrainerDef;
      expect(t.storyPos, t.id).toBeLessThan(hall?.storyPos ?? 0);
      expect(t.relLevel[1], `${t.id} under ${master.id}`).toBeLessThanOrEqual(master.relLevel[0]);
    }
    expect(counts).toEqual({ hardAndMaster: 14, masterOnly: 12 });
    expect(loneCount).toBe(6);
  });

  it('field catalog forms with the moves they learn', () => {
    expect(SKY_SHELF_HARD_ROUTE_DEFS.flatMap((t) => kitProblems(fieldedOn(t, 'master')))).toEqual([]);
  });

  it('leave Casual and Normal without them', () => {
    for (const t of SKY_SHELF_TRAINERS)
      if (t.difficulties)
        expect(
          t.difficulties.some((d) => d === 'casual' || d === 'normal'),
          t.id,
        ).toBe(false);
  });
});
