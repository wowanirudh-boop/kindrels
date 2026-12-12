// Track FIX-MENUS (blind speedrun playtests canopy, iron-capital and starwell): every menu works
// from the keyboard with a predictable first focus, at all three viewports (a keyboard is also
// used on the phone layouts: the layout decides where each arrow press goes).
// 1. Menu: a key-opened menu shows its focus at once; a quick second Escape does not reopen it.
// 2. Bag: the focus starts on the item, Right reaches Use; in battle the Bag fits the screen.
// 3. Options: the dialog fits the viewport with its title and battle speed in view; the battle
//    animations row says what is in effect.
// 4. Storage: after "Add to team" the focus is on a card, never on another Kindrel's Add button.
// 5. Shop: sections, a quantity of 1 up to what the player can afford, clear of the HUD.
// 6–7. Battle: Fight first; Left from Fight stays; 0 stamina opens on Rest; the switch list shows
//    HP, level and types and explains settling in.
// 8. The item target picker shows the Kindrels' art.
// 9. Evolution: the hold names its key; press-and-hold from "Choose" evolves; the Kindrel page has
//    Evolve in view and arrow keys scroll a long page.
import { expect, type Page, type TestInfo, test } from '@playwright/test';
import { frames } from '../helpers';
import { installPad, KEYS, openShell, PAD, padPress } from './helpers';

const SLOW = { timeout: 30_000 };

async function startGame(page: Page, query = ''): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(`/?test=1&speed=0&seed=5&partner=puffwick${query || '&start=campus,16,16'}`);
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
const menuOpen = (page: Page) => page.evaluate(() => window.__kindrelsPlay?.menuOpen());

/** The focused element: `data-slice`, `data-key`, `data-opt` or `data-item`, and its ring. */
const focused = (page: Page) =>
  page.evaluate(() => {
    const a = document.activeElement as HTMLElement | null;
    const id = a?.dataset.slice ?? a?.dataset.key ?? a?.dataset.opt ?? a?.dataset.item ?? a?.tagName ?? '';
    return { id, ring: !!a?.hasAttribute('data-kr-ring') };
  });

/** Whether an element lies wholly inside the viewport. */
const inView = (page: Page, sel: string) =>
  page
    .locator(sel)
    .first()
    .evaluate((el) => {
      const r = el.getBoundingClientRect();
      return r.top >= -1 && r.left >= -1 && r.bottom <= innerHeight + 1 && r.right <= innerWidth + 1;
    });

async function key(page: Page, k: string): Promise<void> {
  await page.keyboard.press(k);
  await frames(page, 2);
}

async function shot(page: Page, info: TestInfo, name: string): Promise<void> {
  await info.attach(`${name}-${info.project.name}.png`, {
    body: await page.screenshot(),
    contentType: 'image/png',
  });
}

test('Controls explains menu and confirm without changing either binding', async ({ page }, info) => {
  const errors = await startGame(page);
  const touch = info.project.name !== 'desktop';
  if (touch) await page.locator('.kr-touch__menu').tap();
  else await key(page, 'Escape');
  const tile = page.locator('[data-slice="controls"]');
  if (touch) await tile.tap();
  else {
    await tile.focus();
    await key(page, 'Enter');
  }
  const dialog = page.getByRole('dialog', { name: 'Controls' });
  const tab = (name: string) => dialog.getByRole('tab', { name });
  const keys = (label: string) => dialog.locator('dt', { hasText: label }).locator('..').locator('kbd');
  await expect(tab(touch ? 'Touch' : 'Keyboard')).toHaveAttribute('aria-selected', 'true');
  await shot(page, info, 'controls');
  if (touch) {
    await expect(keys('Move')).toHaveText('Drag the stick');
    await tab('Keyboard').tap();
  }
  await expect(keys('Open menu')).toHaveText(['Esc', 'M']);
  await expect(keys('Talk or confirm')).toHaveText(['Enter', 'Space', 'Z']);
  await key(page, 'KeyE');
  await expect(keys('Open menu')).toHaveText('Start');
  await expect(keys('Talk or confirm')).toHaveText('A');
  const last = dialog.locator('dt', { hasText: 'Page down' }).locator('..');
  for (let i = 0; i < 15 && !(await last.evaluate((el) => el === document.activeElement)); i++) {
    await key(page, 'ArrowDown');
  }
  await expect(last).toBeFocused();
  await expect(last).toBeInViewport({ ratio: 1 });
  await key(page, 'Escape');
  await expect(tile).toBeAttached();
  await key(page, 'Escape');
  expect(await menuOpen(page)).toBe(false);
  expect(errors).toEqual([]);
});

