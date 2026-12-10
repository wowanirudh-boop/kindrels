/**
 * The new-game flow (track NEWGAME): difficulty, name, look and a confirmation, by keyboard
 * (typing a name), by mouse (a name chip) and by touch on a phone (the on-screen keyboard and
 * Surprise me); Change and Esc go back with the choices kept; the name is saved, shown on the
 * pause menu's player card and on Continue, and survives a reload; an old save without a name
 * is offered one once on Continue.
 */
import { expect, type Locator, type Page, test } from '@playwright/test';
import { frames } from '../helpers';

const SLOW = { timeout: 30_000 };

function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  return errors;
}

const flow = (page: Page) => page.locator('[data-new-game]');

/** Waits until `step` shows and takes keyboard Confirm (the flow's burst guard has passed). */
async function atStep(page: Page, step: string): Promise<void> {
  await expect(flow(page)).toHaveAttribute('data-step', step);
  await page.locator(`[data-new-game][data-step="${step}"][data-ready]`).waitFor();
}

const waitForWorld = (page: Page) =>
  page.waitForFunction(() => window.__kindrelsWorld?.state().drawn === true, null, SLOW);

const play = (page: Page) => page.evaluate(() => window.__kindrelsPlay?.state());

/** A tap where the project emulates a touch screen, else a click. */
async function tapOrClick(_page: Page, l: Locator): Promise<void> {
  if (test.info().project.use.hasTouch) await l.tap();
  else await l.click();
}

test('keyboard: type a name, confirm, Change and Esc go back with choices kept, then start', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'desktop', 'a keyboard check');
  test.setTimeout(90_000);
  const errors = watchErrors(page);
  await page.goto('/?test=1&speed=0&seed=3');
  await expect(page.locator('[data-title="new"]')).toBeFocused(SLOW);
  await page.keyboard.press('Enter');

  // Step 1: Normal is focused and recommended; Right moves to Hard, Enter picks it.
  await atStep(page, 'difficulty');
  await expect(flow(page).locator('[data-ng-step]')).toHaveText('Step 1 of 3');
  await expect(flow(page).locator('[data-difficulty="normal"]')).toBeFocused();
  await expect(flow(page).locator('[data-difficulty="normal"]')).toContainText('Recommended');
  await page.keyboard.press('ArrowRight');
  await expect(flow(page).locator('[data-difficulty="hard"]')).toBeFocused();
  await page.keyboard.press('Enter');

  // Step 2: the field has the focus; typing works; an empty name is refused.
  await atStep(page, 'name');
  await expect(flow(page).locator('[data-ng-step]')).toHaveText('Step 2 of 3');
  const input = flow(page).locator('[data-ng="name"]');
  await expect(input).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(flow(page).locator('[data-ng="error"]')).not.toBeEmpty();
  await expect(flow(page)).toHaveAttribute('data-step', 'name');
  await page.keyboard.type('  Zoë Ray ');
  await expect(input).toHaveValue('Zoë Ray ');
  // Typing past the limit stops at 12 characters.
  await page.keyboard.type('abcdefghij');
  await expect(input).toHaveValue('Zoë Ray abcd');
  for (let i = 0; i < 5; i++) await page.keyboard.press('Backspace');
  await expect(input).toHaveValue('Zoë Ray');
  await page.keyboard.press('Enter');

  // Step 3: the look, with the name in the title.
  await atStep(page, 'look');
  await expect(flow(page).locator('#kr-ng-title')).toHaveText('Choose how Zoë Ray looks');
  await page.keyboard.press('ArrowRight');
  await expect(flow(page).locator('[data-look="1"]')).toHaveAttribute('aria-checked', 'true');
  await page.keyboard.press('Enter');

  // Confirm, then Esc back to the look (kept), and on again.
  await atStep(page, 'confirm');
  await expect(flow(page).locator('#kr-ng-title')).toHaveText('Begin your journey as Zoë Ray?');
  await expect(flow(page).locator('[data-ng-fact="difficulty"]')).toHaveText('Hard');
  await expect(flow(page).locator('[data-ng-fact="look"]')).toHaveText('Coastal walker');
  await page.keyboard.press('Escape');
  await atStep(page, 'look');
  await expect(flow(page).locator('[data-look="1"]')).toHaveAttribute('aria-checked', 'true');
  await page.keyboard.press('Enter');
  await atStep(page, 'confirm');

  // Change returns to step 1 with every choice kept.
  await flow(page).locator('[data-ng="change"]').click();
  await atStep(page, 'difficulty');
  await expect(flow(page).locator('[data-difficulty="hard"]')).toHaveAttribute('aria-checked', 'true');
  await expect(flow(page).locator('[data-difficulty="hard"]')).toBeFocused();
  await page.keyboard.press('Enter');
  await atStep(page, 'name');
  await expect(input).toHaveValue('Zoë Ray');
  // Esc from step 2 goes back to step 1, and from step 1 to the title.
  await page.keyboard.press('Escape');
  await atStep(page, 'difficulty');
  await page.keyboard.press('Enter');
  await atStep(page, 'name');
  await page.keyboard.press('Enter');
  await atStep(page, 'look');
  await page.keyboard.press('Enter');
  await atStep(page, 'confirm');
  await page.keyboard.press('Enter');

  await waitForWorld(page);
  await frames(page, 5);
  expect((await play(page))?.playerName).toBe('Zoë Ray');
  expect((await play(page))?.difficulty).toBe('hard');
  expect((await play(page))?.playerLook).toBe('player-b');
  expect(errors).toEqual([]);
});

