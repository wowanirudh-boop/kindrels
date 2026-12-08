/**
 * Touch fixes from the blind playtest speedrun-h (track FIX3b):
 * - a short drag on the floating stick walks exactly one tile, and holding it walks on;
 * - a tap anywhere on the screen (not on a control) advances the dialogue.
 * Real touches through the DevTools protocol, so the page sees genuine pointer events.
 */
import { type CDPSession, expect, type Page, test } from '@playwright/test';

const SLOW = { timeout: 30_000 };

async function newGame(page: Page, query: string): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(`/?test=1&speed=0${query}`);
  await page.locator('[data-title="new"]').click(SLOW);
  await page.waitForFunction(() => window.__kindrelsWorld?.state().drawn === true, null, SLOW);
  await expect(page.locator('.kr-touch__move')).toBeVisible();
  return errors;
}

const world = (page: Page): Promise<{ x: number; y: number }> =>
  page.evaluate(() => {
    const s = window.__kindrelsWorld?.state();
    return { x: Number(s?.x ?? 0), y: Number(s?.y ?? 0) };
  });
const moving = (page: Page) => page.evaluate(() => !!window.__kindrelsWorld?.state().moving);

async function drag(
  cdp: CDPSession,
  from: { x: number; y: number },
  dy: number,
  holdMs: number,
): Promise<void> {
  const at = (y: number) => [{ x: from.x, y, id: 1 }];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(from.y) });
  // One move: each protocol round trip takes tens of ms under load, and the hold time (350 ms)
  // counts from the touch's start.
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(from.y + dy) });
  await new Promise((r) => setTimeout(r, holdMs));
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

async function settle(page: Page): Promise<{ x: number; y: number }> {
  await page.waitForTimeout(600);
  await expect.poll(() => moving(page), SLOW).toBe(false);
  return world(page);
}

test('the stick: a short drag walks one tile, a hold walks on', async ({ page }, info) => {
  test.skip(info.project.name === 'desktop', 'touch only');
  // An open stretch of the campus green below (20, 16).
  const errors = await newGame(page, '&start=campus,20,16&partner=puffwick');
  const zone = await page.locator('.kr-touch__move').boundingBox();
  if (!zone) throw new Error('no stick zone');
  const from = { x: zone.x + zone.width / 2, y: zone.y + zone.height / 2 };
  const cdp = await page.context().newCDPSession(page);
  const start = await world(page);
  // A short drag, released at once.
  await drag(cdp, from, 50, 60);
  const one = await settle(page);
  expect(one).toEqual({ x: start.x, y: start.y + 1 });
  // A short drag held a little (still well under the hold time, 350 ms): one tile again.
  await drag(cdp, from, 50, 120);
  const two = await settle(page);
  expect(two).toEqual({ x: start.x, y: start.y + 2 });
  // Running (a tile every 125 ms), a short drag used to cover two or more tiles: now one.
  await page.keyboard.down('Shift');
  await drag(cdp, from, 50, 120);
  await page.keyboard.up('Shift');
  const three = await settle(page);
  expect(three).toEqual({ x: start.x, y: start.y + 3 });
  // Back up with a hold: it walks on.
  await drag(cdp, from, -50, 1200);
  const held = await settle(page);
  expect(three.y - held.y).toBeGreaterThanOrEqual(3);
  expect(errors).toEqual([]);
});

test('a tap anywhere on the screen advances the dialogue', async ({ page }, info) => {
  test.skip(info.project.name === 'desktop', 'touch only');
  // Below the campus news board, which stands at (23, 15) and says three lines.
  const errors = await newGame(page, '&start=campus,23,16&partner=puffwick');
  // Turn to it and talk with the keyboard (the touch controls are checked elsewhere).
  for (let i = 0; i < 5 && !(await page.locator('.kr-textbox').count()); i++) {
    await page.keyboard.down('ArrowUp');
    await page.waitForTimeout(120);
    await page.keyboard.up('ArrowUp');
    await page.waitForTimeout(250);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(250);
  }
  const text = page.locator('.kr-textbox__text');
  await expect(text).toContainText('lighthouse', SLOW);
  // Taps on the world above the box, away from every control.
  const vp = page.viewportSize() ?? { width: 390, height: 844 };
  const spot = { x: vp.width / 2, y: vp.height * 0.35 };
  // The advance cue shows once a line has typed out; a tap then moves on.
  const typed = page.locator('.kr-textbox__more');
  await expect(typed).toBeVisible(SLOW);
  await page.touchscreen.tap(spot.x, spot.y);
  // The next line takes about a second to type; a tap straight away finishes it at once.
  await page.touchscreen.tap(spot.x, spot.y);
  await expect(text).toHaveText(/rankings are unfair\.$/, SLOW);
  await expect(typed).toBeVisible();
  await page.touchscreen.tap(spot.x, spot.y);
  await expect(text).toContainText('Ministry', SLOW);
  await expect(typed).toBeVisible(SLOW);
  await page.touchscreen.tap(spot.x, spot.y);
  await expect(page.locator('.kr-textbox')).toHaveCount(0);
  expect(errors).toEqual([]);
});