test('closed menus are released without switching input devices', async ({ page }) => {
  await installPad(page);
  const errors = await startGame(page);
  const session = await page.context().newCDPSession(page);
  const menu = page.locator('.kr-slice-menu');
  await key(page, 'KeyM');
  const closed = await menu.evaluateHandle((el) => new WeakRef(el));
  await key(page, 'Escape');
  await expect(menu).toHaveCount(0);
  await session.send('HeapProfiler.collectGarbage');
  expect(await closed.evaluate((ref) => ref.deref() === undefined)).toBe(true);
  await session.detach();

  await key(page, 'KeyM');
  const hint = menu.locator('.kr-keyhint').first();
  await expect(hint).toHaveAttribute('data-device', 'keyboard');
  await padPress(page, PAD.right);
  await expect(hint).toHaveAttribute('data-device', 'gamepad');
  await key(page, 'ArrowLeft');
  await expect(hint).toHaveAttribute('data-device', 'keyboard');
  expect(errors).toEqual([]);
});

test('1. menu: the focus shows at once; a quick second Escape does not reopen it; M does', async ({
  page,
}, info) => {
  const errors = await startGame(page);
  await key(page, 'KeyM');
  await expect(page.locator('[data-slice="party"]')).toBeFocused();
  expect((await focused(page)).ring).toBe(true);
  // Every tile is reachable with the arrows (explored from each tile reached, in each direction).
  const tiles = await page
    .locator('.kr-slice-tile')
    .evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.slice ?? ''));
  const seen = new Set(['party']);
  const queue = ['party'];
  while (queue.length) {
    const from = queue.shift() as string;
    for (const d of ['up', 'down', 'left', 'right'] as const) {
      await page.locator(`[data-slice="${from}"]`).focus();
      await key(page, KEYS[d]);
      const to = (await focused(page)).id;
      if (tiles.includes(to) && !seen.has(to)) {
        seen.add(to);
        queue.push(to);
      }
    }
  }
  expect([...seen].sort()).toEqual([...tiles].sort());
  // "Title screen" asks first, and Enter on the question stays.
  await page.locator('[data-slice="save-and-quit"]').focus();
  await key(page, 'Enter');
  await expect(page.locator('.kr-dialog__actions button', { hasText: 'Keep playing' })).toBeFocused();
  await key(page, 'Enter');
  await expect(page.locator('[data-slice="party"]')).toBeVisible();
  await page.locator('[data-slice="party"]').focus();
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await frames(page, 3);
  expect(await menuOpen(page)).toBe(false);
  await key(page, 'KeyM');
  expect(await menuOpen(page)).toBe(true);
  await shot(page, info, 'fm-menu');
  expect(errors).toEqual([]);
});

test('2 and 8. bag: focus on the item, Right reaches Use, the picker shows the art', async ({
  page,
}, info) => {
  const errors = await startGame(page);
  await page.evaluate(() => window.__kindrelsPlay?.hurt(0, 3));
  await key(page, 'KeyM');
  await page.locator('[data-slice="bag"]').focus();
  await key(page, 'Enter');
  await expect(page.locator('[data-screen="bag"]')).toBeVisible();
  await expect(page.locator('[data-key="item-mending-salve"]')).toBeFocused();
  // Down to the next item, then across (or down, in one column) to Use.
  await key(page, 'ArrowDown');
  await expect(page.locator('[data-key="item-rekindle-spark"]')).toBeFocused();
  await key(page, 'ArrowUp');
  await key(page, info.project.name === 'phone-portrait' ? 'ArrowDown' : 'ArrowRight');
  if (info.project.name === 'phone-portrait') await key(page, 'ArrowDown');
  await expect(page.locator('[data-key="use-mending-salve"]')).toBeFocused();
  await key(page, 'Enter');
  const card = page.locator('.kr-picker .kr-kcard').first();
  await expect(card).toBeFocused();
  // The real art (an image of the form), not the flat placeholder shape.
  await expect(card.locator('.kr-portrait__img')).toHaveCount(1);
  await shot(page, info, 'fm-picker');
  await key(page, 'Enter');
  await expect(page.locator('.kr-toasts', { hasText: 'Used' })).toBeVisible();
  expect((await play(page))?.party[0]?.hp).toBeGreaterThan(3);
  // Q/E switch pockets from the list; the focus lands in the new pocket.
  await key(page, 'KeyE');
  await expect(page.locator('[data-screen="bag"] [aria-selected="true"]')).toHaveText('Orbs');
  await expect(page.locator('[data-key="item-field-orb"]')).toBeFocused();
  expect(errors).toEqual([]);
});

