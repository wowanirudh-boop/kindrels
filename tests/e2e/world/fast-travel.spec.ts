// Fast travel from the Map (track UX-W3): enter Cradlewater's mending house, go on to a second
// town, open the Map, select Cradlewater, answer "Travel here?" with Yes, and stand outside the
// Cradlewater mending house. Mouse and keyboard on desktop, taps on the phones.
import { expect, type Page, test } from '@playwright/test';
import { CHOICE_PAUSE_MS, fightToEnd, frames } from '../helpers';

const SLOW = { timeout: 30_000 };
const HOUSE = 'cradlewater-mending-house';

const pos = (page: Page) =>
  page.evaluate(() => window.__kindrelsWorld?.state() as unknown as { areaId: string; x: number; y: number });

/** Reads any dialogue away until the world has stayed free for a moment. */
async function readAway(page: Page): Promise<void> {
  const box = page.locator('.kr-textbox');
  let quiet = 0;
  for (let i = 0; i < 240 && quiet < 6; i++) {
    const busy = await page.evaluate(() => window.__kindrelsPlay?.state().busy);
    // The Tidewater arrival (STORY2) ends in the rival's battle: fight it out, win or lose.
    if (await page.locator('.kb-commands [data-opt="fight"]').count()) {
      await fightToEnd(page);
      quiet = 0;
      continue;
    }
    const open = (await box.count()) > 0;
    // A lasting choice holds back a burst of Confirm presses (FIX3b): pause as a reader does.
    if (open && (await page.locator('.kr-textbox__choices button').count()))
      await page.waitForTimeout(CHOICE_PAUSE_MS);
    if (open) await page.keyboard.press('Enter');
    quiet = !busy && !open ? quiet + 1 : 0;
    await page.waitForTimeout(150);
  }
  expect(quiet, 'the world is free').toBeGreaterThanOrEqual(6);
}

test('fast travel to a visited mending house from the Map', async ({ page }, info) => {
  test.setTimeout(120_000);
  const touch = !!info.project.use.hasTouch;
  const press = (sel: string) => (touch ? page.locator(sel).tap() : page.locator(sel).click());
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  // The real game, started on the step outside Cradlewater's mending house (door straight north).
  await page.goto('/?test=1&speed=0&seed=7&partner=brimbub&start=cradlewater,5,7');
  await page.locator('[data-title="new"]').click(SLOW);
  await page.waitForFunction(
    () => !!window.__kindrelsPlay && !!window.__kindrelsWorld?.state().areaId,
    null,
    SLOW,
  );
  await frames(page, 10);
  await readAway(page);

  // 1. Walk in through the door: the mending house is now visited.
  await page.keyboard.down('ArrowUp');
  await expect.poll(async () => (await pos(page)).areaId, SLOW).toBe(HOUSE);
  await page.keyboard.up('ArrowUp');
  await readAway(page);

  // 2. A second town (Stiltmoor), reached as a door or script warp would place the player.
  await page.evaluate(() => window.__kindrelsPlay?.place('stiltmoor', 2, 15));
  await expect.poll(async () => (await pos(page)).areaId, SLOW).toBe('stiltmoor');
  await frames(page, 5);
  await readAway(page);

  // 3. The Map: Cradlewater is marked Travel; Stiltmoor (here, its house never entered) is not.
  await page.keyboard.press('KeyM');
  await press('[data-slice="map"]');
  await expect(page.locator('.kr-map[data-view="region"]')).toBeVisible();
  const cradle = page.locator('.kr-map-node[data-area="cradlewater"]');
  await expect(cradle).toHaveAttribute('data-travel', '1');
  await expect(page.locator('.kr-map-node[data-area="stiltmoor"]')).toHaveAttribute('data-travel', '0');
  await expect(page.locator('.kr-map-node[data-area="stiltmoor"]')).toHaveAttribute('data-here', '1');
  await cradle.scrollIntoViewIfNeeded();
  await page.screenshot({ path: `test-results/ux-w3/map-${info.project.name}.png` });

  // 4. "Travel here?" and Yes (the keyboard answers on desktop).
  if (touch) await cradle.tap();
  else await cradle.click();
  const ask = page.locator('.kr-map-ask');
  await expect(ask).toContainText('Travel here?');
  await page.screenshot({ path: `test-results/ux-w3/ask-${info.project.name}.png` });
  const yes = page.locator('[data-key="travel-yes"]');
  if (touch) await yes.tap();
  else {
    await yes.focus();
    await page.keyboard.press('Enter');
  }

  // 5. The Map and the menu close, the screen fades, and the player stands outside the house.
  await expect(page.locator('.kr-map')).toHaveCount(0, SLOW);
  await expect.poll(async () => (await pos(page)).areaId, SLOW).toBe('cradlewater');
  expect(await pos(page)).toMatchObject({ x: 5, y: 7 });
  await expect.poll(() => page.evaluate(() => window.__kindrelsPlay?.menuOpen()), SLOW).toBe(false);
  await frames(page, 10);
  await page.screenshot({ path: `test-results/ux-w3/landed-${info.project.name}.png` });

  // 6. The player walks on from there (after any arrival line): the door is straight north.
  await readAway(page);
  await page.keyboard.down('ArrowUp');
  await expect.poll(async () => (await pos(page)).areaId, SLOW).toBe(HOUSE);
  await page.keyboard.up('ArrowUp');
  expect(errors).toEqual([]);
});
