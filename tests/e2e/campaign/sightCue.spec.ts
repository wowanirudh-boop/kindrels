/**
 * The trainer sight cue (track FIX1; playtest human-1, issue 14): a trainer who spots the player
 * shows a "!" over its head, and the challenge waits a moment before its first line. Desktop
 * only: one region, one trainer (the battle itself is covered by regions.spec.ts).
 */
import { expect, type Page, test } from '@playwright/test';
import { frames } from '../helpers';

const SLOW = { timeout: 30_000 };
const play = (page: Page) => page.evaluate(() => window.__kindrelsPlay?.state());
const world = (page: Page) => page.evaluate(() => window.__kindrelsWorld?.state());

test('a trainer that spots the player shows "!" and pauses before its challenge', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'one trainer, on desktop');
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/?test=1&speed=0&seed=7&region=tidewater&spot=sight');
  await page.locator('[data-title="new"]').click(SLOW);
  await page.waitForFunction(() => window.__kindrelsWorld?.state().drawn === true, null, SLOW);
  await frames(page, 10);
  const t = await page.evaluate(() => window.__kindrelsTestStart);
  if (!t?.sight?.trainerId) throw new Error('no sight spot in Tidewater');
  const key = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' }[t.sight.facing];
  const before = await world(page);
  await page.keyboard.down(key);
  await expect
    .poll(async () => {
      const w = await world(page);
      return w?.x !== before?.x || w?.y !== before?.y || !!(await play(page))?.busy;
    }, SLOW)
    .toBe(true);
  await page.keyboard.up(key);
  // The "!" goes up over the trainer before any line is shown.
  await expect.poll(() => page.evaluate(() => window.__kindrelsWorld?.emotes().length), SLOW).toBe(1);
  const e = (await page.evaluate(() => window.__kindrelsWorld?.emotes()))?.[0];
  expect(e?.emote).toBe('!');
  expect(await page.locator('.kr-textbox').count()).toBe(0);
  await page.screenshot({ path: testInfo.outputPath('sight-cue.png') });
  // Then the trainer's challenge.
  await page.locator('.kr-textbox').waitFor(SLOW);
  expect((await play(page))?.inBattle).toBe(false);
  expect(errors).toEqual([]);
});