test('3. options: in view on open, battle speed visible, and the animations line says what is on', async ({
  page,
}, info) => {
  const errors = await startGame(page);
  await key(page, 'KeyM');
  await page.locator('[data-slice="options"]').focus();
  await key(page, 'Enter');
  const dialog = page.locator('.kr-slice-dialog', { has: page.locator('[data-setting="battleAnims"]') });
  await expect(dialog).toBeVisible();
  expect(await inView(page, '.kr-slice-dialog')).toBe(true);
  await expect(dialog.locator('.kr-dialog__title')).toHaveText('Options');
  expect(await inView(page, '.kr-slice-dialog .kr-dialog__title')).toBe(true);
  // The first setting has the focus, not the Back button at the bottom.
  await expect(dialog.locator('[data-setting="difficulty"] [data-kr-f]')).toBeFocused();
  // Down to Battle animations: Battle speed passes fully in view on the way.
  for (
    let i = 0;
    i < 8 && !(await dialog.locator('[data-setting="battleSpeed"] [data-kr-f]:focus').count());
    i++
  )
    await key(page, 'ArrowDown');
  expect(await inView(page, '[data-setting="battleSpeed"]')).toBe(true);
  await key(page, 'ArrowDown');
  await expect(dialog.locator('[data-setting="battleAnims"] [data-kr-f]')).toBeFocused();
  const state = dialog.locator('[data-setting="battleAnims-state"]');
  await expect(state).toHaveText(/moves play their animations/);
  await key(page, 'ArrowRight');
  await expect(state).toHaveText(/animations off/);
  await expect(dialog.locator('[data-setting="battleAnims"] [aria-checked="true"]')).toHaveText(/Off/);
  // The Back button is still in view at the bottom.
  expect(await inView(page, '.kr-slice-dialog .kr-dialog__actions')).toBe(true);
  await shot(page, info, 'fm-options');
  expect(errors).toEqual([]);
});

test('4. storage: Add to team keeps the filter and moves the focus off the Add buttons', async ({ page }) => {
  const errors = await startGame(page);
  await page.evaluate(() => {
    const p = window.__kindrelsPlay;
    for (const [f, l] of [
      ['dripseed', 5],
      ['puffwick', 30],
      ['puffwick', 4],
      ['dripseed', 8],
    ] as const)
      p?.give(f, l, 'storage');
  });
  await key(page, 'KeyM');
  await page.locator('[data-slice="storage"]').click();
  const storage = page.locator('[data-screen="storage"]');
  await expect(storage.locator('.kr-tcard')).toHaveCount(4);
  // Type: Water.
  await storage.locator('.kr-seg').nth(1).locator('.kr-seg__opt', { hasText: 'Water' }).click();
  await expect(storage.locator('.kr-tcard')).toHaveCount(2);
  const add = storage.locator('button', { hasText: 'Add to team' }).first();
  await add.focus();
  await key(page, 'Enter');
  await expect(page.locator('.kr-toasts', { hasText: /Puffwick \(Lv \d+\) joined the team/ })).toBeVisible();
  await expect(storage.locator('.kr-tcard')).toHaveCount(1);
  await expect(storage.locator('.kr-seg').nth(1).locator('[aria-checked="true"]')).toHaveText(/Water/);
  // The focus is on the remaining card itself: a second Enter opens it, adds nobody.
  const f = await focused(page);
  expect(f.id).toMatch(/^s-/);
  const party = (await play(page))?.party.length;
  await key(page, 'Enter');
  await expect(page.locator('[data-screen="kindrel"]')).toBeVisible();
  expect((await play(page))?.party.length).toBe(party);
  // Adding the last Water one keeps the filter shown as applied.
  await key(page, 'Escape');
  await storage.locator('button', { hasText: 'Add to team' }).first().click();
  await expect(storage.locator('.kr-tcard')).toHaveCount(0);
  await expect(storage.locator('.kr-seg').nth(1).locator('[aria-checked="true"]')).toHaveText(/Water/);
  expect(errors).toEqual([]);
});

