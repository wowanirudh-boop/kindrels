/**
 * Owner decision v0.74: the three advanced regions field eight at every hall; the ladder below is
 * for the five standard regions.
 *
 * Owner decision v0.72 (GDD §17, 2026-12-09): within each region, in the region's hall order
 * (`RegionDef.hallIds`, never the order of `pack.halls`), hall masters field 3, 3, 6, 6, 8, 8
 * Kindrels, and every hall past the sixth fields eight (`hallMasterTeamSize`). Levels stay on the
 * approved ladder (no compensating level changes).
 *
 * One case per region. A region still resizing its masters is listed in `PINNED`, and its case
 * runs as `it.fails` (a known miss). **Each region track removes its own region from `PINNED`**
 * once its masters match the ladder. Vitest fails an `it.fails` that passes, so a region that is
 * done but still pinned turns red until its pin is removed.
 *
 * Two checks per master: the authored team has its position's size, and the team builder fields
 * exactly that many at k 1 on Normal (outside the eased first leg; see
 * planning/leaders-core/STATUS.md).
 *
 * Owner decision v0.76 (GDD §20): Hard and Master start the standard ladder higher (Hard 6, 6, 6, 6,
 * 8, 8; Master 8 at every hall; advanced regions 8 everywhere). The shared size check runs per
 * difficulty: on each one the authored team on that difficulty (`teamOnDifficulty`: the members
 * whose `difficulties` include it) has at least the size, and the
 * builder, given the size (`teamSizeDeps`), fields exactly that many. Regions whose masters do not
 * carry the extra members yet are pinned per difficulty in `PINNED_BY_DIFFICULTY` (it.fails);
 * **each region track removes its own pins** once it authors them.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../content/index';
import { bandFor } from '../../../src/contracts/bands';
import { DIFFICULTIES, type Difficulty } from '../../../src/contracts/trainer';
import { HALL_LEADER_TEAM_MAX, HALL_LEADER_TEAM_MIN, hallMasterTeamSize } from '../../../src/engine/halls';
import { buildNpcTeam, teamOnDifficulty } from '../../../src/engine/trainers';
import { hallMasterSizeOf, regionPacks, teamSizeDeps } from '../../../src/game/campaign/regions';

/** Regions whose masters do not match the ladder yet. Region tracks: remove yours when it passes. */
// iron-capital: v0.76 Hard and Master alternates are authored beside their Casual and Normal
// twins; the builder fields both until DIFFICULTY's milestone 1 reads `difficulties`. Unpin then.
// starwell: the same as Iron Capital; this case counts the authored list, and Starwell's masters
// list their Hard and Master members after the Normal team (the per-difficulty cases below pass).
const PINNED = new Set<string>(['iron-capital', 'starwell']);

const ctx = { k: 1, band: bandFor(1), difficulty: 'normal' as const, saveSeed: 1 };

describe('hall masters grow 3, 3, 6, 6, 8, 8 within each region (v0.72)', () => {
  it('the ladder', () => {
    expect([0, 1, 2, 3, 4, 5, 6, 7].map((p) => hallMasterTeamSize(p))).toEqual([3, 3, 6, 6, 8, 8, 8, 8]);
    expect([0, 1, 2, 3, 4, 5, 6].map((p) => hallMasterTeamSize(p, 'advanced'))).toEqual([
      8, 8, 8, 8, 8, 8, 8,
    ]);
    expect(HALL_LEADER_TEAM_MIN).toBe(3);
    expect(HALL_LEADER_TEAM_MAX).toBe(8);
  });

  for (const pack of regionPacks().values()) {
    const check = PINNED.has(pack.id) ? it.fails : it;
    check(`${pack.id}: each hall master fields its position's size, in hall order`, () => {
      const wrong: string[] = [];
      const order = pack.def.hallIds;
      expect(order.length, `${pack.id} hall order`).toBe(pack.halls.length);
      for (const [pos, hallId] of order.entries()) {
        const h = pack.halls.find((x) => x.id === hallId);
        if (!h) throw new Error(`${pack.id}: hall ${hallId} in the order but not defined`);
        const master = pack.trainers.find((t) => t.id === h.hallMasterId);
        if (!master) throw new Error(`${h.id}: no master ${h.hallMasterId}`);
        const want = hallMasterTeamSize(pos, pack.def.tier);
        const authored = master.team.members.length;
        const built = buildNpcTeam(master, ctx, { db: CONTENT }).kindrels.length;
        if (authored !== want || built !== want)
          wrong.push(`hall ${pos + 1} ${master.id}: wants ${want}, ${authored} authored, ${built} built`);
      }
      expect(wrong).toEqual([]);
    });
  }

  it('adding members to a master changes no member’s level (the approved ladder)', () => {
    const masters = [...regionPacks().values()].flatMap((p) =>
      p.halls
        .map((h) => p.trainers.find((t) => t.id === h.hallMasterId))
        .filter((t) => t !== undefined && teamOnDifficulty(t, 'normal').length >= 6),
    );
    expect(masters.length).toBeGreaterThan(0);
    for (const m of masters) {
      if (!m) continue;
      const all = buildNpcTeam(m, ctx, { db: CONTENT }).kindrels;
      // The Normal team (v0.76: Hard- and Master-only members come after it and are not fielded here).
      const normal = teamOnDifficulty(m, 'normal');
      const three = buildNpcTeam({ ...m, team: { ...m.team, members: normal.slice(0, 3) } }, ctx, {
        db: CONTENT,
      }).kindrels;
      expect(all, m.id).toHaveLength(normal.length);
      const byForm = (ks: typeof all) => new Map(ks.map((x) => [x.formId as string, x.level]));
      const lvAll = byForm(all);
      for (const [form, level] of byForm(three)) expect(lvAll.get(form), `${m.id} ${form}`).toBe(level);
    }
  });

  it('every pinned region exists', () => {
    for (const r of PINNED) expect(regionPacks().has(r as never), r).toBe(true);
  });
});

