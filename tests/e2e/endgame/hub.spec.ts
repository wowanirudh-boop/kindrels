/**
 * The endgame hub in the game (track I7): `&endgame=1` builds a save after the epilogue and
 * opens the Atlas board. Its sections are there (World Arena, rare expeditions, Horizon Spire);
 * an expedition starts (the player travels to its site), and the board, reopened from the menu's
 * Atlas board entry, leaves it. Desktop only: the dialog is the UI kit's.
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

  // The Horizon Spire's record.
  await expect(page.locator('[data-endgame="spire-record"]')).toBeVisible();

  // Rare expeditions: the sites are open after the global championship. Start takes the player
  // to the site (track ENDGAME's journey); the board, reopened from the menu, can leave it.
  const start = page.locator('[data-endgame="expedition-start"]').first();
  await expect(start).toBeVisible();
  await start.click();
  await expect(hub).toBeHidden(SLOW);
  await page.waitForFunction(() => window.__kindrelsPlay?.state().busy === false, null, SLOW);
  await page.locator('[data-slice="menu"]').click();
  await page.getByRole('button', { name: 'Atlas board' }).click();
  await expect(page.locator('[data-endgame="hub"]')).toBeVisible(SLOW);
  await expect(page.locator('[data-endgame="expedition-phase"]')).toBeVisible();
  await page.locator('[data-endgame="expedition-leave"]').click();
  await expect(page.locator('[data-endgame="expedition-start"]').first()).toBeVisible();
  expect(errors).toEqual([]);
});
