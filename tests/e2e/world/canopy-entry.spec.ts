/**
 * The Canopy Ruins' entry in the browser (track ENTRY-canopy): a new game started in the region
 * (`&storyRegion=canopy`) opens in Mossgate on the region intro: the title card first, then the
 * gate ranger, who walks up to the player and greets them; the intro plays once. Desktop only:
 * the dialogue box is the UI kit's, checked at every viewport elsewhere.
 */
import { expect, type Page, test } from '@playwright/test';
import { frames, skipWelcomePractice, talkUntil } from '../helpers';

const SLOW = { timeout: 30_000 };

const story = (page: Page) => page.evaluate(() => window.__kindrelsStory?.state());
const world = (page: Page) => page.evaluate(() => window.__kindrelsWorld?.state());

test('Mossgate plays the Canopy intro once: title card, then the gate ranger', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'desktop only');
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto('/?test=1&speed=0&storyRegion=canopy');
  await page.locator('[data-title="new"]').click(SLOW);
  await page.waitForFunction(() => !!window.__kindrelsPlay && !!window.__kindrelsStory, null, SLOW);
  await frames(page, 10);

  expect((await world(page))?.areaId).toBe('mossgate');
  await expect(page.locator('.kr-textbox__speaker')).toHaveText('The Canopy Ruins', SLOW);
  // Enter finishes the line, then moves on: press until the next speaker shows.
  const speaker = page.locator('.kr-textbox__speaker');
  for (let i = 0; i < 20 && (await speaker.textContent().catch(() => null)) === 'The Canopy Ruins'; i++) {
    await page.keyboard.press('Enter');
    await page.waitForTimeout(200);
  }
  await expect(speaker).toHaveText('Ranger Oriel Fenn', SLOW);
  await expect(page.locator('.kr-textbox__text')).toContainText('Mossgate');
  // The greeter has walked from the post to the tile beside the player (who arrived at 1, 12).
  expect(await page.evaluate(() => window.__kindrelsWorld?.npcPosition('ranger-fenn'))).toEqual({
    x: 2,
    y: 12,
  });
  await talkUntil(
    page,
    async () => (await story(page))?.flags['canopy-arrival-seen'] === true,
    skipWelcomePractice(page),
  );
  const flags = (await story(page))?.flags ?? {};
  expect(flags['canopy-intro-seen']).toBe(true);
  expect(flags['canopy-arrived']).toBe(true);
  // The player is still at the gate, in Mossgate.
  expect((await world(page))?.areaId).toBe('mossgate');
  expect(errors).toEqual([]);
});
