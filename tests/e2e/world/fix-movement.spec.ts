/**
 * Track FIX-MOVEMENT (blind speedrun playtests), at every viewport:
 *  1. A tap whose key-down and key-up fall inside one frame steps one tile (it used to do
 *     nothing), and three taps a step apart walk three tiles.
 *  2. "Always run": the player runs without Shift, and holding Shift walks.
 *  3. The exit brake: a carried run stops on the last tile before a seam, then crosses while held
 *     (on the fixture, and in the real campaign: Cradlewater's boardwalk into Stiltmoor).
 */
import { expect, type Page, test } from '@playwright/test';
import { CHOICE_PAUSE_MS, fightToEnd, frames } from '../helpers';

async function openWorld(page: Page, query = ''): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`/?scene=world-fixture${query}`);
  await page.waitForFunction(() => window.__kindrelsWorld?.state().drawn === true, null, { timeout: 30_000 });
  return errors;
}

const state = (page: Page) =>
  page.evaluate(() => {
    const s = window.__kindrelsWorld?.state();
    return { x: Number(s?.x), y: Number(s?.y), moving: s?.moving, facing: s?.facing };
  });

async function settle(page: Page) {
  await page.waitForFunction(() => window.__kindrelsWorld?.state().moving === false);
  await page.waitForTimeout(300);
  return state(page);
}

test('a tap inside one frame steps one tile, and three taps walk three tiles', async ({ page }) => {
  // The meadow spawn (2, 7) has open ground below and above.
  const errors = await openWorld(page);
  const start = await settle(page);
  await page.keyboard.press('ArrowUp');
  expect(await settle(page)).toMatchObject({ x: start.x, y: start.y - 1, facing: 'up' });
  // One tap pressed during a step is kept for the next. Each tap waits for the step before it to
  // start, so the check holds on a slow runner too (a fixed 200 ms gap let two taps land inside one
  // long step there, and the buffer keeps one).
  const before = await page.evaluate(() => window.__kindrelsWorld?.steps().length ?? 0);
  for (let i = 0; i < 3; i++) {
    await page.keyboard.press('ArrowDown');
    await page.waitForFunction((n) => (window.__kindrelsWorld?.steps().length ?? 0) >= n, before + i + 1);
  }
  expect(await settle(page)).toMatchObject({ x: start.x, y: start.y + 2, facing: 'down' });
  expect(errors).toEqual([]);
});

// Integrator, integ-w34 CI: on a slow runner a tap pressed during a step was sometimes dropped
// (about 1 in 20 at 6–8× CPU throttling): the buffer had a 250 ms wall-clock limit, and a slow
// frame rate stretches a 290 ms step past it. 80 trials miss a 1-in-20 drop with odds below 2%.
test('under CPU throttling, a tap during a step always takes the next step', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'frame rate, not viewport: run once, on desktop');
  test.setTimeout(240_000);
  const TRIALS = 80;
  const errors = await openWorld(page);
  await settle(page);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 });
  const steps = () => page.evaluate(() => window.__kindrelsWorld?.steps().length ?? 0);
  const lost: number[] = [];
  for (let t = 0; t < TRIALS; t++) {
    // Down then Up, so the player paces over the same two tiles of open meadow.
    const key = t % 2 ? 'ArrowUp' : 'ArrowDown';
    await page.waitForFunction(() => window.__kindrelsWorld?.state().moving === false);
    const n = await steps();
    await page.keyboard.press(key);
    await page.waitForFunction((m) => (window.__kindrelsWorld?.steps().length ?? 0) >= m, n + 1);
    // The second tap lands while the first step runs.
    await page.keyboard.press(key);
    const ok = await page
      .waitForFunction((m) => (window.__kindrelsWorld?.steps().length ?? 0) >= m, n + 2, { timeout: 5000 })
      .then(() => true)
      .catch(() => false);
    if (!ok) lost.push(t);
  }
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  expect(lost, `trials whose second tap was dropped, of ${TRIALS}`).toEqual([]);
  expect(errors).toEqual([]);
});

