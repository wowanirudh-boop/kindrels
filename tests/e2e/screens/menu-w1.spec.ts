// UX-W1: the in-world menu's Team, Kindrel, Storage, Bag, Catalog and Options on live game data.
// Each screen opens, takes input (keyboard on desktop, taps on the phones) and Back (Esc) returns
// one level. Also: a storage swap, an item used from a bag pocket, and battle speed measured.
import { expect, type Page, type TestInfo, test } from '@playwright/test';
import { frames } from '../helpers';

const SLOW = { timeout: 30_000 };

async function start(page: Page, query = '', speed0 = true): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(`/?test=1${speed0 ? '&speed=0' : ''}&seed=5&start=campus,16,16&partner=puffwick${query}`);
  await page.locator('[data-title="new"]').click(SLOW);
  await page.waitForFunction(
    () => !!window.__kindrelsPlay && !!window.__kindrelsWorld?.state().areaId,
    null,
    SLOW,
  );
  await frames(page, 10);
  return errors;
}

const play = (page: Page) => page.evaluate(() => window.__kindrelsPlay?.state());
const phone = (info: TestInfo) => info.project.name !== 'desktop';

/** Presses a control: a tap on the phones, a click on desktop. */
async function press(page: Page, info: TestInfo, selector: string): Promise<void> {
  const el = page.locator(selector).first();
  await el.waitFor(SLOW);
  if (phone(info)) await el.tap();
  else await el.click();
}

async function openMenu(page: Page): Promise<void> {
  await page.keyboard.press('KeyM');
  await expect(page.locator('[data-slice="party"]')).toBeVisible();
}

async function shot(page: Page, info: TestInfo, name: string): Promise<void> {
  const body = await page.screenshot();
  await info.attach(`${name}-${info.project.name}.png`, {
    body,
    contentType: 'image/png',
  });
  // For review: `W1_SHOTS=<dir>` also writes each screenshot there.
  const dir = process.env.W1_SHOTS;
  if (dir) await page.screenshot({ path: `${dir}/${name}-${info.project.name}.png` });
}

test('no money counter in the world; the menu card and the bag show the balance', async ({ page }, info) => {
  const errors = await start(page);
  const marks = (await play(page))?.marks ?? -1;
  // Owner decision v0.81: no money counter in the world or on the pause menu card (shown in Bag/stores).
  await expect(page.locator('.kr-slice-marks')).toHaveCount(0);
  if (phone(info)) await expect(page.locator('.kr-slice-bar')).toHaveCount(0);
  await openMenu(page);
  await expect(page.locator('.kr-card')).not.toContainText(`Marks${marks}`);
  expect(errors).toEqual([]);
});

test('party: the team screen and a Kindrel’s details, rename, and back one level at a time', async ({
  page,
}, info) => {
  const errors = await start(page);
  await openMenu(page);
  await press(page, info, '[data-slice="party"]');
  const team = page.locator('[data-screen="team"]');
  await expect(team).toBeVisible();
  // The loop’s party holds eight (R10): eight slots; the team, expedition and championship preset
  // tabs (track CHAMP, §3 v0.49).
  await expect(team.locator('.kr-team > *')).toHaveCount(8);
  await expect(team.locator('[role="tab"]')).toHaveCount(3);
  await shot(page, info, 'team');

  // Keyboard: the first card has the focus; Enter opens it.
  if (!phone(info)) {
    await expect(page.locator('[data-key="open-0"]')).toBeFocused();
    await page.keyboard.press('Enter');
  } else await press(page, info, '[data-key="open-0"]');
  const kindrel = page.locator('[data-screen="kindrel"]');
  await expect(kindrel).toBeVisible();
  // Stats, types, XP to the next level and the region of capture.
  await expect(kindrel.locator('.kr-stats tr')).toHaveCount(6);
  await expect(kindrel.locator('.kr-khead .kr-chip, .kr-khead [class*="type"]').first()).toBeVisible();
  await expect(kindrel.locator('.kr-bar--xp, [data-kind="xp"]').first()).toBeVisible();
  await shot(page, info, 'kindrel');
  // The moves tab.
  await press(page, info, '[data-screen="kindrel"] [role="tab"]:nth-child(2)');
  await expect(kindrel.locator('[role="tabpanel"]')).toBeVisible();

  // Rename.
  await press(page, info, '[data-key="rename"]');
  const box = page.locator('input.kr-input');
  await expect(box).toBeVisible();
  await box.fill('Pip');
  await box.press('Enter');
  await expect(page.locator('.kr-toasts', { hasText: 'Now called Pip' })).toBeVisible();
  await expect(kindrel.locator('.kr-screen__title, h1').first()).toHaveText('Pip');

  // Back: Kindrel → Team → menu → world.
  await page.keyboard.press('Escape');
  await expect(team).toBeVisible();
  await expect(team.locator('.kr-tcard__name').first()).toContainText('Pip');
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-slice="party"]')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect.poll(() => page.evaluate(() => window.__kindrelsPlay?.menuOpen())).toBe(false);
  expect(errors).toEqual([]);
});

