/**
 * Track FIX-MOVEMENT (blind speedrun playtests), at every viewport:
 *  1. A tap whose key-down and key-up fall inside one frame steps one tile (it used to do
 *     nothing), and three taps a step apart walk three tiles.
 *  2. "Always run": the player runs without Shift, and holding Shift walks.
 *  3. The exit brake: a carried run stops on the last tile before a seam, then crosses while held
 *     (on the fixture, and in the real campaign: Cradlewater's boardwalk into Stiltmoor).
 */
import { expect, type Page, test } from '@playwright/test';
import { CHOICE_PAUSE_MS, fightToEnd, frames } from '../helpers';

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

test('a tap toward a blocked tile turns the player in place (to talk)', async ({ page }) => {
  // (1, 7) on the meadow: the map's wall is to the left (speedrun-first-wilds: a tap toward the
  // hall elder did not turn the player, so Enter talked to nothing).
  const errors = await openWorld(page, '&x=1&y=7');
  const start = await settle(page);
  expect(start.facing).not.toBe('left');
  await page.keyboard.press('ArrowLeft');
  expect(await settle(page)).toMatchObject({ x: 1, y: 7, facing: 'left' });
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

/** Reads any dialogue (and the Tidewater arrival's rival battle) away until the world is free. */
async function readAway(page: Page): Promise<void> {
  const box = page.locator('.kr-textbox');
  let quiet = 0;
  for (let i = 0; i < 240 && quiet < 6; i++) {
    const busy = await page.evaluate(() => window.__kindrelsPlay?.state().busy);
    if (await page.locator('.kb-commands [data-opt="fight"]').count()) {
      await fightToEnd(page);
      quiet = 0;
      continue;
    }
    const open = (await box.count()) > 0;
    if (open && (await page.locator('.kr-textbox__choices button').count()))
      await page.waitForTimeout(CHOICE_PAUSE_MS);
    if (open) await page.keyboard.press('Enter');
    quiet = !busy && !open ? quiet + 1 : 0;
    await page.waitForTimeout(150);
  }
  expect(quiet, 'the world is free').toBeGreaterThanOrEqual(6);
}

test('the campaign brakes a run at the edge of Cradlewater before Stiltmoor', async ({ page }) => {
  test.setTimeout(120_000);
  const SLOW = { timeout: 30_000 };
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  // The real game, on Cradlewater's main boardwalk (row 10), which runs east into Stiltmoor.
  await page.goto('/?test=1&speed=0&seed=7&partner=brimbub&start=cradlewater,22,10');
  await page.locator('[data-title="new"]').click(SLOW);
  await page.waitForFunction(
    () => !!window.__kindrelsPlay && !!window.__kindrelsWorld?.state().areaId,
    null,
    SLOW,
  );
  await frames(page, 10);
  await readAway(page);
  const before = await page.evaluate(() => window.__kindrelsWorld?.steps().length ?? 0);
  await page.keyboard.down('Shift');
  await page.keyboard.down('ArrowRight');
  await page.waitForFunction(() => window.__kindrelsWorld?.state().areaId === 'stiltmoor', null, SLOW);
  await page.keyboard.up('ArrowRight');
  await page.keyboard.up('Shift');
  const steps = await page.evaluate((n) => window.__kindrelsWorld?.steps().slice(n) ?? [], before);
  const i = steps.findIndex((s) => s.areaId === 'stiltmoor');
  const prev = steps[i - 1];
  const cur = steps[i];
  expect(i, 'a run step before the crossing').toBeGreaterThan(0);
  if (prev && cur) {
    expect(prev.mode).toBe('run');
    expect(cur.mode).toBe('run');
    expect(cur.atMs - prev.atMs - prev.durationMs).toBeGreaterThanOrEqual(350);
  }
  expect(errors).toEqual([]);
});