/**
 * Regions whose masters do not yet carry the Hard and Master members (v0.76), per difficulty.
 * Region tracks: remove your region from a difficulty once its case passes there.
 */
const PINNED_BY_DIFFICULTY: Readonly<Record<Difficulty, ReadonlySet<string>>> = {
  casual: new Set([]),
  normal: new Set([]),
  hard: new Set(['tidewater', 'terrace', 'fjord', 'canopy']),
  master: new Set(['tidewater', 'terrace', 'fjord', 'canopy']),
};

describe('hall master sizes per difficulty (v0.76)', () => {
  it('the ladders', () => {
    const ladder = (d: Difficulty, tier: 'standard' | 'advanced' = 'standard') =>
      [0, 1, 2, 3, 4, 5, 6].map((p) => hallMasterTeamSize(p, tier, d));
    expect(ladder('casual')).toEqual([3, 3, 6, 6, 8, 8, 8]);
    expect(ladder('normal')).toEqual([3, 3, 6, 6, 8, 8, 8]);
    expect(ladder('hard')).toEqual([6, 6, 6, 6, 8, 8, 8]);
    expect(ladder('master')).toEqual([8, 8, 8, 8, 8, 8, 8]);
    for (const d of DIFFICULTIES) expect(ladder(d, 'advanced')).toEqual([8, 8, 8, 8, 8, 8, 8]);
    // The default difficulty is Normal's ladder.
    expect(hallMasterTeamSize(0)).toBe(hallMasterTeamSize(0, 'standard', 'normal'));
  });

  for (const difficulty of DIFFICULTIES)
    for (const pack of regionPacks().values()) {
      const check = PINNED_BY_DIFFICULTY[difficulty].has(pack.id) ? it.fails : it;
      check(`${difficulty} ${pack.id}: each master has at least its size and fields exactly it`, () => {
        const c = { k: 1, band: bandFor(1), difficulty, saveSeed: 1 };
        const wrong: string[] = [];
        for (const [pos, hallId] of pack.def.hallIds.entries()) {
          const h = pack.halls.find((x) => x.id === hallId);
          const master = h ? pack.trainers.find((t) => t.id === h.hallMasterId) : undefined;
          if (!h || !master) throw new Error(`${pack.id}: hall ${hallId} or its master is missing`);
          const want = hallMasterTeamSize(pos, pack.def.tier, difficulty);
          expect(hallMasterSizeOf(master.id, difficulty), master.id).toBe(want);
          const authored = teamOnDifficulty(master, difficulty).length;
          const built = buildNpcTeam(master, c, { db: CONTENT, ...teamSizeDeps(master.id, difficulty) })
            .kindrels.length;
          if (authored < want || built !== want)
            wrong.push(`hall ${pos + 1} ${master.id}: wants ${want}, ${authored} authored, ${built} built`);
        }
        expect(wrong).toEqual([]);
      });
    }

  it('every pinned region exists', () => {
    for (const d of DIFFICULTIES)
      for (const r of PINNED_BY_DIFFICULTY[d]) expect(regionPacks().has(r as never), r).toBe(true);
  });
});
