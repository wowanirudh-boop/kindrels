/**
 * Track TOUCH1: on a phone, the on-screen touch controls (stick, A, B, Run, Menu) never overlap a
 * dialogue box, its choices, the pause menu or the battle UI. They show in the world and hide while
 * any of those is up; a tap on the dialogue box advances it.
 */
import { expect, type Page, test } from '@playwright/test';

const SLOW = { timeout: 30_000 };

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
  what: string;
}

test.skip(({ isMobile }) => !isMobile, 'touch controls show on touch devices only');

async function newGame(page: Page, query: string): Promise<void> {
  await page.goto(`/?test=1&speed=0${query}`);
  await page.locator('[data-title="new"]').click(SLOW);
  await page.waitForFunction(
    () => !!window.__kindrelsPlay && !!window.__kindrelsWorld?.state().areaId,
    null,
    SLOW,
  );
}

/** The boxes of every rendered touch control, and of everything matching `overlay`. */
function boxes(page: Page, overlay: string): Promise<{ touch: Box[]; overlay: Box[] }> {
  return page.evaluate((sel) => {
    const rect = (e: Element, what: string) => {
      const r = e.getBoundingClientRect();
      return { x: r.x, y: r.y, w: r.width, h: r.height, what };
    };
    const shown = (e: Element) => e.getClientRects().length > 0;
    const touch = [...document.querySelectorAll('.kr-touch__move, .kr-touch__btn')]
      .filter(shown)
      .map((e) => rect(e, e.className));
    const overlay = [...document.querySelectorAll(sel)]
      .filter(shown)
      .map((e) => rect(e, `${e.className} ${e.textContent?.slice(0, 30) ?? ''}`));
    return { touch, overlay };
  }, overlay);
}

const hit = (a: Box, b: Box) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** Asserts that `overlay` is on screen and that no touch control intersects any of it. */
async function expectClear(page: Page, overlay: string): Promise<void> {
  const b = await boxes(page, overlay);
  expect(b.overlay.length, `${overlay} is on screen`).toBeGreaterThan(0);
  const clashes = b.touch.flatMap((t) =>
    b.overlay.filter((o) => hit(t, o)).map((o) => `${t.what} × ${o.what}`),
  );
  expect(clashes).toEqual([]);
}

/** The touch controls show in the world: the stick area and A, B, Run and Menu. */
async function expectControls(page: Page): Promise<void> {
  await expect(page.locator('.kr-touch__move')).toBeVisible();
  await expect(page.locator('.kr-touch__btn:not(.kr-dpad *)')).toHaveCount(4);
  for (const b of await page.locator('.kr-touch__btn').all()) await expect(b).toBeVisible();
}

test('a dialogue and its choices are never covered by the touch controls', async ({ page }) => {
  await newGame(page, '&seed=1&start=campus,33,11&book=1');
  // Chapter 0 opens with dialogue: the box is up, the controls are not.
  await page.locator('.kr-textbox').waitFor(SLOW);
  await expectClear(page, '.kr-textbox');
  expect((await boxes(page, '.kr-textbox')).touch).toEqual([]);
  // A tap on the box advances it, until the first choice.
  for (let i = 0; i < 40 && !(await page.locator('.kr-textbox__choices button').count()); i++) {
    const box = page.locator('.kr-textbox');
    if (await box.count()) await box.tap({ position: { x: 20, y: 20 } }).catch(() => undefined);
    await page.waitForTimeout(100);
  }
  // The intro's first choice (STORY1's opening asks two-answer questions; any list will do).
  expect(await page.locator('.kr-textbox__choices button').count()).toBeGreaterThanOrEqual(2);
  await expectClear(page, '.kr-textbox, .kr-textbox__choices button');
  // Answer, then talk on until chapter 0's dialogue ends: the controls come back.
  await page.locator('.kr-textbox__choices button').first().tap();
  for (let i = 0; i < 200; i++) {
    const v = await page.evaluate(() => ({
      box: document.querySelector('.kr-textbox') !== null,
      choices: document.querySelectorAll('.kr-textbox__choices button').length,
      busy: window.__kindrelsPlay?.state().busy ?? false,
    }));
    if (!v.box && !v.busy) break;
    if (v.choices) await page.locator('.kr-textbox__choices button').first().tap();
    else if (v.box)
      await page
        .locator('.kr-textbox')
        .tap({ position: { x: 20, y: 20 } })
        .catch(() => undefined);
    else await page.waitForTimeout(50);
  }
  await expectControls(page);
  // In the world, the controls keep clear of the goal pill (UX-W1: no wallet chip any more).
  await expectClear(page, '.kr-guide__goal');
});

test('the pause menu is never covered by the touch controls', async ({ page }) => {
  await newGame(page, '&seed=5&start=campus,16,16&partner=puffwick');
  await expectControls(page);
  await expectClear(page, '.kr-guide__goal');
  await page.locator('.kr-touch__menu').tap();
  await page.locator('[data-slice="party"]').waitFor(SLOW);
  await expectClear(page, '.kr-dialog, .kr-dialog button');
  expect((await boxes(page, '.kr-dialog')).touch).toEqual([]);
  // Closing the menu brings the controls back.
  await page.keyboard.press('Escape');
  await expect(page.locator('.kr-dialog')).toHaveCount(0);
  await expectControls(page);
});

test('a battle is never covered by the touch controls', async ({ page }) => {
  test.setTimeout(120_000);
  await newGame(page, '&seed=3&start=glasswater-flats,33,19&partner=puffwick');
  await expectControls(page);
  let dir = 'ArrowRight';
  for (let i = 0; i < 150; i++) {
    if (await page.evaluate(() => window.__kindrelsPlay?.state().inBattle)) break;
    await page.keyboard.down(dir);
    await page.waitForTimeout(300);
    await page.keyboard.up(dir);
    const x = await page.evaluate(() => Number(window.__kindrelsWorld?.state().x ?? 0));
    if (x >= 40) dir = 'ArrowLeft';
    if (x <= 30) dir = 'ArrowRight';
  }
  await page.locator('.kb-commands [data-opt="fight"]').waitFor(SLOW);
  await expectClear(page, '.kb-panel, .kb-commands button, .kb-plate');
  expect((await boxes(page, '.kb-panel')).touch).toEqual([]);
});
