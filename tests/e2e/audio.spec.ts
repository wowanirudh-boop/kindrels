import { expect, test } from '@playwright/test';
import { openGame } from './helpers';

// The audio port stays locked until the first user activation: a tap on a phone, a key on desktop.
test('audio unlocks on the first touch or key', async ({ page }, info) => {
  await openGame(page);
  expect(await page.evaluate(() => window.__kindrels?.audioState())).toBe('locked');
  if (info.project.name.startsWith('phone')) await page.touchscreen.tap(60, 60);
  else await page.keyboard.press('Space');
  await expect.poll(() => page.evaluate(() => window.__kindrels?.audioState())).toBe('unlocked');
});
