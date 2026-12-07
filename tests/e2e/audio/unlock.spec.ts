import { expect, test } from '@playwright/test';
import { openGame, pageErrors } from '../helpers';

// Track A1: the title theme is wanted from the start, but nothing sounds until the first key or
// tap unlocks the audio port; after it, music starts without errors.
test('audio unlocks after the first key press and the title theme starts without errors', async ({
  page,
}, info) => {
  // `&audio=1`: browser checks are silent by default; this one runs the real engine.
  await openGame(page, '&audio=1');
  expect(await page.evaluate(() => window.__kindrels?.audioState())).toBe('locked');
  await expect.poll(() => page.evaluate(() => window.__kindrelsAudio?.theme())).toBe('title');
  if (info.project.name.startsWith('phone')) await page.touchscreen.tap(60, 60);
  else await page.keyboard.press('Space');
  await expect.poll(() => page.evaluate(() => window.__kindrels?.audioState())).toBe('unlocked');
  // Let the scheduler run a few ticks, then move focus through the title menu (menu sounds).
  await page.waitForTimeout(400);
  if (!info.project.name.startsWith('phone')) {
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
  }
  await page.waitForTimeout(300);
  const state = await page.evaluate(() => {
    const ctx = window.__kindrels?.audioState();
    return { ctx, theme: window.__kindrelsAudio?.theme(), playing: window.__kindrelsAudio?.playing() };
  });
  expect(state).toEqual({ ctx: 'unlocked', theme: 'title', playing: 'title' });
  expect(pageErrors(page)).toEqual([]);
});
