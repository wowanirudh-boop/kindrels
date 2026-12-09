/**
 * Track FRONTIER in the game, on every viewport (owner decisions of 2026-12-09, GDD v0.70):
 * - set style: a Horizon Spire battle plays with no switch offer, and the panel says so;
 * - the Loan Ladder: a team is loaned from the pool, one battle is played with the loaned
 *   Kindrels (the party and storage untouched), then a swap after a win, or a new team after
 *   a loss.
 * `&endgame=1` builds a save after the epilogue, whose Atlas board shows both panels.
 */
import { expect, type Page, test } from '@playwright/test';
import { fightToEnd } from '../helpers';

const SLOW = { timeout: 30_000 };

async function openBoard(page: Page, errors: string[]): Promise<void> {
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  // These tests check the facility rules, not the battle staging: play with the player's own
  // "skip animations" and instant-text preferences so the battles fit the time limit on CI.
  await page.addInitScript(() => {
    localStorage.setItem('kindrels.prefs.v1', JSON.stringify({ battleSpeed: 'skip', textSpeed: 3 }));
  });
  await page.goto('/?test=1&speed=0&endgame=1');
  await page.locator('[data-title="new"]').click(SLOW);
  await page.waitForFunction(() => !!window.__kindrelsStory, null, SLOW);
  await expect(page.locator('[data-endgame="hub"]')).toBeVisible(SLOW);
}

const kept = (page: Page) =>
  page.evaluate(() => {
    const s = window.__kindrelsPlay?.state();
    return { party: s?.party.map((k) => `${k.formId}:${k.level}`), stored: s?.stored };
  });

test('set style: a Horizon Spire battle never offers a switch', async ({ page }) => {
  const errors: string[] = [];
  await openBoard(page, errors);
  await expect(page.locator('[data-endgame="spire-set-style"]')).toContainText('Set style');
  const spire = page.locator('[data-endgame="spire-panel"]');
  for (let i = 0; i < 3; i++) await spire.locator('[role="switch"]').nth(i).click();
  await page.locator('[data-endgame="spire-enter"]').click();
  await page.locator('[data-endgame="spire-battle"]').click();
  await fightToEnd(page);
  await expect(page.locator('[data-endgame="hub"]')).toBeVisible(SLOW);
  const e = await page.evaluate(() => window.__kindrelsPlay?.endgame());
  expect(e?.last?.kind).toBe('facility');
  expect(e?.last?.switchOffer).toBe(false);
  expect(e?.facilities['horizon-spire']?.runs).toBe(1);
  expect(errors).toEqual([]);
});

test('the Loan Ladder: a loaned team fights, then a swap or a new draw', async ({ page }) => {
  const errors: string[] = [];
  await openBoard(page, errors);
  const before = await kept(page);
  await expect(page.locator('[data-endgame="loan-set-style"]')).toBeVisible();
  await page.locator('[data-endgame="loan-enter"]').click();
  const team = page.locator('[data-endgame="loan-team"]');
  await expect(team).toBeVisible();
  const team0 = await team.textContent();
  await page.locator('[data-endgame="loan-battle"]').click();
  await fightToEnd(page);
  await expect(page.locator('[data-endgame="hub"]')).toBeVisible(SLOW);
  const e = await page.evaluate(() => window.__kindrelsPlay?.endgame());
  expect(e?.last?.kind).toBe('facility');
  expect(e?.last?.switchOffer).toBe(false);
  expect(e?.last?.playerUids.every((u) => u.startsWith('loan-'))).toBe(true);
  expect(e?.facilities['horizon-spire-loan']?.runs).toBe(1);
  // Nothing loaned reached the party or storage, and the party did not grow.
  expect(await kept(page)).toEqual(before);
  if (e?.last?.winner === 0) {
    expect(e.facilities['horizon-spire-loan']?.streak).toBe(1);
    // The draw is random. Take a Kindrel whose name is not on the loaned team yet when there is
    // one, so the swap shows in the team line; a family the team already has can only replace its
    // own slot, which leaves the line as it was.
    const takes = page.locator('[data-endgame="loan-take"]');
    const names = (await takes.allTextContents()).map((l) => l.replace(/^Take /, '').trim());
    const fresh = names.findIndex((n) => !(team0 ?? '').includes(n));
    await takes.nth(Math.max(0, fresh)).click();
    const give = page.locator('[data-endgame="loan-give"]:not([aria-disabled="true"]):not([disabled])');
    await give.first().click();
    const taken = names[Math.max(0, fresh)] ?? '';
    await expect(team).toContainText(taken);
    if (fresh >= 0) await expect(team).not.toHaveText(team0 ?? '');
    await expect(page.locator('[data-endgame="loan-take"]')).toHaveCount(0);
    await expect(page.locator('[data-endgame="loan-next"]')).toContainText('Battle 2 of 4');
  } else {
    expect(e?.facilities['horizon-spire-loan']?.streak).toBeNull();
    await page.locator('[data-endgame="loan-enter"]').click();
    await expect(team).toBeVisible();
    const e2 = await page.evaluate(() => window.__kindrelsPlay?.endgame());
    expect(e2?.facilities['horizon-spire-loan']?.runs).toBe(2);
  }
  expect(await kept(page)).toEqual(before);
  expect(errors).toEqual([]);
});
