/**
 * A legendary's rare expedition in the game (track LEGENDS), on every viewport: the test start
 * `&endgame=1&expedition=sw-leg-04` builds a save after the epilogue, starts the expedition to
 * the tomb guardian's site and puts the player in the sun tombs. The Atlas board names the site;
 * Continue plays the approach battles in the battle view until the legendary battle starts, which
 * is the tomb guardian itself; the player flees it, and the site stays open for a retry. A lost
 * approach battle ends the expedition, so the test starts it again from the board (as a player
 * would).
 */
import { expect, type Page, test } from '@playwright/test';
import { dismissMoments, frames } from '../helpers';

const SLOW = { timeout: 30_000 };
const SLOT = 'sw-leg-04';

const state = (page: Page) => page.evaluate(() => window.__kindrelsPlay?.state());

/**
 * `fightToEnd` (../helpers), plus Rest or Strain when no move has the stamina (a long battle at
 * endgame levels gets there), so the battle never stalls on a list with nothing to press.
 */
async function fight(page: Page): Promise<void> {
  const any = page.locator(
    '.kb-commands [data-opt="fight"], .kb-commands [data-opt="continue"], .kb-commands [data-opt^="bench:"]',
  );
  for (let t = 0; t < 200; t++) {
    if (await dismissMoments(page)) continue;
    // Owner decision v0.81: Win returns straight to the overworld with no Continue panel.
    if (!(await state(page))?.inBattle) return;
    await Promise.race([
      any.first().waitFor(SLOW),
      page.waitForFunction(() => !window.__kindrelsPlay?.state().inBattle, undefined, SLOW),
    ]);
    if (!(await state(page))?.inBattle) return;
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

/** Tries to run until the battle ends (a failed attempt costs the turn; replacements as asked). */
async function flee(page: Page): Promise<void> {
  const any = page.locator(
    '.kb-commands [data-opt="run"], .kb-commands [data-opt="continue"], .kb-commands [data-opt^="bench:"]',
  );
  for (let t = 0; t < 100; t++) {
    if (await dismissMoments(page)) continue;
    // Owner decision v0.81: Run returns straight to the overworld with no Continue panel.
    if (!(await state(page))?.inBattle) return;
    await Promise.race([
      any.first().waitFor(SLOW),
      page.waitForFunction(() => !window.__kindrelsPlay?.state().inBattle, undefined, SLOW),
    ]);
    if (!(await state(page))?.inBattle) return;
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

/** The test driver's HP setter (UX-W1) at full HP for every party Kindrel: the player's own
 * mending items between battles, without walking through the bag on every viewport. */
async function restoreParty(page: Page): Promise<void> {
  await page.evaluate(() => {
    const p = window.__kindrelsPlay;
    for (const [i, k] of (p?.state().party ?? []).entries()) p?.hurt(i, k.maxHp);
  });
}

async function continueToBattle(page: Page): Promise<void> {
  await page.locator('[data-endgame="expedition-continue"]').click();
  await page.waitForFunction(() => window.__kindrelsPlay?.state().inBattle === true, null, SLOW);
}

test('a legendary site is reached by a test start and its battle plays', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  // These tests check the expedition and the legendary site, not the battle staging: play with the player's own
  // "skip animations" and instant-text preferences so the approach battles fit the time limit on CI.
  await page.addInitScript(() => {
    localStorage.setItem('kindrels.prefs.v1', JSON.stringify({ battleSpeed: 'skip', textSpeed: 3 }));
  });
  await page.goto(`/?test=1&speed=0&endgame=1&expedition=${SLOT}`);
  await page.locator('[data-title="new"]').click(SLOW);
  await page.waitForFunction(() => !!window.__kindrelsStory, null, SLOW);
  await frames(page, 10);

  // The player stands at the site, and the board shows the expedition under way there.
  expect((await state(page))?.areaId).toBe('sun-tombs');
  await expect(page.locator('[data-endgame="hub"]')).toBeVisible(SLOW);
  const site = page.locator('[data-endgame="expedition-site"]');
  await expect(site).toBeVisible();
  await expect(site).toHaveAttribute('data-area', 'sun-tombs');
  await expect(site).toContainText('Sun tombs');

  // Approach battles until the legendary's turn (a lost approach restarts the expedition).
  const phase = page.locator('[data-endgame="expedition-phase"]');
  for (let i = 0; i < 12; i++) {
    if (!(await phase.count())) {
      await page.locator(`[data-endgame="expedition-start"][data-slot="${SLOT}"]`).click();
      await expect(phase).toBeVisible();
    }
    if ((await phase.textContent())?.startsWith('The legendary')) break;
    await restoreParty(page);
    await continueToBattle(page);
    await fight(page);
    await page.waitForFunction(() => window.__kindrelsPlay?.state().inBattle === false, null, SLOW);
    await expect(page.locator('[data-endgame="hub"]')).toBeVisible(SLOW);
  }
  await expect(phase).toContainText('The legendary: one capture throw');

  // The legendary battle: the tomb guardian, in the battle view.
  await continueToBattle(page);
  await expect(page.locator('.kb-plate__name', { hasText: 'Gorgipede' }).first()).toBeVisible(SLOW);
  // Leave it: a wild battle can be fled. The meeting counts, and the site stays open for a retry.
  // Running can fail; then the guardian acts, and a fainted Kindrel is replaced before trying again.
  await flee(page);
  await page.waitForFunction(() => window.__kindrelsPlay?.state().inBattle === false, null, SLOW);
  await expect(page.locator('[data-endgame="hub"]')).toBeVisible(SLOW);
  await expect(page.locator(`[data-endgame="expedition-start"][data-slot="${SLOT}"]`)).toBeVisible();
  expect(errors).toEqual([]);
});
