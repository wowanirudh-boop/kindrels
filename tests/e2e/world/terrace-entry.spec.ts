/**
 * The Terrace Highlands' entry in the browser (track ENTRY-terrace): a region test start places
 * the player in Barleygate, the gate village; the intro runs on entering an area, so the test
 * walks east into Stepvale and back. The title card and the gatewarden's boxes show, the intro
 * flag is set, and walking back into Barleygate again plays nothing. Desktop only: the
 * dialogue box itself is the UI kit's, checked at every viewport elsewhere.
 */
import { expect, type Page, test } from '@playwright/test';
import { frames, talkThrough } from '../helpers';

const SLOW = { timeout: 30_000 };

const areaId = (page: Page) => page.evaluate(() => window.__kindrelsWorld?.state().areaId);
const flags = (page: Page) => page.evaluate(() => window.__kindrelsStory?.state().flags ?? {});

/** Holds an arrow key until the player stands in `want` (or the time runs out). */
async function walkInto(page: Page, key: string, want: string): Promise<void> {
  await page.keyboard.down(key);
  try {
    await page.waitForFunction((w) => window.__kindrelsWorld?.state().areaId === w, want, SLOW);
  } finally {
    await page.keyboard.up(key);
  }
}

test('the Terrace intro plays once in Barleygate, with a title card and the gatewarden', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'desktop', 'desktop only');
  test.setTimeout(120_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto('/?test=1&speed=0&seed=7&region=terrace');
  await page.locator('[data-title="new"]').click(SLOW);
  await page.waitForFunction(() => window.__kindrelsWorld?.state().areaId === 'barleygate', null, SLOW);
  await frames(page, 10);

  await walkInto(page, 'ArrowRight', 'stepvale');
  // Stepvale's own arrival scene may play here; finish it before walking back.
  await talkThrough(page, async () => true);
  await walkInto(page, 'ArrowLeft', 'barleygate');

  await expect(page.locator('.kr-textbox__text')).toContainText('The Terrace Highlands', SLOW);
  const speaker = page.locator('.kr-textbox__speaker');
  for (let i = 0; i < 40 && (await speaker.textContent()) !== 'Gatewarden Pell'; i++) {
    await page.keyboard.press('Enter');
    await page.waitForTimeout(150);
  }
  await expect(speaker).toHaveText('Gatewarden Pell', SLOW);
  await talkThrough(page, async () => (await flags(page))['terrace-intro-seen'] === true);
  expect(await areaId(page)).toBe('barleygate');

  // Once only: out to Stepvale and back again, and no box opens.
  await walkInto(page, 'ArrowRight', 'stepvale');
  await walkInto(page, 'ArrowLeft', 'barleygate');
  await frames(page, 30);
  await expect(page.locator('.kr-textbox')).toHaveCount(0);
  expect(errors).toEqual([]);
});