// Integrator, integ-w35 CI (canopy-grapple): a check that waited for `moving === false` could pass
// in the frame gap before a buffered tap's step began, read the old tile and tap again, so one
// "tap" walked two tiles. The world now reads as moving while a tap waits for its step.
test('right after a tap the world already reads as moving, before any frame has run', async ({ page }) => {
  const errors = await openWorld(page);
  await settle(page);
  for (let t = 0; t < 10; t++) {
    await page.waitForFunction(() => window.__kindrelsWorld?.state().moving === false);
    const n = await page.evaluate(() => window.__kindrelsWorld?.steps().length ?? 0);
    // Key-down and key-up in one task: no frame can run between them and the read.
    const code = t % 2 ? 'ArrowUp' : 'ArrowDown';
    const moving = await page.evaluate((c) => {
      window.dispatchEvent(new KeyboardEvent('keydown', { code: c, key: c }));
      window.dispatchEvent(new KeyboardEvent('keyup', { code: c, key: c }));
      return window.__kindrelsWorld?.state().moving;
    }, code);
    expect(moving, `trial ${t}: reads as moving before the tap's step has begun`).toBe(true);
    // And the tap takes its one step.
    await page.waitForFunction((m) => (window.__kindrelsWorld?.steps().length ?? 0) >= m, n + 1);
  }
  expect(errors).toEqual([]);
});

test('a tap toward a blocked tile turns the player in place (to talk)', async ({ page }) => {
  // (1, 7) on the meadow: the map's wall is to the left (speedrun-first-wilds: a tap toward the
  // hall elder did not turn the player, so Enter talked to nothing).
  const errors = await openWorld(page, '&x=1&y=7');
  const start = await settle(page);
  expect(start.facing).not.toBe('left');
  await page.keyboard.press('ArrowLeft');
  expect(await settle(page)).toMatchObject({ x: 1, y: 7, facing: 'left' });
  expect(errors).toEqual([]);
});

test('Always run runs without Shift, and Shift walks', async ({ page }) => {
  const errors = await openWorld(page, '&alwaysRun=1');
  await settle(page);
  await page.keyboard.down('ArrowRight');
  await page.waitForFunction(() => (window.__kindrelsWorld?.steps().length ?? 0) >= 2);
  await page.keyboard.up('ArrowRight');
  await settle(page);
  await page.keyboard.down('Shift');
  await page.keyboard.down('ArrowLeft');
  await page.waitForFunction(() => (window.__kindrelsWorld?.steps().length ?? 0) >= 4);
  await page.keyboard.up('ArrowLeft');
  await page.keyboard.up('Shift');
  await settle(page);
  const modes = await page.evaluate(() => window.__kindrelsWorld?.steps().map((s) => s.mode) ?? []);
  expect(modes.slice(0, 2)).toEqual(['run', 'run']);
  expect(modes.slice(2, 4)).toEqual(['walk', 'walk']);
  expect(errors).toEqual([]);
});

test('a carried run stops at the edge before a seam, then crosses while held', async ({ page }) => {
  test.setTimeout(60_000);
  const errors = await openWorld(page, '&exitPause=350');
  await settle(page);
  await page.keyboard.down('Shift');
  await page.keyboard.down('ArrowRight');
  await page.waitForFunction(() => (window.__kindrelsWorld?.changes().length ?? 0) >= 1, null, {
    timeout: 30_000,
  });
  await page.keyboard.up('ArrowRight');
  await page.keyboard.up('Shift');
  const { steps, changes } = await page.evaluate(() => ({
    steps: window.__kindrelsWorld?.steps() ?? [],
    changes: window.__kindrelsWorld?.changes() ?? [],
  }));
  expect(changes[0]?.via).toBe('seam');
  const i = steps.findIndex((s) => s.areaId === changes[0]?.to);
  const prev = steps[i - 1];
  const cur = steps[i];
  expect(prev && cur).toBeTruthy();
  if (prev && cur) {
    expect(cur.atMs - prev.atMs - prev.durationMs).toBeGreaterThanOrEqual(350);
    expect(cur.mode).toBe('run');
  }
  expect(errors).toEqual([]);
});

/** Reads any dialogue (and the Tidewater arrival's rival battle) away until the world is free. */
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

