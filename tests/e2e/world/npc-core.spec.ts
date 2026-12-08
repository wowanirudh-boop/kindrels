/**
 * Track NPC-CORE in the browser: the Tidewater demo gift NPC (Cradlewater's shell collector,
 * standing at (8, 8)) hands over its salves once; talking again only gets its after line.
 * Desktop only: the gift is game logic, not layout.
 */
import { expect, type Page, test } from '@playwright/test';
import { talkUntil } from '../helpers';

const SLOW = { timeout: 30_000 };

async function newGame(page: Page, query: string): Promise<void> {
  await page.goto(`/?test=1&speed=0${query}`);
  await page.locator('[data-title="new"]').click(SLOW);
  await page.waitForFunction(
    () => !!window.__kindrelsPlay && !!window.__kindrelsWorld?.state().areaId,
    null,
    SLOW,
  );
  // Let the shader warm-up frames pass, and any arrival scene end.
  await page.waitForFunction(() => window.__kindrelsWorld?.state().drawn === true, null, SLOW);
  await talkUntil(page, async () => true);
}

const salves = (page: Page) =>
  page.evaluate(() => window.__kindrelsPlay?.state().items['mending-salve'] ?? 0);

const said = (page: Page) => page.evaluate(() => document.querySelector('.kr-textbox')?.textContent ?? '');

/** Talks to whoever the player faces; returns the first box's text once the dialogue has ended. */
async function talk(page: Page): Promise<string> {
  await page.keyboard.press('Enter');
  await page.waitForSelector('.kr-textbox', SLOW);
  const first = await said(page);
  await talkUntil(page, async () => true);
  return first;
}

test('the Tidewater demo gift NPC gives its item once', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'runs once, on desktop');
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  // Below the shell collector, with a partner (no first-partner offer in the way).
  await newGame(page, '&seed=7&start=cradlewater,8,9&partner=puffwick');
  expect(await page.evaluate(() => window.__kindrelsWorld?.state().areaId)).toBe('cradlewater');
  const before = await salves(page);

  // Face up (the collector blocks the step, so the player only turns), then talk.
  await page.keyboard.down('ArrowUp');
  await page.waitForTimeout(80);
  await page.keyboard.up('ArrowUp');
  await page.waitForFunction(() => window.__kindrelsWorld?.state().facing === 'up');
  expect(
    await page.evaluate(() => [window.__kindrelsWorld?.state().x, window.__kindrelsWorld?.state().y]),
  ).toEqual([8, 9]);

  expect(await talk(page)).toContain('Every new student gets a gift from me.');
  expect(await salves(page)).toBe(before + 3);

  // Again: the after line only, no second gift.
  expect(await talk(page)).toContain('Salves heal on the road.');
  expect(await salves(page)).toBe(before + 3);
  expect(errors).toEqual([]);
});
