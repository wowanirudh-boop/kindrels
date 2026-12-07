/**
 * Overworld characters (track C1): NPCs are drawn as characters facing their authored
 * direction, and one turns to face the player who talks to it. Desktop only.
 */
import { expect, test } from '@playwright/test';

test('an NPC turns to face the player who talks to it', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'runs once, on desktop');
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  // The Stiltmoor boatwright stands at (8, 18) facing up; the player starts beside it, to its left.
  await page.goto('/?scene=slice&quiet=1&area=stiltmoor&x=7&y=18');
  await page.waitForFunction(
    () => !!window.__kindrelsWorld?.state().areaId && !!window.__kindrelsSlice,
    null,
    {
      timeout: 30_000,
    },
  );
  await page.waitForFunction(() => window.__kindrelsWorld?.npcFacing('boatwright') === 'up', null, {
    timeout: 10_000,
  });
  // Face right (blocked by the boatwright, so the player only turns), then talk.
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(80);
  await page.keyboard.up('ArrowRight');
  await page.waitForFunction(() => window.__kindrelsWorld?.state().facing === 'right');
  expect(await page.evaluate(() => window.__kindrelsWorld?.state().x)).toBe(7);
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => window.__kindrelsWorld?.npcFacing('boatwright') === 'left', null, {
    timeout: 5_000,
  });
  expect(errors).toEqual([]);
});
