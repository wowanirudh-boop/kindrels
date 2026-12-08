/**
 * Conditional evolution where the player stands (track EVO, design document §12 v0.21, v0.25).
 * An Axomere with plenty of EP stands on the coast of Glasswater Flats: its plains branch
 * (Axobrawl) is listed but locked. On the plains of the campus, one step later the game says it
 * can evolve here, and the evolution screen offers Axobrawl, while the arid branch stays locked.
 *
 * Runs with the real menu: keyboard on desktop, taps on the phones.
 */
import { expect, type Page, type TestInfo, test } from '@playwright/test';
import { frames } from '../helpers';

const SLOW = { timeout: 30_000 };
const START = '/?test=1&speed=0&seed=3&partner=puffwick&start=glasswater-flats,33,19';

const phone = (info: TestInfo) => info.project.name !== 'desktop';
const play = (page: Page) => page.evaluate(() => window.__kindrelsPlay?.state());

async function press(page: Page, info: TestInfo, selector: string): Promise<void> {
  const el = page.locator(selector).first();
  await el.waitFor(SLOW);
  if (phone(info)) await el.tap();
  else await el.click();
}

/** Presses Enter through dialogue until the world is free. */
async function settleWorld(page: Page): Promise<void> {
  for (let i = 0; i < 120; i++) {
    const v = await page.evaluate(() => ({
      busy: window.__kindrelsPlay?.state().busy ?? true,
      box: !!document.querySelector('.kr-textbox'),
    }));
    if (!v.busy && !v.box) return;
    if (v.box) await page.keyboard.press('Enter');
    await page.waitForTimeout(100);
  }
}

/** Opens party Kindrel `i`'s evolution screen through the menu; returns its branch cards. */
async function openEvolution(page: Page, info: TestInfo, i: number) {
  await page.keyboard.press('KeyM');
  await press(page, info, '[data-slice="party"]');
  await expect(page.locator('[data-screen="team"]')).toBeVisible(SLOW);
  await press(page, info, `[data-key="open-${i}"]`);
  const kindrel = page.locator('[data-screen="kindrel"]');
  await expect(kindrel).toBeVisible(SLOW);
  await press(page, info, '[data-screen="kindrel"] .kr-evo-ready .kr-btn');
  await expect(page.locator('[data-screen="evolution"] .kr-branch').first()).toBeVisible(SLOW);
  return page.locator('[data-screen="evolution"]');
}

/** Back out of the evolution screen, the Kindrel, the team and the menu. */
async function closeAll(page: Page): Promise<void> {
  for (let i = 0; i < 6; i++) {
    if (!(await page.evaluate(() => window.__kindrelsPlay?.menuOpen()))) return;
    await page.keyboard.press('Escape');
    await page.waitForTimeout(150);
  }
  await expect.poll(() => page.evaluate(() => window.__kindrelsPlay?.menuOpen()), SLOW).toBe(false);
}

const choose = (screen: ReturnType<Page['locator']>, to: string) =>
  screen.locator(`.kr-branch[data-to="${to}"] [data-key="choose-${to}"]`);

test('a habitat evolution opens in the right area', async ({ page }, info) => {
  test.setTimeout(120_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(START);
  await page.locator('[data-title="new"]').click(SLOW);
  await page.waitForFunction(
    () => !!window.__kindrelsPlay && !!window.__kindrelsWorld?.state().areaId,
    null,
    SLOW,
  );
  await frames(page, 10);
  await settleWorld(page);

  // An Axomere with enough EP for every branch, second in the party.
  await page.evaluate(() => {
    window.__kindrelsPlay?.give('axomere', 20, 'party');
    window.__kindrelsPlay?.tune(1, { ep: 500 });
  });
  await expect.poll(async () => (await play(page))?.party.length, SLOW).toBe(2);

  // On the coast: the plains branch is listed but locked, its plains check unmet.
  let screen = await openEvolution(page, info, 1);
  await expect(choose(screen, 'axobrawl')).toHaveAttribute('aria-disabled', 'true');
  await expect(screen.locator('.kr-branch[data-to="axobrawl"] [data-ok="0"]')).toHaveCount(1);
  await closeAll(page);

  // On the campus plains, one step on: the game says Axomere can evolve here.
  await page.evaluate(() => window.__kindrelsPlay?.place('campus', 17, 16));
  await settleWorld(page);
  // The toast lasts a few seconds: keep every toast text shown from here on.
  await page.evaluate(() => {
    const seen: string[] = [];
    (window as unknown as { __evoToasts: string[] }).__evoToasts = seen;
    new MutationObserver(() => {
      for (const t of document.querySelectorAll('.kr-toast')) seen.push(t.textContent ?? '');
    }).observe(document.body, { childList: true, subtree: true });
  });
  const x = async () =>
    ((await page.evaluate(() => window.__kindrelsWorld?.state())) as { x?: number } | undefined)?.x;
  const from = await x();
  // Hold the key until the step lands (a tap can fall between frames on a slow device).
  await page.keyboard.down('ArrowLeft');
  await expect.poll(x, SLOW).not.toBe(from);
  await page.keyboard.up('ArrowLeft');
  await expect
    .poll(
      () => page.evaluate(() => (window as unknown as { __evoToasts: string[] }).__evoToasts.join('|')),
      SLOW,
    )
    .toContain('Axomere can evolve here');

  screen = await openEvolution(page, info, 1);
  await expect(choose(screen, 'axobrawl')).not.toHaveAttribute('aria-disabled', 'true');
  await expect(screen.locator('.kr-branch[data-to="axobrawl"] [data-ok="0"]')).toHaveCount(0);
  // The arid branch still waits for arid ground.
  await expect(choose(screen, 'axodelve')).toHaveAttribute('aria-disabled', 'true');
  await info.attach(`evo-place-${info.project.name}.png`, {
    body: await page.screenshot(),
    contentType: 'image/png',
  });
  await closeAll(page);
  expect(errors).toEqual([]);
});