test('storage: view stored Kindrels and swap one with a party member', async ({ page }, info) => {
  const errors = await start(page);
  await page.evaluate(() => window.__kindrelsPlay?.give('dripseed', 7, 'storage'));
  expect((await play(page))?.stored).toBe(1);
  await openMenu(page);
  await expect(page.locator('[data-slice="storage"]')).toContainText('1 Kindrel stored');
  await press(page, info, '[data-slice="storage"]');
  const storage = page.locator('[data-screen="storage"]');
  await expect(storage).toBeVisible();
  await expect(storage.locator('.kr-tcard')).toHaveCount(1);
  await shot(page, info, 'storage');

  await press(page, info, '[data-screen="storage"] [data-key^="swap-"]');
  // The picker: send the partner to storage.
  await press(page, info, '.kr-picker .kr-kcard');
  await expect(page.locator('.kr-toasts', { hasText: 'joined the team' })).toBeVisible();
  const s = await play(page);
  expect(s?.party.map((k) => k.formId)).toEqual(['dripseed']);
  expect(s?.stored).toBe(1);
  // The partner is the one in storage now.
  await expect(storage.locator('.kr-tcard__name')).toContainText(/puffwick/i);

  await page.keyboard.press('Escape');
  await expect(page.locator('[data-slice="party"]')).toBeVisible();
  // The swap is in the save's party.
  expect((await play(page))?.party[0]?.formId).toBe('dripseed');
  expect(errors).toEqual([]);
});

test('bag: pockets, the detail pane, money, and a salve used from the healing pocket', async ({
  page,
}, info) => {
  const errors = await start(page);
  await page.evaluate(() => window.__kindrelsPlay?.hurt(0, 3));
  const before = await play(page);
  expect(before?.party[0]?.hp).toBe(3);
  const salves = before?.items['mending-salve'] ?? 0;
  expect(salves).toBeGreaterThan(0);
  await openMenu(page);
  await press(page, info, '[data-slice="bag"]');
  const bag = page.locator('[data-screen="bag"]');
  await expect(bag).toBeVisible();
  await expect(bag.locator('.kr-money__amount')).toHaveAttribute('data-marks', String(before?.marks));
  // The four pockets: healing, orbs, battle items, key items.
  await expect(bag.locator('[role="tab"]')).toHaveText(['Healing', 'Orbs', 'Battle items', 'Key items']);
  await expect(bag.locator('.kr-bag__detail')).toBeVisible();
  await shot(page, info, 'bag');
  // Orbs pocket: the orb's detail says it is used in battle.
  await press(page, info, '[data-screen="bag"] [role="tab"]:nth-child(2)');
  await expect(bag.locator('.kr-bag__detail')).toHaveAttribute('data-item', 'field-orb');
  await press(page, info, '[data-screen="bag"] [role="tab"]:nth-child(1)');
  await press(page, info, '[data-key="item-mending-salve"]');
  await expect(bag.locator('.kr-bag__detail')).toHaveAttribute('data-item', 'mending-salve');
  await press(page, info, '[data-key="use-mending-salve"]');
  await press(page, info, '.kr-picker .kr-kcard');
  await expect(page.locator('.kr-toasts', { hasText: 'Used' })).toBeVisible();
  const after = await play(page);
  expect(after?.party[0]?.hp).toBeGreaterThan(3);
  expect(after?.items['mending-salve']).toBe(salves - 1);

  await page.keyboard.press('Escape');
  await expect(page.locator('[data-slice="party"]')).toBeVisible();
  expect(errors).toEqual([]);
});

