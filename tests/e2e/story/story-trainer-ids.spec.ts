/**
 * Track GAP-STORYIDS: a story battle that named a trainer the game did not hold now starts and
 * plays. A generated save at chapter 7 (`&chapter=7`: six regions done) enters the Iron Capital,
 * whose arrival ends in Kasimir's rival battle (`iron-capital-kasimir`). Before this track that
 * id was a story stand-in and the battle threw `unknown trainer`, stopping the game. The battle
 * is fought to its end and the scene plays on. Desktop and phone-portrait.
 */
import { expect, type Page, test } from '@playwright/test';
import { dismissMoments, frames, talkUntilBattle } from '../helpers';

const SLOW = { timeout: 30_000 };

async function open(page: Page, query: string): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(`/?test=1&speed=0${query}`);
  await page.locator('[data-title="new"]').waitFor(SLOW);
  await page.locator('[data-title="new"]').click();
  await page.waitForFunction(() => !!window.__kindrelsPlay && !!window.__kindrelsStory, null, SLOW);
  await frames(page, 10);
  return errors;
}

/**
 * `fightToEnd` (../helpers) with Rest or Strain when no move has the stamina, as the legendary
 * spec does (tests/e2e/endgame/legendary.spec.ts): a long battle at late-story levels gets there.
 */
async function fight(page: Page): Promise<void> {
  const any = page.locator(
    '.kb-commands [data-opt="fight"], .kb-commands [data-opt="continue"], .kb-commands [data-opt^="bench:"]',
  );
  for (let t = 0; t < 200; t++) {
    if (await dismissMoments(page)) continue;
    await any.first().waitFor(SLOW);
    const cont = page.locator('.kb-commands [data-opt="continue"]');
    if (await cont.count()) {
      await cont.click();
      return;
    }
    const bench = page.locator('.kb-commands [data-opt^="bench:"]:not([aria-disabled="true"])');
    if (await bench.count()) {
      await bench.first().click();
      continue;
    }
    await page.locator('.kb-commands [data-opt="fight"]').click();
    const usable = page.locator(
      '.kb-commands [data-opt^="move:"]:not([aria-disabled="true"]):not([disabled]), .kb-commands [data-opt="rest"]:not([aria-disabled="true"]):not([disabled]), .kb-commands [data-opt="strain"]:not([aria-disabled="true"]):not([disabled])',
    );
    await usable.first().waitFor(SLOW);
    const focused = page.locator('.kb-commands [data-opt^="move:"]:focus:not([disabled])');
    if (await focused.count()) await focused.click();
    else await usable.first().click();
    await page.waitForTimeout(100);
  }
  throw new Error('the battle did not end');
}

const flags = (page: Page) => page.evaluate(() => window.__kindrelsStory?.state().flags ?? {});

test('the Iron Capital arrival reaches Kasimir’s battle and plays on', async ({ page }, info) => {
  test.skip(!['desktop', 'phone-portrait'].includes(info.project.name), 'desktop and phone-portrait');
  const errors = await open(page, '&chapter=7');
  await expect(page.locator('.kr-textbox__speaker')).toHaveText('Kasimir Volk', SLOW);
  const arrived = async () => (await flags(page))['iron-capital-arrived'] === true;
  expect(await talkUntilBattle(page, arrived)).toBe('battle');
  // The battle is Kasimir's (the rival's name is on the battle screen).
  await expect(page.locator('body')).toContainText('Kasimir', SLOW);
  await fight(page);
  // Won or lost, the rival battle has both branches: the arrival plays to its end.
  expect(await talkUntilBattle(page, arrived)).toBe('done');
  expect(errors).toEqual([]);
});
