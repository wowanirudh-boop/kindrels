// Track CATALOG: the in-world Catalog opens on the regional catalog of the region the player is
// in (278 forms in Fjord, design document §12 v0.83), and its scope button switches to the national
// catalog (the 1148 catalog forms, plus any form outside the catalogs the player has met) and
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

test('catalog: opens on the current region, 278 forms, and switches to the national view', async ({
  page,
}) => {
  const errors = await start(page, '&region=fjord&spot=hub');
  expect(await page.evaluate(() => window.__kindrelsWorld?.state().areaId)).toBeTruthy();
  await openCatalog(page);

  // The Fjord Isles' own catalog: 278 forms, shown in full with "Show all forms".
  await expect(cat(page)).toHaveAttribute('data-scope', 'fjord');
  await expect(page.locator('.kr-cat-region')).toHaveAttribute('data-region', 'fjord');
  await expect(page.locator('.kr-cat-region')).toHaveAttribute('data-total', '278');
  await page.locator('[data-key="filter-showall"]').click();
  await expect(count(page)).toHaveAttribute('data-count', '278');

  // The national catalog: every catalog form (1148) plus the extras the player has met.
  const scope = page.locator('[data-key="filter-scope"]');
  await expect(scope).toContainText('National catalog');
  await scope.click();
  await expect(cat(page)).toHaveAttribute('data-scope', 'national');
  await expect(page.locator('.kr-cat-region')).toHaveCount(0);
  const total = Number(await page.locator('.kr-cat-totals').getAttribute('data-total'));
  expect(total).toBeGreaterThanOrEqual(1148);
  await expect(count(page)).toHaveAttribute('data-count', String(total));

  // And back to the region.
  await expect(scope).toContainText('Fjord');
  await scope.click();
  await expect(cat(page)).toHaveAttribute('data-scope', 'fjord');
  await expect(count(page)).toHaveAttribute('data-count', '278');
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-slice="catalog"]')).toBeVisible();
  expect(errors).toEqual([]);
});

test('catalog: on campus, outside every region, opens on the national view', async ({ page }) => {
  const errors = await start(page, '&start=campus,16,16&partner=puffwick');
  await openCatalog(page);
  await expect(cat(page)).toHaveAttribute('data-scope', 'national');
  await expect(page.locator('[data-key="filter-scope"]')).toHaveCount(0);
  // The 1148 catalog forms plus the campus partner, a pilot form outside the catalogs.
  await expect(page.locator('.kr-cat-totals')).toHaveAttribute('data-total', '1149');
  await expect(page.locator('.kr-cat-totals')).toHaveAttribute('data-caught', /^[1-9]/);
  expect(errors).toEqual([]);
});

// The Family filter (ui-ux §3.5): it offers only families the player has met, shows a chosen
// family whole, and a known form's detail page opens its family. On the 800-form fixture.
test('catalog: the Family filter lists met families and shows one family', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto('/?test=1&scene=shell&screen=catalog');
  await page.locator('.kr-cat-list').waitFor();
  await frames(page, 3);
  const all = Number(await count(page).getAttribute('data-count'));

  await page.locator('[data-key="filter-family"]').click();
  const opts = page.locator('.kr-dialog .kr-cat-pick__opts [data-key^="opt-"]');
  await expect(opts.first()).toHaveAttribute('data-key', 'opt-all');
  expect(await opts.count()).toBeGreaterThan(1);
  const choice = opts.nth(1);
  const name = ((await choice.textContent()) ?? '').split(' family')[0]?.trim() ?? '';
  expect(name.length).toBeGreaterThan(0);
  await choice.click();
  await expect(cat(page)).not.toHaveAttribute('data-family', 'all');
  await expect(page.locator('[data-key="filter-family"]')).toContainText(name);
  const n = Number(await count(page).getAttribute('data-count'));
  expect(n).toBeGreaterThanOrEqual(1);
  expect(n).toBeLessThanOrEqual(3);
  await expect(page.locator('.kr-cat-row__body', { hasText: name }).first()).toBeVisible();

  // Back to every family.
  await page.locator('[data-key="filter-family"]').click();
  await page.locator('.kr-dialog [data-key="opt-all"]').click();
  await expect(cat(page)).toHaveAttribute('data-family', 'all');
  await expect(count(page)).toHaveAttribute('data-count', String(all));

  // A caught form's detail page opens its family.
  await page.locator('.kr-cat-row__body[data-status="caught"]').first().click();
  await expect(page.locator('.kr-cat-detail')).toBeVisible();
  await page.locator('[data-key="show-family"]').click();
  await expect(page.locator('.kr-cat-list')).toBeVisible();
  await expect(cat(page)).not.toHaveAttribute('data-family', 'all');
  const m = Number(await count(page).getAttribute('data-count'));
  expect(m).toBeGreaterThanOrEqual(1);
  expect(m).toBeLessThanOrEqual(3);
  expect(errors).toEqual([]);
});

test('catalog: in the game, the Family filter offers the partner and shows its line', async ({ page }) => {
  const errors = await start(page, '&start=campus,16,16&partner=puffwick');
  await openCatalog(page);
  await page.locator('[data-key="filter-family"]').click();
  await expect(page.locator('.kr-dialog [data-key="opt-puffwick"]')).toContainText('Puffwick');
  await page.locator('.kr-dialog [data-key="opt-puffwick"]').click();
  await expect(cat(page)).toHaveAttribute('data-family', 'puffwick');
  await expect(page.locator('.kr-cat-row__body', { hasText: 'Puffwick' }).first()).toBeVisible();
  expect(errors).toEqual([]);
});
