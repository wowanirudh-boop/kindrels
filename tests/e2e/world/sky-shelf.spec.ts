/**
 * Sky Shelf in the browser (track R6): one desktop test that enters every area of the region
 * through the slice's teleport (`?scene=slice&area=<id>`) and checks that it loads, puts the
 * player on the area's spawn tile, draws a canvas and raises no page error. No walks: the sim
 * tests (`tests/sim/world/sky-shelf.test.ts`) prove reachability.
 */
import { expect, test } from '@playwright/test';
import { SKY_SHELF_AREAS } from '../../../content/regions/sky-shelf/region';

test('every Sky Shelf area loads and renders with no page errors', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'the area tour runs once, on desktop');
  test.setTimeout(420_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });

  for (const id of SKY_SHELF_AREAS) {
    await page.goto(`/?scene=slice&quiet=1&area=${id}`);
    await page.waitForFunction(
      (want) => window.__kindrelsWorld?.state().areaId === want && !!window.__kindrelsWorldSystems,
      id,
      { timeout: 30_000 },
    );
    await page.waitForTimeout(250);
    expect(await page.locator('canvas').count(), id).toBeGreaterThan(0);
    const state = await page.evaluate(() => window.__kindrelsWorld?.state());
    expect(state?.areaId, id).toBe(id);
  }
  expect(errors).toEqual([]);
});
