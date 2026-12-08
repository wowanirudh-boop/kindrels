/**
 * Boarding the skiff asks first (PERFBAL, integrator ruling 2; speedrun-g bug 6: a Down step off
 * the Stiltmoor boardwalk silently put the player in open water). South of the boardwalk at
 * (16, 16) is open water (stiltmoor.area.ts); the player holds the Reed Skiff.
 */
import { expect, type Page, test } from '@playwright/test';
import { pageErrors } from '../helpers';

const SLOW = { timeout: 30_000 };
const START = '/?test=1&speed=0&seed=5&start=stiltmoor,16,16&partner=puffwick&items=reed-skiff:1';

async function inWorld(page: Page): Promise<void> {
  await page.goto(START);
  await page.locator('[data-title="new"]').click();
  await page.waitForFunction(
    () => {
      const s = window.__kindrelsWorld?.state();
      return !!s?.areaId && !document.querySelector('.kr-textbox');
    },
    null,
    SLOW,
  );
}

const state = (page: Page) => page.evaluate(() => window.__kindrelsWorld?.state());
const prompt = (page: Page) => page.locator('.kr-textbox', { hasText: 'Board the skiff?' });

/** Holds Down until the question shows (or the player leaves the boardwalk, which fails). */
async function walkToWater(page: Page): Promise<void> {
  for (let i = 0; i < 12 && !(await prompt(page).count()); i++) {
    await page.keyboard.down('ArrowDown');
    await page.waitForTimeout(250);
    await page.keyboard.up('ArrowDown');
    await page.waitForTimeout(150);
  }
  await expect(prompt(page)).toBeVisible(SLOW);
}

test('a step off the boardwalk asks "Board the skiff?"; No keeps the player ashore', async ({ page }) => {
  test.setTimeout(90_000);
  await inWorld(page);
  await walkToWater(page);
  const ashore = await state(page);
  await page.locator('.kr-textbox__choices button', { hasText: /^No$/ }).click();
  await expect(prompt(page)).toHaveCount(0);
  // Holding Down at the same spot does not ask again, and the player stays on the boardwalk.
  await page.keyboard.down('ArrowDown');
  await page.waitForTimeout(800);
  await page.keyboard.up('ArrowDown');
  await expect(prompt(page)).toHaveCount(0);
  const after = await state(page);
  expect([after?.areaId, after?.x, after?.y]).toEqual([ashore?.areaId, ashore?.x, ashore?.y]);
  expect(pageErrors(page)).toEqual([]);
});

test('Yes boards: the player steps onto the water', async ({ page }) => {
  test.setTimeout(90_000);
  await inWorld(page);
  await walkToWater(page);
  const ashore = await state(page);
  await page.locator('.kr-textbox__choices button', { hasText: /^Yes$/ }).click();
  await expect(prompt(page)).toHaveCount(0);
  await expect.poll(async () => (await state(page))?.y, SLOW).toBe(Number(ashore?.y) + 1);
  expect(pageErrors(page)).toEqual([]);
});
