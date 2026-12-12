import { expect, type Page, test } from '@playwright/test';

async function holdRequest(page: Page, url: string | RegExp): Promise<() => void> {
  let release = () => {};
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(url, async (route) => {
    await held;
    await route.continue();
  });
  return release;
}

test('the opening keeps its backdrop until the complete title can take input', async ({ page }, info) => {
  // Hold the entry module, landscape and one portrait to see each stage without timed sleeps.
  const releaseEntry = await holdRequest(
    page,
    /\/(?:src\/game\/boot\/main\.ts|assets\/index-[^/]+\.js)(?:\?.*)?$/,
  );
  const releaseLandscape = await holdRequest(page, '**/art/title/horizons.webp');
  const releasePortrait = await holdRequest(page, '**/sprites/icons/puffwick.webp');

  const backdrop = page.locator('#title-backdrop');
  const loading = page.getByRole('status', { name: 'Loading' });
  const title = page.locator('.kr-title');
  const name = page.locator('.kr-title-art__name');
  const portraits = page.locator('.kr-title-art__crew img');
  const start = page.locator('[data-title="new"]');
  await page.goto('/?test=1', { waitUntil: 'commit' });
  await expect(backdrop).toBeVisible();
  await expect(loading).toBeVisible();
  await expect(title).toHaveCount(0);
  await page.screenshot({ path: info.outputPath('opening-first-frame.png') });

  const landscape = page.waitForResponse('**/art/title/horizons.webp');
  releaseLandscape();
  releaseEntry();
  expect((await landscape).ok()).toBe(true);
  await expect(title).toHaveAttribute('inert', '');
  await expect(loading).toBeVisible();
  await expect(name).toBeHidden();
  await expect(start).toBeHidden();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(start).not.toBeFocused();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.screenshot({ path: info.outputPath('opening-transition.png') });

  releasePortrait();
  await expect(start).toBeFocused();
  await expect(name).toBeVisible();
  await expect(loading).toHaveCount(0);
  await expect(backdrop).toBeVisible();
  expect(
    await portraits.evaluateAll((images) =>
      images.every((img) => (img as HTMLImageElement).naturalWidth > 0),
    ),
  ).toBe(true);
  await page.screenshot({ path: info.outputPath('opening-ready.png') });

  const viewport = page.viewportSize();
  if (viewport) await page.setViewportSize({ ...viewport, width: viewport.width - 20 });
  await expect(name).toBeVisible();
  await expect(start).toBeFocused();
  const options = page.locator('[data-title="options"]');
  if (info.project.name === 'desktop') {
    await page.keyboard.press('ArrowDown');
    await expect(options).toBeFocused();
    await page.keyboard.press('Enter');
  } else {
    await options.tap();
  }
  await expect(page.getByRole('dialog', { name: 'Options' })).toBeVisible();
});

test('a missing landscape still allows New game on first and repeat loads', async ({ page }, info) => {
  await page.route('**/art/title/horizons.webp', (route) => route.fulfill({ status: 404 }));
  await page.goto('/?scene=play&test=1');
  const start = page.locator('[data-title="new"]');
  await expect(start).toBeVisible();
  await expect(page.locator('#title-loading')).toBeHidden();
  await page.reload();
  await expect(start).toBeFocused();
  if (info.project.name === 'desktop') await page.keyboard.press('Enter');
  else await start.tap();
  await expect(page.getByRole('dialog')).toBeVisible();
});
