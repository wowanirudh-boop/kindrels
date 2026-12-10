// UI-4 browser checks (track T20): title, New Game into the slice hub (keyboard, gamepad, touch),
// HUD clear of the touch band, pause, Bag, Options, Save with export and import, dialogue box and
// toasts. Run at the three viewports of the config.
import { expect, type Page, test } from '@playwright/test';
import { TOUCH_BAND_DP } from '../../../src/game/ui/kit/tokens';
import { frames } from '../helpers';
import { focusMatches, installPad, KEYS, navTo, openShell, PAD, padPress } from './helpers';

type Dir = 'up' | 'down' | 'left' | 'right';
interface Driver {
  press(d: Dir): Promise<void>;
  confirm(): Promise<void>;
  /** Types a name into the open text editor and accepts it. */
  name(text: string): Promise<void>;
}

const keyboard = (page: Page): Driver => ({
  press: (d) => page.keyboard.press(KEYS[d]),
  confirm: () => page.keyboard.press('Enter'),
  name: async (text) => {
    await page.locator('.kr-input').waitFor();
    await page.keyboard.type(text);
    await page.keyboard.press('Enter');
  },
});

const gamepad = (page: Page): Driver => {
  const d: Driver = {
    press: (dir) => padPress(page, PAD[dir]),
    confirm: () => padPress(page, PAD.a),
    // The on-screen keyboard: press the focused key, then move to Done and press it.
    name: async () => {
      await page.locator('.kr-osk').waitFor();
      await padPress(page, PAD.a);
      await padPress(page, PAD.a);
      const ok = await navTo(page, '.kr-dialog .kr-btn--primary', d.press, 20);
      expect(ok, 'Done reachable on the on-screen keyboard').toBe(true);
      await padPress(page, PAD.a);
    },
  };
  return d;
};

/** Walks New Game with a focus driver: title → name → look → class → difficulty → text → Begin. */
async function newGameBy(page: Page, drv: Driver): Promise<void> {
  const go = async (sel: string, what: string) => {
    expect(await navTo(page, sel, drv.press), `${what} reachable`).toBe(true);
    await drv.confirm();
    await frames(page, 3);
  };
  await go('[data-key="new-game"]', 'New game');
  await expect(page.locator('.kr-screen[data-step="name"]')).toBeVisible();
  await go('.kr-text', 'name field');
  await drv.name('Rowan');
  await expect(page.locator('.kr-text__value')).not.toHaveClass(/kr-text__value--empty/);
  await go('[data-key="next"]', 'Next (name)');
  await expect(page.locator('.kr-screen[data-step="look"]')).toBeVisible();
  await go('[data-key="next"]', 'Next (look)');
  await expect(page.locator('.kr-screen[data-step="class"]')).toBeVisible();
  await go('[data-key^="class-"]', 'a class');
  await go('[data-key="next"]', 'Next (class)');
  await expect(page.locator('.kr-screen[data-step="difficulty"]')).toBeVisible();
  // Normal is chosen already.
  await expect(page.locator('[data-key="diff-normal"]')).toHaveAttribute('aria-pressed', 'true');
  await go('[data-key="next"]', 'Next (difficulty)');
  await expect(page.locator('.kr-screen[data-step="text"]')).toBeVisible();
  await go('[data-key="next"]', 'Begin');
}

async function expectInSlice(page: Page, name = 'Rowan'): Promise<void> {
  await page.waitForFunction(() => window.__kindrelsShell?.mode() === 'world', null, { timeout: 30_000 });
  await page.waitForFunction(() => !!window.__kindrelsSlice, null, { timeout: 60_000 });
  await expect(page.locator('.kr-hud')).toBeVisible();
  const profile = await page.evaluate(() => window.__kindrelsShell?.state().profile);
  expect(profile?.name).toBe(name);
  expect(profile?.primaryClass).toBeTruthy();
}

