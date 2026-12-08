/**
 * The playable slice (tracks I4, I5, STORY1): the default entry's title, a new game, chapter 0
 * on the campus with the first partner chosen early, the practice catch with Theo, a real wild
 * battle from the overworld and a catch; then save, reload and continue.
 */
import { expect, type Page, test } from '@playwright/test';
import { dismissMoments, frames, talkThrough, talkUntil } from '../helpers';

const SLOW = { timeout: 30_000 };

async function open(page: Page, query: string): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(`/?test=1&speed=0${query}`);
  await page.locator('[data-title="new"]').waitFor(SLOW);
  return errors;
}

/** Starts a new game from the title (no starter pick there: chapter 0 comes first). */
async function newGame(page: Page): Promise<void> {
  await page.locator('[data-title="new"]').click();
  await page.waitForFunction(
    () => !!window.__kindrelsPlay && !!window.__kindrelsWorld?.state().areaId,
    null,
    SLOW,
  );
  await frames(page, 10);
}

const play = (page: Page) => page.evaluate(() => window.__kindrelsPlay?.state());
const world = (page: Page) => page.evaluate(() => window.__kindrelsWorld?.state());

/** Holds a key until `done` holds (or `steps` presses pass). */
async function walk(page: Page, key: string, done: () => Promise<boolean>, steps = 80): Promise<void> {
  for (let i = 0; i < steps && !(await done()); i++) {
    await page.keyboard.down(key);
    await page.waitForTimeout(250);
    await page.keyboard.up(key);
  }
  expect(await done()).toBe(true);
}

/**
 * New game → chapter 0's opening (no Kindrel at first) → the professor offers the three first
 * partners on campus (track STORY1) → `starter` joins as the only partner.
 */
async function openingToPartner(page: Page, starter: string): Promise<void> {
  await newGame(page);
  expect((await play(page))?.party).toEqual([]);
  let offered = false;
  await talkUntil(
    page,
    async () => ((await play(page))?.party.length ?? 0) > 0,
    async () => {
      const option = page.locator('.kr-textbox__choices button', { hasText: new RegExp(`^${starter}`, 'i') });
      if (!(await option.count())) return false;
      offered = true;
      await option.click();
      return true;
    },
  );
  expect(offered).toBe(true);
  // The rest of the opening.
  await talkUntil(page, async () => true);
  const s = await play(page);
  expect(s?.party.map((k) => k.formId)).toEqual([starter]);
  expect(s?.chapter0Done).toBe(false);
}

/** Talks to Theo, standing west of the player, and answers his offer with `answer`. */
async function talkToTheo(page: Page, answer: RegExp): Promise<void> {
  // A tap shorter than a frame may not turn the player, so hold the key, and try again.
  for (let i = 0; i < 10 && !(await page.locator('.kr-textbox').count()); i++) {
    await page.keyboard.down('ArrowLeft');
    await page.waitForTimeout(120);
    await page.keyboard.up('ArrowLeft');
    await expect.poll(() => page.evaluate(() => window.__kindrelsWorld?.state().moving), SLOW).toBe(false);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(400);
  }
  await answerWhenAsked(page, answer, async () => false);
}

/**
 * Advances dialogue with Enter until a choice offers `answer`, then picks it; or until `stop`
 * holds (checked between steps).
 */
async function answerWhenAsked(page: Page, answer: RegExp, stop: () => Promise<boolean>): Promise<boolean> {
  for (let i = 0; i < 400; i++) {
    if (await stop()) return false;
    const option = page.locator('.kr-textbox__choices button', { hasText: answer });
    if (await option.count()) {
      await option.click();
      return true;
    }
    if (await page.locator('.kr-textbox').count()) await page.keyboard.press('Enter');
    await page.waitForTimeout(80);
  }
  throw new Error(`no choice ${answer}`);
}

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

/**
 * Plays one battle: weaken the foe, then throw orbs. Resolves when back in the world; with
 * `settle`, also once the lines after it are dismissed and the world is free.
 */
