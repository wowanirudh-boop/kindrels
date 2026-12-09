/**
 * The Canopy Ruins in the browser (track R5): teleport into each area (`?scene=slice&area=…`) and
 * check that it renders with no page errors. Reachability is proved by the sim test
 * (`tests/sim/world/canopy.test.ts`); no walking here, so the e2e job stays short. Desktop only.
 */
import { expect, test } from '@playwright/test';
import {
  CANOPY_AREAS,
  CANOPY_HALL_AREAS,
  CANOPY_HOME_AREAS,
  CANOPY_SERVICE_AREAS,
} from '../../../content/regions/canopy/region';

test('every Canopy Ruins area opens and renders without page errors', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'the area tour runs once, on desktop');
  test.setTimeout(300_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  for (const id of [...CANOPY_AREAS, ...CANOPY_SERVICE_AREAS, ...CANOPY_HOME_AREAS, ...CANOPY_HALL_AREAS]) {
    await page.goto(`/?scene=slice&quiet=1&area=${id}`);
    await page.waitForFunction(
      (want) => window.__kindrelsWorld?.state().areaId === want && !!window.__kindrelsSlice,
      id,
      { timeout: 30_000 },
    );
    // A few frames, so a render error would surface.
    await page.waitForTimeout(150);
    expect(await page.locator('canvas').count(), id).toBeGreaterThan(0);
    const world = await page.evaluate(() => window.__kindrelsSlice?.world());
    expect(world?.activeRegion, id).toBe('canopy');
  }
  expect(errors).toEqual([]);
});
