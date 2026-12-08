/**
 * The Terrace Highlands in the browser (track R2): one desktop test that teleports into every
 * area (`?scene=slice&quiet=1&area=…`) and checks that the world scene renders it with no page
 * errors. Reachability is proven by the unit-level simulation (`tests/sim/world/terrace.test.ts`);
 * no walks here, to keep the e2e job short.
 */
import { expect, test } from '@playwright/test';
import { TERRACE_AREAS } from '../../../content/regions/terrace/region';
import { AREA as BARLEYGATE } from '../../../content/regions/terrace/world/barleygate.area';

test('every Terrace area renders with no page errors', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'the teleport tour runs once, on desktop');
  test.setTimeout(240_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  expect(TERRACE_AREAS[0]).toBe(BARLEYGATE.id);

  for (const id of TERRACE_AREAS) {
    await page.goto(`/?scene=slice&quiet=1&area=${id}`);
    await page.waitForFunction(
      (want) => window.__kindrelsWorld?.state().areaId === want && !!window.__kindrelsWorldSystems,
      id,
      { timeout: 30_000 },
    );
    await page.waitForTimeout(150);
    const st = await page.evaluate(() => window.__kindrelsWorld?.state() as unknown as { areaId: string });
    expect(st.areaId).toBe(id);
  }
  expect(errors).toEqual([]);
});
