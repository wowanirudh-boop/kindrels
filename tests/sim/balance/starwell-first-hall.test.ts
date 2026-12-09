/**
 * Starwell's first hall for a first-time player (track PERFBAL). With Starwell's own three
 * starters, the naive player of curve1 (`tools/balance/naive.ts`) won Canyonmouth Hall within
 * two tries in only 62% of runs (STARTERS-CORE, target 87–100%). The hall master's band moved
 * from 240–260 to 200–220 per mille, in line with the other regions' first halls: 92%.
 */
import { describe, expect, it } from 'vitest';
import { STARWELL_HALL_ORDER } from '../../../content/regions/starwell/trainers/progress';
import type { RegionId } from '../../../src/contracts/ids';
import { deriveSeed, fnv1a32 } from '../../../src/engine/rng';
import { starterTrio } from '../../../tools/balance/early';
import { firstLeg, naiveLeg } from '../../../tools/balance/naive';

const REGION = 'starwell' as RegionId;
const RUNS_PER_STARTER = 20;
/** curve1's target for a first hall: won within 2 tries in 87–100% of runs. */
const TARGET = 0.87;
/** Mean route losses per run allowed before the first hall (other regions: 1.3–4.4). */
const ROUTE_LOSSES_MAX = 4;

describe('Starwell first hall (naive first-time player, k = 0)', () => {
  it('sits in the same band as the other first halls', () => {
    const first = STARWELL_HALL_ORDER[0];
    expect(first.hall).toBe('canyonmouth');
    expect(first.band).toEqual([200, 220]);
  });

  it(`is won within 2 tries in at least ${TARGET * 100}% of runs, with fewer route losses`, () => {
    let won = 0;
    let runs = 0;
    let routeLosses = 0;
    for (const starter of starterTrio(REGION))
      for (let r = 0; r < RUNS_PER_STARTER; r++) {
        const run = naiveLeg(REGION, starter, 'leg', deriveSeed(2026, fnv1a32(`${REGION}:${starter}`) + r));
        runs++;
        routeLosses += run.routeLosses;
        if (run.hallTry > 0) won++;
      }
    expect(won / runs).toBeGreaterThanOrEqual(TARGET);
    // The route wall (PERFBAL v2): 4.8 losses per run before the dunes medic; the other regions
    // lose 1.3–4.4. At most 4 per run now.
    expect(routeLosses / runs).toBeLessThanOrEqual(ROUTE_LOSSES_MAX);
  }, 120_000);

  it('a camp medic on the Glass Dunes rests the team before the dunes trainers', () => {
    const { medicBefore } = firstLeg(REGION);
    for (const id of ['starwell-dunes-runner', 'starwell-dunes-sand-skier', 'starwell-dunes-oasis-angler'])
      expect(medicBefore.has(id), id).toBe(true);
    // Roadside healers elsewhere (GDD v0.73) change a region's first-leg numbers; each one is
    // listed here when it lands, so the change is reviewed. Fjord: the Pine Isles healer comes
    // before three first-leg trainers (integrator, integ-w37). Terrace: the Dustwind Plateau and
    // Icefall Pass healers share their areas with eight trainers, none of them on the first leg
    // (TOWNLIFE-terrace, planning/townlife-terrace/STATUS.md). Tidewater: the Fogreed Maze and
    // Cinderfen healers share their areas with five trainers (maze: Ash, Bree; Cinderfen: Hamid,
    // Corwen, Tess), none of them on the first leg (TOWNLIFE-tidewater, its STATUS.md).
    const expected: Partial<Record<RegionId, number>> = { tidewater: 5, terrace: 8, fjord: 3 };
    for (const [r, n] of Object.entries(expected) as [RegionId, number][])
      expect(firstLeg(r).medicBefore.size, r).toBe(n);
    // Outside Fjord, no roadside healer rests a first-leg trainer: the first leg's numbers do not move.
    for (const r of ['tidewater', 'terrace', 'canopy'] as RegionId[]) {
      const { route, medicBefore } = firstLeg(r);
      expect(
        route.filter((t) => medicBefore.has(t.id)).map((t) => t.id),
        r,
      ).toEqual([]);
    }
    // Canopy's roadside healer (owner decision v0.73) stands on Broadgrass Savanna, past the first
    // hall: she rests the team before the savanna trainers, and the first leg's numbers do not move.
    const canopy = firstLeg('canopy' as RegionId);
    expect([...canopy.medicBefore].sort()).toEqual([
      'canopy-savanna-burner',
      'canopy-savanna-herder',
      'canopy-savanna-kiteflyer',
      'canopy-savanna-wrestler',
    ]);
    for (const t of canopy.route) expect(canopy.medicBefore.has(t.id as string), t.id).toBe(false);
    const tidewater = firstLeg('tidewater' as RegionId);
    expect([...tidewater.medicBefore].sort()).toEqual([
      'tidewater-cinderfen-corwen',
      'tidewater-cinderfen-hamid',
      'tidewater-cinderfen-tess',
      'tidewater-maze-ash',
      'tidewater-maze-bree',
    ]);
    for (const t of tidewater.route) expect(tidewater.medicBefore.has(t.id as string), t.id).toBe(false);
  });
});
