/**
 * Sky Shelf hall trials in the browser (track LEADERS-sky-shelf): the Starstone Hall trial guide
 * stands inside the door, teaches Orla's plan (Starfall weather) and asks one question about its
 * counter. A wrong answer is explained and starts no battle. Runs on every project: the dialogue
 * box and the choice buttons are layout the phones must show too.
 */
import { expect, type Page, test } from '@playwright/test';
import { CHOICE_PAUSE_MS } from '../helpers';

const SLOW = { timeout: 30_000 };

async function newGame(page: Page, query: string): Promise<void> {
  await page.goto(`/?test=1&speed=0${query}`);
  await page.locator('[data-title="new"]').click(SLOW);
  await page.waitForFunction(
    () => !!window.__kindrelsPlay && !!window.__kindrelsWorld?.state().areaId,
    null,
    SLOW,
  );
  await page.waitForFunction(() => window.__kindrelsWorld?.state().drawn === true, null, SLOW);
}

/** Talks to whoever the player faces; takes the first option of any choice; returns every box. */
async function transcript(page: Page): Promise<string[]> {
  await page.waitForTimeout(500);
  await page.keyboard.press('Enter');
  await page.waitForSelector('.kr-textbox', SLOW);
  const seen: string[] = [];
  for (let i = 0; i < 200; i++) {
    const v = await page.evaluate(() => ({
      text: document.querySelector('.kr-textbox')?.textContent ?? null,
      choices: document.querySelectorAll('.kr-textbox__choices button').length,
      busy: window.__kindrelsPlay?.state().busy ?? false,
    }));
    if (v.text === null) {
      if (!v.busy) return seen;
      await page.waitForTimeout(50);
      continue;
    }
    if (seen[seen.length - 1] !== v.text) seen.push(v.text);
    if (v.choices) await page.waitForTimeout(CHOICE_PAUSE_MS);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(60);
  }
  throw new Error('the dialogue did not end');
}

test('the Starstone trial guide teaches the Starfall clock and explains a wrong answer', async ({ page }) => {
  test.setTimeout(120_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  // Beside the guide (11, 11), facing it.
  await newGame(page, '&seed=7&start=starstone-hall,10,11&partner=puffwick');
  expect(await page.evaluate(() => window.__kindrelsWorld?.state().areaId)).toBe('starstone-hall');
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(80);
  await page.keyboard.up('ArrowRight');
  await page.waitForFunction(() => window.__kindrelsWorld?.state().facing === 'right');

  const boxes = (await transcript(page)).join(' | ');
  expect(boxes).toContain('Orla opens by calling down Starfall.');
  expect(boxes).toContain('On which turn is the sky clear again?');
  // The first option ("Turn 4") is wrong: explained, and no trial battle.
  expect(boxes).toContain('Too soon. It falls for five turns');
  expect((await page.evaluate(() => window.__kindrelsPlay?.state()))?.inBattle).toBeFalsy();
  expect(errors).toEqual([]);
});
