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

/**
 * The region intro (track ENTRY-first-wilds) in the real game: a new game inside the region,
 * then a walk east into Emberroot and back. Entering Wayhearth plays the title card and the
 * gate warden's boxes once; entering again plays nothing.
 */
test('entering Wayhearth plays the region intro once', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'one desktop run is enough');
  test.setTimeout(120_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/?test=1&seed=7&region=first-wilds&k=7');
  await page.locator('[data-title="new"]').click({ timeout: 30_000 });
  await page.waitForFunction(() => window.__kindrelsWorld?.state().areaId === 'wayhearth', null, {
    timeout: 30_000,
  });
  const busy = () => page.evaluate(() => !!window.__kindrelsPlay?.state()?.busy);
  /** Presses Enter through dialogue until nothing runs; returns the text seen. */
  const settle = async (): Promise<string> => {
    let seen = '';
    for (let i = 0; i < 60 && (await busy()); i++) {
      seen += await page.evaluate(() => document.body.textContent ?? '');
      await page.keyboard.press('Enter');
      await page.waitForTimeout(250);
    }
    return seen;
  };
  const walkTo = async (key: string, areaId: string) => {
    await page.keyboard.down(key);
    await page.waitForFunction((want) => window.__kindrelsWorld?.state().areaId === want, areaId, {
      timeout: 30_000,
    });
    await page.keyboard.up(key);
    await page.waitForTimeout(400);
  };
  await walkTo('ArrowRight', 'emberroot');
  await settle();
  await walkTo('ArrowLeft', 'wayhearth');
  const intro = await settle();
  expect(intro).toContain('THE FIRST WILDS');
  expect(intro).toContain('Gate warden Odile');
  expect(intro).toContain('Head east to Emberroot');
  const flags = await page.evaluate(() => window.__kindrelsStory?.state().flags ?? {});
  expect(flags['first-wilds-intro-seen']).toBe(true);
  await walkTo('ArrowRight', 'emberroot');
  await settle();
  await walkTo('ArrowLeft', 'wayhearth');
  expect(await busy()).toBe(false);
  expect(errors).toEqual([]);
});
