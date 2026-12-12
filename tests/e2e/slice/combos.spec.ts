// Track gap-combos in the browser (GDD §15 v0.33, v0.56, v0.59), on all three projects: the
// mending house coach's "Build combos" opens the workshop; the player learns a basic combo, creates a
// custom one and names it; both sit in the 2 combo slots; in battle the combo is one action with
// its summed cost and is locked the next turn; and in a doubles battle the player calls Coordinate.
// The world moves by keyboard everywhere; the screens and the battle menu by click or tap.
import { expect, type Page, test } from '@playwright/test';
import { CHOICE_PAUSE_MS, talkUntil } from '../helpers';

const SLOW = { timeout: 30_000 };
const HOUSE = 'cradlewater-mending-house';

type Combos = { combos: { comboId: string; name: string; tier: number }[]; equipped: (string | null)[] };
const combosOf = (page: Page) => page.evaluate(() => window.__kindrelsPlay?.combos(0) as Combos);

async function newGame(page: Page): Promise<void> {
  await page.goto('/?test=1&speed=0&seed=7&start=cradlewater,5,7&partner=dripseed');
  await page.locator('[data-title="new"]').click(SLOW);
  await page.waitForFunction(
    () => !!window.__kindrelsPlay && !!window.__kindrelsWorld?.state().areaId,
    null,
    SLOW,
  );
  await page.waitForFunction(() => window.__kindrelsWorld?.state().drawn === true, null, SLOW);
  await settle(page);
}

/** Reads dialogue away, fighting any story battle on the way, until the world is free. */
async function settle(page: Page): Promise<void> {
  for (let round = 0; round < 4; round++) {
    await talkUntil(page, async () => true);
    if (!(await page.locator('.kb-commands').count())) return;
    await finishBattle(page);
  }
}

/** Clicks or taps an element (taps on the touch projects). */
async function press(page: Page, touch: boolean, sel: string): Promise<void> {
  const el = page.locator(sel).first();
  await el.waitFor(SLOW);
  if (touch) await el.tap();
  else await el.click();
}

const enabled = (prefix: string) => `.kb-commands [data-opt^="${prefix}"]:not([aria-disabled="true"])`;

/**
 * Plays the battle on to its end: Continue, a replacement, a damaging move when available (and target),
 * and Commit in doubles.
 */
async function finishBattle(page: Page): Promise<void> {
  for (let t = 0; t < 400; t++) {
    if (
      !(await page.locator('.kb-commands').count()) &&
      !(await page.evaluate(() => window.__kindrelsPlay?.state().inBattle))
    )
      return;
    const first = async (sel: string) => {
      const el = page.locator(sel).first();
      if (!(await el.count())) return false;
      await el.click({ timeout: 5_000 }).catch(() => undefined);
      return true;
    };
    if (await first('.kb-commands [data-opt="continue"]')) continue;
    if (await first('.kr-growth button, [data-moment] button')) continue;
    if (await first(enabled('bench:'))) continue;
    if (await first('.kb-commands [data-opt="commit"]')) continue;
    if (await first(enabled('target:'))) continue;
    // Both starters can lead with status moves after the learnset changes.
    if (await first(`${enabled('move:')}:has(.kb-opt__power)`)) continue;
    if (await first(enabled('move:'))) continue;
    if (await first('.kb-commands [data-opt="fight"]')) continue;
    if (await page.locator('.kr-textbox').count()) await page.keyboard.press('Enter');
    await page.waitForTimeout(100);
  }
  throw new Error('the battle did not end');
}

