/**
 * Progression and guidance (track FIX3a; blind playtests speedrun-e…h):
 * - arriving in a region through the campus gate, the goal line names the first hall at once
 *   (not the gate after the step is done) and gives steps and a compass direction, inside the
 *   region, without a step taken;
 * - the travel desk says why the other regions are locked (the orb gift moved to the region's
 *   welcome, owner direction v0.63);
 * - the region welcome's practice catch uses the guide's orbs: every try has 5 to throw, however
 *   few the player holds; the player's own orbs are untouched, plus the welcome's 5.
 */
import { expect, type Page, test } from '@playwright/test';
import { fightToEnd } from '../helpers';

const SLOW = { timeout: 30_000 };

const play = (page: Page) => page.evaluate(() => window.__kindrelsPlay?.state());
const world = (page: Page) => page.evaluate(() => window.__kindrelsWorld?.state());
const goal = (page: Page) => page.locator('[data-guide="goal"]').textContent();
const way = (page: Page) => page.locator('[data-guide="way"]');
const STEPS = /[→↘↓↙←↖↑↗] \d+ steps (north|south|east|west)/;

async function start(page: Page, query: string): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(`/?test=1&speed=0${query}`);
  await page.locator('[data-title="new"]').waitFor(SLOW);
  await page.locator('[data-title="new"]').click();
  await page.waitForFunction(() => window.__kindrelsWorld?.state().drawn === true, null, SLOW);
  return errors;
}

/** Presses Enter through dialogue; picks a choice matching `pick` (else the first); stops when free. */
async function through(page: Page, pick?: RegExp, n = 200): Promise<string[]> {
  const seen: string[] = [];
  for (let i = 0; i < n; i++) {
    // The Tidewater arrival (STORY2) ends in the rival's battle: fight it out, win or lose.
    if (await page.locator('.kb-commands [data-opt="fight"]').count()) {
      await fightToEnd(page);
      continue;
    }
    const box = await page.locator('.kr-textbox').count();
    if (!box) {
      await page.waitForTimeout(250);
      if (!(await page.locator('.kr-textbox').count()) && !(await play(page))?.busy) return seen;
      continue;
    }
    const text = (
      await page
        .locator('.kr-textbox__text')
        .textContent()
        .catch(() => '')
    )?.trim();
    if (text && seen.at(-1) !== text) seen.push(text);
    const choices = page.locator('.kr-textbox__choices button');
    if (await choices.count()) {
      const want = pick ? choices.filter({ hasText: pick }) : choices;
      await ((await want.count()) ? want.first() : choices.first()).click();
    } else await page.keyboard.press('Enter');
    await page.waitForTimeout(120);
  }
  return seen;
}

async function hold(page: Page, key: string, ms = 250): Promise<void> {
  await page.keyboard.down(key);
  await page.waitForTimeout(ms);
  await page.keyboard.up(key);
}

test('through the Tidewater gate: the goal names the hall with steps, before any step in the region', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'desktop', 'a keyboard walk');
  test.setTimeout(120_000);
  // Two tiles west of the Tidewater arch (35, 11), the expedition booked.
  const errors = await start(page, '&seed=1&look=0&start=campus,33,11&book=1&partner=puffwick');
  await through(page);
  for (let i = 0; i < 12 && (await world(page))?.areaId === 'campus'; i++) await hold(page, 'ArrowRight');
  await expect.poll(async () => (await world(page))?.areaId, SLOW).toBe('cradlewater');
  // Through the arrival scene with no step taken in the region.
  await through(page);
  const at = await world(page);
  await expect.poll(() => goal(page), SLOW).toContain('Win the crest at Stiltmoor Hall');
  // The hall stands across water: the line sends the player for the skiff first, with steps.
  await expect(way(page)).toContainText(STEPS);
  await expect(way(page)).toContainText('Reed Skiff');
  expect((await world(page))?.x).toBe(at?.x);
  await info.attach('arrival-goal.png', { body: await page.screenshot(), contentType: 'image/png' });
  expect(errors).toEqual([]);
});

test('the travel desk: locked regions say why, and gives no orbs (the region does)', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'desktop', 'a keyboard check');
  test.setTimeout(90_000);
  // Below the travel clerk (21, 7), one orb in the bag.
  const errors = await start(page, '&seed=1&look=0&start=campus,21,8&partner=puffwick&items=field-orb:1');
  await through(page);
  for (let i = 0; i < 6 && !(await page.locator('.kr-textbox').count()); i++) {
    await hold(page, 'ArrowUp', 120);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(400);
  }
  const lines = await through(page, /^(Tidewater Delta|Book it)/);
  expect(lines.some((l) => /Sky Shelf.*open only after you finish the 5 regions/.test(l))).toBe(true);
  expect(lines.some((l) => /gift from the university/.test(l))).toBe(false);
  expect((await play(page))?.items['field-orb']).toBe(1);
  expect(errors).toEqual([]);
});

test('the welcome’s practice uses the guide’s orbs: 5 to throw however few you hold, own orbs kept', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'desktop', 'one battle, on desktop');
  test.setTimeout(180_000);
  // Beside the Tidewater gate with the trip booked; one orb of the player's own.
  const errors = await start(page, '&seed=2&look=0&start=campus,33,11&book=1&items=field-orb:1');
  // Chapter 0 (no Kindrel), then east into Cradlewater.
  await through(page);
  expect((await play(page))?.party.length).toBe(0);
  for (let i = 0; i < 40 && (await world(page))?.areaId === 'campus'; i++) {
    if (await page.locator('.kr-textbox').count()) await through(page);
    else await hold(page, 'ArrowRight');
  }
  // The welcome: a card, "Yes", then the guide's practice offer, into the battle.
  for (let i = 0; i < 300 && !(await play(page))?.inBattle; i++) {
    const yes = page.locator('.kr-textbox__choices button', { hasText: /^Let/ });
    const choices = page.locator('.kr-textbox__choices button');
    if (await yes.count()) await yes.click();
    else if (await choices.count()) await choices.first().click();
    else if (await page.locator('.kr-textbox').count()) await page.keyboard.press('Enter');
    await page.waitForTimeout(100);
  }
  expect((await play(page))?.party.length).toBe(1);
  await page.locator('.kb-commands [data-opt="fight"]').waitFor(SLOW);
  await expect(page.locator('.kb-commands [data-opt="capture"]')).toHaveCount(1);
  expect((await play(page))?.items['field-orb']).toBe(5);
  // Run, and stop the practice (v0.81: returns straight to overworld after Run).
  await page.locator('.kb-commands [data-opt="run"]').click();
  await expect.poll(async () => (await play(page))?.inBattle, SLOW).toBe(false);
  await through(page, /^That’s enough/);
  // The player's own orb, plus the welcome's five.
  expect((await play(page))?.items['field-orb']).toBe(6);
  // The goal moved on to the region's first hall.
  await expect.poll(() => goal(page), SLOW).toContain('crest');
  expect(errors).toEqual([]);
});