test('5. shop: sections, a quantity up to what is affordable, clear of the HUD', async ({ page }, info) => {
  // Below the campus shop clerk, who stands at (31, 6).
  const errors = await startGame(page, '&start=campus,31,7');
  const shop = page.locator('[data-slice="shop"]');
  for (let i = 0; i < 30 && !(await shop.count()); i++) {
    if (!(await page.locator('.kr-textbox').count())) {
      await page.keyboard.down('ArrowUp');
      await page.waitForTimeout(120);
      await page.keyboard.up('ArrowUp');
      await page.waitForTimeout(200);
    }
    const c = page.locator('.kr-textbox__choices button');
    if (await c.count()) await c.first().click();
    else await page.keyboard.press('Enter');
    await page.waitForTimeout(200);
  }
  await expect(shop).toBeVisible();
  await expect(shop.locator('.kr-shop__head').first()).toHaveText(/Healing/i);
  // The HUD is hidden and the whole dialog is on screen.
  await expect(page.locator('.kr-guide')).toBeHidden();
  expect(await inView(page, '.kr-shop-dialog')).toBe(true);
  const row = shop.locator('.kr-shop__row').first();
  await expect(row).toBeFocused();
  const marks = (await play(page))?.marks ?? 0;
  const max = Number(await row.getAttribute('data-max'));
  expect(max).toBeGreaterThan(1);
  // Right raises the quantity; PageDown by ten; it stops at what the player can afford.
  await key(page, 'ArrowRight');
  await expect(row).toHaveAttribute('data-qty', '2');
  for (let i = 0; i < 12; i++) await key(page, 'PageDown');
  await expect(row).toHaveAttribute('data-qty', String(max));
  await key(page, 'ArrowLeft');
  const qty = max - 1;
  await expect(row).toHaveAttribute('data-qty', String(qty));
  await shot(page, info, 'fm-shop');
  const id = (await row.getAttribute('data-item')) as string;
  const had = (await play(page))?.items[id] ?? 0;
  await key(page, 'Enter');
  await expect.poll(async () => (await play(page))?.items[id]).toBe(had + qty);
  expect((await play(page))?.marks).toBeLessThan(marks);
  await expect(row).toBeFocused();
  // Esc leaves, the HUD comes back.
  await key(page, 'Escape');
  await expect(page.locator('.kr-textbox__text')).toContainText('Come back any time', SLOW);
  expect(errors).toEqual([]);
});

test('6 and 7. battle: Fight first, no wrap to the Log, switch list details, Rest at 0 stamina', async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/?test=1&scene=battle-fixture&speed=0&kind=trainer&stamina=0');
  await page.locator('.kb-commands[data-mode="root"]').waitFor(SLOW);
  await expect(page.locator('.kb-commands [data-opt="fight"]')).toBeFocused();
  // Left from Fight stays on Fight (it wrapped to the Log).
  await key(page, 'ArrowLeft');
  await expect(page.locator('.kb-commands [data-opt="fight"]')).toBeFocused();
  await expect(page.locator('.kb-log')).toHaveCount(0);
  // The switch list opens although the lead is settling in, says why, and shows each one's details.
  const sw = page.locator('.kb-commands [data-opt="switch"]');
  await sw.focus();
  await key(page, 'Enter');
  await expect(page.locator('[data-note="switch-limit"]')).toContainText(/settling in.*must stay in/);
  const bench = page.locator('.kb-commands [data-opt^="switch:"]');
  expect(await bench.count()).toBeGreaterThan(0);
  await expect(bench.first().locator('.kr-type-chip').first()).toBeVisible();
  await expect(bench.first()).toContainText(/Lv \d+/);
  await expect(bench.first()).toContainText(/HP \d+\/\d+/);
  await shot(page, info, 'fm-switch');
  await key(page, 'Escape');
  await expect(page.locator('.kb-commands[data-mode="root"]')).toBeVisible();
  // At 0 stamina no damaging Move is affordable: the Fight list opens on Rest, not a status Move.
  await page.locator('.kb-commands [data-opt="fight"]').focus();
  await key(page, 'Enter');
  await expect(page.locator('.kb-commands [data-opt="rest"]')).toBeFocused();
  expect(errors).toEqual([]);
});

