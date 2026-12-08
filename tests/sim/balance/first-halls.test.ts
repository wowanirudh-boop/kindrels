/**
 * Tidewater's and Canopy's first halls for a first-time player (track PERFBAL, integrator
 * ruling 3). With the regions' own starters (STARTERS-CORE) the naive player of curve1 won them
 * within two tries in 83% and 80% of runs (target 87–100%). Retuned at the hall first:
 * - Tidewater (Stiltmoor Hall): master 190–200 → 170–180, juniors 30 lower, and Osk's Folihop
 *   (Air/Grass, a hard counter to the Grass starter Elmsprig) replaced by Langlet (Water): 100%.
 * - Canopy (Rootfall Hall): master 130–150 → 110–130, juniors to 75–105: 90%. The region's rule
 *   that a master tops the trainers before it also moved the trail's two top route trainers
 *   (Nightwalker, Scholar) to 80–105.
 */
import { describe, expect, it } from 'vitest';
import type { RegionId } from '../../../src/contracts/ids';
import { deriveSeed, fnv1a32 } from '../../../src/engine/rng';
import { regionPacks } from '../../../src/game/campaign/regions';
import { starterTrio } from '../../../tools/balance/early';
import { naiveLeg } from '../../../tools/balance/naive';

const RUNS_PER_STARTER = 20;
/** curve1's target for a first hall: won within 2 tries in 87–100% of runs. */
const TARGET = 0.87;

function winRate(region: RegionId): number {
  let won = 0;
  let runs = 0;
  for (const starter of starterTrio(region))
    for (let r = 0; r < RUNS_PER_STARTER; r++) {
      const run = naiveLeg(region, starter, 'leg', deriveSeed(2026, fnv1a32(`${region}:${starter}`) + r));
      runs++;
      if (run.hallTry > 0) won++;
    }
  return won / runs;
}

describe('first halls in the target band (naive first-time player, k = 0)', () => {
  for (const region of ['tidewater', 'canopy'] as RegionId[])
    it(`${region}: won within 2 tries in at least ${TARGET * 100}% of runs`, () => {
      expect(winRate(region)).toBeGreaterThanOrEqual(TARGET);
    }, 120_000);

  it('the retuned levels and team hold', () => {
    const all = [...regionPacks().values()].flatMap((p) => p.trainers);
    const t = (id: string) => all.find((x) => x.id === id);
    expect(t('tidewater-master-garrow')?.relLevel).toEqual([170, 180]);
    expect(
      t('tidewater-hall1-osk')
        ?.team.members.map((m) => JSON.stringify(m))
        .join(' '),
    ).not.toMatch(/folihop/);
    expect(t('canopy-hall-rootfall-master')?.relLevel).toEqual([110, 130]);
  });
});