test('title: Continue is disabled without a save; New Game reaches the slice hub by keyboard', async ({
  page,
}, info) => {
  test.skip(info.project.name === 'phone-portrait', 'keyboard checked on desktop and landscape');
  test.slow();
  const errors = await openShell(page);
  const cont = page.locator('.kr-title__menu .kr-btn').first();
  await expect(cont).toHaveAttribute('aria-disabled', 'true');
  await newGameBy(page, keyboard(page));
  await expectInSlice(page);
  expect(errors).toEqual([]);
});

test('New Game reaches the slice hub with the gamepad', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'the pad is checked once');
  test.slow();
  await installPad(page);
  const errors = await openShell(page);
  // Any pad press makes the pad the last device (the on-screen keyboard follows it).
  await padPress(page, PAD.down);
  await newGameBy(page, gamepad(page));
  // Two presses of the on-screen keyboard's first key.
  await expectInSlice(page, 'AA');
  expect(errors).toEqual([]);
});

test('New Game reaches the slice hub by touch; the HUD stays clear of the touch band', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'phone-portrait', 'touch checked on the phone');
  test.slow();
  const errors = await openShell(page);
  await page.locator('[data-key="new-game"]').tap();
  await page.locator('.kr-text').tap();
  await page.locator('.kr-input').fill('Rowan');
  await page.locator('.kr-dialog .kr-btn--primary').tap();
  for (const step of ['name', 'look']) {
    await expect(page.locator(`.kr-screen[data-step="${step}"]`)).toBeVisible();
    await page.locator('[data-key="next"]').tap();
  }
  await page.locator('[data-key^="class-"]').first().tap();
  await page.locator('[data-key="next"]').tap();
  await page.locator('[data-key="diff-hard"]').tap();
  await expect(page.locator('[data-key="diff-hard"]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('[data-key="next"]').tap();
  await page.locator('[data-key="next"]').tap();
  await expectInSlice(page);
  expect(await page.evaluate(() => window.__kindrelsShell?.state().settings.difficulty)).toBe('hard');
  // Nothing of the HUD (other than the touch controls themselves) reaches into the bottom band.
  const lowest = await page.evaluate(() => {
    const els = [...document.querySelectorAll<HTMLElement>('.kr-hud *')].filter(
      (e) => e.getClientRects().length && !e.closest('.kr-touch'),
    );
    return Math.max(...els.map((e) => e.getBoundingClientRect().bottom));
  });
  const dp = await page.evaluate(() =>
    Number.parseFloat(
      getComputedStyle(document.querySelector('.kr-shell') as Element).getPropertyValue('--kr-dp'),
    ),
  );
  const band = TOUCH_BAND_DP * (dp || 1);
  expect(lowest).toBeLessThanOrEqual((page.viewportSize()?.height ?? 0) - band);
  expect(errors).toEqual([]);
});

test('HUD fixture: area name, objective and Menu; Menu opens pause', async ({ page }) => {
  const errors = await openShell(page, '&screen=hud&region=tidewater', '.kr-hud');
  await expect(page.locator('.kr-hud__area')).toBeVisible();
  await expect(page.locator('.kr-hud__objective')).toBeVisible();
  await page.locator('.kr-hud__menu').click();
  await expect(page.locator('.kr-screen[aria-label="Menu"]')).toBeVisible();
  expect(errors).toEqual([]);
});

test('pause: the catalog and map are enabled (T26); Bag shows the money', async ({ page }) => {
  const errors = await openShell(page, '&screen=pause');
  await expect(page.locator('[data-key="catalog"]')).not.toHaveAttribute('aria-disabled', 'true');
  await expect(page.locator('[data-key="map"]')).not.toHaveAttribute('aria-disabled', 'true');
  await page.locator('[data-key="bag"]').click();
  // The wallet balance (T28's view model), with the currency name from its strings.
  const money = page.locator('.kr-money[data-slot="money"] .kr-money__amount');
  await expect(money).toBeVisible();
  const marks = await page.evaluate(() => window.__kindrelsShell?.state().wallet.marks);
  await expect(money).toHaveAttribute('data-marks', String(marks));
  // Owner decision v0.81: currency renamed from marks to coins.
  await expect(money).toContainText(/coin/);
  expect(await page.locator('.kr-bag__row[data-item]').count()).toBeGreaterThan(0);
  await expect(page.locator('.kr-bag__detail')).toBeVisible();
  expect(errors).toEqual([]);
});

