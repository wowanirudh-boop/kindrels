/**
 * The Fjord Isles in the browser (track R4): one short desktop check that the slice scene
 * teleports into every Fjord area (`?scene=slice&area=<id>`) and renders it with no page
 * errors. Reachability is proved by the unit-level simulation in tests/sim/world/fjord.test.ts,
 * not by walking.
 */
import { expect, test } from '@playwright/test';
import { FJORD_AREAS } from '../../../content/regions/fjord/region';

test('every Fjord Isles area renders with no page errors', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'the area tour runs once, on desktop');
  test.setTimeout(240_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  for (const id of FJORD_AREAS) {
    await page.goto(`/?scene=slice&quiet=1&area=${id}`);
    await page.waitForFunction(
      (want) => window.__kindrelsWorld?.state().areaId === want && !!window.__kindrelsWorldSystems,
      id,
      { timeout: 30_000 },
    );
    // A few frames, so the first render of the area happens inside this check.
    await page.waitForTimeout(250);
    const state = await page.evaluate(() => window.__kindrelsWorld?.state());
    expect(state, id).toMatchObject({ areaId: id });
  }
  expect(errors).toEqual([]);
});
