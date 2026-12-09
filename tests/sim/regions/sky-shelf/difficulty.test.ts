/**
 * Sky Shelf's staged Hard and Master content (track LEADERS-sky-shelf; owner decision GDD v0.76):
 * the stronger alternates and the Hard-only route trainers in `trainers/difficulty.ts`. Until track
 * DIFFICULTY's milestone 1 the engine ignores `difficulties`, so the content is staged; these checks
 * hold it to the same rules as fielded content, and check that Casual and Normal are untouched.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../../content/index';
import {
  SKY_SHELF_HALLS,
  SKY_SHELF_TRAINER_PLACEMENTS,
  SKY_SHELF_TRAINERS,
} from '../../../../content/regions/sky-shelf/trainers';
// Staged: imported directly, as the region's trainers index does not export it yet.
import {
  membersOn,
  SKY_SHELF_DIFFICULTY_ALTERNATES,
  SKY_SHELF_HARD_ROUTE_DEFS,
  SKY_SHELF_HARD_ROUTE_HALL,
  SKY_SHELF_HARD_ROUTE_SPOTS,
  withDifficultyAlternates,
} from '../../../../content/regions/sky-shelf/trainers/difficulty';
import { DIFFICULTIES, type TrainerDef } from '../../../../src/contracts/trainer';
import { checkReachability, floodFill } from '../../../../src/engine/world/validate';
import { regionPacks } from '../../../../src/game/campaign/regions';
import { FAMILY_TRAINER_CAP, TEAM_OVERLAP_FLAG, teamOverlap } from '../../trainers/repetition';
import { REPETITION_BASELINE } from '../../trainers/repetitionBaseline';
import { areasWithTrainers, CATALOG_FORMS, REGION, REGION_ID } from './fixture';
import { leaderTeam, SKY_SHELF_K } from './skillGap';

const BY_ID = new Map(SKY_SHELF_TRAINERS.map((t) => [t.id as string, t]));

/**
 * A leader as Hard fields it: alternates applied, then the Hard members, without their
 * `difficulties` (the team builder filters by them since track DIFFICULTY, and `kitProblems`
 * builds this team at Normal levels).
 */
function onHard(t: TrainerDef): TrainerDef {
  const members = membersOn(withDifficultyAlternates(t.id, t.team.members), 'hard').map((m) => {
    const { difficulties: _d, ...rest } = m;
    return rest;
  });
  return { ...t, team: { ...t.team, members } };
}

/** Problems with a built team: forms outside the catalog or legendary, moves not learned at level. */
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
    const fam = CONTENT.families.get(m.familyId);
    if (fam?.forms.some((f) => CONTENT.forms.get(f)?.legendary))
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

describe('Sky Shelf on Hard and Master: stronger alternates (staged)', () => {
  const ids = Object.keys(SKY_SHELF_DIFFICULTY_ALTERNATES);

  it('swaps only non-plan members, one to three per leader, for a family the team does not field', () => {
    for (const id of ids) {
      const t = BY_ID.get(id) as TrainerDef;
      expect(t, id).toBeDefined();
      const alts = SKY_SHELF_DIFFICULTY_ALTERNATES[id] ?? [];
      expect(alts.length).toBeGreaterThanOrEqual(1);
      expect(alts.length).toBeLessThanOrEqual(3);
      const plan = t.plan;
      const keyHolders = new Set(
        t.team.members
          .filter((m) => (m.moves ?? []).some((mv) => (plan?.keyMoves ?? []).includes(mv)))
          .map((m) => m.familyId as string),
      );
      const fams = new Set(t.team.members.map((m) => m.familyId as string));
      for (const a of alts) {
        expect(fams.has(a.replaces), `${id}: ${a.replaces} is on the team`).toBe(true);
        expect(a.replaces, `${id}: the lead stays`).not.toBe(plan?.lead);
        expect((plan?.winCondition ?? []).map(String), `${id}: win condition stays`).not.toContain(
          a.replaces,
        );
        expect(keyHolders.has(a.replaces), `${id}: ${a.replaces} carries a key move`).toBe(false);
        expect(fams.has(a.with.familyId as string), `${id}: ${a.with.familyId} already fielded`).toBe(false);
      }
    }
  });

  it('fields the same team size on every difficulty, and Casual and Normal exactly the authored team', () => {
    for (const id of ids) {
      const t = BY_ID.get(id) as TrainerDef;
      const all = withDifficultyAlternates(id, t.team.members);
      for (const d of DIFFICULTIES)
        expect(membersOn(all, d), `${id} ${d}`).toHaveLength(t.team.members.length);
      for (const d of ['casual', 'normal'] as const)
        expect(membersOn(all, d).map((m) => m.familyId)).toEqual(t.team.members.map((m) => m.familyId));
    }
  });

  it('gives every alternate a catalog form and moves it learns at its level', () => {
    expect(ids.flatMap((id) => kitProblems(onHard(BY_ID.get(id) as TrainerDef)))).toEqual([]);
  });
});

