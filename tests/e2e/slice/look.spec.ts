/**
 * The player's look (track C1; since NEWGAME step 3 of the new-game flow): a new game without
 * test start parameters reaches the look step; the chosen preset is saved, drawn in the world,
 * and restored by Continue. Back returns to the title without starting a game.
 */
import { expect, type Page, test } from '@playwright/test';
import { frames } from '../helpers';

const SLOW = { timeout: 30_000 };

function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  return errors;
}

/** New game from the title, through difficulty and name (a chip) to the look step. */
async function toLookStep(page: Page): Promise<void> {
  await page.locator('[data-title="new"]').click(SLOW);
  await page.locator('[data-new-game][data-step="difficulty"][data-ready]').waitFor(SLOW);
  await page.locator('[data-difficulty="normal"]').click();
  await page.locator('[data-new-game][data-step="name"][data-ready]').waitFor();
  await page.locator('[data-name="Rowan"]').click();
  await page.locator('[data-ng="next"]').click();
  await page.locator('[data-new-game][data-step="look"][data-ready]').waitFor();
}

const waitForWorld = (page: Page) =>
  page.waitForFunction(() => !!window.__kindrelsPlay && !!window.__kindrelsWorld?.state().areaId, null, SLOW);

/** The player look kept in the stored save (any slot), or null. */
const savedLook = (page: Page) =>
  page.evaluate(() => {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i) ?? '';
      if (key.endsWith('.backup')) continue;
      try {
        const env = JSON.parse(localStorage.getItem(key) ?? '');
        if (env?.format === 'kindrels-save') return env.slices?.world?.data?.playerLook ?? null;
      } catch {
        // Not a save.
      }
    }
    return null;
  });

test('the look chosen at new game is saved, drawn and restored', async ({ page }, info) => {
  const errors = watchErrors(page);
  await page.goto('/?test=1&speed=0&seed=3');
  await toLookStep(page);
  const picker = page.locator('[data-new-game]');
  const cards = picker.locator('[data-look]');
  expect(await cards.count()).toBeGreaterThanOrEqual(3);
  await expect(cards.nth(0)).toHaveAttribute('aria-checked', 'true');
  if (info.project.name === 'desktop') {
    // Keyboard: focus starts on the chosen card; arrows move and choose (a radio group), and
    // Enter on the card goes on to the confirmation (as FIX3b made the old picker's Enter start).
    await expect(cards.nth(0)).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await expect(cards.nth(2)).toHaveAttribute('aria-checked', 'true');
    await expect(cards.nth(0)).toHaveAttribute('aria-checked', 'false');
    await page.keyboard.press('Enter');
  } else {
    await cards.nth(2).click();
    await expect(cards.nth(2)).toHaveAttribute('aria-checked', 'true');
    await expect(cards.nth(0)).toHaveAttribute('aria-checked', 'false');
    await picker.locator('[data-ng="next"]').click();
  }
  await page.locator('[data-new-game][data-step="confirm"]').waitFor();
  await info.attach(`look-picker-${info.project.name}.png`, {
    body: await page.screenshot(),
    contentType: 'image/png',
  });
  await picker.locator('[data-ng="start"]').click();
  await waitForWorld(page);
  await frames(page, 5);
  expect(await page.evaluate(() => window.__kindrelsWorld?.state().look)).toBe('player-c');
  expect(await page.evaluate(() => window.__kindrelsPlay?.state().playerLook)).toBe('player-c');
  await expect.poll(() => savedLook(page), SLOW).toBe('player-c');

  await page.reload();
  await page.locator('[data-title="continue"]').click(SLOW);
  await waitForWorld(page);
  expect(await page.evaluate(() => window.__kindrelsWorld?.state().look)).toBe('player-c');
  expect(errors).toEqual([]);
});

test('Esc steps back from the look step to the title; a test start skips the flow', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'desktop', 'desktop only: the picker itself is checked above');
  const errors = watchErrors(page);
  await page.goto('/?test=1&speed=0&seed=3');
  await toLookStep(page);
  const picker = page.locator('[data-new-game]');
  for (const step of ['name', 'difficulty']) {
    await page.keyboard.press('Escape');
    await expect(picker).toHaveAttribute('data-step', step);
  }
  await page.keyboard.press('Escape');
  await expect(picker).toHaveCount(0);
  await expect(page.locator('[data-title="new"]')).toBeVisible();
  expect(await page.evaluate(() => !!window.__kindrelsPlay)).toBe(false);

  // `&look=<n>` chooses without the picker.
  await page.goto('/?test=1&speed=0&seed=3&look=3');
  await page.locator('[data-title="new"]').click(SLOW);
  await waitForWorld(page);
  expect(await page.evaluate(() => window.__kindrelsWorld?.state().look)).toBe('player-d');
  expect(errors).toEqual([]);
});
