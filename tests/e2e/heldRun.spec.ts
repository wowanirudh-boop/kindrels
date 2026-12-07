import { expect, test } from '@playwright/test';
import { frames, openGame } from './helpers';

// A held Run survives scene changes: key state belongs to the window-level input service, not
// to a scene (prototype bug; unit-tested in src/platform/input/heldRun.test.ts).
test('a held Run survives ten scene restarts', async ({ page }) => {
  await openGame(page);
  await page.keyboard.down('Shift');
  expect(await page.evaluate(() => window.__kindrels?.held('run'))).toBe(true);
  for (let i = 0; i < 10; i++) {
    const key = await page.evaluate(() => window.__kindrels?.restartScene());
    expect(key).toBe('boot');
    await frames(page, 3);
    expect(await page.evaluate(() => window.__kindrels?.held('run'))).toBe(true);
  }
  await page.keyboard.up('Shift');
  expect(await page.evaluate(() => window.__kindrels?.held('run'))).toBe(false);
});

test('a held Run is released when the window loses focus', async ({ page }) => {
  await openGame(page);
  await page.keyboard.down('Shift');
  expect(await page.evaluate(() => window.__kindrels?.held('run'))).toBe(true);
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  expect(await page.evaluate(() => window.__kindrels?.held('run'))).toBe(false);
  await page.keyboard.up('Shift');
});
