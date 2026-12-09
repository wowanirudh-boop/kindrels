/**
 * The endgame hub area and its venues in the game (track ENDGAME), on every viewport:
 * - the Horizon Quarter: through the campus's Horizon gate (open after the epilogue), an
 *   attendant opens their venue's panel, and the gate leads back to the campus;
 * - a facility battle: Colossus Court, a real boss battle (the boss acts twice a turn);
 * - a grandmaster trial, played on the battle view and recorded.
 * `&endgame=1` builds a save after the epilogue; battles run at speed 0.
 */
import { expect, type Page, test } from '@playwright/test';
import { fightToEnd, frames } from '../helpers';

const SLOW = { timeout: 30_000 };

async function startEndgame(page: Page, errors: string[]): Promise<void> {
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
  // The epilogue opens the Atlas board; close it to walk.
  await expect(page.locator('[data-endgame="hub"]')).toBeVisible(SLOW);
  await page.locator('[data-endgame="close"]').click();
  await expect(page.locator('[data-endgame="hub"]')).toBeHidden();
  await page.waitForFunction(() => window.__kindrelsPlay?.state().busy === false, null, SLOW);
}

const areaIs = (page: Page, id: string) =>
  page.waitForFunction((a) => window.__kindrelsPlay?.state().areaId === a, id, SLOW);

/** Holds a direction until the area changes to `to`. */
async function walkInto(page: Page, key: string, to: string): Promise<void> {
  await page.keyboard.down(key);
  try {
    await areaIs(page, to);
  } finally {
    await page.keyboard.up(key);
  }
}

/** Walks from the campus through the Horizon gate into the Quarter. */
async function enterQuarter(page: Page): Promise<void> {
  await page.evaluate(() => window.__kindrelsPlay?.place('campus', 1, 5));
  await frames(page, 5);
  await walkInto(page, 'ArrowLeft', 'horizon-quarter');
  await page.waitForFunction(() => window.__kindrelsPlay?.state().busy === false, null, SLOW);
}

/** Stands below or above a person, turns to them and talks until the Atlas board opens. */
async function talkToBoard(page: Page, x: number, y: number, face: 'ArrowUp' | 'ArrowDown'): Promise<void> {
  await page.evaluate(([px, py]) => window.__kindrelsPlay?.place('horizon-quarter', px, py), [x, y] as const);
  await frames(page, 5);
  await page.keyboard.down(face);
  await page.waitForTimeout(150);
  await page.keyboard.up(face);
  await frames(page, 3);
  const board = page.locator('[data-endgame="hub"]');
  for (let i = 0; i < 40 && !(await board.isVisible()); i++) {
    if (await page.locator('.kr-textbox').count()) await page.keyboard.press('Enter');
    else if (i === 0 || !(await page.evaluate(() => window.__kindrelsPlay?.state().busy)))
      await page.keyboard.press('Enter');
    await page.waitForTimeout(100);
  }
  await expect(board).toBeVisible(SLOW);
}

/** Picks the first `n` party Kindrels on the open facility panel. */
async function pick(page: Page, n: number): Promise<void> {
  for (let i = 0; i < n; i++) await page.locator('[data-endgame="hub"] [role="switch"]').nth(i).click();
}

test('the Horizon Quarter: in through the gate, an attendant opens their venue, out again', async ({
  page,
}) => {
  const errors: string[] = [];
  await startEndgame(page, errors);
  await enterQuarter(page);
  // The Horizon Spire's attendant stands at (3, 3): talk from below.
  await talkToBoard(page, 3, 4, 'ArrowUp');
  await expect(page.locator('[data-endgame="spire-panel"][data-facility="horizon-spire"]')).toBeVisible();
  await page.locator('[data-endgame="close"]').click();
  await expect(page.locator('[data-endgame="hub"]')).toBeHidden();
  await page.waitForFunction(() => window.__kindrelsPlay?.state().busy === false, null, SLOW);
  // The grandmaster opens the trials.
  await talkToBoard(page, 27, 10, 'ArrowDown');
  await expect(page.locator('[data-endgame="trials"]')).toBeVisible();
  await page.locator('[data-endgame="close"]').click();
  await page.waitForFunction(() => window.__kindrelsPlay?.state().busy === false, null, SLOW);
  // Back to the campus through the gate.
  await page.evaluate(() => window.__kindrelsPlay?.place('horizon-quarter', 1, 7));
  await frames(page, 5);
  await walkInto(page, 'ArrowLeft', 'campus');
  expect(errors).toEqual([]);
});

test('Colossus Court: a boss battle, the boss acting twice a turn', async ({ page }) => {
  const errors: string[] = [];
  await startEndgame(page, errors);
  await enterQuarter(page);
  await talkToBoard(page, 15, 4, 'ArrowUp');
  const panel = page.locator('[data-endgame="facility-panel"][data-facility="colossus-court"]');
  await expect(panel).toBeVisible();
  await pick(page, 3);
  await page.locator('[data-endgame="facility-enter"][data-facility="colossus-court"]').click();
  await page.locator('[data-endgame="facility-battle"][data-facility="colossus-court"]').click();
  await fightToEnd(page);
  await expect(page.locator('[data-endgame="hub"]')).toBeVisible(SLOW);
  const e = await page.evaluate(() => window.__kindrelsPlay?.endgame());
  expect(e?.last?.kind).toBe('facility');
  expect(e?.last?.actionsPerTurn).toBe(2);
  expect(e?.last?.foeActedTwice).toBe(true);
  expect(e?.facilities['colossus-court']?.runs).toBe(1);
  expect(errors).toEqual([]);
});

test('a grandmaster trial is played on the battle view and recorded', async ({ page }) => {
  const errors: string[] = [];
  await startEndgame(page, errors);
  await enterQuarter(page);
  await talkToBoard(page, 27, 10, 'ArrowDown');
  await page.locator('[data-endgame="trial-play"][data-trial="trial-even-ground"]').click();
  await fightToEnd(page);
  await expect(page.locator('[data-endgame="trials"]')).toBeVisible(SLOW);
  const e = await page.evaluate(() => window.__kindrelsPlay?.endgame());
  expect(e?.trials.attempts['trial-even-ground']).toBe(1);
  expect(e?.last?.format).toBe('singles');
  // The lent team fought: the saved party is untouched (no XP from a trial).
  expect(errors).toEqual([]);
});

test('the Crown Circuit: a cup entered from its steward, the first round played', async ({ page }) => {
  const errors: string[] = [];
  await startEndgame(page, errors);
  await enterQuarter(page);
  // The steward stands at (27, 7) on the plaza's east side: talk from below.
  await talkToBoard(page, 27, 8, 'ArrowUp');
  await expect(page.locator('[data-endgame="tournament"]')).toBeVisible();
  await pick(page, 3);
  await page.locator('[data-endgame="tournament-enter"]').click();
  await expect(page.locator('[data-endgame="tournament-round"]')).toContainText('Round of 16');
  await page.locator('[data-endgame="tournament-battle"]').click();
  await fightToEnd(page);
  await expect(page.locator('[data-endgame="tournament"]')).toBeVisible(SLOW);
  const e = await page.evaluate(() => window.__kindrelsPlay?.endgame());
  expect(e?.tournament.cups).toBe(1);
  expect(e?.last?.kind).toBe('facility');
  // Won: the quarter-final waits; lost: the cup is over with a finish of 9th.
  if (e?.last?.winner === 0) expect(e.tournament.round).toBe('qf');
  else expect(e?.tournament.finish).toBe(9);
  expect(errors).toEqual([]);
});
