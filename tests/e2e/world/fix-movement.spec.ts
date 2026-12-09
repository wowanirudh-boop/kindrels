/**
 * Track FIX-MOVEMENT (blind speedrun playtests), at every viewport:
 *  1. A tap whose key-down and key-up fall inside one frame steps one tile (it used to do
 *     nothing), and three taps a step apart walk three tiles.
 *  2. "Always run": the player runs without Shift, and holding Shift walks.
 *  3. The exit brake: a carried run stops on the last tile before a seam, then crosses while held.
 */
import { expect, type Page, test } from '@playwright/test';

async function openWorld(page: Page, query = ''): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`/?scene=world-fixture${query}`);
  await page.waitForFunction(() => window.__kindrelsWorld?.state().drawn === true, null, { timeout: 30_000 });
  return errors;
}

const state = (page: Page) =>
  page.evaluate(() => {
    const s = window.__kindrelsWorld?.state();
    return { x: Number(s?.x), y: Number(s?.y), moving: s?.moving, facing: s?.facing };
  });

async function settle(page: Page) {
  await page.waitForFunction(() => window.__kindrelsWorld?.state().moving === false);
  await page.waitForTimeout(300);
  return state(page);
}

test('a tap inside one frame steps one tile, and three taps walk three tiles', async ({ page }) => {
  // The meadow spawn (2, 7) has open ground below and above.
  const errors = await openWorld(page);
  const start = await settle(page);
  await page.keyboard.press('ArrowUp');
  expect(await settle(page)).toMatchObject({ x: start.x, y: start.y - 1, facing: 'up' });
  for (let i = 0; i < 3; i++) {
    await page.keyboard.press('ArrowDown');
    // A walking step takes about 290 ms; one tap pressed during a step is kept for the next.
    await page.waitForTimeout(200);
  }
  expect(await settle(page)).toMatchObject({ x: start.x, y: start.y + 2, facing: 'down' });
  expect(errors).toEqual([]);
});

test('Always run runs without Shift, and Shift walks', async ({ page }) => {
  const errors = await openWorld(page, '&alwaysRun=1');
  await settle(page);
  await page.keyboard.down('ArrowRight');
  await page.waitForFunction(() => (window.__kindrelsWorld?.steps().length ?? 0) >= 2);
  await page.keyboard.up('ArrowRight');
  await settle(page);
  await page.keyboard.down('Shift');
  await page.keyboard.down('ArrowLeft');
  await page.waitForFunction(() => (window.__kindrelsWorld?.steps().length ?? 0) >= 4);
  await page.keyboard.up('ArrowLeft');
  await page.keyboard.up('Shift');
  await settle(page);
  const modes = await page.evaluate(() => window.__kindrelsWorld?.steps().map((s) => s.mode) ?? []);
  expect(modes.slice(0, 2)).toEqual(['run', 'run']);
  expect(modes.slice(2, 4)).toEqual(['walk', 'walk']);
  expect(errors).toEqual([]);
});

test('a carried run stops at the edge before a seam, then crosses while held', async ({ page }) => {
  test.setTimeout(60_000);
  const errors = await openWorld(page, '&exitPause=350');
  await settle(page);
  await page.keyboard.down('Shift');
  await page.keyboard.down('ArrowRight');
  await page.waitForFunction(() => (window.__kindrelsWorld?.changes().length ?? 0) >= 1, null, {
    timeout: 30_000,
  });
  await page.keyboard.up('ArrowRight');
  await page.keyboard.up('Shift');
  const { steps, changes } = await page.evaluate(() => ({
    steps: window.__kindrelsWorld?.steps() ?? [],
    changes: window.__kindrelsWorld?.changes() ?? [],
  }));
  expect(changes[0]?.via).toBe('seam');
  const i = steps.findIndex((s) => s.areaId === changes[0]?.to);
  const prev = steps[i - 1];
  const cur = steps[i];
  expect(prev && cur).toBeTruthy();
  if (prev && cur) {
    expect(cur.atMs - prev.atMs - prev.durationMs).toBeGreaterThanOrEqual(350);
    expect(cur.mode).toBe('run');
  }
  expect(errors).toEqual([]);
});
