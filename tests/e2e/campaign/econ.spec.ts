// Track ECON: the economy gaps in the real game, on every project (keyboard and clicks on
// desktop, taps on the phones).
// - Sell: the campus store's "Sell finds" lists the bag's finds at the engine's price; a sale
//   needs a quantity and a confirm, shows the "+N marks" toast and pays.
// - Train: a mending house coach drills a learned move to the next mastery rank for its fee.
// - Manual: a beaten hall master hands over the manual due for the crests held (every third
//   crest), and the Bag shows it in the Manuals pocket as never sold; a find shows its price.
import { expect, type Page, type TestInfo, test } from '@playwright/test';
import { TIDEWATER_HALLS } from '../../../content/regions/tidewater/trainers/halls';
import { CHOICE_PAUSE_MS, fightToEnd, frames } from '../helpers';

const SLOW = { timeout: 30_000 };

const play = (page: Page) => page.evaluate(() => window.__kindrelsPlay?.state());
const phone = (info: TestInfo) => info.project.name !== 'desktop';

function watch(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  return errors;
}

async function boot(page: Page, query: string): Promise<void> {
  await page.goto(`/?test=1&speed=0${query}`);
  await page.locator('[data-title="new"]').click(SLOW);
  await page.waitForFunction(
    () => !!window.__kindrelsPlay && !!window.__kindrelsWorld?.state().areaId,
    null,
    SLOW,
  );
  await frames(page, 10);
}

/** A tap on the phones, a click on desktop. */
async function press(info: TestInfo, target: ReturnType<Page['locator']>): Promise<void> {
  await target.waitFor(SLOW);
  if (phone(info)) await target.tap();
  else await target.click();
}

/** The dialogue choice whose label contains `text`. */
const choice = (page: Page, text: string) =>
  page.locator('.kr-textbox__choices button', { hasText: text }).first();

async function pick(page: Page, info: TestInfo, text: string): Promise<void> {
  await page.waitForTimeout(CHOICE_PAUSE_MS);
  await press(info, choice(page, text));
}

/** Advances dialogue boxes (Enter; a choice takes its first option) until `text` shows. */
async function readUntil(page: Page, text: string): Promise<void> {
  const box = page.locator('.kr-textbox__text');
  for (let i = 0; i < 80; i++) {
    if (((await box.count()) ? ((await box.textContent()) ?? '') : '').includes(text)) return;
    if (await page.locator('.kb-commands [data-opt="fight"]').count()) {
      await fightToEnd(page);
      continue;
    }
    if (await page.locator('.kr-textbox__choices button').count()) await page.waitForTimeout(CHOICE_PAUSE_MS);
    if (await page.locator('.kr-textbox').count()) await page.keyboard.press('Enter');
    await page.waitForTimeout(150);
  }
  await expect(box).toContainText(text);
}

/**
 * Advances the clerk's dialogue (its first choice opens the shop) until the shop screen shows
 * (track FIX-MENUS: the shop has its own screen; selling still runs in the dialogue box).
 */
async function untilShop(page: Page): Promise<void> {
  const shop = page.locator('[data-slice="shop"]');
  for (let i = 0; i < 80 && !(await shop.count()); i++) {
    if (await page.locator('.kr-textbox__choices button').count()) await page.waitForTimeout(CHOICE_PAUSE_MS);
    if (await page.locator('.kr-textbox').count()) await page.keyboard.press('Enter');
    await page.waitForTimeout(150);
  }
  await expect(shop).toBeVisible();
}

/** A button of the shop screen's dialog by its label. */
const shopButton = (page: Page, label: string) =>
  page.locator('.kr-shop-dialog .kr-dialog__actions button', { hasText: label });

