// Battle input (track FIX1; playtest human-1, issue 13), on `?scene=battle-fixture`:
// - the keyboard focus is on Fight when the battle's first turn opens, and again at every turn;
// - Confirm pressed while the battle text plays never opens the Log, and the press that hurries
//   the text along does not also pick a command: Confirm is held back for a moment once the
//   commands appear, then works.
import { expect, type Page, test } from '@playwright/test';
import { openGame, pageErrors } from '../helpers';

/** The input guard of src/game/battle/commands.ts (`GUARD_MS`). */
const GUARD_MS = 350;

const battle = (o: Record<string, string> = {}) =>
  `&${new URLSearchParams({ scene: 'battle-fixture', motion: 'minimal', ...o })}`;
const mode = (page: Page) => page.evaluate(() => window.__battle?.mode() ?? 'none');
const focusedOpt = (page: Page) =>
  page.evaluate(() => (document.activeElement as HTMLElement | null)?.dataset.opt ?? null);
const logOpen = (page: Page) => page.locator('.kb-log').count();

async function waitMode(page: Page, modes: string[]): Promise<void> {
  await page.waitForFunction((m) => m.includes(window.__battle?.mode() ?? 'none'), modes, {
    timeout: 30_000,
  });
}

test('the keyboard focus is on Fight at the first turn and at every turn after', async ({ page }) => {
  await openGame(page, battle({ speed: '0' }));
  await waitMode(page, ['root']);
  expect(await focusedOpt(page)).toBe('fight');
  for (let turn = 0; turn < 3; turn++) {
    await page.locator('.kb-commands [data-opt="fight"]').click();
    await waitMode(page, ['list']);
    await page.locator('.kb-commands [data-opt^="move:"]:not([aria-disabled="true"])').first().click();
    await waitMode(page, ['root', 'replace', 'end']);
    if ((await mode(page)) !== 'root') break;
    expect(await focusedOpt(page)).toBe('fight');
  }
  expect(pageErrors(page)).toEqual([]);
});

test('Confirm during the battle text opens no Log and picks no command', async ({ page }) => {
  // Normal speed, so the opening lines take long enough to press Confirm through them.
  await openGame(page, battle({ speed: '1' }));
  let pressedIdle = 0;
  for (let i = 0; i < 400 && (await mode(page)) !== 'root'; i++) {
    if ((await mode(page)) === 'idle') {
      await page.keyboard.press('Enter');
      pressedIdle++;
    }
    await page.waitForTimeout(40);
  }
  // The next press in the same burst lands on the fresh commands: held back.
  await page.keyboard.press('Enter');
  expect(pressedIdle).toBeGreaterThan(0);
  expect(await mode(page)).toBe('root');
  expect(await logOpen(page)).toBe(0);
  expect(await focusedOpt(page)).toBe('fight');
  // A moment later, Confirm picks the focused command.
  await page.waitForTimeout(GUARD_MS + 100);
  await page.keyboard.press('Enter');
  await waitMode(page, ['list']);
  expect(pageErrors(page)).toEqual([]);
});

test('a pointer press on a command is never held back', async ({ page }) => {
  await openGame(page, battle({ speed: '1' }));
  for (let i = 0; i < 400 && (await mode(page)) !== 'root'; i++) {
    if ((await mode(page)) === 'idle') await page.keyboard.press('Enter');
    await page.waitForTimeout(40);
  }
  await page.locator('.kb-commands [data-opt="fight"]').click();
  await waitMode(page, ['list']);
  expect(pageErrors(page)).toEqual([]);
});

// FIX2 (playtests speedrun-b/c: the Fight list opened on a status Move): the list focuses a
// damaging Move first, then the Kindrel's last chosen Move.
test('the Fight list focuses a damaging Move, then the last one used', async ({ page }) => {
  await openGame(page, battle({ speed: '0' }));
  await waitMode(page, ['root']);
  await page.locator('.kb-commands [data-opt="fight"]').click();
  await waitMode(page, ['list']);
  const focusedText = () => page.evaluate(() => document.activeElement?.textContent ?? '');
  expect(await focusedText()).toMatch(/Power \d+/);
  const damaging = page.locator('.kb-commands [data-opt^="move:"]:not([aria-disabled="true"])', {
    hasText: /Power \d+/,
  });
  const picked = await damaging.last().getAttribute('data-opt');
  await damaging.last().click();
  await waitMode(page, ['root', 'replace', 'end']);
  test.skip((await mode(page)) !== 'root', 'the battle ended on the first turn');
  await page.locator('.kb-commands [data-opt="fight"]').click();
  await waitMode(page, ['list']);
  expect(await focusedOpt(page)).toBe(picked);
  expect(pageErrors(page)).toEqual([]);
});
