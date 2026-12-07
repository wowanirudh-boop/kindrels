/**
 * The story runtime in the game (track I7): a story scene in a region other than Tidewater
 * (`&storyRegion=terrace`: the Terrace arrival in Stepvale, with its first-partner offer and its
 * arrival rival slot), and a hub chapter from a generated save (`&chapter=2`). Desktop only:
 * the dialogue box itself is the UI kit's, checked at every viewport elsewhere.
 */
import { expect, type Page, test } from '@playwright/test';
import { frames } from '../helpers';

const SLOW = { timeout: 30_000 };

async function open(page: Page, query: string): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(`/?test=1&speed=0${query}`);
  await page.locator('[data-title="new"]').waitFor(SLOW);
  await page.locator('[data-title="new"]').click();
  await page.waitForFunction(() => !!window.__kindrelsPlay && !!window.__kindrelsStory, null, SLOW);
  await frames(page, 10);
  return errors;
}

const story = (page: Page) => page.evaluate(() => window.__kindrelsStory?.state());
const play = (page: Page) => page.evaluate(() => window.__kindrelsPlay?.state());

/** Advances dialogue with Enter (a choice takes its first option) until `done` holds. */
async function talkUntil(page: Page, done: () => Promise<boolean>): Promise<void> {
  for (let i = 0; i < 300; i++) {
    if ((await done()) && !(await play(page))?.busy) return;
    await page.keyboard.press('Enter');
    await page.waitForTimeout(100);
  }
  throw new Error('the dialogue did not end');
}

test('the Terrace arrival plays in Stepvale with its rival slot', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'desktop only');
  const errors = await open(page, '&storyRegion=terrace');
  await expect(page.locator('.kr-textbox__speaker')).toHaveText('Edda Thorne', SLOW);
  const s = await story(page);
  expect(s?.index).toBe(1);
  await talkUntil(page, async () => (await story(page))?.flags['terrace-arrival-seen'] === true);
  const after = await story(page);
  // The first partner joined here, and the arrival slot played its scheduled rival beat.
  expect((await play(page))?.party.length).toBe(1);
  const beats = Object.entries(after?.flags ?? {}).filter(
    ([k, v]) => /^rival-[a-z]+-beat-\d$/.test(k) && v === 1,
  );
  expect(beats.length).toBeGreaterThan(0);
  expect(errors).toEqual([]);
});

test('a generated save plays hub chapter 2 on arrival at the university', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'desktop only');
  const errors = await open(page, '&chapter=2');
  await expect(page.locator('.kr-textbox__text')).toContainText('Chapter 2', SLOW);
  expect((await story(page))?.count).toBe(2);
  await talkUntil(page, async () => ((await story(page))?.chaptersSeen ?? []).includes(2));
  expect((await story(page))?.flags['hub-chapter-2-done']).toBe(true);
  expect(errors).toEqual([]);
});