test('2. battle bag: every card fits on screen', async ({ page }, info) => {
  const errors = await startGame(page);
  await page.evaluate(() => {
    window.__kindrelsPlay?.give('dripseed', 5, 'party');
    window.__kindrelsPlay?.hurt(1, 3);
  });
  await page.evaluate(() => {
    void window.__kindrelsPlay?.wild('dripseed', 3);
  });
  await page.locator('.kb-commands[data-mode="root"]').waitFor(SLOW);
  await page.locator('.kb-commands [data-opt="bag"]').click();
  const cards = page.locator('.kb-commands [data-opt^="item:"]');
  expect(await cards.count()).toBeGreaterThan(0);
  for (let i = 0; i < (await cards.count()); i++) {
    const ok = await cards.nth(i).evaluate((el) => {
      const r = el.getBoundingClientRect();
      return r.top >= 0 && r.bottom <= innerHeight + 1 && el.scrollHeight <= el.clientHeight + 2;
    });
    expect(ok, `bag card ${i} on screen and not cut`).toBe(true);
  }
  await shot(page, info, 'fm-battle-bag');
  expect(errors).toEqual([]);
});

test('9. evolution: Evolve in view, arrow keys scroll, the hold names its key, press-and-hold evolves', async ({
  page,
}, info) => {
  const errors = await openShell(page, '&screen=kindrel');
  const top = page.locator('[data-key="evolve-top"]');
  await expect(top).toBeVisible();
  expect(await inView(page, '[data-key="evolve-top"]')).toBe(true);
  // Arrow keys scroll a long page to its end (the Overview's own Evolve button).
  const bottom = page.locator('.kr-evo-ready .kr-btn').first();
  for (let i = 0; i < 30 && !(await bottom.evaluate((el) => el === document.activeElement)); i++)
    await key(page, 'ArrowDown');
  await expect(bottom).toBeFocused();
  expect(await inView(page, '.kr-evo-ready .kr-btn')).toBe(true);
  // Evolve from the header.
  await top.focus();
  await key(page, 'Enter');
  const choose = page.locator('[data-key="choose-raydrake"]');
  await expect(choose).toBeFocused();
  // Press and hold Enter on Choose: the hold runs through to the evolution.
  await page.keyboard.down('Enter');
  const hold = page.locator('[data-key="evolve-hold"]');
  await expect(hold).toBeFocused();
  await expect(hold.locator('.kr-hold__hint')).toHaveText(
    info.project.name === 'desktop' ? /Hold Enter to confirm, or press Enter twice/ : /Hold .* to confirm/,
  );
  await page.waitForTimeout(1600);
  await page.keyboard.up('Enter');
  await expect
    .poll(() => page.evaluate(() => window.__kindrelsShell?.state().party[0]?.formId))
    .toBe('raydrake');
  expect(errors).toEqual([]);
});

test('9. evolution: a short press on Choose never arms the hold (no accidental evolution)', async ({
  page,
}) => {
  const errors = await openShell(page, '&screen=evolution');
  await page.locator('[data-key="choose-raydrake"]').focus();
  await page.keyboard.down('Enter');
  await page.waitForTimeout(150);
  await page.keyboard.up('Enter');
  await expect(page.locator('[data-key="evolve-hold"]')).toBeFocused();
  await page.waitForTimeout(300);
  // One more press only arms it (the tap alternative), it does not confirm.
  await key(page, 'Enter');
  await frames(page, 5);
  expect(await page.evaluate(() => window.__kindrelsShell?.state().party[0]?.formId)).toBe('kiteray');
  await expect(page.locator('[data-key="evolve-hold"] .kr-hold__hint')).toHaveText(/Press again/);
  expect(errors).toEqual([]);
});

