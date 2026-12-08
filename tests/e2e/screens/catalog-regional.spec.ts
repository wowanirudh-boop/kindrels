// Track CATALOG: the in-world Catalog opens on the regional catalog of the region the player is
// in (200 forms, design document §4 v0.50), and its scope button switches to the national
// catalog (the 800 catalog forms, plus any form outside the catalogs the player has met) and
// back. On campus, outside every region, it opens on the national catalog. Live game data, at
// the three viewports of the config.
import { expect, type Page, test } from '@playwright/test';
import { dismissMoments, frames } from '../helpers';

const SLOW = { timeout: 30_000 };

async function start(page: Page, query: string): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(`/?test=1&speed=0&seed=7${query}`);
  await page.locator('[data-title="new"]').click(SLOW);
  await page.waitForFunction(
    () => !!window.__kindrelsPlay && !!window.__kindrelsWorld?.state().areaId,
    null,
    SLOW,
  );
  await frames(page, 10);
  // Let any arrival scene finish.
  for (let i = 0; i < 60; i++) {
    const s = await page.evaluate(() => window.__kindrelsPlay?.state());
    if (!s?.busy) break;
    if (await dismissMoments(page)) continue;
    await page.keyboard.press('Enter');
    await page.waitForTimeout(150);
  }
  return errors;
}

async function openCatalog(page: Page): Promise<void> {
  await page.keyboard.press('KeyM');
  await page.locator('[data-slice="catalog"]').click();
  await expect(page.locator('.kr-cat-list, .kr-cat .kr-note').first()).toBeVisible();
}

const cat = (page: Page) => page.locator('.kr-cat[data-view="list"]');
const count = (page: Page) => page.locator('.kr-cat-count');

test('catalog: opens on the current region, 200 forms, and switches to the national view', async ({
  page,
}) => {
  const errors = await start(page, '&region=fjord&spot=hub');
  expect(await page.evaluate(() => window.__kindrelsWorld?.state().areaId)).toBeTruthy();
  await openCatalog(page);

  // The Fjord Isles' own catalog: 200 forms, shown in full with "Show all forms".
  await expect(cat(page)).toHaveAttribute('data-scope', 'fjord');
  await expect(page.locator('.kr-cat-region')).toHaveAttribute('data-region', 'fjord');
  await expect(page.locator('.kr-cat-region')).toHaveAttribute('data-total', '200');
  await page.locator('[data-key="filter-showall"]').click();
  await expect(count(page)).toHaveAttribute('data-count', '200');

  // The national catalog: every catalog form (800) plus the extras the player has met.
  const scope = page.locator('[data-key="filter-scope"]');
  await expect(scope).toContainText('National catalog');
  await scope.click();
  await expect(cat(page)).toHaveAttribute('data-scope', 'national');
  await expect(page.locator('.kr-cat-region')).toHaveCount(0);
  const total = Number(await page.locator('.kr-cat-totals').getAttribute('data-total'));
  expect(total).toBeGreaterThanOrEqual(800);
  await expect(count(page)).toHaveAttribute('data-count', String(total));

  // And back to the region.
  await expect(scope).toContainText('Fjord');
  await scope.click();
  await expect(cat(page)).toHaveAttribute('data-scope', 'fjord');
  await expect(count(page)).toHaveAttribute('data-count', '200');
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-slice="catalog"]')).toBeVisible();
  expect(errors).toEqual([]);
});

test('catalog: on campus, outside every region, opens on the national view', async ({ page }) => {
  const errors = await start(page, '&start=campus,16,16&partner=puffwick');
  await openCatalog(page);
  await expect(cat(page)).toHaveAttribute('data-scope', 'national');
  await expect(page.locator('[data-key="filter-scope"]')).toHaveCount(0);
  // The 800 catalog forms plus the campus partner, a pilot form outside the catalogs.
  await expect(page.locator('.kr-cat-totals')).toHaveAttribute('data-total', /^8\d\d$/);
  await expect(page.locator('.kr-cat-totals')).toHaveAttribute('data-caught', /^[1-9]/);
  expect(errors).toEqual([]);
});
