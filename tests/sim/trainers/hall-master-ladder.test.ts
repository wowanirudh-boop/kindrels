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
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../content/index';
import { bandFor } from '../../../src/contracts/bands';
import { HALL_LEADER_TEAM_MAX, HALL_LEADER_TEAM_MIN, hallMasterTeamSize } from '../../../src/engine/halls';
import { buildNpcTeam } from '../../../src/engine/trainers';
import { regionPacks } from '../../../src/game/campaign/regions';

/** Regions whose masters do not match the ladder yet. Region tracks: remove yours when it passes. */
// iron-capital: v0.76 Hard and Master alternates are authored beside their Casual and Normal
// twins; the builder fields both until DIFFICULTY's milestone 1 reads `difficulties`. Unpin then.
const PINNED = new Set<string>(['iron-capital']);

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
        .filter((t) => t !== undefined && t.team.members.length >= 6),
    );
    expect(masters.length).toBeGreaterThan(0);
    for (const m of masters) {
      if (!m) continue;
      const all = buildNpcTeam(m, ctx, { db: CONTENT }).kindrels;
      const three = buildNpcTeam({ ...m, team: { ...m.team, members: m.team.members.slice(0, 3) } }, ctx, {
        db: CONTENT,
      }).kindrels;
      expect(all, m.id).toHaveLength(m.team.members.length);
      const byForm = (ks: typeof all) => new Map(ks.map((x) => [x.formId as string, x.level]));
      const lvAll = byForm(all);
      for (const [form, level] of byForm(three)) expect(lvAll.get(form), `${m.id} ${form}`).toBe(level);
    }
  });

  it('every pinned region exists', () => {
    for (const r of PINNED) expect(regionPacks().has(r as never), r).toBe(true);
  });
});
