/**
 * The First Wilds in the browser (track R8): one desktop-only check that teleports into each
 * area (`?scene=slice&area=…`) and confirms it renders with no page errors. Reachability is
 * proved by the unit-level simulation in `tests/sim/world/first-wilds.test.ts`, not by walks.
 */
import { expect, test } from '@playwright/test';
import { FIRST_WILDS_ALL_AREAS } from '../../../content/regions/first-wilds/region';

test('every First Wilds area renders with no page errors', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'one desktop run is enough');
  test.setTimeout(240_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  for (const id of FIRST_WILDS_ALL_AREAS) {
    await page.goto(`/?scene=slice&quiet=1&area=${id}`);
    await page.waitForFunction(
      (want) => window.__kindrelsWorld?.state().areaId === want && !!window.__kindrelsWorldSystems,
      id,
      { timeout: 30_000 },
    );
    await page.waitForTimeout(150);
    expect(errors, id).toEqual([]);
  }
});
