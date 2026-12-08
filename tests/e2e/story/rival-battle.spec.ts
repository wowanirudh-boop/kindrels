/**
 * Track STORY2 in the browser: the first rival battle in a region starts and ends, staged (the
 * rival walks in and says a line after the battle), and hub chapter 1 plays with its classmates
 * walking in and a camera pan to the professor. Each test attaches a screenshot of its staged scene.
 * Desktop only: the dialogue box itself is the UI kit's, checked at every viewport elsewhere.
 */
import { expect, type Page, test } from '@playwright/test';
import { CHOICE_PAUSE_MS, fightToEnd, frames, talkUntil, talkUntilBattle } from '../helpers';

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
/** Waits until the dialogue box's text has stopped typing (for a screenshot). */
async function settled(page: Page): Promise<void> {
  let last = '';
  for (let i = 0; i < 40; i++) {
    await page.waitForTimeout(250);
    const now =
      (await page
        .locator('.kr-textbox__text')
        .textContent()
        .catch(() => '')) ?? '';
    if (now === last && now.length > 0) return;
    last = now;
  }
}

const RIVALS = ['Cassia Reyne', 'Theo Brandt', 'Nadia Solis', 'Kasimir Volk', 'Rafe Mallory'];

test('the first rival battle in a region starts, ends and the rival walks off', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'desktop only');
  test.setTimeout(180_000);
  const errors = await open(page, '&storyRegion=terrace');
  const arrived = async () => (await story(page))?.flags['terrace-arrival-seen'] === true;
  // Through the arrival to the arrival slot's rival: they walk in and speak first.
  let shot = false;
  for (let i = 0; i < 400 && !shot; i++) {
    const speaker =
      (await page
        .locator('.kr-textbox__speaker')
        .textContent()
        .catch(() => null)) ?? '';
    if (RIVALS.includes(speaker.trim())) {
      await settled(page);
      await page.screenshot({ path: info.outputPath('staged-rival-walk-in.png') });
      await info.attach('staged-rival-walk-in.png', { path: info.outputPath('staged-rival-walk-in.png') });
      shot = true;
      break;
    }
    if (await page.locator('.kr-textbox').count()) {
      // A lasting choice holds back a burst of Confirm presses (FIX3b): pause as a reader does.
      if (await page.locator('.kr-textbox__choices button').count())
        await page.waitForTimeout(CHOICE_PAUSE_MS);
      await page.keyboard.press('Enter');
    } else await page.waitForTimeout(50);
  }
  expect(shot).toBe(true);
  expect(await talkUntilBattle(page, arrived)).toBe('battle');
  await fightToEnd(page);
  // The rival's line after the battle, then the arrival plays to its end.
  await talkUntil(page, arrived);
  const flags = (await story(page))?.flags ?? {};
  const beats = Object.entries(flags).filter(([k, v]) => /^rival-[a-z]+-beat-1$/.test(k) && v === 1);
  expect(beats.length).toBeGreaterThan(0);
  for (const [k] of beats) expect(flags[`${k}-seen`]).toBe(true);
  expect(errors).toEqual([]);
});

test('hub chapter 1 is staged: the classmates walk in and the camera turns to the professor', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'desktop', 'desktop only');
  test.setTimeout(120_000);
  const errors = await open(page, '&chapter=1');
  await expect(page.locator('.kr-textbox__text')).toContainText('Chapter 1', SLOW);
  // On to Theo's question, said while the camera holds on the professor.
  for (let i = 0; i < 60; i++) {
    const text =
      (await page
        .locator('.kr-textbox__text')
        .textContent()
        .catch(() => '')) ?? '';
    if (text.includes('The archive lists a paper')) break;
    if (await page.locator('.kr-textbox').count()) await page.keyboard.press('Enter');
    else await page.waitForTimeout(50);
  }
  await expect(page.locator('.kr-textbox__text')).toContainText('The archive lists a paper', SLOW);
  await settled(page);
  await page.screenshot({ path: info.outputPath('staged-chapter-1.png') });
  await info.attach('staged-chapter-1.png', { path: info.outputPath('staged-chapter-1.png') });
  await talkUntil(page, async () => ((await story(page))?.chaptersSeen ?? []).includes(1));
  const pans = await page.evaluate(() => window.__kindrelsWorld?.pans() ?? []);
  expect(pans.map((p) => p.to)).toEqual(expect.arrayContaining(['campus-ashdown', 'reset']));
  expect((await story(page))?.flags['hub-chapter-1-done']).toBe(true);
  expect(errors).toEqual([]);
});
