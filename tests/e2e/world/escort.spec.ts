/**
 * TOWNLIFE-CORE: an escort (`townlife.follow`) walks one tile behind the player, takes the tile
 * the player has just left, and goes with `townlife.unfollow`. Desktop only: game logic.
 */
import { expect, type Page, test } from '@playwright/test';
import { frames } from '../helpers';

const SLOW = { timeout: 30_000 };

const at = (page: Page): Promise<{ x: number; y: number }> =>
  page.evaluate(() => {
    const s = window.__kindrelsWorld?.state();
    return { x: Number(s?.x ?? -1), y: Number(s?.y ?? -1) };
  });
const escort = (page: Page) => page.evaluate(() => window.__kindrelsWorld?.npcPosition('escort-kid') ?? null);
const near = (a: { x: number; y: number }, b: { x: number; y: number } | null) =>
  !!b && Math.abs(a.x - b.x) + Math.abs(a.y - b.y) === 1;

async function step(page: Page, key: string): Promise<void> {
  await page.keyboard.down(key);
  await page.waitForTimeout(150);
  await page.keyboard.up(key);
  await page.waitForTimeout(450);
}

test('an escort follows one tile behind and leaves on unfollow', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'runs once, on desktop');
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/?test=1&speed=0&seed=5&start=campus,16,16&partner=puffwick');
  await page.locator('[data-title="new"]').click(SLOW);
  await page.waitForFunction(
    () => !!window.__kindrelsPlay && !!window.__kindrelsWorld?.state().areaId,
    null,
    SLOW,
  );
  await page.waitForFunction(() => window.__kindrelsWorld?.state().drawn === true, null, SLOW);
  await frames(page, 10);

  await page.evaluate(() => window.__kindrelsPlay?.script([{ cmd: 'townlife.follow', actor: 'escort-kid' }]));
  expect(near(await at(page), await escort(page))).toBe(true);

  // Walk a few steps in whichever direction is open; after each press the escort is right behind.
  let moved = 0;
  for (const key of ['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp']) {
    for (let i = 0; i < 3; i++) {
      const before = await at(page);
      await step(page, key);
      const after = await at(page);
      if (before.x === after.x && before.y === after.y) break;
      moved++;
      // The escort stands on the tile the player left last: one tile back along the move (a
      // slow frame can turn one press into two steps, so this is not always `before`).
      const back = { x: after.x - Math.sign(after.x - before.x), y: after.y - Math.sign(after.y - before.y) };
      await expect.poll(() => escort(page)).toEqual(back);
    }
    if (moved >= 3) break;
  }
  expect(moved).toBeGreaterThanOrEqual(3);

  await page.evaluate(() => window.__kindrelsPlay?.script([{ cmd: 'townlife.unfollow' }]));
  expect(await escort(page)).toBeNull();
  expect(errors).toEqual([]);
});