/** Reads any dialogue away (fighting a story battle on the way) until the world stays free. */
async function readAway(page: Page): Promise<void> {
  const box = page.locator('.kr-textbox');
  let quiet = 0;
  for (let i = 0; i < 240 && quiet < 6; i++) {
    const busy = await page.evaluate(() => window.__kindrelsPlay?.state().busy);
    if (await page.locator('.kb-commands [data-opt="fight"]').count()) {
      await fightToEnd(page);
      quiet = 0;
      continue;
    }
    const open = (await box.count()) > 0;
    if (open && (await page.locator('.kr-textbox__choices button').count()))
      await page.waitForTimeout(CHOICE_PAUSE_MS);
    if (open) await page.keyboard.press('Enter');
    quiet = !busy && !open ? quiet + 1 : 0;
    await page.waitForTimeout(150);
  }
  expect(quiet, 'the world is free').toBeGreaterThanOrEqual(6);
}

/** Turns toward a neighbour (a step into a person only turns) and talks. */
async function talk(page: Page, key: 'ArrowUp' | 'ArrowLeft'): Promise<void> {
  await page.keyboard.down(key);
  await page.waitForTimeout(150);
  await page.keyboard.up(key);
  await page.waitForTimeout(250);
  await page.keyboard.press('Enter');
}

test('sell finds at the store: list, quantity, confirm, the +N marks toast', async ({ page }, info) => {
  test.setTimeout(90_000);
  const errors = watch(page);
  // Below the campus shop clerk, who stands at (31, 6), with seven quartz in the bag.
  await boot(page, '&start=campus,31,7&partner=puffwick&items=raw-quartz:7');
  const before = await play(page);
  expect(before?.items['raw-quartz']).toBe(7);
  // The Bag's detail pane shows what a find sells for.
  await page.keyboard.press('KeyM');
  await press(info, page.locator('[data-slice="bag"]'));
  const bag = page.locator('[data-screen="bag"]');
  await press(info, bag.locator('[role="tab"]', { hasText: 'Finds' }));
  await expect(bag.locator('.kr-bag__detail')).toHaveAttribute('data-item', 'raw-quartz');
  // Owner decision v0.81: currency renamed from marks to coins.
  await expect(bag.locator('.kr-bag__sell')).toHaveText('Sells for 10 coins each at a store');
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-screen="bag"]')).toHaveCount(0);
  await expect(page.locator('[data-slice="party"]')).toHaveCount(0);
  await talk(page, 'ArrowUp');
  await untilShop(page);
  await press(info, shopButton(page, 'Sell finds'));
  await expect(page.locator('.kr-textbox__text')).toContainText('Which find would you like to sell?');
  await expect(choice(page, 'Raw Quartz')).toContainText('Raw Quartz ×7 · 10 coins each');
  await pick(page, info, 'Raw Quartz');
  await pick(page, info, 'All 7 for 70 coins');
  await expect(page.locator('.kr-textbox__text')).toContainText('Sell 7 Raw Quartz for 70 coins?');
  await pick(page, info, 'Sell');
  await expect(page.locator('.kr-toasts', { hasText: '+70 coins' }).first()).toBeVisible();
  const after = await play(page);
  expect(after?.marks).toBe((before?.marks ?? 0) + 70);
  expect(after?.items['raw-quartz'] ?? 0).toBe(0);
  // Nothing left to sell: the clerk says so and the shop screen comes back.
  await readUntil(page, 'no finds to sell');
  await untilShop(page);
  await info.attach(`econ-sell-${info.project.name}.png`, {
    body: await page.screenshot(),
    contentType: 'image/png',
  });
  await press(info, shopButton(page, 'Done'));
  await expect(page.locator('.kr-textbox__text')).toContainText('Come back any time', SLOW);
  expect(errors).toEqual([]);
});