test('trainer card shows the primary and secondary class', async ({ page }) => {
  const errors = await openShell(page, '&screen=trainer');
  await expect(page.locator('dd[data-class="primary"]')).not.toBeEmpty();
  await expect(page.locator('dd[data-class="secondary"]')).not.toBeEmpty();
  expect(errors).toEqual([]);
});

test('options: difficulty is disabled in battle with the reason', async ({ page }) => {
  const errors = await openShell(page, '&screen=options&lock=battle');
  const diff = page.locator('[data-setting="difficulty"]');
  await expect(diff.locator('[aria-disabled="true"]').first()).toBeAttached();
  await expect(diff).toContainText(/battle/i);
  await diff.locator('.kr-seg__opt', { hasText: 'Hard' }).click({ force: true });
  await frames(page, 3);
  expect(await page.evaluate(() => window.__kindrelsShell?.state().settings.difficulty)).toBe('normal');
  expect(errors).toEqual([]);
});

test('settings round-trip through a save; an export re-imports byte-identical', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'storage is the same at every size');
  const errors = await openShell(page, '&screen=options');
  await page.locator('[data-setting="difficulty"] .kr-seg__opt', { hasText: 'Hard' }).click();
  await expect
    .poll(() => page.evaluate(() => window.__kindrelsShell?.state().settings.difficulty))
    .toBe('hard');
  await page.evaluate(() => window.__kindrelsShell?.open('save'));
  await page.locator('[data-key="save-1"]').click();
  await expect(page.locator('.kr-saveslot[data-slot="1"]')).toHaveAttribute('data-filled', '1');
  const text = await page.evaluate(() => window.__kindrelsShell?.exportSlot(1));
  expect(text).toBeTruthy();
  expect(text).toContain('"hard"');
  const status = await page.evaluate((t) => window.__kindrelsShell?.importText(2, t as string), text);
  expect(status).toBe('ok');
  expect(await page.evaluate(() => window.__kindrelsShell?.exportSlot(2))).toBe(text);
  // The Export button hands the same text to the download.
  await page.evaluate(() => window.__kindrelsShell?.open('save'));
  await page.locator('[data-key="export-1"]').click();
  await expect.poll(() => page.evaluate(() => window.__kindrelsShell?.lastDownload())).toBe(text);
  expect(errors).toEqual([]);
});

test('dialogue box and toasts', async ({ page }) => {
  const errors = await openShell(page, '&screen=pause');
  await page.evaluate(() => window.__kindrelsShell?.toast('Saved.'));
  await expect(page.locator('.kr-toasts')).toContainText('Saved.');
  const said = page.evaluate(() =>
    window.__kindrelsShell?.say([
      { speaker: 'Keeper', text: 'Welcome to the yard.' },
      { speaker: 'Keeper', text: 'Ready?', choices: ['Yes', 'Not yet'] },
    ]),
  );
  await expect(page.locator('.kr-textbox__text')).toContainText('Welcome');
  // A press finishes the line being typed, the next one advances.
  await expect(async () => {
    await page.locator('.kr-textbox__advance').click();
    await expect(page.locator('.kr-textbox__text')).toHaveText('Ready?', { timeout: 500 });
  }).toPass({ timeout: 10_000 });
  await page.locator('.kr-textbox__choices button', { hasText: 'Not yet' }).click();
  expect(await said).toBe(1);
  expect(await focusMatches(page, '.kr-textbox')).toBe(false);
  expect(errors).toEqual([]);
});
