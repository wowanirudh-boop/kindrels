/**
 * The veteran test start (track veteran-start; test builds only) in the browser: Iron Capital
 * at k = 6 from a veteran save (`&veteran=1`): the title's New game drops the player at the
 * region's hub with a full grown party, storage, marks and a bag. Iron Capital is a fresh
 * region, so its regional welcome (owner direction v0.63) runs: its starter is taken (the full
 * party sends it to storage) and the practice catch declined, any arrival battle is fought,
 * and the player is left free in the world, with no page errors. All three
 * projects: the phone layouts open the same save.
 */
import { expect, type Page, test } from '@playwright/test';
import { PARTY_MAX } from '../../../src/game/slice/slices';
import { frames, talkThrough } from '../helpers';

const SLOW = { timeout: 30_000 };

const play = (page: Page) => page.evaluate(() => window.__kindrelsPlay?.state());

test('a veteran start in Iron Capital reaches the free world', async ({ page }) => {
  test.setTimeout(120_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/?test=1&speed=0&seed=3&region=iron-capital&veteran=1');
  await page.locator('[data-title="new"]').click(SLOW);
  await page.waitForFunction(
    () => !!window.__kindrelsPlay && window.__kindrelsWorld?.state().areaId === 'cinder-gate',
    null,
    SLOW,
  );
  await frames(page, 10);

  const stored0 = (await play(page))?.stored ?? 0;
  // Through the arrival and the welcome until the player is free.
  await talkThrough(page, async () => {
    const s = await play(page);
    return !!s && !s.busy && !s.inBattle;
  });
  const s = await play(page);
  expect(s?.busy).toBe(false);
  expect(s?.inBattle).toBe(false);
  expect(s?.party).toHaveLength(PARTY_MAX);
  // Iron Capital's welcome gave its starter, which went to storage.
  expect(s?.stored).toBe(stored0 + 1);
  expect(s?.marks).toBeGreaterThan(1000);
  expect(Math.min(...(s?.party ?? []).map((m) => m.level))).toBeGreaterThan(200);
  expect(await page.evaluate(() => window.__kindrelsTestStart?.k)).toBe(6);
  expect(errors).toEqual([]);
});
