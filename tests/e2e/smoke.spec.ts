import { expect, test } from '@playwright/test';
import { frames, openGame, pageErrors } from './helpers';

test('the game boots, fills the screen and draws without errors', async ({ page }) => {
  await openGame(page);
  await expect(page.locator('[data-title="new"]')).toBeVisible();
  expect(await page.evaluate(() => window.__kindrels?.scenes())).toContain('boot');
  const box = await page.locator('#game canvas').boundingBox();
  const vp = page.viewportSize();
  expect(box?.width).toBeGreaterThanOrEqual((vp?.width ?? 0) - 1);
  expect(box?.height).toBeGreaterThanOrEqual((vp?.height ?? 0) - 1);
  expect(
    await page.evaluate(async () => {
      await document.fonts.ready;
      return document.fonts.check('600 32px Fredoka');
    }),
  ).toBe(true);
  expect(pageErrors(page)).toEqual([]);
});

test('the test hook is absent without the flag', async ({ page }) => {
  await page.goto('/');
  await page.waitForSelector('#game canvas');
  await frames(page, 5);
  expect(await page.evaluate(() => window.__kindrels)).toBeUndefined();
});

test('a still screen renders identically twice (screenshots are stable)', async ({ page }, info) => {
  await openGame(page);
  await expect(page.locator('[data-title="new"]')).toBeVisible();
  await frames(page, 10);
  const a = await page.screenshot({ scale: 'css' });
  await frames(page, 10);
  const b = await page.screenshot({ scale: 'css' });
  await info.attach(`boot-${info.project.name}.png`, { body: a, contentType: 'image/png' });
  expect(b.equals(a)).toBe(true);
});