test('1. menu by gamepad: Start opens with the ring shown, the D-pad moves, A opens, B backs out', async ({
  page,
}) => {
  await installPad(page);
  const errors = await startGame(page);
  await padPress(page, PAD.start);
  await expect(page.locator('[data-slice="party"]')).toBeFocused();
  expect((await focused(page)).ring).toBe(true);
  // Down reaches the Bag (one column in portrait, two elsewhere).
  for (let i = 0; i < 4 && (await focused(page)).id !== 'bag'; i++) await padPress(page, PAD.down);
  await expect(page.locator('[data-slice="bag"]')).toBeFocused();
  await padPress(page, PAD.a);
  await expect(page.locator('[data-key="item-mending-salve"]')).toBeFocused();
  await padPress(page, PAD.b);
  await expect(page.locator('[data-slice="party"]')).toBeVisible();
  await padPress(page, PAD.b);
  await expect.poll(() => menuOpen(page)).toBe(false);
  expect(errors).toEqual([]);
});

test('team: Move names who moves, Back cancels it, and the focus follows the moved Kindrel', async ({
  page,
}) => {
  const errors = await startGame(page);
  await page.evaluate(() => window.__kindrelsPlay?.give('dripseed', 5, 'party'));
  await key(page, 'KeyM');
  await page.locator('[data-slice="party"]').focus();
  await key(page, 'Enter');
  const team = page.locator('[data-screen="team"]');
  await expect(team).toBeVisible();
  await page.locator('[data-key="move-0"]').focus();
  await key(page, 'Enter');
  await expect(team.locator('.kr-note[role="status"]')).toContainText(/Moving Puffwick/);
  await expect(page.locator('[data-key="move-1"]')).toContainText('Swap Puffwick here');
  // Back cancels the move and stays on the Team screen.
  await key(page, 'Escape');
  await expect(team).toBeVisible();
  await expect(page.locator('[data-key="move-1"]')).toHaveText(/^Move$/);
  // Move, then swap into slot 2: the focus lands on Puffwick's card in its new slot.
  await page.locator('[data-key="move-0"]').focus();
  await key(page, 'Enter');
  await page.locator('[data-key="move-1"]').focus();
  await key(page, 'Enter');
  await expect
    .poll(async () => (await play(page))?.party.map((k) => k.formId))
    .toEqual(['dripseed', 'puffwick']);
  await expect(page.locator('[data-key="open-1"]')).toBeFocused();
  await expect(page.locator('[data-key="open-1"]')).toContainText(/Puffwick/i);
  expect(errors).toEqual([]);
});

// Owner decision v0.81: running from a wild battle returns straight to the overworld with no Continue card.
test('7. after Run, battle returns straight to the overworld and no card opens', async ({ page }) => {
  const errors = await startGame(page);
  await page.evaluate(() => {
    void window.__kindrelsPlay?.wild('dripseed', 2);
  });
  await page.locator('.kb-commands[data-mode="root"]').waitFor(SLOW);
  const run = page.locator('.kb-commands [data-opt="run"]');
  for (let i = 0; i < 8 && (await run.count()); i++) {
    await run.focus();
    await key(page, 'Enter');
    await page.waitForTimeout(250);
    if (!(await play(page))?.inBattle) break;
  }
  await expect.poll(async () => (await play(page))?.inBattle, SLOW).toBe(false);
  await expect(page.locator('.kr-sheet')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('battle plate: the expertise chip clears the XP strip (speedrun-first-wilds)', async ({ page }) => {
  test.setTimeout(120_000);
  const errors = await startGame(page, '&region=iron-capital&k=6&veteran=1');
  await page.evaluate(() => {
    void window.__kindrelsPlay?.wild('dripseed', 260);
  });
  await page.locator('.kb-commands[data-mode="root"]').waitFor({ timeout: 60_000 });
  const plate = page.locator('.kb-plate:has(.kb-plate__xp)').first();
  await expect(plate.locator('.kr-expertise')).toBeVisible();
  const gap = await plate.evaluate((el) => {
    const chip = (el.querySelector('.kr-expertise') as HTMLElement).getBoundingClientRect();
    const xp = (el.querySelector('.kb-plate__xp') as HTMLElement).getBoundingClientRect();
    return xp.top - chip.bottom;
  });
  expect(gap).toBeGreaterThanOrEqual(0);
  expect(errors).toEqual([]);
});
