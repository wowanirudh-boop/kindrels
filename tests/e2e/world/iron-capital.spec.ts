/**
 * The Iron Capital in the browser (track R7): one test, desktop only. It teleports into every
 * area of the region (`?scene=slice&area=<id>&quiet=1`) and checks that the world scene starts in
 * that area with no page error. Reachability is proven by the unit-level simulation
 * (`tests/sim/world/iron-capital.test.ts`), not by walking.
 */
import { expect, test } from '@playwright/test';
import { IRON_CAPITAL_AREAS } from '../../../content/regions/iron-capital/region';

test('every Iron Capital area renders with no page errors', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'the area tour runs once, on desktop');
  test.setTimeout(240_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  for (const id of IRON_CAPITAL_AREAS) {
    await page.goto(`/?scene=slice&quiet=1&area=${id}`);
    await page.waitForFunction(
      (want) => window.__kindrelsWorld?.state().areaId === want && !!window.__kindrelsWorldSystems,
      id,
      { timeout: 30_000 },
    );
    expect(await page.evaluate(() => window.__kindrelsWorld?.state().areaId), id).toBe(id);
  }
  expect(errors).toEqual([]);
});