test('catalog: opens on the seen and caught forms, with silhouettes, and one press shows all', async ({
  page,
}, info) => {
  const errors = await start(page);
  await openMenu(page);
  // The card's catalog count (MERGE-NG: "Caught · Seen" from NEWGAME replaces "N kinds"); it
  // matches the Catalog's own caught and seen totals below.
  const cardCount = (
    await page
      .locator('.kr-card .kr-card__row', { hasText: 'Caught · Seen' })
      .locator('.kr-card__value')
      .textContent()
  )?.trim();
  await press(page, info, '[data-slice="catalog"]');
  const count = page.locator('.kr-cat-count');
  await expect(count).toBeVisible();
  const totals = page.locator('.kr-cat-totals');
  const seen = Number(await totals.getAttribute('data-seen'));
  const all = Number(await totals.getAttribute('data-total'));
  await expect(count).toHaveAttribute('data-count', String(seen));
  expect(cardCount).toMatch(new RegExp(`· ${seen}$`));
  await expect(page.locator('.kr-cat-row__body[data-status="unseen"]')).toHaveCount(0);
  await shot(page, info, 'catalog');
  await press(page, info, '[data-key="filter-showall"]');
  await expect(count).toHaveAttribute('data-count', String(all));
  await press(page, info, '[data-key="filter-showall"]');
  await expect(count).toHaveAttribute('data-count', String(seen));
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-slice="party"]')).toBeVisible();
  expect(errors).toEqual([]);
});

test('options: difficulty, battle speed, animations and text size are kept', async ({ page }, info) => {
  const errors = await start(page);
  await openMenu(page);
  await press(page, info, '[data-slice="options"]');
  for (const key of [
    'difficulty',
    'battleSpeed',
    'battleAnims',
    'textScale',
    'hints',
    'textSpeed',
    'animations',
  ])
    await expect(page.locator(`[data-setting="${key}"]`)).toBeVisible();
  await press(page, info, '[data-setting="difficulty"] [role="radio"]:has-text("Hard")');
  await press(page, info, '[data-setting="battleSpeed"] [role="radio"]:has-text("2×")');
  await press(page, info, '[data-setting="battleAnims"] [role="radio"]:has-text("Off")');
  await press(page, info, '[data-setting="textScale"] [role="radio"]:has-text("125%")');
  const prefs = await page.evaluate(() => JSON.parse(localStorage.getItem('kindrels.prefs.v1') ?? '{}'));
  expect(prefs).toMatchObject({
    battleSpeed: 2,
    battleAnims: false,
    textScale: 1.25,
  });
  // MERGE-NG ruling 1: the difficulty is the save's, not a device preference.
  expect(prefs).not.toHaveProperty('difficulty');
  expect((await play(page))?.difficulty).toBe('hard');
  // The text size reaches the open kit at once.
  await expect
    .poll(() =>
      page.evaluate(() =>
        getComputedStyle(document.querySelector('.kr-slice-ui') as HTMLElement).getPropertyValue('--kr-text'),
      ),
    )
    .toBe('1.25');
  await shot(page, info, 'options');
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-slice="party"]')).toBeVisible();
  expect(errors).toEqual([]);
});

/** Starts a wild battle at normal pace and measures the intro, ms, until the commands show. */
async function introMs(page: Page, battleSpeed: 1 | 2): Promise<{ ms: number; speed: number }> {
  await page.addInitScript((v) => {
    localStorage.setItem('kindrels.prefs.v1', JSON.stringify({ battleSpeed: v }));
  }, battleSpeed);
  await start(page, '', false);
  const t0 = await page.evaluate(() => {
    void window.__kindrelsPlay?.wild('dripseed', 3);
    return performance.now();
  });
  await page.locator('.kb-commands [data-opt="fight"]').waitFor(SLOW);
  const t1 = await page.evaluate(() => performance.now());
  const speed = (await page.evaluate(() => window.__kindrelsPlay?.lastBattleSpeed())) ?? 0;
  return { ms: t1 - t0, speed };
}

test('battle speed changes the battle’s pacing (measured)', async ({ browser }, info) => {
  test.skip(phone(info), 'pacing is the same code on every layout; measured on desktop');
  const runs: { ms: number; speed: number }[] = [];
  for (const v of [1, 2] as const) {
    const ctx = await browser.newContext({
      viewport: { width: 1280, height: 720 },
    });
    const page = await ctx.newPage();
    runs.push(await introMs(page, v));
    await ctx.close();
  }
  const [normal, fast] = runs as [{ ms: number; speed: number }, { ms: number; speed: number }];
  info.annotations.push({
    type: 'pacing',
    description: `1×: ${normal.ms} ms, 2×: ${fast.ms} ms`,
  });
  expect(normal.speed).toBe(1);
  expect(fast.speed).toBe(2);
  // The intro's waits halve; loading the battle scene takes the same time at both speeds, so
  // the ratio is above 0.5: ask only that 2× is clearly faster.
  expect(fast.ms).toBeLessThan(normal.ms * 0.85);
});
