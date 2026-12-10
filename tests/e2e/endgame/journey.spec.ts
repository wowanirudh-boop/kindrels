/**
 * A rare expedition as a journey (track ENDGAME, on track LEGENDS' sites), on every viewport:
 * the expedition guide in the Horizon Quarter opens the expeditions; Start takes the player to
 * the legendary's site area; walking the site meets the expedition's approach battle there;
 * fleeing the next one ends the expedition, and the guide's ferry brings the player back to
 * the Quarter.
 */
import { expect, type Page, test } from '@playwright/test';
import { dismissMoments, fightToEnd, frames } from '../helpers';

const SLOW = { timeout: 30_000 };

const play = (page: Page) => page.evaluate(() => window.__kindrelsPlay?.state());
const endgame = (page: Page) => page.evaluate(() => window.__kindrelsPlay?.endgame());

/** Walks the site, turning when blocked, until a battle starts. */
async function walkUntilBattle(page: Page): Promise<void> {
  const keys = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'];
  for (let i = 0; i < 40; i++) {
    const key = keys[i % keys.length] as string;
    await page.keyboard.down(key);
    await page.waitForTimeout(500);
    await page.keyboard.up(key);
    if ((await play(page))?.inBattle) return;
    // The encounter's line ("Something stirs on the trail.") comes before the battle.
    if (await page.locator('.kr-textbox').count()) {
      for (let j = 0; j < 60 && !(await play(page))?.inBattle; j++) {
        if (await page.locator('.kr-textbox').count()) await page.keyboard.press('Enter');
        await page.waitForTimeout(150);
      }
      if ((await play(page))?.inBattle) return;
    }
  }
  throw new Error('no encounter on the site');
}

/** Runs from the battle (a failed try costs the turn), replacing as asked. */
async function flee(page: Page): Promise<void> {
  const any = page.locator(
    '.kb-commands [data-opt="run"], .kb-commands [data-opt="continue"], .kb-commands [data-opt^="bench:"]',
  );
  for (let t = 0; t < 60; t++) {
    if (await dismissMoments(page)) continue;
    // Owner decision v0.81: Run returns straight to the overworld with no Continue panel.
    if (!(await play(page))?.inBattle) return;
    await Promise.race([
      any.first().waitFor(SLOW),
      page.waitForFunction(() => !window.__kindrelsPlay?.state().inBattle, undefined, SLOW),
    ]);
    if (!(await play(page))?.inBattle) return;
    const cont = page.locator('.kb-commands [data-opt="continue"]');
    if (await cont.count()) {
      await cont.click();
      return;
    }
    const bench = page.locator('.kb-commands [data-opt^="bench:"]:not([aria-disabled="true"])');
    if (await bench.count()) await bench.first().click();
    else await page.locator('.kb-commands [data-opt="run"]').click();
    await page.waitForTimeout(100);
  }
  throw new Error('could not leave the battle');
}

/** Reads the lines after a battle; true once the ferry's choice was taken. */
async function afterBattle(page: Page): Promise<boolean> {
  for (let i = 0; i < 60; i++) {
    const v = await page.evaluate(() => ({
      box: document.querySelector('.kr-textbox') !== null,
      choices: document.querySelectorAll('.kr-textbox__choices button').length,
      busy: window.__kindrelsPlay?.state().busy ?? false,
    }));
    if (v.choices) {
      await page.locator('.kr-textbox__choices button').first().click();
      return true;
    }
    if (v.box) await page.keyboard.press('Enter');
    else if (!v.busy) return false;
    await page.waitForTimeout(100);
  }
  throw new Error('the lines after the battle did not end');
}

test('an expedition: from the Quarter to the site, an encounter there, the ferry back', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  // Battles play at the player's own "skip animations" and instant-text preferences: what this
  // checks is the flow, not the staging, and it has to fit the time limit on a slow runner.
  await page.addInitScript(() => {
    localStorage.setItem('kindrels.prefs.v1', JSON.stringify({ battleSpeed: 'skip', textSpeed: 3 }));
  });
  await page.goto('/?test=1&speed=0&endgame=1');
  await page.locator('[data-title="new"]').click(SLOW);
  await page.waitForFunction(() => !!window.__kindrelsStory, null, SLOW);
  await expect(page.locator('[data-endgame="hub"]')).toBeVisible(SLOW);
  await page.locator('[data-endgame="close"]').click();
  await page.waitForFunction(() => window.__kindrelsPlay?.state().busy === false, null, SLOW);

  // The expedition guide, on the Quarter's south walk at (21, 15): talk from above.
  await page.evaluate(() => window.__kindrelsPlay?.place('horizon-quarter', 21, 14));
  await frames(page, 5);
  const board = page.locator('[data-endgame="hub"]');
  for (let i = 0; i < 40 && !(await board.isVisible()); i++) {
    await page.keyboard.press('Enter');
    await page.waitForTimeout(100);
  }
  await expect(board).toBeVisible(SLOW);
  await page.locator('[data-endgame="expedition-start"]').first().click();

  // The journey: the board closes and the player arrives in the site's area.
  await expect(board).toBeHidden(SLOW);
  const ex = await endgame(page);
  const site = ex?.expedition?.siteArea as string;
  expect(site).toBeTruthy();
  await page.waitForFunction((a) => window.__kindrelsPlay?.state().areaId === a, site, SLOW);
  await page.waitForFunction(() => window.__kindrelsPlay?.state().busy === false, null, SLOW);

  // Walking the site meets the expedition's first approach battle, there.
  await walkUntilBattle(page);
  expect((await play(page))?.areaId).toBe(site);
  await fightToEnd(page);
  const last = (await endgame(page))?.last;
  expect(last?.kind).toBe('wild');
  let back = await afterBattle(page);

  // Fleeing the next encounter ends the expedition; the guide offers the ferry back.
  for (let round = 0; round < 4 && !back; round++) {
    await page.evaluate(() => {
      const p = window.__kindrelsPlay;
      for (const [i, k] of (p?.state().party ?? []).entries()) p?.hurt(i, k.maxHp);
    });
    await walkUntilBattle(page);
    await flee(page);
    back = await afterBattle(page);
  }
  expect(back).toBe(true);
  await page.waitForFunction(() => window.__kindrelsPlay?.state().areaId === 'horizon-quarter', null, SLOW);
  expect((await endgame(page))?.expedition).toBeNull();
  expect(errors).toEqual([]);
});
