/**
 * The veteran test start (track veteran-start; test builds only) in the browser: Iron Capital
 * at k = 6 from a veteran save (`&veteran=1`): the title's New game drops the player at the
 * region's hub with a full grown party, storage, marks and a bag; any arrival dialogue is
 * pressed through and the player is left free in the world, with no page errors. All three
 * projects: the phone layouts open the same save.
 */
import { expect, type Page, test } from '@playwright/test';
import { dismissMoments, frames } from '../helpers';

const SLOW = { timeout: 30_000 };

const play = (page: Page) => page.evaluate(() => window.__kindrelsPlay?.state());

test('a veteran start in Iron Capital reaches the free world', async ({ page }) => {
  test.setTimeout(120_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/?test=1&speed=0&seed=3&region=iron-capital&veteran=1');
  await page.locator('[data-title="new"]').click(SLOW);
  await page.waitForFunction(
    () => !!window.__kindrelsPlay && window.__kindrelsWorld?.state().areaId === 'cinder-gate',
    null,
    SLOW,
  );
  await frames(page, 10);

  // Press through any arrival dialogue until the player is free.
  for (let i = 0; i < 80; i++) {
    const s = await play(page);
    if (s && !s.busy && !s.inBattle) break;
    if (await dismissMoments(page)) continue;
    await page.keyboard.press('Enter');
    await page.waitForTimeout(200);
  }
  const s = await play(page);
  expect(s?.busy).toBe(false);
  expect(s?.inBattle).toBe(false);
  expect(s?.party).toHaveLength(6);
  expect(s?.stored).toBeGreaterThan(0);
  expect(s?.marks).toBeGreaterThan(1000);
  expect(Math.min(...(s?.party ?? []).map((m) => m.level))).toBeGreaterThan(200);
  expect(await page.evaluate(() => window.__kindrelsTestStart?.k)).toBe(6);
  expect(errors).toEqual([]);
});
