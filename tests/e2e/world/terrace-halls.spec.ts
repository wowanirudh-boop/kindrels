/**
 * The Terrace hall trials in the browser (track LEADERS-terrace): a region test start, then the
 * player is placed below each hall's trial keeper, talks to it and takes the first answer (the
 * right one): the trial's flag is set and its held item is in the bag. Every project, since the
 * keeper's question is a choice box.
 */
import { expect, type Page, test } from '@playwright/test';
import { TERRACE_TRIAL_FACTS, trialPassedFlag } from '../../../content/regions/terrace/world/hall-trials';
import { frames, talkUntil } from '../helpers';

const SLOW = { timeout: 30_000 };
const play = (page: Page) => page.evaluate(() => window.__kindrelsPlay?.state());
const flags = (page: Page) => page.evaluate(() => window.__kindrelsStory?.state().flags ?? {});

test('each Terrace hall’s trial keeper asks, and the right answer earns its item', async ({ page }) => {
  test.setTimeout(240_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto('/?test=1&speed=0&seed=7&region=terrace&spot=hub');
  await page.locator('[data-title="new"]').click(SLOW);
  await page.waitForFunction(
    () => !!window.__kindrelsPlay && !!window.__kindrelsWorld?.state().areaId,
    null,
    SLOW,
  );
  await frames(page, 10);
  await talkUntil(page, async () => true);

  for (const t of TERRACE_TRIAL_FACTS) {
    const area = `${t.slug}-hall`;
    await page.evaluate((a) => window.__kindrelsPlay?.place(a, 10, 12), area);
    await page.waitForFunction((a) => window.__kindrelsWorld?.state().areaId === a, area, SLOW);
    await frames(page, 10);
    await talkUntil(page, async () => true);
    // Face the keeper (one tile north) and talk.
    for (
      let i = 0;
      i < 10 && (await page.evaluate(() => window.__kindrelsWorld?.state().facing)) !== 'up';
      i++
    ) {
      await page.keyboard.down('ArrowUp');
      await page.waitForTimeout(120);
      await page.keyboard.up('ArrowUp');
      await frames(page, 4);
    }
    expect(await page.evaluate(() => window.__kindrelsWorld?.state()), area).toMatchObject({ x: 10, y: 12 });
    const flag = trialPassedFlag(t.slug);
    for (let i = 0; i < 5 && !(await page.locator('.kr-textbox').count()); i++) {
      await page.keyboard.press('Enter');
      await page.waitForTimeout(200);
    }
    await talkUntil(page, async () => (await flags(page))[flag] === true);
    expect((await flags(page))[flag], area).toBe(true);
    expect((await play(page))?.items[t.reward] ?? 0, `${area}: ${t.reward}`).toBeGreaterThanOrEqual(1);
  }
  expect(errors).toEqual([]);
});
