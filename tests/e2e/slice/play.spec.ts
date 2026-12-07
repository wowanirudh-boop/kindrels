/**
 * The playable slice (track I4): the default entry's title, a new game, a real wild battle
 * from the overworld and a catch; then save, reload and continue.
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
  return errors;
}

async function newGame(page: Page, starter: string): Promise<void> {
  await page.locator('[data-title="new"]').click();
  await page.locator(`[data-starter="${starter}"]`).click();
  await page.waitForFunction(
    () => !!window.__kindrelsPlay && !!window.__kindrelsWorld?.state().areaId,
    null,
    SLOW,
  );
  await frames(page, 10);
}

const play = (page: Page) => page.evaluate(() => window.__kindrelsPlay?.state());

/** Walks back and forth across the flats' saltgrass until a battle starts. */
async function walkToBattle(page: Page): Promise<void> {
  let dir = 'ArrowRight';
  for (let i = 0; i < 120; i++) {
    await page.keyboard.down(dir);
    await page.waitForTimeout(400);
    await page.keyboard.up(dir);
    if ((await play(page))?.inBattle) return;
    const x = await page.evaluate(() => Number(window.__kindrelsWorld?.state().x ?? 0));
    if (x >= 40) dir = 'ArrowLeft';
    if (x <= 30) dir = 'ArrowRight';
  }
  throw new Error('no encounter');
}

/** Plays one battle: weaken the foe, then throw orbs. Resolves when back in the world. */
async function battle(page: Page): Promise<void> {
  const cmd = (opt: string) => page.locator(`.kb-commands [data-opt${opt}]`);
  for (let t = 0; t < 60; t++) {
    await page
      .locator('.kb-commands [data-opt="fight"], .kb-commands [data-opt="continue"]')
      .first()
      .waitFor(SLOW);
    if (await cmd('="continue"').count()) break;
    const foe = await page.evaluate(() => {
      const el = document.querySelector('.kb-plate--foe .kr-bar--hp');
      return el ? Number(el.getAttribute('aria-valuenow')) / Number(el.getAttribute('aria-valuemax')) : 1;
    });
    if (foe <= 0.6) {
      await cmd('="capture"').click();
      await cmd('^="capture:field-orb"').click();
    } else {
      await cmd('="fight"').click();
      await page.locator('.kb-commands [data-opt^="move:"]:not([aria-disabled="true"])').first().click();
    }
  }
  await cmd('="continue"').click();
  // Dismiss the lines after the battle (levels, the catch).
  for (let i = 0; i < 20 && (await play(page))?.busy; i++) {
    await page.keyboard.press('Enter');
    await page.waitForTimeout(200);
  }
  await expect.poll(async () => (await play(page))?.busy, SLOW).toBe(false);
}

test('new game → a real wild battle in the flats → a catch', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'a long walk; the phone layouts are checked by the save spec');
  test.setTimeout(180_000);
  // Seed 1: with the real pilot family data (track D0) the seed-3 starter loses its first
  // flats battle and wakes in campus, where no wild battle can start.
  const errors = await open(page, '&seed=1&start=glasswater-flats,29,16&items=field-orb:30');
  await newGame(page, 'brimbub');
  expect((await play(page))?.party).toHaveLength(1);
  for (let n = 0; n < 8 && (await play(page))?.party.length === 1; n++) {
    await walkToBattle(page);
    await page.locator('.kb-commands').waitFor(SLOW);
    if (n === 0)
      await info.attach('wild-battle.png', { body: await page.screenshot(), contentType: 'image/png' });
    await battle(page);
  }
  const s = await play(page);
  expect(s?.party.length).toBe(2);
  expect(s?.items['field-orb']).toBeLessThan(30);
  expect(s?.marks).toBe(1000); // wild battles never pay (M6)
  expect(errors).toEqual([]);
});

test('save, reload and continue keep the same state', async ({ page }, info) => {
  const errors = await open(page, '&seed=5&start=campus,16,16');
  await expect(page.locator('[data-title="continue"]')).toBeHidden();
  await newGame(page, 'puffwick');
  // Walk a few steps so the position differs from the start, then save from the menu.
  await page.keyboard.down('ArrowDown');
  await page.waitForTimeout(300);
  await page.keyboard.up('ArrowDown');
  await expect.poll(() => page.evaluate(() => window.__kindrelsWorld?.state().moving), SLOW).toBe(false);
  const pos = await page.evaluate(() => window.__kindrelsWorld?.state());
  await page.keyboard.press('KeyM');
  await page.locator('[data-slice="save"]').click();
  await expect(page.locator('.kr-toasts', { hasText: 'Saved' })).toBeVisible(SLOW);
  const before = await play(page);
  await info.attach(`menu-${info.project.name}.png`, {
    body: await page.screenshot(),
    contentType: 'image/png',
  });

  await page.reload();
  await page.locator('[data-title="continue"]').click();
  await page.waitForFunction(
    () => !!window.__kindrelsPlay && !!window.__kindrelsWorld?.state().areaId,
    null,
    SLOW,
  );
  const after = await play(page);
  expect(after?.party).toEqual(before?.party);
  expect(after?.items).toEqual(before?.items);
  expect(after?.marks).toBe(before?.marks);
  const pos2 = await page.evaluate(() => window.__kindrelsWorld?.state());
  expect({ a: pos2?.areaId, x: pos2?.x, y: pos2?.y }).toEqual({ a: pos?.areaId, x: pos?.x, y: pos?.y });
  await info.attach(`world-${info.project.name}.png`, {
    body: await page.screenshot(),
    contentType: 'image/png',
  });
  expect(errors).toEqual([]);
});