async function battle(page: Page, settle = true): Promise<void> {
  const cmd = (opt: string) => page.locator(`.kb-commands [data-opt${opt}]`);
  for (let t = 0; t < 60; t++) {
    await page
      .locator('.kb-commands [data-opt="fight"], .kb-commands [data-opt="continue"], .kb-grow__panel')
      .first()
      .waitFor(SLOW);
    if (await dismissMoments(page)) continue;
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
  if (!settle) return;
  // Dismiss the lines after the battle (levels, the catch).
  for (let i = 0; i < 20 && (await play(page))?.busy; i++) {
    if (await dismissMoments(page)) continue;
    await page.keyboard.press('Enter');
    await page.waitForTimeout(200);
  }
  await expect.poll(async () => (await play(page))?.busy, SLOW).toBe(false);
}

test('new game → the first partner on campus → Theo → the end of chapter 0', async ({ page }, info) => {
  test.setTimeout(120_000);
  // Beside Theo, who stands at (11, 16).
  const errors = await open(page, '&seed=1&start=campus,12,16');
  await openingToPartner(page, 'dripseed');
  const s0 = await play(page);
  expect(s0?.party[0]?.level).toBe(5);
  await info.attach(`partner-${info.project.name}.png`, {
    body: await page.screenshot(),
    contentType: 'image/png',
  });
  // Skip the practice: the classmates and the plan still play, and chapter 0 ends.
  await talkToTheo(page, /^Maybe later/);
  await talkUntil(page, async () => !!(await play(page))?.chapter0Done);
  const s = await play(page);
  expect(s?.party.map((k) => k.formId)).toEqual(['dripseed']);
  expect(s?.story.chaptersSeen).toEqual([0]);
  expect(errors).toEqual([]);
});

test('the practice catch with Theo: one easy wild battle and a catch', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'one battle, on desktop; the phone layouts are checked above');
  test.setTimeout(180_000);
  const errors = await open(page, '&seed=2&start=campus,12,16&items=field-orb:30');
  await openingToPartner(page, 'puffwick');
  await talkToTheo(page, /^Let/);
  for (let n = 0; n < 4 && (await play(page))?.party.length === 1; n++) {
    // Through Theo's tip (and "Try again" after a faint or a flight) into the battle.
    await answerWhenAsked(page, /^Try again/, async () => !!(await play(page))?.inBattle);
    await page.locator('.kb-commands').waitFor(SLOW);
    if (n === 0) {
      await expect(page.locator('[data-guide="battle-tip"]')).toBeVisible();
      await info.attach('practice-battle.png', { body: await page.screenshot(), contentType: 'image/png' });
    }
    await battle(page, false);
    await expect.poll(async () => (await play(page))?.inBattle, SLOW).toBe(false);
  }
  expect((await play(page))?.party).toHaveLength(2);
  await talkUntil(page, async () => !!(await play(page))?.chapter0Done);
  expect(errors).toEqual([]);
});

test('new game → partner → a real wild battle in the flats → a catch', async ({ page }, info) => {
  test.skip(
    info.project.name !== 'desktop',
    'a long walk; the phone layouts are checked above and by the save spec',
  );
  test.setTimeout(240_000);
  const errors = await open(page, '&seed=1&start=campus,33,11&book=1&items=field-orb:30');
  await openingToPartner(page, 'brimbub');
  expect((await play(page))?.party).toHaveLength(1);
  // Through the east gate into Cradlewater (the gate village): its region intro and arrival.
  await walk(page, 'ArrowRight', async () => (await world(page))?.areaId === 'cradlewater');
  await talkThrough(page, async () => true);
  // East through Stiltmoor and along the boardwalk into Glasswater Flats, then up into the saltgrass.
  await walk(page, 'ArrowRight', async () => (await world(page))?.areaId === 'stiltmoor');
  await talkThrough(page, async () => true);
  await walk(page, 'ArrowRight', async () => (await world(page))?.areaId === 'glasswater-flats');
  // The arrival's rival battle (track STORY2) may have paid a prize; wild battles pay nothing.
  const marks = (await play(page))?.marks;
  await walk(page, 'ArrowRight', async () => Number((await world(page))?.x ?? 0) >= 33, 60);
  await walk(
    page,
    'ArrowUp',
    async () => Number((await world(page))?.y ?? 99) <= 19 || !!(await play(page))?.inBattle,
    10,
  );
  for (let n = 0; n < 8 && (await play(page))?.party.length === 1; n++) {
    if (!(await play(page))?.inBattle) await walkToBattle(page);
    await page.locator('.kb-commands').waitFor(SLOW);
    if (n === 0)
      await info.attach('wild-battle.png', { body: await page.screenshot(), contentType: 'image/png' });
    await battle(page);
  }
  const s = await play(page);
  expect(s?.party.length).toBe(2);
  expect(s?.items['field-orb']).toBeLessThan(30);
  expect(s?.marks).toBe(marks); // wild battles never pay (M6)
  expect(errors).toEqual([]);
});

test('save, reload and continue keep the same state', async ({ page }, info) => {
  const errors = await open(page, '&seed=5&start=campus,16,16&partner=puffwick');
  await expect(page.locator('[data-title="continue"]')).toBeHidden();
  await newGame(page);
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
