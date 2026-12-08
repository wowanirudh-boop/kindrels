/**
 * The story runtime in the game (track I7): a story scene in a region other than Tidewater
 * (`&storyRegion=terrace`: the Terrace arrival in Stepvale, with its first-partner offer and its
 * arrival rival slot), and a hub chapter from a generated save (`&chapter=2`). Desktop only:
 * the dialogue box itself is the UI kit's, checked at every viewport elsewhere.
 */
import { expect, type Page, test } from '@playwright/test';
import { fightToEnd, frames, talkUntil, talkUntilBattle } from '../helpers';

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

test('the Terrace arrival plays in Stepvale with its rival slot', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'desktop only');
  const errors = await open(page, '&storyRegion=terrace');
  await expect(page.locator('.kr-textbox__speaker')).toHaveText('Edda Thorne', SLOW);
  const s = await story(page);
  expect(s?.index).toBe(1);
  // The arrival slot's rival beat ends in a battle (track STORY2): fight it, then talk on.
  const arrived = async () => (await story(page))?.flags['terrace-arrival-seen'] === true;
  for (let round = 0; round < 3; round++)
    if ((await talkUntilBattle(page, arrived)) === 'battle') await fightToEnd(page);
    else break;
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
