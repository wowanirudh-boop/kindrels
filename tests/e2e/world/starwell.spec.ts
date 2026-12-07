/**
 * The Starwell Desert in the browser (track R3): one desktop-only check that teleports into
 * every area (`?scene=slice&area=…&quiet=1`) and checks that it renders and the player stands
 * in the right area, with no page errors. No walks: reachability is proved by the unit-level
 * simulation in `tests/sim/world/starwell.test.ts`.
 */
import { expect, test } from '@playwright/test';
import { STARWELL_AREAS } from '../../../content/regions/starwell/region';

test('every Starwell area loads and renders with no page errors', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'the area tour runs once, on desktop');
  test.setTimeout(120_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  for (const id of STARWELL_AREAS) {
    await page.goto(`/?scene=slice&quiet=1&area=${id}`);
    await page.waitForFunction(
      () => !!window.__kindrelsWorld?.state().areaId && !!window.__kindrelsSlice,
      null,
      { timeout: 30_000 },
    );
    const state = await page.evaluate(() => window.__kindrelsWorld?.state());
    expect(state?.areaId, id).toBe(id);
    expect(await page.locator('canvas').count(), id).toBeGreaterThan(0);
  }
  expect(errors).toEqual([]);
});
