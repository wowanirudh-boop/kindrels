/**
 * The Starwell way in, in the browser (track ENTRY-starwell): a test start places the player in
 * Wayspring, the gate village; walking east into Oasis Rest and back plays the region intro once
 * (the title card, then the gate warden), sets its flag, and never plays it again.
 * Desktop only: a walk across the village.
 */
import { expect, type Page, test } from '@playwright/test';
import { talkThrough } from '../helpers';

const SLOW = { timeout: 30_000 };
const world = (page: Page) => page.evaluate(() => window.__kindrelsWorld?.state());
const box = (page: Page) => page.evaluate(() => document.querySelector('.kr-textbox')?.textContent ?? null);
const idle = async (page: Page) => !(await page.evaluate(() => window.__kindrelsPlay?.state().busy ?? false));

/** Holds `key` until the player is in `areaId` or a dialogue box opens. */
async function walkInto(page: Page, key: string, areaId: string): Promise<void> {
  await page.keyboard.down(key);
  await expect
    .poll(async () => (await world(page))?.areaId === areaId || (await box(page)) !== null, SLOW)
    .toBe(true);
  await page.keyboard.up(key);
}

test('the Starwell intro plays once, on entering Wayspring', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'one walk, on desktop');
  test.setTimeout(120_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/?test=1&speed=0&seed=7&region=starwell&spot=hub');
  await page.locator('[data-title="new"]').click(SLOW);
  await page.waitForFunction(
    () => !!window.__kindrelsPlay && !!window.__kindrelsWorld?.state().areaId,
    null,
    SLOW,
  );
  expect((await world(page))?.areaId).toBe('wayspring');

  // East into Oasis Rest (its arrival scene plays), then back west into Wayspring.
  await walkInto(page, 'ArrowRight', 'oasis-rest');
  await talkThrough(page, () => idle(page));
  await walkInto(page, 'ArrowLeft', 'wayspring');
  await expect.poll(() => box(page), SLOW).toContain('The Starwell Desert');
  await talkThrough(page, () => idle(page));
  const flags = await page.evaluate(() => window.__kindrelsStory?.state().flags ?? {});
  expect(flags['starwell-intro-seen']).toBe(true);

  // Out and back in again: no intro.
  await walkInto(page, 'ArrowRight', 'oasis-rest');
  await talkThrough(page, () => idle(page));
  await walkInto(page, 'ArrowLeft', 'wayspring');
  await page.waitForTimeout(800);
  expect(await box(page)).toBeNull();
  expect(errors).toEqual([]);
});
