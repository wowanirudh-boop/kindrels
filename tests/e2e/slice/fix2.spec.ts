/**
 * Playtest fixes (track FIX2; blind playtests speedrun-a…d and hplay-2):
 * - the title's "Enter to begin" works without a click first;
 * - the starter cards take the arrow keys and Enter, and on a phone in portrait no card's text
 *   is wider than its card;
 * - Esc leaves the shop.
 */
import { expect, type Page, test } from '@playwright/test';

const SLOW = { timeout: 30_000 };

const play = (page: Page) => page.evaluate(() => window.__kindrelsPlay?.state());

async function title(page: Page, query: string): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(`/?test=1&speed=0${query}`);
  await page.locator('[data-title="new"]').waitFor(SLOW);
  return errors;
}

/** New game, then Enter through chapter 0's lines until the starter cards show. */
async function toStarterCards(page: Page): Promise<void> {
  await page.locator('[data-title="new"]').click();
  await page.waitForFunction(() => !!window.__kindrelsWorld?.state().areaId, null, SLOW);
  for (let i = 0; i < 400 && !(await page.locator('.kr-textbox--cards').count()); i++) {
    if (await page.locator('.kr-textbox').count()) await page.keyboard.press('Enter');
    else await page.waitForTimeout(50);
  }
  await expect(page.locator('.kr-textbox--cards .kr-textbox__choices .kr-btn')).toHaveCount(3);
}

test('Enter on the title starts a new game with no click first', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'a keyboard check');
  const errors = await title(page, '');
  await expect(page.locator('[data-title="new"]')).toBeFocused();
  await page.keyboard.press('Enter');
  // The new game's first step: the look picker.
  await expect(page.getByRole('dialog')).toBeVisible();
  expect(errors).toEqual([]);
});

test('the starter cards: Right moves to the next card and Enter picks it', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'a keyboard check');
  test.setTimeout(90_000);
  const errors = await title(page, '&look=0&start=campus,12,16');
  await toStarterCards(page);
  const cards = page.locator('.kr-textbox__choices .kr-btn');
  await page.keyboard.press('ArrowRight');
  await expect(cards.nth(1)).toBeFocused();
  // The cards hold back the Enter burst that brought them up (FIX3b, src/game/ui/kit/burst.ts):
  // the player pauses on them before choosing.
  await page.waitForTimeout(400);
  await page.keyboard.press('Enter');
  await expect(page.locator('.kr-textbox__text')).toContainText(/Bring \w+ along/);
  expect(errors).toEqual([]);
});

test('the starter cards: no text overflows its card on a phone in portrait', async ({ page }, info) => {
  test.skip(info.project.name !== 'phone-portrait', 'the narrow layout');
  test.setTimeout(90_000);
  const errors = await title(page, '&look=0&start=campus,12,16');
  await toStarterCards(page);
  const overflow = await page.evaluate(() => {
    const out: string[] = [];
    for (const card of document.querySelectorAll<HTMLElement>('.kr-textbox__choices .kr-btn')) {
      const box = card.getBoundingClientRect();
      if (card.scrollWidth > card.clientWidth) out.push(`card ${card.textContent?.slice(0, 20)}`);
      for (const el of card.querySelectorAll<HTMLElement>('*')) {
        // Screen-reader-only text is clipped on purpose.
        if (el.closest('.kr-sr') || el.getClientRects().length === 0) continue;
        const r = el.getBoundingClientRect();
        if (el.scrollWidth > el.clientWidth || r.right > box.right + 0.5 || r.left < box.left - 0.5)
          out.push(`${el.className}: ${el.textContent?.slice(0, 30)}`);
      }
    }
    return out;
  });
  expect(overflow).toEqual([]);
  expect(errors).toEqual([]);
});

test('Esc leaves the shop', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'a keyboard check');
  // Below the campus shop clerk, who stands at (31, 6).
  const errors = await title(page, '&start=campus,31,7&partner=puffwick');
  await page.locator('[data-title="new"]').click();
  await page.waitForFunction(() => window.__kindrelsWorld?.state().drawn === true, null, SLOW);
  for (let i = 0; i < 10 && !(await page.locator('.kr-textbox__choices').count()); i++) {
    if (!(await page.locator('.kr-textbox').count())) {
      await page.keyboard.down('ArrowUp');
      await page.waitForTimeout(120);
      await page.keyboard.up('ArrowUp');
      await page.waitForTimeout(200);
    }
    await page.keyboard.press('Enter');
    await page.waitForTimeout(300);
  }
  // The clerk's greeting (its first choice opens the shop) until the shop's own question.
  for (let i = 0; i < 40; i++) {
    const text = (await page.locator('.kr-textbox__text').textContent()) ?? '';
    if (text.includes('What would you like?')) break;
    const choices = page.locator('.kr-textbox__choices button');
    if (await choices.count()) await choices.first().click();
    else await page.keyboard.press('Enter');
    await page.waitForTimeout(150);
  }
  await expect(page.locator('.kr-textbox__text')).toContainText('What would you like?');
  const marks = (await play(page))?.marks;
  await page.keyboard.press('Escape');
  await expect(page.locator('.kr-textbox__text')).toContainText('Come back any time', SLOW);
  expect((await play(page))?.marks).toBe(marks);
  expect(errors).toEqual([]);
});
