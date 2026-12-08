/**
 * Trainer classes in the browser (track CLASS; design document §18 v0.36, v0.38; §19 v0.37):
 * - the first class choice comes once a partner has joined (`&classOffer=1` keeps the offer on
 *   a `&partner` start), and a Call the class enhances is marked in battle;
 * - Menu → Trainer shows the rank, changes the class outside battle, and opens the secondary
 *   class at trainer rank 3 (the rank comes from the ledger; the check adds hall wins and titles
 *   through the test hook instead of fighting two regions).
 * Every viewport: desktop, phone portrait and phone landscape.
 */
import { expect, type Page, test } from '@playwright/test';
import { CHOICE_PAUSE_MS, frames, pageErrors } from '../helpers';

const SLOW = { timeout: 30_000 };

const trainer = (page: Page) => page.evaluate(() => window.__kindrelsPlay?.trainer());

async function newGame(page: Page, extra: string): Promise<void> {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  (page as Page & { kindrelsErrors?: string[] }).kindrelsErrors = errors;
  await page.goto(`/?test=1&speed=0&seed=5${extra}`);
  await page.locator('[data-title="new"]').click(SLOW);
  await page.waitForFunction(() => !!window.__kindrelsPlay?.trainer, null, SLOW);
  await frames(page, 10);
}

/** Presses Enter through plain lines, then clicks the choice whose text is `text`. */
async function pick(page: Page, text: string): Promise<void> {
  const b = page.locator('.kr-textbox__choices button', { hasText: text }).first();
  for (let i = 0; i < 80 && !(await b.count()); i++) {
    if (
      (await page.locator('.kr-textbox').count()) &&
      !(await page.locator('.kr-textbox__choices button').count())
    )
      await page.keyboard.press('Enter');
    await page.waitForTimeout(150);
  }
  await page.waitForTimeout(CHOICE_PAUSE_MS);
  await b.click(SLOW);
}

/** Presses Enter through plain dialogue until `done` holds. */
async function until(page: Page, done: () => Promise<boolean>): Promise<void> {
  for (let i = 0; i < 80; i++) {
    if (await done()) return;
    if (await page.locator('.kr-textbox').count()) await page.keyboard.press('Enter');
    await page.waitForTimeout(120);
  }
  throw new Error('the dialogue did not end');
}

async function openMenu(page: Page): Promise<void> {
  await page.keyboard.press('KeyM');
  await page.locator('[data-slice="party"]').waitFor(SLOW);
}

async function openTrainer(page: Page): Promise<void> {
  await openMenu(page);
  await page.locator('[data-slice="trainer"]').click(SLOW);
  await page.locator('[data-slice="trainer-panel"]').waitFor(SLOW);
}

async function closeMenu(page: Page): Promise<void> {
  for (let i = 0; i < 4 && (await page.evaluate(() => window.__kindrelsPlay?.menuOpen())); i++) {
    await page.keyboard.press('Escape');
    await page.waitForTimeout(150);
  }
}

test('the first class choice after the partner, and an enhanced Call in battle', async ({ page }) => {
  await newGame(page, '&start=glasswater-flats,33,19&partner=puffwick&classOffer=1');
  // The offer: look at the Tactician, go back, register as a Warden.
  await pick(page, 'Tactician');
  await expect(page.locator('.kr-textbox')).toContainText('Enhanced Calls: Withdraw and Analyse');
  await pick(page, 'See the others');
  await pick(page, 'Warden');
  await pick(page, 'Register as Warden');
  await until(
    page,
    async () => (await trainer(page))?.primary === 'warden' && !(await page.locator('.kr-textbox').count()),
  );
  expect((await trainer(page))?.primary).toBe('warden');

  // A wild battle: the Calls list marks Brace (the Warden's enhanced Call) and lists all three
  // new Calls.
  // The battle's promise ends with the page; the check reads the screen while it runs.
  void page.evaluate(() => window.__kindrelsPlay?.wild('nutgrub', 2)).catch(() => undefined);
  await page.locator('.kb-commands [data-opt="call"]').click(SLOW);
  const brace = page.locator('.kb-commands [data-opt="call:brace"]');
  await expect(brace).toBeVisible();
  await expect(brace.locator('[data-enhanced="1"]')).toHaveText('Class');
  await expect(page.locator('.kb-commands [data-opt="call:disrupt"]')).toBeVisible();
  await expect(page.locator('.kb-commands [data-opt="call:recover"]')).toBeVisible();
  await expect(page.locator('.kb-commands [data-opt="call:disrupt"] [data-enhanced="1"]')).toHaveCount(0);
  expect(pageErrors(page)).toEqual([]);
});

test('Menu → Trainer: rank on the card, a class change, the secondary class at rank 3', async ({ page }) => {
  await newGame(page, '&region=tidewater');
  // A test start does not interrupt with the offer; the menu chooses.
  expect((await trainer(page))?.primary).toBeNull();
  await openMenu(page);
  await expect(page.locator('[data-slice="card-rank"]')).toHaveText('1');
  await expect(page.locator('[data-slice="card-class"]')).toHaveText('None');
  await page.locator('[data-slice="trainer"]').click(SLOW);
  await page.locator('[data-slice="trainer-panel"]').waitFor(SLOW);
  await expect(page.locator('[data-slice="rank"]')).toHaveAttribute('data-rank', '1');
  await expect(page.locator('[data-slice="secondary-locked"]')).toBeVisible();
  await page.locator('[data-class="tactician"] button').click();
  await expect(page.locator('[data-slice="primary"]')).toHaveText('Tactician');
  // A Beastmaster designates a Kindrel for its extra tier-4 talent.
  await page.locator('[data-class="beastmaster"] button').click();
  await page.locator('[data-slice="designate"] [data-designate] button').first().click();
  await expect(page.locator('[data-slice="designate"]')).toContainText('Designated');
  // Switching keeps going outside battle.
  await page.locator('[data-class="naturalist"] button').click();
  await expect(page.locator('[data-slice="primary"]')).toHaveText('Naturalist');
  expect((await trainer(page))?.primary).toBe('naturalist');
  await closeMenu(page);

  // Rank up: two regions' halls and titles.
  await page.evaluate(() => {
    window.__kindrelsPlay?.accomplish('hallWin', 12);
    window.__kindrelsPlay?.accomplish('championshipTitle', 2);
  });
  expect((await trainer(page))?.rank).toBeGreaterThanOrEqual(3);
  await openTrainer(page);
  await expect(page.locator('[data-slice="secondary-open"]')).toBeVisible();
  await page.locator('[data-secondary="warden:brace"] button').click();
  await expect(page.locator('[data-slice="secondary"]')).toContainText('Warden');
  expect((await trainer(page))?.secondary).toBe('warden');
  await closeMenu(page);
  await openMenu(page);
  await expect(page.locator('[data-slice="card-rank"]')).not.toHaveText('1');
  await expect(page.locator('[data-slice="card-class"]')).toHaveText('Naturalist');
  expect(pageErrors(page)).toEqual([]);
});
