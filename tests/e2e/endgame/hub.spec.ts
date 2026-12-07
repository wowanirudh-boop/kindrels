/**
 * The endgame hub in the game (track I7): `&endgame=1` builds a save after the epilogue and
 * opens the Atlas board. Its three sections are there (World Arena, rare expeditions, Horizon
 * Spire); an expedition starts and is left; the hub closes back to the world, and the menu's
 * Atlas board entry opens it again. Desktop only: the dialog is the UI kit's.
 */
import { expect, test } from '@playwright/test';
import { frames } from '../helpers';

const SLOW = { timeout: 30_000 };

test('the endgame hub opens from a generated save and from the menu', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'desktop only');
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto('/?test=1&speed=0&endgame=1');
  await page.locator('[data-title="new"]').click(SLOW);
  await page.waitForFunction(() => !!window.__kindrelsStory, null, SLOW);
  await frames(page, 10);

  const hub = page.locator('[data-endgame="hub"]');
  await expect(hub).toBeVisible(SLOW);
  const story = await page.evaluate(() => window.__kindrelsStory?.state());
  expect(story?.count).toBe(8);
  expect(story?.flags['hub-epilogue-done']).toBe(true);

  // Rare expeditions: the sites are open after the global championship; start one, then leave.
  const start = page.locator('[data-endgame="expedition-start"]').first();
  await expect(start).toBeVisible();
  await start.click();
  await expect(page.locator('[data-endgame="expedition-phase"]')).toBeVisible();
  await page.locator('[data-endgame="expedition-leave"]').click();
  await expect(page.locator('[data-endgame="expedition-start"]').first()).toBeVisible();

  // The Horizon Spire's record.
  await expect(page.locator('[data-endgame="spire-record"]')).toBeVisible();

  // Close, then reopen from the menu.
  await page.locator('[data-endgame="close"]').click();
  await expect(hub).toBeHidden();
  await page.waitForFunction(() => window.__kindrelsPlay?.state().busy === false, null, SLOW);
  await page.locator('[data-slice="menu"]').click();
  await page.getByRole('button', { name: 'Atlas board' }).click();
  await expect(page.locator('[data-endgame="hub"]')).toBeVisible(SLOW);
  expect(errors).toEqual([]);
});