describe('Sky Shelf on Hard and Master: Hard-only route trainers (staged)', () => {
  const placements = [...SKY_SHELF_TRAINER_PLACEMENTS, ...SKY_SHELF_HARD_ROUTE_SPOTS];

  it('exist only on Hard and Master, stay out of the region loader, and come before their hall', () => {
    const loaded = new Set(
      regionPacks()
        .get(REGION_ID)
        ?.trainers.map((t) => t.id as string),
    );
    for (const t of SKY_SHELF_HARD_ROUTE_DEFS) {
      expect(t.difficulties).toEqual(['hard', 'master']);
      expect(loaded.has(t.id), `${t.id} is staged, not loaded`).toBe(false);
      expect(t.team.members).toHaveLength(3);
      const hall = SKY_SHELF_HALLS.find((h) => h.id === SKY_SHELF_HARD_ROUTE_HALL[t.id]);
      expect(hall, t.id).toBeDefined();
      const master = BY_ID.get(hall?.hallMasterId as string) as TrainerDef;
      expect(t.storyPos, t.id).toBeLessThan(hall?.storyPos ?? 0);
      expect(t.relLevel[1], `${t.id} under ${master.id}`).toBeLessThanOrEqual(master.relLevel[0]);
    }
    for (const t of SKY_SHELF_TRAINERS) expect(t.difficulties, t.id).toBeUndefined();
  });

  it('field catalog forms with moves they learn', () => {
    expect(SKY_SHELF_HARD_ROUTE_DEFS.flatMap(kitProblems)).toEqual([]);
  });

  it('stand on free tiles the player reaches, and block nothing', () => {
    const { issues, areas } = areasWithTrainers(placements);
    expect(issues).toEqual([]);
    expect(checkReachability(REGION, areas).issues).toEqual([]);
    const hub = areas.get(REGION.hubArea);
    if (!hub) throw new Error('no hub');
    const reached = floodFill(
      { areaId: hub.meta.id, x: hub.spawn.x, y: hub.spawn.y },
      areas,
      new Set(REGION.travelItems.map((t) => t.capability)),
      (a) => a.meta.regionId === REGION_ID,
    );
    const tiles = new Set(
      SKY_SHELF_TRAINER_PLACEMENTS.flatMap((p) => ('x' in p ? [`${p.areaId}:${p.x},${p.y}`] : [])),
    );
    for (const p of SKY_SHELF_HARD_ROUTE_SPOTS) {
      if (!('x' in p)) continue;
      expect(tiles.has(`${p.areaId}:${p.x},${p.y}`), p.trainerId).toBe(false);
      const a = areas.get(p.areaId);
      if (!a) throw new Error(p.areaId);
      const set = reached.get(p.areaId);
      const near = [
        [0, 1],
        [0, -1],
        [1, 0],
        [-1, 0],
      ].some(([dx = 0, dy = 0]) => set?.has((p.y + dy) * a.width + p.x + dx));
      expect(near, p.trainerId).toBe(true);
    }
  });
});

describe('Sky Shelf on Hard: repetition rules hold', () => {
  it('keeps the region at or under its overlap baseline and every family under its cap', () => {
    const packs = [...regionPacks().values()];
    const hardSky = [
      ...SKY_SHELF_TRAINERS.map((t) => (SKY_SHELF_DIFFICULTY_ALTERNATES[t.id] ? onHard(t) : t)),
      ...SKY_SHELF_HARD_ROUTE_DEFS,
    ];
    const pack = packs.find((p) => p.id === REGION_ID);
    // The region's other trainers (story, trials) as loaded, the leaders on Hard, the Hard-only trainers.
    const others = (pack?.trainers ?? []).filter((t) => !BY_ID.has(t.id) && t.role !== 'rival');
    const sky = [...hardSky, ...others].filter((t) => t.role !== 'rival');
    const multi = sky.filter((t) => new Set(t.team.members.map((m) => m.familyId)).size >= 2);
    const flagged = multi.filter((a) => multi.some((b) => b !== a && teamOverlap(a, b) >= TEAM_OVERLAP_FLAG));
    const base = (REPETITION_BASELINE.overlapping as Record<string, number>)[REGION_ID] ?? 0;
    expect(flagged.length).toBeLessThanOrEqual(base);

    const uses = new Map<string, number>();
    const all = [...packs.filter((p) => p.id !== REGION_ID).flatMap((p) => p.trainers), ...sky].filter(
      (t) => t.role !== 'rival',
    );
    for (const t of all)
      for (const f of new Set(t.team.members.map((m) => m.familyId as string)))
        uses.set(f, (uses.get(f) ?? 0) + 1);
    const caps = (REPETITION_BASELINE as { overused?: Record<string, number> }).overused ?? {};
    const over = [...uses]
      .filter(([f, n]) => n > (caps[f] ?? FAMILY_TRAINER_CAP))
      .map(([f, n]) => `${f} ${n}`);
    expect(over).toEqual([]);
  });
});