test('a burst of Enter stays on step 1; Esc there returns to the title without a game', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'desktop', 'a keyboard check');
  const errors = watchErrors(page);
  await page.goto('/?test=1&speed=0&seed=3');
  await page.locator('[data-title="new"]').focus(SLOW);
  // A burst of Enter presses opens the flow but does not run through it (FIX3b's guard).
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press('Enter');
    await page.waitForTimeout(100);
  }
  await expect(flow(page)).toHaveAttribute('data-step', 'difficulty');
  await atStep(page, 'difficulty');
  await page.keyboard.press('Escape');
  await expect(flow(page)).toHaveCount(0);
  await expect(page.locator('[data-title="new"]')).toBeVisible();
  expect(await page.evaluate(() => !!window.__kindrelsPlay)).toBe(false);
  expect(errors).toEqual([]);
});

test('mouse: pick a name chip; the name survives save, reload and Continue', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'a mouse check (touch runs below)');
  test.setTimeout(90_000);
  const errors = watchErrors(page);
  await page.goto('/?test=1&speed=0&seed=3');
  await page.locator('[data-title="new"]').click(SLOW);
  await atStep(page, 'difficulty');
  await flow(page).locator('[data-difficulty="casual"]').click();
  await atStep(page, 'name');
  const chips = flow(page).locator('[data-name]');
  expect(await chips.count()).toBeGreaterThanOrEqual(6);
  await flow(page).locator('[data-name="Kenji"]').click();
  await expect(flow(page).locator('[data-ng="name"]')).toHaveValue('Kenji');
  await expect(flow(page).locator('[data-name="Kenji"]')).toHaveAttribute('aria-pressed', 'true');
  await flow(page).locator('[data-ng="next"]').click();
  await atStep(page, 'look');
  await flow(page).locator('[data-look="3"]').click();
  await flow(page).locator('[data-ng="next"]').click();
  await atStep(page, 'confirm');
  // Back goes one step back.
  await flow(page).locator('[data-ng="back"]').click();
  await atStep(page, 'look');
  await expect(flow(page).locator('[data-look="3"]')).toHaveAttribute('aria-checked', 'true');
  await flow(page).locator('[data-ng="next"]').click();
  await atStep(page, 'confirm');
  await flow(page).locator('[data-ng="start"]').click();
  await waitForWorld(page);
  expect((await play(page))?.playerName).toBe('Kenji');
  expect((await play(page))?.difficulty).toBe('casual');

  // A new game saves as it starts; reload: Continue names the game.
  await page.reload();
  const cont = page.locator('[data-title="continue"]');
  await expect(cont).toContainText(/Kenji · 0 crests · \d+ min/, SLOW);
  await cont.click();
  await waitForWorld(page);
  expect((await play(page))?.playerName).toBe('Kenji');
  expect((await play(page))?.difficulty).toBe('casual');
  expect(errors).toEqual([]);
});

test('the pause menu player card shows the name; a test start takes `&name`', async ({ page }, info) => {
  test.skip(info.project.name === 'phone-landscape', 'desktop and portrait are enough');
  const errors = watchErrors(page);
  await page.goto('/?test=1&speed=0&seed=5&start=campus,16,16&partner=puffwick&name=Ines&difficulty=hard');
  await page.locator('[data-title="new"]').click(SLOW);
  await waitForWorld(page);
  expect((await play(page))?.difficulty).toBe('hard');
  await frames(page, 10);
  await page.keyboard.press('KeyM');
  await expect(page.locator('[data-slice="player-name"]')).toHaveText('Ines', SLOW);
  const card = page.locator('[data-slice="player-card"]');
  // Owner decision v0.81: money removed from pause menu card (shown in Bag and stores).
  for (const label of ['Crests won', 'Play time', 'Caught · Seen']) await expect(card).toContainText(label);
  await info.attach(`player-card-${info.project.name}.png`, {
    body: await page.screenshot(),
    contentType: 'image/png',
  });
  expect(errors).toEqual([]);
});