test('the campaign brakes a run at the edge of Cradlewater before Stiltmoor', async ({ page }) => {
  test.setTimeout(120_000);
  const SLOW = { timeout: 30_000 };
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  // The real game, on Cradlewater's main boardwalk (row 10), which runs east into Stiltmoor.
  await page.goto('/?test=1&speed=0&seed=7&partner=brimbub&start=cradlewater,22,10');
  await page.locator('[data-title="new"]').click(SLOW);
  await page.waitForFunction(
    () => !!window.__kindrelsPlay && !!window.__kindrelsWorld?.state().areaId,
    null,
    SLOW,
  );
  await frames(page, 10);
  await readAway(page);
  const before = await page.evaluate(() => window.__kindrelsWorld?.steps().length ?? 0);
  await page.keyboard.down('Shift');
  await page.keyboard.down('ArrowRight');
  await page.waitForFunction(() => window.__kindrelsWorld?.state().areaId === 'stiltmoor', null, SLOW);
  await page.keyboard.up('ArrowRight');
  await page.keyboard.up('Shift');
  const steps = await page.evaluate((n) => window.__kindrelsWorld?.steps().slice(n) ?? [], before);
  const i = steps.findIndex((s) => s.areaId === 'stiltmoor');
  const prev = steps[i - 1];
  const cur = steps[i];
  expect(i, 'a run step before the crossing').toBeGreaterThan(0);
  if (prev && cur) {
    expect(prev.mode).toBe('run');
    expect(cur.mode).toBe('run');
    expect(cur.atMs - prev.atMs - prev.durationMs).toBeGreaterThanOrEqual(350);
  }
  expect(errors).toEqual([]);
});

test.describe('the Reed Skiff at Stiltmoor (speedrun-tidewater)', () => {
  // South of the boardwalk at (16, 16) is open water (see skiff-board.spec.ts); the player holds the skiff.
  const START = '/?test=1&speed=0&seed=5&start=stiltmoor,16,16&partner=puffwick&items=reed-skiff:1';
  const prompt = (page: Page) => page.locator('.kr-textbox', { hasText: 'Board the skiff?' });
  const world = (page: Page) =>
    page.evaluate(() => {
      const s = window.__kindrelsWorld?.state();
      return { x: Number(s?.x), y: Number(s?.y), moving: s?.moving, skiff: s?.skiff ?? null };
    });

  async function inWorld(page: Page, start = START): Promise<void> {
    await page.goto(start);
    await page.locator('[data-title="new"]').click();
    await page.waitForFunction(
      () => !!window.__kindrelsWorld?.state().areaId && !document.querySelector('.kr-textbox'),
      null,
      { timeout: 30_000 },
    );
    await frames(page, 10);
  }

  test('a walk to the edge does not ask; a fresh press asks on Yes with the skiff shown; Esc is No', async ({
    page,
  }) => {
    test.setTimeout(90_000);
    // Two rows up the boardwalk: (16, 16) is the edge, (16, 17) water.
    await inWorld(page, START.replace('stiltmoor,16,16', 'stiltmoor,16,14'));
    // Walk down to the water's edge and let go: no question.
    await page.keyboard.down('ArrowDown');
    // A held walk never rests between steps, so the first rest below the start is the edge.
    await page.waitForFunction(
      () => {
        const s = window.__kindrelsWorld?.state();
        return s?.moving === false && Number(s?.y) === 16;
      },
      null,
      { timeout: 20_000, polling: 'raf' },
    );
    await page.keyboard.up('ArrowDown');
    const edge = await world(page);
    await page.waitForTimeout(700);
    await expect(prompt(page)).toHaveCount(0);
    // A fresh press toward the water asks, with the focus on Yes and the skiff on the water.
    await page.keyboard.press('ArrowDown');
    await expect(prompt(page)).toBeVisible({ timeout: 10_000 });
    await expect(page.locator('.kr-textbox__choices button').first()).toHaveText('Yes');
    await expect.poll(() => page.evaluate(() => document.activeElement?.textContent?.trim())).toBe('Yes');
    expect((await world(page)).skiff).toBe('offered');
    // Esc means No: the prompt closes and the player stays ashore.
    await page.keyboard.press('Escape');
    await expect(prompt(page)).toHaveCount(0);
    await page.waitForTimeout(300);
    const after = await world(page);
    expect([after.x, after.y]).toEqual([edge.x, edge.y]);
    expect(after.skiff).toBe(null);
  });

  test('Yes boards, and the skiff is drawn under the player afloat', async ({ page }) => {
    test.setTimeout(90_000);
    await inWorld(page);
    for (let i = 0; i < 12 && !(await prompt(page).count()); i++) {
      await page.keyboard.press('ArrowDown');
      await page.waitForTimeout(400);
    }
    await expect(prompt(page)).toBeVisible({ timeout: 10_000 });
    const ashore = await world(page);
    await page.locator('.kr-textbox__choices button', { hasText: /^Yes$/ }).click();
    await expect.poll(async () => (await world(page)).y, { timeout: 30_000 }).toBe(ashore.y + 1);
    await expect.poll(async () => (await world(page)).skiff).toBe('afloat');
  });
});

