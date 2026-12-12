/**
 * Track FRONTIER in the game, on every viewport (owner decisions of 2026-12-09, GDD v0.70):
 * - set style: a Horizon Spire battle plays with no switch offer, and the panel says so;
 * - the Loan Ladder: a team is loaned from the pool, one battle is played with the loaned
 *   Kindrels (the party and storage untouched), then a swap after the win.
 * `&endgame=1` builds a save after the epilogue, whose Atlas board shows both panels. The save
 * seed is fixed (`SEED`), which fixes the loaned team, the opponents and every battle seed, so
 * each run takes the same short path (the browser's play is deterministic). A loss path and
 * random draws are covered by tests/sim/endgame/loan.test.ts.
 */
import { expect, type Page, test } from '@playwright/test';
import { fightToEnd } from '../helpers';

const SLOW = { timeout: 30_000 };
/** A fixed save seed: the same loaned team, opponent and battle on every run (see below). */
const SEED = 41;

async function openBoard(page: Page, errors: string[]): Promise<void> {
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  // These tests check the facility rules, not the battle staging: play with the player's own
  // "skip animations" and instant-text preferences so the battles fit the time limit on CI.
  await page.addInitScript(() => {
    localStorage.setItem('kindrels.prefs.v1', JSON.stringify({ battleSpeed: 'skip', textSpeed: 3 }));
  });
  await page.goto(`/?test=1&speed=0&endgame=1&seed=${SEED}`);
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

test('the Loan Ladder: a loaned team wins its first battle, then swaps', async ({ page }) => {
  const errors: string[] = [];
  await openBoard(page, errors);
  const before = await kept(page);
  await expect(page.locator('[data-endgame="loan-set-style"]')).toBeVisible();
  await page.locator('[data-endgame="loan-enter"]').click();
  const team = page.locator('[data-endgame="loan-team"]');
  await expect(team).toBeVisible();
  const team0 = await team.textContent();
  await page.locator('[data-endgame="loan-battle"]').click();
  // v0.85: Bowreaper's physical Titan Press hits harder than its first, special move.
  await page.locator('.kb-commands [data-opt="fight"]').click();
  await page.locator('.kb-commands [data-opt="move:titan-press"]').click();
  await fightToEnd(page);
  await expect(page.locator('[data-endgame="hub"]')).toBeVisible(SLOW);
  const e = await page.evaluate(() => window.__kindrelsPlay?.endgame());
  expect(e?.last?.kind).toBe('facility');
  expect(e?.last?.switchOffer).toBe(false);
  expect(e?.last?.playerUids.every((u) => u.startsWith('loan-'))).toBe(true);
  expect(e?.facilities['horizon-spire-loan']?.runs).toBe(1);
  // Nothing loaned reached the party or storage, and the party did not grow.
  expect(await kept(page)).toEqual(before);
  // The fixed seed wins this first battle, so the swap is on offer. Only Kindrels of families the
  // loaned team lacks are offered, so any take changes the team line.
  expect(e?.last?.winner).toBe(0);
  expect(e?.facilities['horizon-spire-loan']?.streak).toBe(1);
  const takes = page.locator('[data-endgame="loan-take"]');
  const taken = ((await takes.first().textContent()) ?? '').replace(/^Take /, '').trim();
  expect(taken).not.toBe('');
  expect(team0).not.toContain(taken);
  await takes.first().click();
  await page.locator('[data-endgame="loan-give"]:not([aria-disabled="true"])').first().click();
  await expect(team).toContainText(taken);
  await expect(page.locator('[data-endgame="loan-take"]')).toHaveCount(0);
  await expect(page.locator('[data-endgame="loan-next"]')).toContainText('Battle 2 of 4');
  expect(await kept(page)).toEqual(before);
  expect(errors).toEqual([]);
});
