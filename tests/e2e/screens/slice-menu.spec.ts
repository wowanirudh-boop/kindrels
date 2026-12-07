// T26: the playable loop's menu opens the Catalog and the Map on live game data (a new game with
// a partner), and Back returns to the menu with the world still waiting underneath.
import { expect, test } from '@playwright/test';
import { frames } from '../helpers';

const SLOW = { timeout: 30_000 };

test('the slice menu opens the catalog and the map', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  // `partner=` skips chapter 0 and starts with that partner (the slice's test parameter).
  await page.goto('/?test=1&speed=0&seed=5&start=campus,16,16&partner=puffwick');
  await page.locator('[data-title="new"]').click(SLOW);
  await page.waitForFunction(
    () => !!window.__kindrelsPlay && !!window.__kindrelsWorld?.state().areaId,
    null,
    SLOW,
  );
  await frames(page, 10);

  await page.keyboard.press('KeyM');
  await page.locator('[data-slice="catalog"]').click();
  await expect(page.locator('.kr-cat-list')).toBeVisible();
  // The starter is caught.
  await expect(page.locator('.kr-cat-totals')).toHaveAttribute('data-caught', /^[1-9]/);
  expect(await page.evaluate(() => window.__kindrelsPlay?.menuOpen())).toBe(true);
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-slice="map"]')).toBeVisible();

  await page.locator('[data-slice="map"]').click();
  await expect(page.locator('.kr-map')).toBeVisible();
  // On campus the Map opens on the world view.
  await expect(page.locator('.kr-map-region')).toHaveCount(8);
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-slice="party"]')).toBeVisible();
  expect(errors).toEqual([]);
});