test('touch on a phone: on-screen keyboard, Surprise me, Delete, then start', async ({ page }, info) => {
  test.skip(info.project.name === 'desktop', 'a touch check');
  test.setTimeout(90_000);
  const errors = watchErrors(page);
  await page.goto('/?test=1&speed=0&seed=3');
  await tapOrClick(page, page.locator('[data-title="new"]'));
  await atStep(page, 'difficulty');
  await tapOrClick(page, flow(page).locator('[data-difficulty="master"]'));
  await atStep(page, 'name');
  const input = flow(page).locator('[data-ng="name"]');
  // Surprise me fills a name from the larger list.
  await tapOrClick(page, flow(page).locator('[data-ng="surprise"]'));
  const rolled = await input.inputValue();
  expect(rolled.length).toBeGreaterThan(0);
  // Delete it all, then type "Kai" on the on-screen keyboard (abc for lower case).
  for (let i = 0; i < rolled.length; i++) await tapOrClick(page, flow(page).locator('[data-key="delete"]'));
  await expect(input).toHaveValue('');
  await tapOrClick(page, flow(page).locator('[data-key="K"]'));
  await tapOrClick(page, flow(page).locator('[data-key="case"]'));
  await tapOrClick(page, flow(page).locator('[data-key="A"]'));
  await tapOrClick(page, flow(page).locator('[data-key="I"]'));
  await expect(input).toHaveValue('Kai');
  await info.attach(`newgame-name-${info.project.name}.png`, {
    body: await page.screenshot(),
    contentType: 'image/png',
  });
  await tapOrClick(page, flow(page).locator('[data-key="done"]'));
  await atStep(page, 'look');
  await tapOrClick(page, flow(page).locator('[data-look="2"]'));
  await tapOrClick(page, flow(page).locator('[data-ng="next"]'));
  await atStep(page, 'confirm');
  // Nothing in the flow is wider than the screen.
  const overflow = await page.evaluate(() => {
    const card = document.querySelector('.kr-ng__card') as HTMLElement;
    return card.getBoundingClientRect().right > window.innerWidth + 0.5;
  });
  expect(overflow).toBe(false);
  await tapOrClick(page, flow(page).locator('[data-ng="start"]'));
  await waitForWorld(page);
  expect((await play(page))?.playerName).toBe('Kai');
  expect((await play(page))?.difficulty).toBe('master');
  expect(errors).toEqual([]);
});

test('an old save without a name is offered one once on Continue', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'one viewport is enough for the save');
  test.setTimeout(90_000);
  const errors = watchErrors(page);
  // A test start skips the flow and saves at once.
  await page.goto('/?test=1&speed=0&seed=5&start=campus,16,16&partner=puffwick');
  await page.locator('[data-title="new"]').click(SLOW);
  await waitForWorld(page);
  // Turn the stored save into one from before names: no `trainer` slice (checksum recomputed).
  await page.evaluate(() => {
    const fnv = (s: string) => {
      let h = 0x811c9dc5;
      for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 0x01000193);
      }
      return (h >>> 0).toString(16).padStart(8, '0');
    };
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i) ?? '';
      const raw = localStorage.getItem(key) ?? '';
      let env: {
        format?: string;
        slices: Record<string, unknown>;
        checksum: string;
      };
      try {
        env = JSON.parse(raw);
      } catch {
        continue;
      }
      if (env?.format !== 'kindrels-save') continue;
      delete env.slices.trainer;
      env.checksum = fnv(JSON.stringify(env.slices));
      localStorage.setItem(key, JSON.stringify(env));
    }
  });
  await page.reload();
  const cont = page.locator('[data-title="continue"]');
  await expect(cont).toContainText('Traveller ·', SLOW);
  await cont.click();
  const ask = page.getByRole('dialog');
  await expect(ask).toContainText('Your saved game calls you Traveller');
  await ask.getByRole('button', { name: 'Choose a name' }).click();
  await page.locator('.kr-input').fill('Odalys');
  await page.locator('.kr-input').press('Enter');
  await waitForWorld(page);
  expect((await play(page))?.playerName).toBe('Odalys');

  // Asked once only: the next Continue goes straight in.
  await page.reload();
  await expect(page.locator('[data-title="continue"]')).toContainText('Odalys ·', SLOW);
  await page.locator('[data-title="continue"]').click();
  await waitForWorld(page);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('the title: subtitles on every button, Options opens and closes', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'one viewport is enough');
  const errors = watchErrors(page);
  await page.goto('/?test=1&speed=0&seed=3');
  await expect(page.locator('[data-title="new"]')).toContainText('Begin your journey', SLOW);
  await expect(page.locator('[data-title="options"]')).toContainText('Text speed, difficulty, animations');
  await page.locator('[data-title="options"]').click();
  const opts = page.locator('[data-title-options]');
  await expect(opts.locator('[data-setting="textSpeed"]')).toBeVisible();
  await expect(opts.locator('[data-setting="animations"]')).toBeVisible();
  // MERGE-NG: one panel for the title and the menu; UX-W1's controls are here too, and with no
  // save the difficulty row is disabled with its reason.
  for (const key of ['battleSpeed', 'battleAnims', 'textScale', 'hints'])
    await expect(opts.locator(`[data-setting="${key}"]`)).toBeVisible();
  await expect(opts.locator('[data-setting="difficulty"]')).toContainText('Chosen when you start a game');
  await expect(opts.locator('[data-setting="difficulty"] [role="radiogroup"]')).toHaveAttribute(
    'aria-disabled',
    'true',
  );
  await info.attach(`title-options-${info.project.name}.png`, {
    body: await page.screenshot(),
    contentType: 'image/png',
  });
  await page.keyboard.press('Escape');
  await expect(opts).toHaveCount(0);
  await expect(page.locator('[data-title="options"]')).toBeFocused();
  expect(errors).toEqual([]);
});