test('create, name and equip combos at the workshop, and use one in battle', async ({ page }, info) => {
  test.setTimeout(180_000);
  const touch = !!info.project.use.hasTouch;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await newGame(page);

  // Well-practised moves (rank 3 on every library move), so every step up to custom opens.
  await page.evaluate(() => window.__kindrelsPlay?.master(0, 36));
  expect((await combosOf(page)).combos).toEqual([]);

  // 1. The coach stands in the mending house; face them and talk.
  await page.evaluate((h) => window.__kindrelsPlay?.place(h, 10, 8), HOUSE);
  await expect.poll(() => page.evaluate(() => window.__kindrelsWorld?.state().areaId), SLOW).toBe(HOUSE);
  await settle(page);
  await page.keyboard.down('ArrowUp');
  await page.waitForTimeout(80);
  await page.keyboard.up('ArrowUp');
  await page.waitForFunction(() => window.__kindrelsWorld?.state().facing === 'up', null, SLOW);
  await page.waitForTimeout(500);
  await page.keyboard.press('Enter');
  await page.waitForSelector('.kr-textbox', SLOW);
  await expect(page.locator('.kr-textbox')).toContainText('coach');
  // Read on; the coach asks what to work on (Build combos), then which Kindrel (the first: the partner).
  const workshop = page.locator('.kr-combo-create[data-workshop="1"]');
  const build = page.locator('.kr-textbox__choices button', { hasText: 'Build combos' });
  for (let i = 0; i < 40 && !(await workshop.count()); i++) {
    if (await page.locator('.kr-textbox__choices button').count()) await page.waitForTimeout(CHOICE_PAUSE_MS);
    if (await build.count()) await press(page, touch, '.kr-textbox__choices button:has-text("Build combos")');
    else if (await page.locator('.kr-textbox').count()) await page.keyboard.press('Enter');
    await page.waitForTimeout(150);
  }
  await expect(workshop).toBeVisible(SLOW);
  await page.screenshot({ path: `test-results/gap-combos/workshop-${info.project.name}.png` });

  // 2. A basic recipe: learned at once, equipped in the first slot.
  await press(page, touch, '[data-key="combo-learn-snared-thorns"]');
  await expect.poll(async () => (await combosOf(page)).equipped[0], SLOW).toBe('snared-thorns');

  // 3. A custom combo: two moves, then the player's name for it.
  await press(page, touch, '[data-key="combo-create-custom"]');
  await press(page, touch, '[data-key="combo-first-0"]');
  await press(page, touch, '[data-key="combo-second-0"]');
  const input = page.locator('.kr-editor input');
  await input.waitFor(SLOW);
  await input.fill('Bog Lash');
  await press(
    page,
    touch,
    '.kr-dialog__actions button.kr-btn--primary, .kr-dialog__actions button:last-child',
  );
  await expect
    .poll(async () => (await combosOf(page)).combos.map((c) => `${c.tier}:${c.name}`), SLOW)
    .toEqual(['1:Snared Thorns', '2:Bog Lash']);
  const made = (await combosOf(page)).combos[1]?.comboId as string;
  expect((await combosOf(page)).equipped).toEqual(['snared-thorns', made]);
  await expect(page.locator('.kr-slots[data-kind="combos"]')).toContainText('Bog Lash');
  // Each learned combo shows its mastery rank (v2): rank 0 for new ones.
  await expect(page.locator('.kr-libmove__mastery[data-combo-rank="0"]')).toHaveCount(2);
  await page.screenshot({ path: `test-results/gap-combos/created-${info.project.name}.png` });

  // Back to the world.
  for (let i = 0; i < 6 && (await workshop.count()); i++) {
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
  }
  await expect(workshop).toHaveCount(0, SLOW);
  await settle(page);

  // 4. A battle: the combo is one action at the summed cost, then locked for a turn.
  await page.evaluate(() => {
    window.__kindrelsPlay?.tune(0, { level: 30 });
    window.__kindrelsPlay?.hurt(0, 9999);
    void window.__kindrelsPlay?.wild('stiltsprout', 30);
  });
  await press(page, touch, '.kb-commands [data-opt="fight"]');
  const combo = page.locator(`.kb-commands [data-opt="combo:${made}"]`);
  await expect(combo).toBeVisible(SLOW);
  await expect(combo).toContainText(/\d/); // its summed stamina cost
  await expect(page.locator('.kb-commands [data-opt^="combo:"]')).toHaveCount(2);
  await page.screenshot({ path: `test-results/gap-combos/menu-${info.project.name}.png` });
  await press(page, touch, `.kb-commands [data-opt="combo:${made}"]`);
  // The next turn, if the battle goes on: the same combo is locked.
  const next = page.locator('.kb-commands [data-opt="fight"], .kb-commands [data-opt="continue"]');
  await next.first().waitFor(SLOW);
  if (await page.locator('.kb-commands [data-opt="fight"]').count()) {
    await press(page, touch, '.kb-commands [data-opt="fight"]');
    await expect(combo).toHaveAttribute('aria-disabled', 'true');
    await page.keyboard.press('Escape');
  }
  await finishBattle(page);
  await expect
    .poll(() => page.evaluate(() => window.__kindrelsPlay?.lastCommands().combos), SLOW)
    .toContain(made);
  await settle(page);
  expect(errors).toEqual([]);
});

// 5. Doubles: Coordinate is one of the player's Calls (2 CP). A test of its own, so each part
// stays inside the time limit on CI (the two battles together ran close to it).
test('call Coordinate in a doubles battle', async ({ page }, info) => {
  test.setTimeout(180_000);
  const touch = !!info.project.use.hasTouch;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  // What this test checks is the Call, not the battle's staging: play the rest of the battle with
  // the player's own "skip animations" and instant-text preferences, so it fits the time limit on CI.
  await page.addInitScript(() => {
    localStorage.setItem('kindrels.prefs.v1', JSON.stringify({ battleSpeed: 'skip', textSpeed: 3 }));
  });
  await newGame(page);
  await page.evaluate(() => {
    window.__kindrelsPlay?.tune(0, { level: 30 });
    window.__kindrelsPlay?.give('puffwick', 30, 'party');
    window.__kindrelsPlay?.hurt(0, 9999);
    window.__kindrelsPlay?.hurt(1, 9999);
    void window.__kindrelsPlay?.trainerBattle('tidewater-hall2-rook', 'doubles');
  });
  await press(page, touch, '.kb-commands [data-opt="call"]');
  const coordinate = page.locator('.kb-commands [data-opt="call:coordinate"]');
  await expect(coordinate).toBeVisible(SLOW);
  await expect(coordinate).not.toHaveAttribute('aria-disabled', 'true');
  await expect(coordinate).toContainText('2');
  await press(page, touch, '.kb-commands [data-opt="call:coordinate"]');
  await finishBattle(page);
  await expect
    .poll(() => page.evaluate(() => window.__kindrelsPlay?.lastCommands().calls), SLOW)
    .toContain('coordinate');
  expect(errors).toEqual([]);
});