test.describe('a tap right after arriving somewhere is not eaten (integ-w35)', () => {
  const settled = (page: Page) =>
    page.waitForFunction(() => window.__kindrelsWorld?.state().moving === false, null, { timeout: 30_000 });
  const at = (page: Page) =>
    page.evaluate(() => {
      const s = window.__kindrelsWorld?.state();
      return { areaId: String(s?.areaId), x: Number(s?.x), y: Number(s?.y) };
    });

  test('the first tap in Stiltmoor, straight after the seam from Cradlewater', async ({ page }) => {
    test.setTimeout(120_000);
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto('/?test=1&speed=0&seed=7&partner=brimbub&start=cradlewater,22,10');
    await page.locator('[data-title="new"]').click({ timeout: 30_000 });
    await page.waitForFunction(
      () => !!window.__kindrelsPlay && !!window.__kindrelsWorld?.state().areaId,
      null,
      {
        timeout: 30_000,
      },
    );
    await frames(page, 10);
    await readAway(page);
    await page.keyboard.down('ArrowRight');
    await page.waitForFunction(() => window.__kindrelsWorld?.state().areaId === 'stiltmoor', null, {
      timeout: 30_000,
    });
    await page.keyboard.up('ArrowRight');
    await settled(page);
    const arrived = await at(page);
    await page.keyboard.press('ArrowRight');
    await settled(page);
    expect(await at(page)).toEqual({ ...arrived, x: arrived.x + 1 });
    expect(errors).toEqual([]);
  });

  test('the first tap at the Highbough ladder head, straight after the climb', async ({ page }) => {
    test.setTimeout(120_000);
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto('/?test=1&speed=0&seed=7&region=canopy&items=grapple-line:1');
    await page.locator('[data-title="new"]').click({ timeout: 30_000 });
    await page.waitForFunction(
      () => !!window.__kindrelsPlay && !!window.__kindrelsWorld?.state().areaId,
      null,
      {
        timeout: 30_000,
      },
    );
    await frames(page, 10);
    await readAway(page);
    // As canopy-grapple.spec.ts: crests 1 and 2 won, the route trainers on the way beaten.
    await page.evaluate(() => {
      for (const f of [
        'hall-canopy-rootfall-won',
        'hall-canopy-pyramid-won',
        'trainer-canopy-highbough-lookout-defeated',
        'trainer-canopy-highbough-plankwalker-defeated',
      ])
        window.__kindrelsPlay?.setFlag(f, true);
      window.__kindrelsPlay?.place('highbough', 22, 18);
    });
    await page.waitForFunction(() => window.__kindrelsWorld?.state().y === 18, null, { timeout: 30_000 });
    await readAway(page);
    // Climb tap by tap: 18 → 14, the ladder head.
    for (let y = 17; y >= 14; y--) {
      await page.keyboard.press('ArrowUp');
      await settled(page);
      expect((await at(page)).y).toBe(y);
    }
    // The very next tap steps onto the plaza.
    await page.keyboard.press('ArrowUp');
    await settled(page);
    expect(await at(page)).toEqual({ areaId: 'highbough', x: 22, y: 13 });
    expect(errors).toEqual([]);
  });
});
