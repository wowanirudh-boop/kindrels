/**
 * Owner decision v0.71 (GDD §17, 2026-12-09): every hall master fields eight Kindrels, the same
 * eight as the player's party, on the approved level ladder (no compensating level changes).
 *
 * One case per region. A region still filling its masters is listed in `PINNED`, and its case
 * runs as `it.fails` (a known miss). **Each region track removes its own region from `PINNED`**
 * once its masters field eight. Vitest fails an `it.fails` that passes, so a region that is done
 * but still pinned turns red until its pin is removed.
 *
 * Two checks per master: the authored team has eight members, and the team builder fields all
 * eight at k = 1 on Normal (outside the eased first leg, which cuts any trainer to three at k = 0;
 * see planning/leaders-core/STATUS.md).
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../content/index';
import { bandFor } from '../../../src/contracts/bands';
import { HALL_MASTER_TEAM_SIZE } from '../../../src/engine/halls';
import { buildNpcTeam } from '../../../src/engine/trainers';
import { regionPacks } from '../../../src/game/campaign/regions';

/** Regions whose masters do not field eight yet. Region tracks: remove yours when it passes. */
const PINNED = new Set<string>([
  'tidewater',
  'terrace',
  'starwell',
  'canopy',
  'iron-capital',
  // GDD v0.72: First Wilds' masters field 3, 3, 6, 6, 8; pinned until this check uses the ladder.
  'first-wilds',
]);

describe('hall masters field eight (v0.71)', () => {
  for (const pack of regionPacks().values()) {
    const check = PINNED.has(pack.id) ? it.fails : it;
    check(`${pack.id}: every hall master fields ${HALL_MASTER_TEAM_SIZE}`, () => {
      const short: string[] = [];
      for (const h of pack.halls) {
        const master = pack.trainers.find((t) => t.id === h.hallMasterId);
        if (!master) throw new Error(`${h.id}: no master ${h.hallMasterId}`);
        const authored = master.team.members.length;
        const built = buildNpcTeam(
          master,
          { k: 1, band: bandFor(1), difficulty: 'normal', saveSeed: 1 },
          { db: CONTENT },
        ).kindrels.length;
        if (authored !== HALL_MASTER_TEAM_SIZE || built !== HALL_MASTER_TEAM_SIZE)
          short.push(`${master.id}: ${authored} authored, ${built} built`);
      }
      expect(short).toEqual([]);
    });
  }

  it('an eight-member master builds eight on the approved ladder, with no compensating level change', () => {
    const masters = [...regionPacks().values()].flatMap((p) =>
      p.halls
        .map((h) => p.trainers.find((t) => t.id === h.hallMasterId))
        .filter((t) => t !== undefined && t.team.members.length === HALL_MASTER_TEAM_SIZE),
    );
    expect(masters.length).toBeGreaterThan(0);
    for (const m of masters) {
      if (!m) continue;
      const ctx = { k: 1, band: bandFor(1), difficulty: 'normal' as const, saveSeed: 1 };
      const eight = buildNpcTeam(m, ctx, { db: CONTENT }).kindrels;
      const four = buildNpcTeam({ ...m, team: { ...m.team, members: m.team.members.slice(0, 4) } }, ctx, {
        db: CONTENT,
      }).kindrels;
      expect(eight, m.id).toHaveLength(HALL_MASTER_TEAM_SIZE);
      // Adding members changes no one's level: each of the first four has the same level either way.
      const byForm = (ks: typeof eight) => new Map(ks.map((x) => [x.formId as string, x.level]));
      const lv8 = byForm(eight);
      for (const [form, level] of byForm(four)) expect(lv8.get(form), `${m.id} ${form}`).toBe(level);
    }
  });

  it('every region is covered', () => {
    for (const r of PINNED) expect(regionPacks().has(r as never), r).toBe(true);
    expect(regionPacks().size).toBeGreaterThanOrEqual(8);
  });
});
