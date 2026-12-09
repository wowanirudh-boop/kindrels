/**
 * Save and quit, then back in (track FIX1; playtest human-1, issue 16). Leaving to the title and
 * pressing Continue or New game must draw the world again: the world scene is stopped and
 * started on the same scene instance, so nothing from the first run may survive into the next.
 */
import { expect, type Page, test } from '@playwright/test';
import { frames } from '../helpers';

const SLOW = { timeout: 30_000 };

async function inWorld(page: Page): Promise<void> {
  await page.waitForFunction(
    () => !!window.__kindrelsPlay && window.__kindrelsWorld?.state().drawn === true,
    null,
    SLOW,
  );
  await frames(page, 10);
}

async function saveAndQuit(page: Page): Promise<void> {
  await page.keyboard.press('KeyM');
  await page.locator('[data-slice="save-and-quit"]').click();
  // A confirm first (FIX-MENUS).
  await page.locator('.kr-dialog__actions button', { hasText: 'Save and leave' }).click();
  await page.locator('[data-title="continue"]').waitFor(SLOW);
  // The world stopped with the title: no scene but the boot card, and no game HUD left over.
  await expect.poll(() => page.evaluate(() => window.__kindrels?.scenes())).toEqual(['boot']);
  await expect(page.locator('[data-slice="menu"]')).toHaveCount(0);
}

/** The world is drawn and the player can walk. */
async function walks(page: Page): Promise<void> {
  const before = await page.evaluate(() => window.__kindrelsWorld?.state());
  expect(before?.drawn).toBe(true);
  for (let i = 0; i < 10; i++) {
    await page.keyboard.down('ArrowDown');
    await page.waitForTimeout(250);
    await page.keyboard.up('ArrowDown');
    const now = await page.evaluate(() => window.__kindrelsWorld?.state());
    if (now?.y !== before?.y) return;
  }
  throw new Error('the player did not move');
}

test('save and quit, then Continue and New game, draw the world again', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto('/?test=1&speed=0&seed=5&start=campus,16,16&partner=puffwick');
  await page.locator('[data-title="new"]').click();
  await inWorld(page);

  await saveAndQuit(page);
  await page.locator('[data-title="continue"]').click();
  await inWorld(page);
  await walks(page);

  await saveAndQuit(page);
  await page.locator('[data-title="new"]').click();
  await page.getByRole('dialog').getByRole('button', { name: 'New game' }).click(); // replace the save
  await inWorld(page);
  await walks(page);
  expect(errors).toEqual([]);
});

// FIX2 (playtest hplay-2, 211/212): the save was made while paddling the Reed Skiff on water.
test('save and quit on water, then Continue, draws the world afloat', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto('/?test=1&speed=0&seed=5&start=stiltmoor,16,16&partner=puffwick&items=reed-skiff:1');
  await page.locator('[data-title="new"]').click();
  await inWorld(page);
  // South of the boardwalk is open water (stiltmoor.area.ts).
  for (let i = 0; i < 10 && Number(await page.evaluate(() => window.__kindrelsWorld?.state().y)) < 18; i++) {
    // Stepping off the boardwalk asks "Board the skiff?" (PERFBAL): answer Yes.
    const board = page.locator('.kr-textbox__choices button', { hasText: /^Yes$/ });
    if (await board.count()) {
      await board.click();
      await page.waitForTimeout(400);
      continue;
    }
    await page.keyboard.down('ArrowDown');
    await page.waitForTimeout(250);
    await page.keyboard.up('ArrowDown');
    await page.waitForTimeout(200);
  }
  // Settled on a tile (a phone's frame can catch the player mid-step).
  await expect.poll(() => page.evaluate(() => window.__kindrelsWorld?.state().moving), SLOW).toBe(false);
  await page.waitForTimeout(300);
  const afloat = await page.evaluate(() => window.__kindrelsWorld?.state());
  expect(afloat?.y).toBeGreaterThanOrEqual(18);
  await saveAndQuit(page);
  await page.locator('[data-title="continue"]').click();
  await inWorld(page);
  const back = await page.evaluate(() => window.__kindrelsWorld?.state());
  expect([back?.areaId, back?.x, back?.y]).toEqual([afloat?.areaId, afloat?.x, afloat?.y]);
  expect(errors).toEqual([]);
});