test('train mastery with the mending house coach, for its fee', async ({ page }, info) => {
  test.setTimeout(150_000);
  const errors = watch(page);
  // Inside Cradlewater's mending house, right of the coach (who stands at 10, 7).
  await boot(page, '&seed=7&partner=brimbub&start=cradlewater-mending-house,11,7');
  await readAway(page);
  const before = await play(page);
  const mastery = (await page.evaluate(() => window.__kindrelsPlay?.mastery(0))) ?? {};
  const first = Object.keys(mastery)[0] as string;
  expect(mastery[first]).toBe(0);
  await talk(page, 'ArrowLeft');
  await readUntil(page, 'Whose moves shall we drill?');
  await page.waitForTimeout(CHOICE_PAUSE_MS);
  await press(info, page.locator('.kr-textbox__choices button').first());
  await expect(page.locator('.kr-textbox__text')).toContainText('moves?');
  await expect(page.locator('.kr-textbox__choices button').first()).toContainText('rank 0 → 1 · 100 coins');
  await page.waitForTimeout(CHOICE_PAUSE_MS);
  await press(info, page.locator('.kr-textbox__choices button').first());
  await expect(page.locator('.kr-toasts', { hasText: '−100 coins' }).first()).toBeVisible();
  await expect(page.locator('.kr-textbox__text')).toContainText('reached mastery rank 1');
  const after = await play(page);
  expect(after?.marks).toBe((before?.marks ?? 0) - 100);
  const trained = (await page.evaluate(() => window.__kindrelsPlay?.mastery(0))) ?? {};
  expect(trained[first]).toBe(8);
  await info.attach(`econ-train-${info.project.name}.png`, {
    body: await page.screenshot(),
    contentType: 'image/png',
  });
  await pick(page, info, 'Done');
  await expect(page.locator('.kr-textbox__text')).toContainText('Use those moves in real battles');
  expect(errors).toEqual([]);
});

test('a beaten hall master hands over a manual at the third crest; the Bag shows it as never sold', async ({
  page,
}, info) => {
  test.setTimeout(150_000);
  const errors = watch(page);
  await boot(page, '&region=tidewater&k=0');
  await readAway(page);
  // Three Tidewater crests won (a save from before the manual rewards).
  const halls = TIDEWATER_HALLS.slice(0, 3);
  await page.evaluate(
    (ids) => {
      for (const id of ids) window.__kindrelsPlay?.setFlag(`hall-${id}-won`, true);
    },
    halls.map((h) => h.id as string),
  );
  const hall = halls[2] as (typeof halls)[number];
  const master = String(hall.hallMasterId);
  // Into the third hall, then onto the tile below its master.
  const spawn = (await import('../../../content/regions/tidewater/world/lantern-market-hall.area')).AREA
    .spawn;
  await page.evaluate(([a, x, y]) => window.__kindrelsPlay?.place(a as string, x as number, y as number), [
    hall.areaId as string,
    spawn?.x ?? 0,
    spawn?.y ?? 0,
  ] as const);
  await expect
    .poll(async () => (await page.evaluate(() => window.__kindrelsWorld?.state().areaId)) as string, SLOW)
    .toBe(String(hall.areaId));
  await readAway(page);
  const at = await page.evaluate((id) => window.__kindrelsWorld?.npcPosition(id), master);
  expect(at, 'the hall master is placed').toBeTruthy();
  await page.evaluate(([a, x, y]) => window.__kindrelsPlay?.place(a as string, x as number, y as number), [
    String(hall.areaId),
    at?.x ?? 0,
    (at?.y ?? 0) + 1,
  ] as const);
  await frames(page, 5);
  await talk(page, 'ArrowUp');
  await readUntil(page, 'Manual: Hold Fast');
  await readAway(page);
  expect((await play(page))?.items['manual-hold-fast']).toBe(1);

  // The Bag: the Manuals pocket holds it, never sold.
  await page.keyboard.press('KeyM');
  await press(info, page.locator('[data-slice="bag"]'));
  const bag = page.locator('[data-screen="bag"]');
  await expect(bag).toBeVisible();
  await press(info, bag.locator('[role="tab"]', { hasText: 'Manuals' }));
  await expect(bag.locator('.kr-bag__detail')).toHaveAttribute('data-item', 'manual-hold-fast');
  await expect(bag.locator('.kr-bag__sell')).toHaveText('Can’t be sold');
  await info.attach(`econ-bag-${info.project.name}.png`, {
    body: await page.screenshot(),
    contentType: 'image/png',
  });
  expect(errors).toEqual([]);
});
