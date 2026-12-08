// TOWNLIFE-CORE (owner direction v0.69): the quest log shows the quests under way, the step each
// is on and who gave it, on every viewport, and Back returns to the menu.
import { expect, type Page, type TestInfo, test } from '@playwright/test';
import { frames } from '../helpers';

const SLOW = { timeout: 30_000 };

async function start(page: Page): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto('/?test=1&speed=0&seed=5&start=campus,16,16&partner=puffwick');
  await page.locator('[data-title="new"]').click(SLOW);
  await page.waitForFunction(
    () => !!window.__kindrelsPlay && !!window.__kindrelsWorld?.state().areaId,
    null,
    SLOW,
  );
  await frames(page, 10);
  return errors;
}

const phone = (info: TestInfo) => info.project.name !== 'desktop';

async function press(page: Page, info: TestInfo, selector: string): Promise<void> {
  const el = page.locator(selector).first();
  await el.waitFor(SLOW);
  if (phone(info)) await el.tap();
  else await el.click();
}

async function openMenu(page: Page): Promise<void> {
  await page.keyboard.press('KeyM');
  await expect(page.locator('[data-slice="party"]')).toBeVisible();
}

/** The element lies inside the viewport across (no sideways overflow). */
async function fitsAcross(page: Page, selector: string): Promise<void> {
  const box = await page.locator(selector).first().boundingBox();
  const vw = page.viewportSize()?.width ?? 0;
  expect(box).not.toBeNull();
  expect(box?.x ?? -1).toBeGreaterThanOrEqual(0);
  expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(vw + 1);
}

test('the quest log is empty before any quest, and says how to find one', async ({ page }, info) => {
  const errors = await start(page);
  await openMenu(page);
  await expect(page.locator('[data-slice="quests"]')).toContainText('None under way');
  await press(page, info, '[data-slice="quests"]');
  await expect(page.locator('[data-slice="quest-empty"]')).toBeVisible();
  expect(errors).toEqual([]);
});

test('the quest log shows active quests, their current step and giver, and finished ones', async ({
  page,
}, info) => {
  const errors = await start(page);
  const ids = await page.evaluate(() => window.__kindrelsPlay?.questIds() ?? []);
  expect(ids.length).toBeGreaterThan(1);
  const [active, finished] = ids as [string, string];
  await page.evaluate(
    async ([a, f]) => {
      await window.__kindrelsPlay?.quest(a as string, 1);
      await window.__kindrelsPlay?.quest(f as string, 99);
    },
    [active, finished],
  );
  await openMenu(page);
  await expect(page.locator('[data-slice="quests"]')).toContainText('1 under way');
  await press(page, info, '[data-slice="quests"]');

  const card = page.locator(`[data-quest="${active}"]`);
  await expect(card).toBeVisible();
  await expect(card.locator('[data-slice="quest-giver"]')).toContainText(/^From \S/);
  await expect(card.locator('[data-slice="quest-now"]')).toHaveCount(1);
  await expect(card.locator('[data-slice="quest-now"]')).toContainText('Now:');
  await expect(card.locator('[data-slice="quest-done"]')).toHaveCount(1);
  await expect(page.locator('[data-slice="quest-done-list"]')).toBeVisible();
  await fitsAcross(page, `[data-quest="${active}"]`);
  await fitsAcross(page, '[data-slice="quest-log"]');

  const body = await page.screenshot();
  await info.attach(`quest-log-${info.project.name}.png`, { body, contentType: 'image/png' });

  // Back returns to the menu.
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-slice="party"]')).toBeVisible();
  expect(errors).toEqual([]);
});
